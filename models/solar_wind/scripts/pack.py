"""python pack.py RENDERS OUT.json: pictures of look.py for the picker page."""
import sys, io, json, base64
from PIL import Image
K = dict(SA='solarA', SB='solarB', SC='solarC', WA='windA', WB='windB', WC='windC', PA='accessA', PB='accessB', PC='accessC', PU='pump2A', JA='jacket2A'); o = {}
if len(sys.argv) > 3: K = dict(SD='solar2A', SE='solar2B', SF='solar2C', JB='jacket3A')       # second round
if len(sys.argv) > 3 and sys.argv[3] == '3': K = dict(SG='solar3A', SH='solar3B')
for k, n in K.items():
    for v, w in (('frame', 'front'), ('open', 'back'), ('shut', 'close'))+((('half', 'half'),) if k in ('SG', 'SH') else ()):
        if k == 'JB' and v == 'shut': v = 'behind'
        f = f'{sys.argv[1]}/{dict(PU="PO", JA="JO").get(k) if v == "shut" and k in ("PU", "JA") else k}_{"open" if v == "shut" and k in ("PU", "JA") else v}.png'
        p = Image.open(f).convert('RGBA'); b = Image.new('RGB', p.size, '#666b73'); b.paste(p, (0, 0), p); q = io.BytesIO(); b.save(q, 'JPEG', quality=86); o[f'{n}_{w}'] = 'data:image/jpeg;base64,'+base64.b64encode(q.getvalue()).decode()
json.dump(o, open(sys.argv[2], 'w'), separators=(',', ':')); print(len(o))
