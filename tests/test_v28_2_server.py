"""Run from game root: python -m unittest discover -s tests -p "test_*.py"."""
import http.client
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import unittest

from local_server import make_server

ROOT = Path(__file__).resolve().parents[1]


class CacheServerTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        shutil.copytree(ROOT / "dist", self.root / "dist")
        self.start()

    def start(self):
        self.server = make_server(self.root, 0)
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def tearDown(self):
        self.stop()
        self.temp.cleanup()

    def req(self, method, path, headers=None, body=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            conn.request(method, path, body, headers or {})
            response = conn.getresponse()
            return response.status, dict(response.getheaders()), response.read()
        finally:
            conn.close()

    def test_static_validation_and_retry(self):
        path = "/assets/maps/panoramas/coast-panorama.webp"
        code, h, body = self.req("GET", path)
        self.assertEqual(code, 200)
        self.assertEqual(h["Cache-Control"], "no-cache")
        self.assertEqual(h["Content-Type"], "image/webp")
        self.assertEqual(body, (self.root / "dist" / path.lstrip("/")).read_bytes())
        tag = h["ETag"]
        code, h, body = self.req("GET", path, {"If-None-Match": tag})
        self.assertEqual((code, body), (304, b""))
        self.assertEqual(h["ETag"], tag)
        self.assertEqual(h["Cache-Control"], "no-cache")
        code, h, body = self.req("GET", path + "?retry=1", {"If-None-Match": tag})
        self.assertEqual(code, 200)
        self.assertEqual(h["Cache-Control"], "no-store")
        self.assertTrue(body)
        code, h, body = self.req("HEAD", path)
        self.assertEqual((code, body), (200, b""))
        self.assertEqual(h["ETag"], tag)

    def test_changed_bytes_same_length_and_timestamp(self):
        path = "/js/core/asset-paths.js"
        _, headers, body = self.req("GET", path)
        tag = headers["ETag"]
        file = self.root / "dist" / path.lstrip("/")
        old = file.stat()
        file.write_bytes(b" " + body[1:])
        os.utime(file, ns=(old.st_atime_ns, old.st_mtime_ns))
        self.assertEqual(file.stat().st_size, old.st_size)
        code, headers, new = self.req("GET", path, {"If-None-Match": tag, "If-Modified-Since": headers["Last-Modified"]})
        self.assertEqual(code, 200)
        self.assertNotEqual(headers["ETag"], tag)
        self.assertNotEqual(new, body)
        self.stop()
        self.start()
        code, h, new2 = self.req("GET", path, {"If-None-Match": tag})
        self.assertEqual(code, 200)
        self.assertEqual(h["ETag"], headers["ETag"])
        self.assertEqual(new2, new)

    def test_html_errors_and_save_api_never_cache(self):
        for path in ["/", "/field-guide.html", "/missing.webp"]:
            code, h, _ = self.req("GET", path, {"If-Modified-Since": "Wed, 01 Jan 2099 00:00:00 GMT"})
            self.assertEqual(code, 404 if path.endswith("missing.webp") else 200)
            self.assertEqual(h["Cache-Control"], "no-store")
        code, h, _ = self.req("GET", "/assets/fonts/Nunito_700Bold.woff2")
        self.assertEqual(code, 200)
        self.assertEqual(h["Cache-Control"], "no-cache")
        code, h, _ = self.req("GET", "/", {"Host": "untrusted.invalid"})
        self.assertEqual(code, 403)
        self.assertEqual(h["Cache-Control"], "no-store")
        code, h, _ = self.req("HEAD", "/__penpen_save")
        self.assertEqual(h["Cache-Control"], "no-store")
        code, h, body = self.req("GET", "/__penpen_save", {"X-PenPen-Local": "1"})
        self.assertEqual(code, 200)
        self.assertEqual(h["Cache-Control"], "no-store")
        self.assertIsNone(json.loads(body)["save"])

    def test_existing_save_round_trip(self):
        fixture = subprocess.check_output(["node", "--input-type=module", "-e", """
import {Adventure} from './dist/js/core/game.js';
const g=new Adventure(null); g.ensureLevel(25);
g.s.tuna=12345; g.s.stage=0; g.load();
console.log(JSON.stringify({format:1,game:g.s,preferences:{keys:{},quick:{},sound:true}}))
"""], cwd=ROOT)
        expected = json.loads(fixture)
        save_path = self.root / "savefile" / "penpen-save.json"
        save_path.write_bytes(fixture)
        code, h, body = self.req("GET", "/__penpen_save", {"X-PenPen-Local": "1"})
        data = json.loads(body)
        self.assertEqual(code, 200)
        self.assertEqual(data["save"], expected)
        self.assertEqual(h["Cache-Control"], "no-store")
        data["save"]["game"]["tuna"] += 1
        request = json.dumps({"session": data["session"], "sequence": 1, "save": data["save"]})
        code, h, body = self.req("POST", "/__penpen_save", {
            "X-PenPen-Local": "1", "Content-Type": "application/json",
            "Origin": "http://127.0.0.1:" + str(self.port)
        }, request)
        self.assertEqual(code, 200)
        self.assertEqual(h["Cache-Control"], "no-store")
        self.assertEqual(json.loads(save_path.read_bytes()), data["save"])
        self.assertEqual((save_path.parent / "penpen-save.previous.json").read_bytes(), fixture)


class HeroBoundTest(unittest.TestCase):
    """Fork (ah-nine port) regression: valid_save once rejected every Ah Nine
    (hero id 9) save with 'Invalid game level or location' because the
    hero-id bound stayed at the original nine. The bound must accept the
    whole roster and nothing beyond it, and must match the JS roster."""

    def save(self, hero_id):
        from local_server import LEGACY_STAGE_IDS
        return {"format": 1,
                "game": {"version": 5, "stage": sorted(LEGACY_STAGE_IDS)[0],
                         "id": hero_id, "level": 1, "round": 1,
                         "hp": 10, "xp": 0, "x": 0, "seed": 1, "total": 0,
                         "cleared": [], "found": [], "opened": []},
                "preferences": {"keys": {}, "quick": {}, "sound": True}}

    def test_valid_save_accepts_whole_roster_including_ah_nine(self):
        from local_server import HERO_COUNT, valid_save
        for hero_id in range(HERO_COUNT):
            self.assertEqual(valid_save(self.save(hero_id))["game"]["id"], hero_id)
        self.assertEqual(valid_save(self.save(9))["game"]["id"], 9)  # Ah Nine

    def test_valid_save_rejects_ids_beyond_the_roster(self):
        from local_server import HERO_COUNT, valid_save
        for hero_id in (HERO_COUNT, HERO_COUNT + 5, -1):
            with self.assertRaises(ValueError) as caught:
                valid_save(self.save(hero_id))
            self.assertEqual(str(caught.exception), "Invalid game level or location")

    def test_hero_bound_matches_js_roster_size(self):
        from local_server import HERO_COUNT
        count = subprocess.check_output(["node", "--input-type=module", "-e", """
import {heroes} from './dist/js/core/data.js';
console.log(heroes.length)
"""], cwd=ROOT)
        self.assertEqual(int(count.strip()), HERO_COUNT,
                         "local_server HERO_COUNT drifted from the JS roster (heroes.length)")


if __name__ == "__main__":
    unittest.main()
