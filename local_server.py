"""Local-only PenPen RPG static server and atomic JSON saves (Python 3.9+)."""
import argparse
import hashlib
import http.client
import json
import math
import os
import secrets
import socket
import tempfile
import threading
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from email.utils import formatdate

ROOT = Path(__file__).resolve().parent
ENDPOINT = "/__penpen_save"
INSTANCE_ENDPOINT = "/__penpen_instance"
LIMIT = 16 * 1024 * 1024
# Generated from the JS campaign definitions for each release. Legacy IDs are
# accepted only for pre-campaign saves so the client can migrate them safely.
_MAP_IDS = json.loads((ROOT / "dist" / "campaign-map-ids.json").read_text(encoding="utf-8"))
ACTIVE_STAGE_IDS = frozenset(_MAP_IDS["active"])
LEGACY_STAGE_IDS = frozenset(_MAP_IDS["legacy"])
# v40.00: maps removed from the campaign (City Hall 43, Raffles Place 44)
# stay loadable so the client can migrate a save standing on one; the
# client relocates it to Bayfront on load and never writes it back.
RETIRED_STAGE_IDS = frozenset(_MAP_IDS.get("retired", []))
# v54: hero ids are roster indices into `heroes` in dist/js/core/data.js.
# Python cannot import the JS registry, so HERO_COUNT stays a constant —
# but it must always equal heroes.length, and tests/test_v28_2_server.py
# asserts exactly that against the JS roster (the roster-drift guard), so
# a future class cannot silently break saving (id 9 saves were rejected
# before this bound was raised for Ah Nine).
HERO_COUNT = 10

def valid_save(value):
    if not isinstance(value, dict) or value.get("format") != 1:
        raise ValueError("Unknown save file format")
    game, prefs = value.get("game"), value.get("preferences")
    if not isinstance(game, dict) or game.get("version") != 5:
        raise ValueError("Expected a version 5 game save")
    for key in ("stage", "id", "level", "round"):
        if type(game.get(key)) is not int:
            raise ValueError("Invalid game field: " + key)
    allowed = ACTIVE_STAGE_IDS | RETIRED_STAGE_IDS if game.get("campaignVersion") else LEGACY_STAGE_IDS
    if not (game["stage"] in allowed and 0 <= game["id"] < HERO_COUNT
            and game["level"] >= 1 and game["round"] >= 1):
        raise ValueError("Invalid game level or location")
    for key in ("hp", "xp", "x", "seed", "total"):
        n = game.get(key)
        if type(n) not in (int, float) or not math.isfinite(n):
            raise ValueError("Invalid game field: " + key)
    for key in ("cleared", "found", "opened"):
        if not isinstance(game.get(key), list):
            raise ValueError("Invalid game field: " + key)
    if not isinstance(prefs, dict) or not isinstance(prefs.get("keys"), dict) \
            or not isinstance(prefs.get("quick"), dict) or type(prefs.get("sound")) is not bool:
        raise ValueError("Invalid save preferences")
    return value

def encode(value):
    return (json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n").encode("utf-8")

def atomic_write(path, content):
    temp = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".penpen-", delete=False) as handle:
            temp = Path(handle.name)
            handle.write(content)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp, path)
    finally:
        if temp is not None:
            temp.unlink(missing_ok=True)

