"""The roar and the two bursts of the flamethrower, mixed from two recordings of the Sonniss GDC 2026 bundle (burn.wav, whsh.wav: not in this repo, its licence forbids passing them on) and filtered noise. Run in their folder; needs numpy and ffmpeg."""
import numpy as np, subprocess
R=44100
def rd(f,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-af',af,'-ar',str(R),'-ac','2','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def wr(n,x): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','192k',n],input=x.astype(np.float32).tobytes())
rms=lambda x:np.sqrt((x**2).mean())
def noise(n,lo,hi,seed,tilt):
    g=np.random.default_rng(seed); X=np.fft.rfft(g.standard_normal((n,2)),axis=0); f=np.fft.rfftfreq(n,1/R); w=np.where((f>lo)&(f<hi),(np.maximum(f,30)/200)**-tilt,0); return np.fft.irfft(X*w[:,None],n,axis=0)
N=int(4*R)
# noise made by inverse FFT loops by itself; the recording is folded over its own end
b=rd('burn.wav',f'aresample={R},asetrate={R}*0.8,aresample={R},highpass=f=90'); F=int(.4*R); print(len(b)/R)
o=min(len(b)-N-F,int(1*R)); o=max(0,o); x=b[o:o+N].copy(); t=b[o+N:o+N+F]; w=np.linspace(0,1,len(t))[:,None]; x[:len(t)]=x[:len(t)]*np.sqrt(w)+t*np.sqrt(1-w)
lo=noise(N,45,900,1,.9); hi=noise(N,700,7500,2,.75); T=np.arange(N)/R; am=1+.22*np.sin(2*np.pi*T*7.75)*np.sin(2*np.pi*T*1.25)+.12*np.sin(2*np.pi*T*13.5)
y=x/rms(x)*.55+(lo/rms(lo)*.9+hi/rms(hi)*.5)*am[:,None]; y=np.tanh(y/rms(y)*.42)*.8; y*=.89/max(.89,abs(y).max()); y=y/rms(y)*.16
wr('g_flame_1.mp3',np.concatenate([y,y[:R//4]]))
h=rd('whsh.wav','highpass=f=70'); e=np.abs(h).max(1); i=np.argmax(e>.05*e.max()); h=h[i:]; print(len(h)/R, np.argmax(e)/R)
for k,p in ((1,1.0),(2,.87)):
    q=rd('whsh.wav',f'aresample={R},asetrate={R}*{p}*1.0,aresample={R},highpass=f=70'); e=np.abs(q).max(1); pk=np.argmax(e); s=max(0,pk-int(.12*R)); q=q[s:s+int(.95*R)]; n=len(q); T=np.arange(n)/R
    q=q/rms(q)*.13*np.minimum(1,T/.01)[:,None]*np.clip((n/R-T)/.45,0,1)[:,None]**1.5; z=noise(n,120,5000,10+k,.7); z=z/rms(z)*.07*np.minimum(1,T/.03)[:,None]*np.exp(-T*5)[:,None]
    q=q+z; q*=min(1,.85/abs(q).max()); wr(f'g_flame_on_{k}.mp3',q); print(k,n/R,rms(q),abs(q).max())
