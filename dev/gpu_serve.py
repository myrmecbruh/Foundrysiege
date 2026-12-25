"""Times the game on a real graphics card: python dev/gpu_serve.py [game folder] [query, e.g. do=liquid,core] [result file]
Serves the game, opens /time (index.html with dev/gpu-time.js at its end) in a headless Edge or Chrome of its own, writes every result as a line, and stops when it is done."""
import http.server, os, subprocess, sys, tempfile, threading, time, shutil
root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.'); query = sys.argv[2] if len(sys.argv) > 2 else ''; out = sys.argv[3] if len(sys.argv) > 3 else None
os.chdir(root); done = threading.Event()
def say(s):
    print(s, flush=True)
    if out: open(out, 'a', encoding='utf8').write(s + '\n')
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def do_GET(self):
        if self.path.split('?')[0] != '/time': return super().do_GET()
        d = open('index.html', encoding='utf8').read().replace('</body>', ''.join('<script src="dev/%s"></script>' % f for f in os.environ.get('SCRIPTS', 'gpu-time.js').split(',')) + '</body>').encode()
        self.send_response(200); self.send_header('content-type', 'text/html'); self.send_header('content-length', str(len(d))); self.end_headers(); self.wfile.write(d)
    def do_POST(self):
        d = self.rfile.read(int(self.headers['content-length'])).decode(); say(d); self.send_response(200); self.send_header('content-length', '0'); self.end_headers()
        if '"done":1' in d: done.set()
    def log_message(self, *a): pass
H.extensions_map.update({'.js': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html'})
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
exe = next((p for p in [os.environ.get('BROWSER_EXE', ''), r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe', '/opt/pw-browsers/chromium'] if p and os.path.exists(p)), None)
prof = tempfile.mkdtemp(prefix='fs_time_')
p = subprocess.Popen([exe, '--headless=new', '--no-first-run', '--mute-audio', '--user-data-dir=' + prof, '--window-size=%s' % os.environ.get('SIZE', '2560,1440'), *(['--no-sandbox'] if os.name != 'nt' else []), 'http://127.0.0.1:%d/time?all&%s' % (srv.server_address[1], query)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
if not done.wait(float(os.environ.get('LIMIT', '900'))): say('{"err":"no end after the time limit"}')
p.terminate()
# on Windows the browser goes on without the process that started it: stop all that use this run's own profile, and nothing else
if os.name == 'nt': subprocess.run(['powershell', '-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='%s'\" | ?{$_.CommandLine -like '*%s*'} | %%{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}" % (os.path.basename(exe), os.path.basename(prof))])
time.sleep(2); shutil.rmtree(prof, ignore_errors=True); say('{"stopped":1}')
