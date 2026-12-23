# Foundry Siege region deposits, last step (plain Python with numpy and Pillow): the game's pictures and mesh file.
# python finish_deposits.py <work folder> <game folder> [raw]     raw: colours straight from Blender, without Photoshop's
# tx/dp_<key>_c.webp, _n.webp, _m.webp as for the region landmarks (regions/finish_regions.py); js/89-deposit-data.js: m_<key>0-2 the deposit, m_<key>r0-1 loose pieces, _l light versions.
import sys,os,json,base64,struct,numpy as np
from PIL import Image
W,G=sys.argv[1:3];RAW=len(sys.argv)>3;blob=bytearray();idx={};R=1536;tot=0
for s,key in zip(range(7,13),('sap','shell','quartz','salt','lode','ember')):
    im=lambda k:Image.open(f'{W}/ps/rg{s}_{k}.png').convert('RGB')
    fit=lambda i:i if i.width<=R else i.resize((R,R),Image.LANCZOS)
    c=im('col' if RAW else 'out');ao=np.asarray(im('ao'))[...,0];mi=np.asarray(im('misc')).astype(int)
    if RAW:c=Image.fromarray((np.asarray(c)*(.55+.45*np.clip(ao/220,0,1))[...,None]).astype(np.uint8))
    fit(c).save(f'{G}/tx/dp_{key}_c.webp',quality=86,method=6);fit(im('nrm')).save(f'{G}/tx/dp_{key}_n.webp',quality=86,method=6)
    fit(Image.fromarray(np.stack([ao,mi[...,0],mi[...,1],255-mi[...,2]//2],-1).astype(np.uint8),'RGBA')).save(f'{G}/tx/dp_{key}_m.webp',quality=80,method=6,exact=True)
    tot+=sum(os.path.getsize(f'{G}/tx/dp_{key}_{k}.webp') for k in 'cnm');D=np.load(f'{W}/rg{s}_mesh.npz')
    for k in D.files:
        nm=k[5:];l='_l' if nm.endswith('_l') else '';a=nm.replace('_l','')[-1];out='m_'+key+({'a':'0','b':'1','c':'2','d':'r0','e':'r1'}[a])+l
        M=D[k];P=M[:,[0,2,1]]*np.array([1,1,-1]);N=M[:,[3,5,4]]*np.array([1,1,-1]);V={};L=[];C=[];assert abs(P).max()<2.04,k
        for q in np.concatenate([np.round(P*16000),np.round(N*127),np.round(np.clip(M[:,6:8],0,1)*65535)],1).astype(int).tolist():
            q=tuple(q)
            if q not in V:V[q]=len(L);L.append(q)
            C.append(V[q])
        o=len(blob)
        for q in L:blob+=struct.pack('<3h3b x2H',*q)
        blob+=struct.pack(f'<{len(C)}H',*C);blob+=b'\0'*(len(blob)%2);idx[out]=[o,len(L),len(C)]
open(f'{G}/js/89-deposit-data.js','w',newline='\n').write('// Region deposits from Blender (models/deposits). Layout: see 41-minerals.js\nconst DPMIDX='+json.dumps(idx,separators=(',',':'))+';\nconst DPMB64="'+base64.b64encode(bytes(blob)).decode()+'";\n');print('mesh bytes',len(blob),tot//1024,'kB of pictures')
