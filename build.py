#!/usr/bin/env python3
"""Junta os arquivos de src/ num único index.html (pronto para o GitHub Pages)."""
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
parts = []
for f in sorted(glob.glob(os.path.join(src, '*.js'))):
    parts.append(f'// ---- {os.path.basename(f)} ----\n' + open(f, encoding='utf-8').read())
html = open(os.path.join(src, 'template.html'), encoding='utf-8').read()
import base64
font = base64.b64encode(open(os.path.join(src, 'vt323.woff2'), 'rb').read()).decode()
html = html.replace('/*__FONT__*/', font)
html = html.replace('/*__SCRIPTS__*/', '\n'.join(parts))
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html gerado:', len(html) // 1024, 'KB')
