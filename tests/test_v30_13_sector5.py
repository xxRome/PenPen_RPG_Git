import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore, valid_save, ACTIVE_STAGE_IDS, RETIRED_STAGE_IDS
from test_v28_4_launcher import fixture

class Sector5Test(unittest.TestCase):
    def test_new_ids_and_previous_endpoint_roundtrip(self):
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp)); session=store.begin()['session']
            save=fixture(96); save['game'].update(stage=14,campaignVersion=1)
            self.assertEqual(store.write({'session':session,'sequence':1,'save':save})[0],200)
            # v40.00: City Hall (43) and Raffles Place (44) were removed from
            # the campaign — retired, not active (Downtown 45 keeps its ID
            # as DTL East's first map; DTL West took new IDs 62-76).
            for seq,stage in enumerate([42,31,32,45,1000,1001,1010,2000,2045,3000,3045],2):
                save['game']['stage']=stage
                self.assertIn(stage,ACTIVE_STAGE_IDS)
                self.assertEqual(store.write({'session':session,'sequence':seq,'save':save})[0],200)
                self.assertEqual(store.read()[1]['game']['stage'],stage)
            self.assertEqual(len(ACTIVE_STAGE_IDS),456) # v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) # v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) # v52.00: +52 international expansion (4 hubs + 48 rooms) # v50.00: +1 Tutorial Promenade (133) # v46.00
            self.assertEqual(RETIRED_STAGE_IDS,frozenset({43,44,130,131,132}))
            for stage in [43,44,130,131,132]:
                # Retired stages still validate so the client can load and
                # migrate a save standing on a removed map.
                save['game']['stage']=stage
                self.assertEqual(store.write({'session':session,'sequence':90+stage,'save':save})[0],200)
            for stage in [18,22,30,134]: # retired pre-campaign IDs and an unallocated Singapore ID (v50.00: 133 became the Tutorial Promenade; 134 is now the first never-assigned id)
                save['game']['stage']=stage
                with self.assertRaises(ValueError): valid_save(save)
