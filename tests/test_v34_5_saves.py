import tempfile
from pathlib import Path
from local_server import SaveStore

def fixture(level, marker=False):
    return {"format": 1, "game": {"version": 5, "stage": 9, "id": 0,
            "level": level, "round": 1, "hp": 100, "xp": 20,
            "x": 10, "seed": 1, "total": 0, "cleared": [],
            "found": [], "opened": [], **({"earlyXPVersion": 1} if marker else {})},
            "preferences": {"keys": {}, "quick": {}, "sound": True}}

def test_migration_and_import_backups_survive_autosave():
    with tempfile.TemporaryDirectory() as tmp:
        store=SaveStore(tmp)
        session=store.begin()['session']
        def save(seq, level, marker=True, backup=False):
            return store.write({'session':session,'sequence':seq,'save':fixture(level,marker),'importBackup':backup})
        assert save(1,5,False)[0]==200
        old=store.path.read_bytes()
        assert save(2,5)[0]==200
        assert (Path(tmp)/'penpen-save.pre-v34.5.json').read_bytes()==old
        prior=store.path.read_bytes()
        assert save(3,40,backup=True)[0]==200
        assert save(4,41)[0]==200
        assert (Path(tmp)/'penpen-save.pre-import.json').read_bytes()==prior
        assert (Path(tmp)/'penpen-save.pre-v34.5.json').read_bytes()==old
        assert store.read()[1]['game']['level']==41
