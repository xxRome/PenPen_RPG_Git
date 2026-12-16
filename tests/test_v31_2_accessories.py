import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class AccessoryMigrationTest(unittest.TestCase):
    def test_permanent_pre_migration_backup(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()['session']
            save = fixture(120)
            save['game']['sharedWeaponVersion'] = 1
            store.write({'session': session, 'sequence': 1, 'save': save})
            previous = store.path.read_bytes()
            save['game']['accessorySlotsVersion'] = 1
            store.write({'session': session, 'sequence': 2, 'save': save})
            backup = store.directory / 'penpen-save.pre-v31.2.json'
            self.assertEqual(backup.read_bytes(), previous)
            save['game']['level'] = 121
            store.write({'session': session, 'sequence': 3, 'save': save})
            self.assertEqual(backup.read_bytes(), previous)
