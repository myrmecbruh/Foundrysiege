"""i_arm made longer for the opening of Jan 2027: the finished 20 s mix of r_intro.py, plus the burst out of the ground, the shock wave 5.9 s later, and the arm dragging itself back into its hole (16 to 26 s).
python arm_back.py <i_arm from r_intro .mp3> <out.mp3>   needs kit.py and lib.py of the sound tools beside it or on PYTHONPATH; no recordings"""
import sys
from r_intro import *
import soundfile as sf
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
old,sr=sf.read(sys.argv[1],always_2d=True);old=resample_poly(old.T,FS//100,sr//100,axis=1);N=int(27*FS);o=np.zeros((2,N));o[:,:min(N,old.shape[1])]=old[:,:N]
r=np.random.default_rng(11)
def put(f,g):
    _,x,db,at=f(r,0,0);x=np.atleast_2d(x);x=np.repeat(x,2,0) if x.shape[0]==1 else x;a=int(at*FS);n=min(x.shape[1],N-a);o[:,a:a+n]+=x[:,:n]*10**(db/20)*g
def drag(a,d,at,pitch,g): # a stretch of its own groan, slower and lower
    n=int(d*FS);p=a*FS+np.arange(n)*pitch;y=np.stack([np.interp(p,np.arange(old.shape[1]),c) for c in old])*env(d,[(0,0),(d*.35,1),(d*.7,.8),(d,0)]);b=int(at*FS);n=min(n,N-b);o[:,b:b+n]+=filt(y,25,1500)[:,:n]*g
put(G(70,17,.5,3.2,0,.03),.75);put(W(25,260,5,[(0,.2),(.12,1),(1.2,.5),(5,0)],0,.03),.55)
put(G(60,20,.3,2.2,0,5.9),.5);put(W(60,1400,3.2,[(0,0),(.12,1),(.9,.45),(3.2,0)],0,5.85,flut=.3,fhz=10),.34)
put(W(24,140,10,[(0,0),(2.5,.8),(7,1),(10,0)],0,16,flut=.45,fhz=7),.34);put(W(90,900,8.5,[(0,0),(3,.7),(6.5,1),(8.5,0)],0,17,flut=.6,fhz=13),.10);put(H(40,22,9,[(0,0),(3,.9),(9,0)],0,16.3,h=(1,.7,.5),hi=260),.24)
drag(8.5,9.5,16,.62,.85);put(G(55,20,.3,2,0,24.4),.4)
o=np.tanh(o*1.05);p=maximum_filter1d(np.abs(o).max(0),int(.01*FS));o*=gaussian_filter1d(np.minimum(1,.84/np.maximum(p,1e-6)),FS*.004);o[:,-int(.6*FS):]*=np.linspace(1,0,int(.6*FS))**2
sf.write(sys.argv[2],resample_poly(o.T,441,FS//100,axis=0),44100,format='MP3',subtype='MPEG_LAYER_III',bitrate_mode='CONSTANT',compression_level=.45)
