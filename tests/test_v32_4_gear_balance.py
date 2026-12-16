import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class GearBalanceBackupTest(unittest.TestCase):
    def test_pre_gear_balance_backup_is_permanent(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()['session']
            save = fixture(150)
            save['game']['gear'] = [{'id': 1, 'bonus': {'attack': 400}, 'stars': 17}]
            store.write({'session': session, 'sequence': 1, 'save': save})
            previous = store.path.read_bytes()
            save['game']['gearBalanceVersion'] = 1
            save['game']['gear'][0] = {'id': 1, 'scrollBps': {'attack': 6000}, 'stars': 17}
            store.write({'session': session, 'sequence': 2, 'save': save})
            backup = store.directory / 'penpen-save.pre-v32.4.json'
            self.assertEqual(backup.read_bytes(), previous)
            save['game']['gear'][0]['stars'] = 18
            store.write({'session': session, 'sequence': 3, 'save': save})
            self.assertEqual(backup.read_bytes(), previous)
