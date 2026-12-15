import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore, valid_save, ACTIVE_STAGE_IDS
from test_v28_4_launcher import fixture

class V30MigrationTest(unittest.TestCase):
    def test_old_location_reads_and_new_location_saves_with_permanent_backup(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = SaveStore(Path(tmp))
            session = store.begin()['session']
            old = fixture(60)
            old['game']['stage'] = 30
            self.assertEqual(store.write({'session':session,'sequence':1,'save':old})[0], 200)
            previous = store.path.read_bytes()
            new = fixture(60)
            new['game'].update(stage=33,campaignVersion=1)
            self.assertEqual(store.write({'session':session,'sequence':2,'save':new})[0], 200)
            backup = store.directory / 'penpen-save.pre-v30.json'
            self.assertEqual(backup.read_bytes(), previous)
            for seq, id in enumerate(sorted(ACTIVE_STAGE_IDS), 3):
                new['game']['stage'] = id
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':new})[0], 200)
                self.assertEqual(store.read()[1]['game']['stage'], id)
            self.assertEqual(backup.read_bytes(), previous)
    def test_retired_and_pending_map_ids_are_rejected_in_new_saves(self):
        save = fixture(60)
        save['game']['campaignVersion'] = 1
        for id in [14,18,22,30,32,37,45,99]:
            save['game']['stage'] = id
            with self.assertRaises(ValueError): valid_save(save)
