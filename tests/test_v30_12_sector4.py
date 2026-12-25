import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore, valid_save, ACTIVE_STAGE_IDS
from test_v28_4_launcher import fixture

class Sector4Test(unittest.TestCase):
    def test_new_ids_roundtrip_without_changing_save_schema(self):
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp)); session=store.begin()['session']
            save=fixture(84); save['game'].update(stage=19,campaignVersion=1)
            self.assertEqual(store.write({'session':session,'sequence':1,'save':save})[0],200)
            for seq, stage in enumerate([40,17,41,16,15,14],2):
                save['game']['stage']=stage
                self.assertIn(stage,ACTIVE_STAGE_IDS)
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':save})[0],200)
                self.assertEqual(store.read()[1]['game']['stage'],stage)
            self.assertEqual(len(ACTIVE_STAGE_IDS),128) # v45.04: 128 active at v45.03 (72 in the v40.00 era; EWL/NSL/T3/airports added since)
            for stage in [18,22,30]:
                save['game']['stage']=stage
                with self.assertRaises(ValueError):valid_save(save)
