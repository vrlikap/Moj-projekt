#!/usr/bin/env python3
"""Concatenate tools/src_parts -> build/app.js (order matters)."""
import os
ORDER = ['head.js', 'kit.js', 'beats.js', 'scenes.js', 'main.js']
os.makedirs('build', exist_ok=True)
src = '\n'.join(open(os.path.join('tools/src_parts', f)).read() for f in ORDER)
open('build/app.js', 'w').write('(() => {\n"use strict";\n' + src + '\n})();\n')
print('build/app.js', len(src) // 1024, 'KB')
