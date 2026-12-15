import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class NELRevampBackupTest(unittest.TestCase):
    def test_batch_backup_is_permanent(self):
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp)); session=store.begin()['session']; old=fixture(16)
            old['game'].update(stage=4,mapGeometryVersion=1,campaignVersion=1,x=1500)
            self.assertEqual(store.write({'session':session,'sequence':1,'save':old})[0],200)
            previous=store.path.read_bytes();old['game'].update(nelRevampVersion=1,x=1529)
            self.assertEqual(store.write({'session':session,'sequence':2,'save':old})[0],200)
            backup=store.directory/'penpen-save.pre-v30.5.json';self.assertEqual(backup.read_bytes(),previous)
            old['game']['x']=1800
            self.assertEqual(store.write({'session':session,'sequence':3,'save':old})[0],200)
            self.assertEqual(backup.read_bytes(),previous)
