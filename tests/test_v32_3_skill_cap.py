import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class SkillCapBackupTest(unittest.TestCase):
    def test_pre_cap_backup_keeps_original_allocation(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()['session']
            save = fixture(60)
            save['game']['sharedBuild'] = {'stats': [0]*5, 'learned': {'0': 145, '1': 20}}
            store.write({'session': session, 'sequence': 1, 'save': save})
            previous = store.path.read_bytes()
            save['game']['skillCapVersion'] = 1
            save['game']['sharedBuild']['learned']['0'] = 60
            store.write({'session': session, 'sequence': 2, 'save': save})
            backup = store.directory / 'penpen-save.pre-v32.3.json'
            self.assertEqual(backup.read_bytes(), previous)
            save['game']['sharedBuild']['learned']['0'] = 59
            store.write({'session': session, 'sequence': 3, 'save': save})
            self.assertEqual(backup.read_bytes(), previous)
