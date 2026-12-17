"""Launcher identity and confirmed saves, using real loopback HTTP."""
import http.client
import json
import tempfile
import threading
import unittest
from unittest.mock import patch
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path

from local_server import launch_server, make_server, running_instance, INSTANCE_ENDPOINT, installation_id, main


def fixture(level):
    return {"format": 1, "game": {"version": 5, "stage": 9, "id": 0,
            "level": level, "round": 1, "hp": 100, "xp": 20,
            "x": 10, "seed": 1, "total": 0, "cleared": [],
            "found": [], "opened": []},
            "preferences": {"keys": {}, "quick": {}, "sound": True}}


class LauncherTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name) / "PenPen RPG"
        self.other = Path(self.tmp.name) / "Other copy"
        for path in (self.root, self.other):
            (path / "dist").mkdir(parents=True)
            (path / "dist/index.html").write_text("PenPen")
        self.server = make_server(self.root, 0)
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()
        self.tmp.cleanup()

    def req(self, method, path, headers=None, body=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=4)
        try:
            conn.request(method, path, body, headers or {})
            result = conn.getresponse()
            return result.status, dict(result.getheaders()), result.read()
        finally:
            conn.close()

    def begin(self):
        code, _, raw = self.req("GET", "/__penpen_save", {"X-PenPen-Local": "1"})
        self.assertEqual(code, 200)
        return json.loads(raw)

    def save(self, session, sequence, level):
        return self.req("POST", "/__penpen_save",
                        {"X-PenPen-Local": "1", "Content-Type": "application/json",
                         "Origin": f"http://127.0.0.1:{self.port}"},
                        json.dumps({"session": session, "sequence": sequence, "save": fixture(level)}))

    def test_repeated_launch_is_read_only_and_reuses_same_instance(self):
        session = self.begin()["session"]
        self.assertEqual(self.save(session, 1, 8)[0], 200)
        saved = self.server.store.path.read_bytes()
        self.assertIsNone(launch_server(self.root, self.port, reuse=True))
        self.assertTrue(running_instance(self.root, self.port))
        self.assertEqual(self.server.store.session, session)
        self.assertEqual(self.server.store.sequence, 1)
        self.assertEqual(self.server.store.path.read_bytes(), saved)
        self.assertEqual(self.save(session, 2, 9)[0], 200)

    def test_launcher_main_opens_browser_without_starting_another_server(self):
        session = self.begin()["session"]
        with patch("local_server.launch_server", side_effect=lambda **kw: launch_server(self.root, **kw)) as launch, \
             patch("local_server.webbrowser.open") as browser, \
             patch("sys.argv", ["local_server.py", "--open", "--port", str(self.port)]):
            main()
            launch.assert_called_once_with(port=self.port, reuse=True)
            browser.assert_called_once_with(f"http://localhost:{self.port}/launch.html")
        self.assertEqual(self.server.store.session, session)

    def test_other_installation_and_non_reuse_are_rejected(self):
        self.assertFalse(running_instance(self.other, self.port))
        with self.assertRaises(OSError):
            launch_server(self.other, self.port, reuse=True)
        with self.assertRaises(OSError):
            launch_server(self.root, self.port, reuse=False)
        self.assertFalse((self.other / "savefile").exists())

    def test_probe_requires_header_and_never_begins_session(self):
        self.assertEqual(self.req("GET", INSTANCE_ENDPOINT)[0], 403)
        code, headers, raw = self.req("GET", INSTANCE_ENDPOINT, {"X-PenPen-Local": "1"})
        self.assertEqual(code, 200)
        self.assertEqual(headers["Cache-Control"], "no-store")
        self.assertEqual(json.loads(raw)["installation"], installation_id(self.root))
        self.assertIsNone(self.server.store.session)

    def test_confirmed_save_and_quit_snapshot_survives_new_session(self):
        session = self.begin()["session"]
        self.assertEqual(self.save(session, 1, 7)[0], 200)
        code, _, raw = self.save(session, 3, 8)
        self.assertEqual((code, json.loads(raw)), (200, {"ok": True}))
        self.assertEqual(json.loads(self.server.store.path.read_bytes()), fixture(8))
        # An older in-flight autosave cannot replace the confirmed snapshot.
        code, _, raw = self.save(session, 2, 7)
        self.assertEqual((code, json.loads(raw)), (200, {"ok": True, "ignored": True}))
        new = self.begin()
        self.assertEqual(new["save"], fixture(8))
        self.assertEqual(self.save(session, 4, 99)[0], 409)
        self.assertEqual(json.loads(self.server.store.path.read_bytes()), fixture(8))

    def test_unrelated_http_server_is_not_reused(self):
        class Other(BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"not PenPen")
        other = ThreadingHTTPServer(("127.0.0.1", 0), Other)
        worker = threading.Thread(target=other.serve_forever, daemon=True)
        worker.start()
        try:
            port = other.server_address[1]
            self.assertFalse(running_instance(self.root, port, attempts=1))
            with self.assertRaises(OSError):
                launch_server(self.root, port, reuse=True)
        finally:
            other.shutdown()
            other.server_close()
            worker.join()


if __name__ == "__main__":
    unittest.main()
