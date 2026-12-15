import tempfile
import unittest
from pathlib import Path
from local_server import SaveStore
from test_v28_4_launcher import fixture

class GeometryBackupTest(unittest.TestCase):
    def test_first_geometry_migration_backup_is_permanent(self):
        with tempfile.TemporaryDirectory() as tmp:
            store=SaveStore(Path(tmp))
            session=store.begin()['session']
            old=fixture(65)
            old['game'].update(stage=26,campaignVersion=1,x=4000)
            self.assertEqual(store.write({'session':session,'sequence':1,'save':old})[0],200)
            previous=store.path.read_bytes()
            old['game'].update(x=3893,mapGeometryVersion=1)
            self.assertEqual(store.write({'session':session,'sequence':2,'save':old})[0],200)
            backup=store.directory/'penpen-save.pre-v30.4.json'
            self.assertEqual(backup.read_bytes(),previous)
            old['game']['x']=2000
            self.assertEqual(store.write({'session':session,'sequence':3,'save':old})[0],200)
            self.assertEqual(backup.read_bytes(),previous)