class SaveStore:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self.path = self.directory / "penpen-save.json"
        self.backup = self.directory / "penpen-save.previous.json"
        self.lock = threading.Lock()
        self.session = None
        self.sequence = 0

    def read(self):
        if not self.path.exists():
            # Do not silently create a fresh game if a backup still exists.
            if self.backup.exists():
                raise ValueError("Main save missing; recover the previous save first")
            return None, None
        with self.path.open("rb") as handle:
            raw = handle.read(LIMIT + 1)
        if len(raw) > LIMIT:
            raise ValueError("Save exceeds the size limit")
        return raw, valid_save(json.loads(raw))

    def begin(self):
        with self.lock:
            _, saved = self.read()
            self.session = secrets.token_urlsafe(32)
            self.sequence = 0
            return {"session": self.session, "save": saved}

    def write(self, request):
        if not isinstance(request, dict):
            raise ValueError("Invalid request")
        with self.lock:
            if self.session is None or request.get("session") != self.session:
                return 409, {"error": "Another tab or server restart owns the save. Reload this page."}
            seq = request.get("sequence")
            if type(seq) is not int or seq < 1:
                raise ValueError("Invalid sequence")
            if seq <= self.sequence:
                return 200, {"ok": True, "ignored": True}
            raw = encode(valid_save(request.get("save")))
            if len(raw) > LIMIT:
                raise ValueError("Save exceeds the size limit")
            previous, old_save = self.read()
            if previous != raw:
                if previous is not None:
                    # Keep a permanent pre-overhaul backup independent of autosaves.
                    migration_backup = self.directory / "penpen-save.pre-v27.2.json"
                    if (old_save and not old_save["game"].get("nelVersion")
                            and request["save"]["game"].get("nelVersion")
                            and not migration_backup.exists()):
                        atomic_write(migration_backup, previous)
                    shared_backup = self.directory / "penpen-save.pre-v27.3.json"
                    if (old_save and not old_save["game"].get("sharedBuildVersion")
                            and request["save"]["game"].get("sharedBuildVersion")
                            and not shared_backup.exists()):
                        atomic_write(shared_backup, previous)
                    attack_backup = self.directory / "penpen-save.pre-v29.json"
                    if (old_save and not old_save["game"].get("unifiedAttackVersion")
                            and request["save"]["game"].get("unifiedAttackVersion")
                            and not attack_backup.exists()):
                        atomic_write(attack_backup, previous)
                    enhancement_backup = self.directory / "penpen-save.pre-v29.1.json"
                    if (old_save and not old_save["game"].get("enhancementVersion")
                            and request["save"]["game"].get("enhancementVersion")
                            and not enhancement_backup.exists()):
                        atomic_write(enhancement_backup, previous)
                    campaign_backup = self.directory / "penpen-save.pre-v30.json"
                    if (old_save and not old_save["game"].get("campaignVersion")
                            and request["save"]["game"].get("campaignVersion")
                            and not campaign_backup.exists()):
                        atomic_write(campaign_backup, previous)
                    geometry_backup = self.directory / "penpen-save.pre-v30.4.json"
                    if (old_save and not old_save["game"].get("mapGeometryVersion")
                            and request["save"]["game"].get("mapGeometryVersion")
                            and not geometry_backup.exists()):
                        atomic_write(geometry_backup, previous)
                    nel_revamp_backup = self.directory / "penpen-save.pre-v30.5.json"
                    if (old_save and not old_save["game"].get("nelRevampVersion")
                            and request["save"]["game"].get("nelRevampVersion")
                            and not nel_revamp_backup.exists()):
                        atomic_write(nel_revamp_backup, previous)
                    batch2_backup = self.directory / "penpen-save.pre-v30.6.json"
                    if (old_save and not old_save["game"].get("nelRevampBatch2Version")
                            and request["save"]["game"].get("nelRevampBatch2Version")
                            and not batch2_backup.exists()):
                        atomic_write(batch2_backup, previous)
                    batch3_backup = self.directory / "penpen-save.pre-v30.7.1.json"
                    if (old_save and not old_save["game"].get("nelRevampBatch3Version")
                            and request["save"]["game"].get("nelRevampBatch3Version")
                            and not batch3_backup.exists()):
                        atomic_write(batch3_backup, previous)
                    ccl_batch1_backup = self.directory / "penpen-save.pre-v30.8.json"
                    if (old_save and old_save["game"].get("cclRevampBatch1Version") != 1
                            and request["save"]["game"].get("cclRevampBatch1Version") == 1
                            and not ccl_batch1_backup.exists()):
                        atomic_write(ccl_batch1_backup, previous)
                    ccl_batch2_backup = self.directory / "penpen-save.pre-v30.9.json"
                    if (old_save and old_save["game"].get("cclRevampBatch2Version") != 1
                            and request["save"]["game"].get("cclRevampBatch2Version") == 1
                            and not ccl_batch2_backup.exists()):
                        atomic_write(ccl_batch2_backup, previous)
                    ccl_batch3_backup = self.directory / "penpen-save.pre-v30.10.json"
                    if (old_save and old_save["game"].get("cclRevampBatch3Version") != 1
                            and request["save"]["game"].get("cclRevampBatch3Version") == 1
                            and not ccl_batch3_backup.exists()):
                        atomic_write(ccl_batch3_backup, previous)
                    weapon_backup = self.directory / "penpen-save.pre-v31.1.json"
                    if (old_save and not old_save["game"].get("sharedWeaponVersion")
                            and request["save"]["game"].get("sharedWeaponVersion")
                            and not weapon_backup.exists()):
                        atomic_write(weapon_backup, previous)
                    accessory_backup = self.directory / "penpen-save.pre-v31.2.json"
                    if (old_save and old_save["game"].get("accessorySlotsVersion") != 1
                            and request["save"]["game"].get("accessorySlotsVersion") == 1
                            and not accessory_backup.exists()):
                        atomic_write(accessory_backup, previous)
                    combat_backup = self.directory / "penpen-save.pre-v31.3.json"
                    if (old_save and old_save["game"].get("balanceVersion") != 4
                            and request["save"]["game"].get("balanceVersion") == 4
                            and not combat_backup.exists()):
                        atomic_write(combat_backup, previous)
                    skill_cap_backup = self.directory / "penpen-save.pre-v32.3.json"
                    if (old_save and old_save["game"].get("skillCapVersion") != 1
                            and request["save"]["game"].get("skillCapVersion") == 1
                            and not skill_cap_backup.exists()):
                        atomic_write(skill_cap_backup, previous)
                    gear_balance_backup = self.directory / "penpen-save.pre-v32.4.json"
                    if (old_save and old_save["game"].get("gearBalanceVersion") != 1
                            and request["save"]["game"].get("gearBalanceVersion") == 1
                            and not gear_balance_backup.exists()):
                        atomic_write(gear_balance_backup, previous)
                    early_backup = self.directory / "penpen-save.pre-v34.5.json"
                    if (old_save and old_save["game"].get("earlyXPVersion") != 1
                            and request["save"]["game"].get("earlyXPVersion") == 1
                            and not early_backup.exists()):
                        atomic_write(early_backup, previous)
                    if request.get("importBackup") is True:
                        atomic_write(self.directory / "penpen-save.pre-import.json", previous)
                    atomic_write(self.backup, previous)
                atomic_write(self.path, raw)
            self.sequence = seq
            return 200, {"ok": True}

