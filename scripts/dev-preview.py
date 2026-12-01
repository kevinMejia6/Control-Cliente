#!/usr/bin/env python3
"""Local-only preview. No Firebase SDK/config, sign-in, install code or service worker."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
class Preview(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def do_GET(self):
        path=self.path.split('?')[0]
        if path in ('/','/index.html'):
            html=(ROOT/'index.html').read_text()
            html=re.sub(r'<script src="docs/(?:cloud-core|firebase-config|cloud|install|user-menu)\.js[^\"]*"[^>]*></script>','',html)
            html=re.sub(r'<link rel="manifest"[^>]*>','',html)
            html=html.replace('<script src="docs/report-core.js">','<script src="dev/demo.js"></script><script src="docs/report-core.js">')
            html=html.replace('</head>','<style>.dev-preview-banner{position:sticky;top:0;z-index:300;display:flex;align-items:center;justify-content:center;gap:14px;background:#493373;color:#fff;font:13px Inter,sans-serif;padding:9px 16px}.dev-preview-banner strong{font-size:11px;letter-spacing:1px}.dev-preview-banner button{font:inherit;color:#fff;text-decoration:underline;background:transparent;cursor:pointer}.dev-preview-banner+*{margin-top:0}#sidebar{top:36px;height:calc(100dvh - 36px)}.app{min-height:calc(100dvh - 36px)}@media(max-width:600px){.dev-preview-banner{font-size:11px;gap:10px}.dev-preview-banner span{display:none}}</style></head>')
            content=html.encode();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(content)));self.end_headers();self.wfile.write(content)
        elif path.startswith(('/docs/cloud','/docs/firebase','/docs/install','/sw.js')):
            self.send_error(404,'Not available in development preview')
        else:super().do_GET()
if __name__=='__main__':
    print('Desarrollo local: http://127.0.0.1:4182/#/reporte',flush=True)
    ThreadingHTTPServer(('127.0.0.1',4182),Preview).serve_forever()
