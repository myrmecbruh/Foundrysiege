"""The Decoy's horn (two honks) and cymbals, made from nothing but sums of sines and filtered noise; writes snd/d_honk_<n>.mp3 and snd/d_clash_<n>.mp3. Needs numpy and ffmpeg. python sounds.py"""
import numpy as np, subprocess, os
R = 44100; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../snd/')
def wr(n, x): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', OUT+n], input=x.astype(np.float32).tobytes(), check=True)


def honk(f0, d, seed):      # a rubber-bulb horn: a reed's buzz that swells and sags, coloured by the bell
    g = np.random.default_rng(seed); n = int((d+.12)*R); t = np.arange(n)/R; f = f0*(1-.18*np.exp(-t*45)-.16*np.clip((t-d*.7)/(d*.5), 0, 1)**2)*(1+.012*np.sin(t*2*np.pi*31)); p = 2*np.pi*np.cumsum(f)/R
    x = sum(np.sin(k*p+k*k*.3)*(k**-.55)*np.exp(-((k*f0-1150)/1300)**2)+np.sin(k*p)*.25/k for k in range(1, 22)); b = np.convolve(g.standard_normal(n), np.ones(9)/9, 'same'); e = np.minimum(1, t/.012)*np.clip((d+.06-t)/.07, 0, 1); x = np.tanh((x+b*.35)*1.1)*e; return x


def clash(d, seed, top):      # two thin plates: many partials that do not fit together, the high ones die first
    g = np.random.default_rng(seed); n = int(d*R); t = np.arange(n)/R; fr = np.sort(g.uniform(330, top, 150)); x = sum(np.sin(2*np.pi*f*t+g.uniform(0, 6.28))*np.exp(-t*(1.6+f/1500))*(.5+g.random()) for f in fr)/12
    h = np.diff(g.standard_normal(n+1))*np.exp(-t*16)*.5; return np.tanh((x+h)*.9)*np.minimum(1, t/.0015)*np.clip((d-t)/.25, 0, 1)


lv = lambda x: x*.8/abs(x).max()
for i, (a, b) in enumerate(((262, 208), (294, 220)), 1): gap = np.zeros(int(.05*R)); wr(f'd_honk_{i}.mp3', lv(np.concatenate([honk(a, .16, i), gap, honk(b, .34, i+9)])))
for i in (1, 2, 3): wr(f'd_clash_{i}.mp3', lv(clash(1.0, 20+i, 9000+900*i)))
