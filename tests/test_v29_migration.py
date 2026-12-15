import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class V29MigrationTest(unittest.TestCase):
    def test_pre_v29_backup_is_permanent(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            store = SaveStore(root)
            session = store.begin()["session"]
            old = fixture(8)
            store.write({"session":session,"sequence":1,"save":old})
            previous = store.path.read_bytes()
            migrated = fixture(8)
            migrated["game"]["unifiedAttackVersion"] = 1
            store.write({"session":session,"sequence":2,"save":migrated})
            backup=store.directory / "penpen-save.pre-v29.json"
            self.assertEqual(backup.read_bytes(),previous)
            migrated["game"]["level"]=9
            store.write({"session":session,"sequence":3,"save":migrated})
            self.assertEqual(backup.read_bytes(),previous)
