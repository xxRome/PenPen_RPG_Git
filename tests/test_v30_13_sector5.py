import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore, valid_save, ACTIVE_STAGE_IDS
from test_v28_4_launcher import fixture

class Sector5Test(unittest.TestCase):
    def test_new_ids_and_previous_endpoint_roundtrip(self):
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp)); session=store.begin()['session']
            save=fixture(96); save['game'].update(stage=14,campaignVersion=1)
            self.assertEqual(store.write({'session':session,'sequence':1,'save':save})[0],200)
            for seq,stage in enumerate([42,43,44,31,32,45],2):
                save['game']['stage']=stage
                self.assertIn(stage,ACTIVE_STAGE_IDS)
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':save})[0],200)
                self.assertEqual(store.read()[1]['game']['stage'],stage)
            self.assertEqual(len(ACTIVE_STAGE_IDS),59)
            for stage in [18,22,30,62,99]:
                save['game']['stage']=stage
                with self.assertRaises(ValueError): valid_save(save)
