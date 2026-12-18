#!/usr/bin/env python3
"""ed.py show NAME | set NAME KEY TEXT | add NAME KEY TEXT (for d lines: replaces all d with ／／-split TEXT)"""
import sys, glob, re
import os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '')
def find(name):
    for p in sorted(glob.glob(SRC + '*.txt')):
        s = open(p, encoding='utf-8').read()
        blocks = re.split(r'(?=^@ )', s, flags=re.M)
        for i, b in enumerate(blocks):
            if b.startswith('@ ') and b[2:].split('|')[0].strip() == name:
                return p, blocks, i
    raise SystemExit('not found: ' + name)
cmd, name = sys.argv[1], sys.argv[2]
p, blocks, i = find(name)
b = blocks[i]
if cmd == 'show':
    print(p.split('/')[-1]); print(b.rstrip()); sys.exit()
key, text = sys.argv[3], sys.argv[4]
lines = b.rstrip('\n').split('\n')
tail = b[len(b.rstrip('\n')):]
if key == 'd':
    new = [l for l in lines if not l.startswith('d ')]
    pos = next(j for j, l in enumerate(lines) if l.startswith('d '))
    new[pos:pos] = ['d ' + t for t in text.split('／／')]
    lines = new
elif key == 'pc':
    lines = [l for l in lines if not l.startswith('pc ')]
    if text:
        lines += ['pc ' + t for t in text.split('／／')]
elif key == 'o':
    lines = [l for l in lines if not l.startswith('o ')]
    if text and text != '-':
        pos = max(j for j, l in enumerate(lines) if l.startswith('d ')) + 1
        lines[pos:pos] = ['o ' + t for t in text.split('／／')]
elif key == 'hdr':  # replace header line
    lines[0] = '@ ' + text
else:
    idx = [j for j, l in enumerate(lines) if l.startswith(key + ' ')]
    if idx:
        if text == '-': del lines[idx[0]]
        else: lines[idx[0]] = key + ' ' + text
    elif text != '-':
        lines.append(key + ' ' + text)
blocks[i] = '\n'.join(lines) + (tail or '\n')
open(p, 'w', encoding='utf-8').write(''.join(blocks))
print('ok', name, key)
