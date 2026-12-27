"""The plain worn steel of the new parts: a seamless procedural tile. Scratches only in the bump, as the user wants."""
import numpy as np, sys
from PIL import Image
N = 512; r = np.random.default_rng(4); fx = np.fft.fftfreq(N)[:, None]*N; fy = np.fft.fftfreq(N)[None]*N; f = np.hypot(fx, fy)
def noise(p, lo=1): s = np.fft.fft2(r.normal(size=(N, N)))*np.where(f > lo, 1/np.maximum(f, 1)**p, 0); a = np.real(np.fft.ifft2(s)); return (a-a.mean())/a.std()
a, b, c = noise(1.6, 2), noise(1.0, 8), noise(.4, 30); h = a*.5+b*.35
yy, xx = np.mgrid[0:N, 0:N]
for _ in range(150):
    t = r.uniform(0, np.pi); x, y = r.uniform(0, N, 2); dx = (xx-x+N/2) % N-N/2; dy = (yy-y+N/2) % N-N/2; u = dx*np.cos(t)+dy*np.sin(t); v = -dx*np.sin(t)+dy*np.cos(t); h -= r.uniform(.4, 1.6)*np.exp(-(v/.9)**2)*(np.abs(u) < r.uniform(8, 60))
gx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*.22; gy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*.22; k = 1/np.sqrt(1+gx**2+gy**2)
u8 = lambda x: np.clip(x*255, 0, 255).astype(np.uint8); O = sys.argv[1]
col = np.clip(.80+.05*a+.03*b+.02*c, 0, 1); Image.fromarray(u8(np.stack([col, col, col*1.0], 2))).save(O+'/steel_c.jpg', quality=88)
Image.fromarray(u8(np.stack([.5-gx*k*.5, .5+gy*k*.5, np.clip(.40+.05*a+.05*b, 0, 1)], 2))).save(O+'/steel_n.jpg', quality=88)
Image.fromarray(u8(np.stack([np.full((N, N), .82), np.zeros((N, N)), np.ones((N, N))], 2))).save(O+'/steel_m.jpg', quality=88)