def installation_id(root):
    # Normalize case on Windows and resolve symlinks before comparing installs.
    return hashlib.sha256(os.path.normcase(str(Path(root).resolve())).encode("utf-8")).hexdigest()


def running_instance(root, port, attempts=6):
    """Read-only probe: never call begin() or acquire a save session."""
    expected = {"service": "PenPen RPG", "protocol": 1, "installation": installation_id(root)}
    for attempt in range(attempts):
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=0.5)
        try:
            conn.request("GET", INSTANCE_ENDPOINT, headers={"X-PenPen-Local": "1"})
            response = conn.getresponse()
            if response.status != 200:
                return False
            raw = response.read(4097)
            if len(raw) > 4096:
                return False
            return json.loads(raw) == expected
        except (OSError, http.client.HTTPException, ValueError):
            if attempt + 1 < attempts:
                time.sleep(0.15)
        finally:
            conn.close()
    return False


class LocalServer(ThreadingHTTPServer):
    # Windows SO_REUSEADDR can allow two listeners on the same address/port.
    allow_reuse_address = os.name != "nt"

    def server_bind(self):
        if os.name == "nt":
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

    # Finish in-flight saves when shutting down with Ctrl+C.
    daemon_threads = False

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(args[2].dist), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache" if getattr(self, "_static_cache", False) else "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def send_head(self):
        # Content validators, not timestamps or install paths, determine whether
        # an asset is unchanged across upgrades on the same localhost origin.
        # HTML, errors and the save API are always no-store.
        self._static_cache = False
        path = Path(self.translate_path(self.path))
        if path.suffix.lower() not in {".webp", ".woff2", ".js", ".css"} or not path.is_file():
            # Never return a stale 304 for the HTML entry point.
            if "If-Modified-Since" in self.headers:
                del self.headers["If-Modified-Since"]
            return super().send_head()
        handle = None
        try:
            handle = path.open("rb")
            stat = os.fstat(handle.fileno())
            stamp = (stat.st_mtime_ns, stat.st_ctime_ns, stat.st_size)
            with self.server.asset_lock:
                entry = self.server.asset_etags.get(path)
                if entry is None or entry[0] != stamp:
                    digest = hashlib.sha256()
                    for block in iter(lambda: handle.read(1024 * 1024), b""):
                        digest.update(block)
                    handle.seek(0)
                    entry = (stamp, '"' + digest.hexdigest() + '"')
                    self.server.asset_etags[path] = entry
                etag = entry[1]
            # A retry query deliberately requests a fresh body.
            self._static_cache = not bool(urlsplit(self.path).query)
            tags = [tag.strip().removeprefix("W/") for tag in self.headers.get("If-None-Match", "").split(",")]
            if self._static_cache and (etag in tags or "*" in tags):
                self.send_response(304)
                self.send_header("ETag", etag)
                self.end_headers()
                handle.close()
                return None
            self.send_response(200)
            self.send_header("Content-Type", {".webp": "image/webp", ".woff2": "font/woff2",
                                              ".js": "text/javascript", ".css": "text/css"}[path.suffix.lower()])
            self.send_header("Content-Length", str(stat.st_size))
            self.send_header("Last-Modified", formatdate(stat.st_mtime, usegmt=True))
            self.send_header("ETag", etag)
            self.end_headers()
            return handle
        except OSError:
            if handle is not None:
                handle.close()
            self._static_cache = False
            self.send_error(404, "File not found")
            return None

    def valid_host(self):
        return self.headers.get("Host") in self.server.allowed_hosts

    def valid_api(self, writing=False):
        if not self.valid_host() or self.headers.get("X-PenPen-Local") != "1":
            return False
        if self.headers.get("Sec-Fetch-Site") not in (None, "same-origin"):
            return False
        origin = self.headers.get("Origin")
        return (not writing and origin is None) or origin == "http://" + self.headers["Host"]

    def response(self, status, value):
        raw = encode(value)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("X-PenPen-Save", "1")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        self._static_cache = False
        if not self.valid_host():
            self.send_error(403)
            return
        path = urlsplit(self.path).path
        if path == INSTANCE_ENDPOINT:
            if not self.valid_api():
                self.response(403, {"error": "Local same-origin requests only"})
                return
            self.response(200, {"service": "PenPen RPG", "protocol": 1,
                                "installation": self.server.installation})
            return
        if path != ENDPOINT:
            super().do_GET()
            return
        if not self.valid_api():
            self.response(403, {"error": "Local same-origin requests only"})
            return
        try:
            self.response(200, self.server.store.begin())
        except (OSError, ValueError, OverflowError) as exc:
            print("Cannot read save:", exc, flush=True)
            self.response(500, {"error": "Cannot read savefile. Check the server console; the existing file was not changed."})

    def do_HEAD(self):
        self._static_cache = False
        if not self.valid_host():
            self.send_error(403)
            return
        super().do_HEAD()

    def do_POST(self):
        self._static_cache = False
        if urlsplit(self.path).path != ENDPOINT:
            self.send_error(404)
            return
        if not self.valid_api(writing=True):
            self.response(403, {"error": "Local same-origin requests only"})
            return
        if self.headers.get_content_type() != "application/json":
            self.response(415, {"error": "Expected JSON"})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= LIMIT:
                self.response(413, {"error": "Invalid save size"})
                return
            request = json.loads(self.rfile.read(size))
            status, value = self.server.store.write(request)
            self.response(status, value)
        except (ValueError, OverflowError) as exc:
            print("Save rejected:", exc, flush=True)
            self.response(400, {"error": "Invalid save data; existing save preserved."})
        except OSError as exc:
            print("Cannot write save:", exc, flush=True)
            self.response(500, {"error": "Disk write failed; check folder permissions and free space."})

