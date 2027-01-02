"""Bakes the picked bit (look D) for the game: models/equipment/scripts/bit_bake.py with round studs. From models/options/scripts: python zt.py -- designs=../../tricone/scripts/tricone.py extra=../../tricone/scripts/tricone_bake.py bake=1 out=../tricone/bake views= m= res=2048 [dev=CPU] [count=1]; then tricone_pack.py"""
_b = open(os.path.join(ROOT, 'equipment/scripts/bit_bake.py'), encoding='utf-8').read(); _q = 'me.set_sharp_from_angle(angle=32*D2R)'; assert _q in _b
exec(compile(_b.replace(_q, _q+'; round_(me)'), 'bit_bake', 'exec'), globals())
