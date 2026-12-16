import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class CombatMigrationTest(unittest.TestCase):
    def test_permanent_pre_migration_backup(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()['session']
            save = fixture(120)
            save['game']['balanceVersion'] = 3
            store.write({'session': session, 'sequence': 1, 'save': save})
            previous = store.path.read_bytes()
            save['game']['balanceVersion'] = 4
            store.write({'session': session, 'sequence': 2, 'save': save})
            backup = store.directory / 'penpen-save.pre-v31.3.json'
            self.assertEqual(backup.read_bytes(), previous)
            save['game']['level'] = 121
            store.write({'session': session, 'sequence': 3, 'save': save})
            self.assertEqual(backup.read_bytes(), previous)