def make_server(root=ROOT, port=8000):
    root = Path(root).resolve()
    dist = root / "dist"
    if not (dist / "index.html").is_file():
        raise FileNotFoundError("Missing dist/index.html. Put the launcher in the game root.")
    server = LocalServer(("127.0.0.1", port), Handler)
    server.dist = dist
    server.installation = installation_id(root)
    server.asset_lock = threading.Lock()
    server.asset_etags = {}
    actual = server.server_address[1]
    server.allowed_hosts = {"localhost:" + str(actual), "127.0.0.1:" + str(actual)}
    try:
        server.store = SaveStore(root / "savefile")
    except Exception:
        server.server_close()
        raise
    return server

def launch_server(root=ROOT, port=8000, reuse=False):
    """Return a new server, or None if the same installation is already live."""
    try:
        return make_server(root, port)
    except OSError as exc:
        # Only a positively identified instance of this installation is reused.
        if reuse and port and running_instance(root, port):
            return None
        raise exc


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--open", action="store_true", help="Open the game in your browser")
    args = parser.parse_args()
    try:
        server = launch_server(port=args.port, reuse=args.open)
    except OSError as exc:
        parser.exit(1, "Could not start PenPen RPG: " + str(exc) +
                    "\\nIf the port is occupied, stop the other server or game installation first.\\n")
    if server is None:
        url = "http://localhost:" + str(args.port) + "/"
        print("PenPen RPG is already running. Opening:", url, flush=True)
        if args.open:
            webbrowser.open(url + "launch.html")
        return
    with server:
        url = "http://localhost:" + str(server.server_address[1]) + "/"
        print("Play:", url, "\nSave folder:", server.store.directory, "\nCtrl+C to stop.", flush=True)
        if args.open:
            threading.Thread(target=webbrowser.open, args=(url + "launch.html",), daemon=True).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopping local server.", flush=True)

if __name__ == "__main__":
    main()
