from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os

PORT = 9263
ROOT = Path(__file__).resolve().parent / "public"
os.chdir(ROOT)

class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        print("[Gwangju Cafe] " + (fmt % args))

url = f"http://localhost:{PORT}/#/home"
print(f"Gwangju Cafe running at {url}")
print("Gwangju Cafe is ready.")
ThreadingHTTPServer(("127.0.0.1", PORT), NoCacheHandler).serve_forever()
