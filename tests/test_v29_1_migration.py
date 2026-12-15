import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class V291MigrationTest(unittest.TestCase):
    def test_pre_v29_1_backup_is_permanent(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()["session"]
            old = fixture(8)
            old["game"]["unifiedAttackVersion"] = 1
            store.write({"session":session,"sequence":1,"save":old})
            previous = store.path.read_bytes()
            old["game"]["enhancementVersion"] = 1
            store.write({"session":session,"sequence":2,"save":old})
            backup = store.directory / "penpen-save.pre-v29.1.json"
            self.assertEqual(backup.read_bytes(), previous)
            old["game"]["level"] = 9
            store.write({"session":session,"sequence":3,"save":old})
            self.assertEqual(backup.read_bytes(), previous)
