# Foundry Siege minerals, close-up surface (plain Python with numpy and Pillow): four small pictures that repeat without seams.
# python paint_detail.py <game folder>
# tx/min_<set>_d.jpg red = lighter or darker than the painted colour (middle grey = same), green and blue = slope of the surface along the picture
# The 07-gl.js shader lays them over the painted pictures within 24 m, and uses red to make worn edges and growth end crisply.
import sys,numpy as np
from PIL import Image
G=sys.argv[1];N=1024;Y,X=np.mgrid[0:N,0:N].astype(np.float32)/N;S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grid(fx,fy,s):return np.random.default_rng(s).random((fy,fx),np.float32)
def noise(fx,fy,s,dx=0,dy=0):
    g=grid(fx,fy,s);x=(X+dx)*fx;y=(Y+dy)*fy;i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);a=lambda p,q:g[(j+q)%fy,(i+p)%fx]
    return ((a(0,0)*(1-u)+a(1,0)*u)*(1-v)+(a(0,1)*(1-u)+a(1,1)*u)*v)*2-1
def fbm(fx,fy,o,s,g=.5,dx=0,dy=0):
    a=1;t=0;n=0
    for k in range(o):
        if min(N/fx,N/fy)<1.9:break
        t=t+a*noise(fx,fy,s+k,dx,dy);n+=a;fx*=2;fy*=2;a*=g
    return t/n
def cells(f,s,dx=0,dy=0):
    """nearest distance, distance to the border, random number of the cell"""
    r=np.random.default_rng(s);c=r.random((f,f,3),np.float32);x=(X+dx)*f;y=(Y+dy)*f;i=np.floor(x).astype(int);j=np.floor(y).astype(int);a=np.full((N,N),9.,np.float32);b=a.copy();e=np.zeros((N,N),np.float32)
    for p in(-1,0,1):
        for q in(-1,0,1):
            k=c[(j+q)%f,(i+p)%f];d=np.hypot(i+p+k[...,0]-x,j+q+k[...,1]-y);m=d<a;b=np.where(m,a,np.minimum(b,d));e=np.where(m,k[...,2],e);a=np.where(m,d,a)
    return a,b-a,e
def warp(a,f,s):return a*fbm(f,f,3,s),a*fbm(f,f,3,s+50)
def pits(f,s,r,keep):
    """ragged little holes in uneven patches"""
    w=.28/f;d,_,e=cells(f,s,w*fbm(f*3,f*3,3,s+70),w*fbm(f*3,f*3,3,s+80));z=r*(.45+.9*((e*37.7)%1));return S(z,z*.45,d)*(e<keep+.45*fbm(5,5,3,s+90))
def stone():
    dx,dy=warp(.02,8,1);big=fbm(6,6,7,10,.62);gr,_,ge=cells(150,20);chip,cb,ce=cells(11,21,dx*1.5,dy*1.5);pit=.6*pits(40,22,.3,-.04);hair=np.exp(-(cells(5,23,dx*2,dy*2)[1]/.012)**2)*S(0,.3,fbm(4,4,3,24))
    h=.55*big+.16*(ge-.5)*S(.6,.3,gr)+.22*(ce-.5)*S(.0,.05,cb)-.45*pit-.6*hair;c=.30*big+.34*(ge-.5)*S(.65,.35,gr)+.16*fbm(256,256,1,30)-.45*pit-.7*hair+.12*(ce-.5);c=c+.18*(ge>.95)*S(.5,.3,gr);return h,c,.0075
def iron():
    br=fbm(5,170,2,1,.8);br2=fbm(170,6,2,5,.8);m=S(-.12,.12,fbm(7,7,4,9));l=br*m+br2*(1-m);pit=pits(34,12,.34,.0);p2=pits(90,13,.34,.1);b=fbm(8,8,7,14,.6)
    return .22*l+.35*b-.8*pit-.35*p2,.38*l+.28*b-.6*pit-.4*p2+.12*fbm(256,256,1,15),.006
def copper():
    dx,dy=warp(.012,12,1);_,gb,ge=cells(26,2,dx,dy);tw=np.sin((X*np.round(ge*9-4)+Y*np.round(((ge*7.3)%1)*9-4))*2*np.pi*9);pit=.8*pits(52,3,.32,-.04);b=fbm(9,9,7,4,.58);sc=np.exp(-(np.abs(fbm(3,90,1,8,dx=dx,dy=dy))/.03)**2)*S(.1,.4,fbm(6,6,3,9))
    return .4*b+.14*(ge-.5)-.2*S(.06,0,gb)-.7*pit-.1*sc,.26*b+.34*(ge-.5)+.07*tw*S(.4,.7,ge)-.3*S(.05,0,gb)-.5*pit+.2*sc+.12*fbm(256,256,1,10),.0045
def coal():
    dx,dy=warp(.015,9,1);_,b1,e1=cells(17,2,dx,dy);_,b2,e2=cells(61,3,dx,dy);b=fbm(8,8,7,4,.6);st=fbm(3,130,2,12,.7)
    return .3*b+.3*(e1-.5)*S(0,.06,b1)+.18*(e2-.5)-.3*S(.05,0,b1)+.1*st,.25*b+.40*(e1-.5)+.42*(e2-.5)**3*4+.22*st-.4*S(.045,0,b1)+.12*fbm(256,256,1,15),.006
for s,f in dict(stone=stone,io=iron,co=copper,coal=coal).items():
    h,c,k=f();gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/2*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/2*k;c=c-c.mean();c=c/c.std()*.17
    Image.fromarray((np.clip(np.stack([c+.5,gx*.25+.5,gy*.25+.5],2),0,1)*255+.5).astype(np.uint8)).save(f'{G}/tx/min_{s}_d.jpg',quality=88,subsampling=0);print(s,'slope',gx.std().round(2))
