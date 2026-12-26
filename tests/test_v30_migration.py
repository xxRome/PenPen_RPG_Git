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
        for id in [18,22,30,134]: # v45.04: 99 became an active EWL map in v43.00; 133 was the first never-assigned id then — v50.00 assigned it to the Tutorial Promenade, so the probe moves to 134, verified in no active/legacy/retired set
            save['game']['stage'] = id
            with self.assertRaises(ValueError): valid_save(save)

    def test_sector2_active_ids_and_previous_release_save(self):
        save = fixture(60)
        save['game'].update(stage=36,campaignVersion=1)
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp))
            session=store.begin()['session']
            self.assertEqual(store.write({'session':session,'sequence':1,'save':save})[0],200)
            for seq, stage in enumerate([28,27,26,25,24,23],2):
                save['game']['stage']=stage
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':save})[0],200)
                self.assertEqual(store.read()[1]['game']['stage'],stage)

    def test_sector3_active_ids_and_previous_release_save(self):
        save = fixture(72)
        save['game'].update(stage=23,campaignVersion=1)
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp))
            session=store.begin()['session']
            self.assertEqual(store.write({'session':session,'sequence':1,'save':save})[0],200)
            for seq, stage in enumerate([21,37,38,39,20,19],2):
                save['game']['stage']=stage
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':save})[0],200)
                self.assertEqual(store.read()[1]['game']['stage'],stage)
