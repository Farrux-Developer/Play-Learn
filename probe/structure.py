# Where the language links sit in a page's HTML, and whether they arrived in the first pass.
import re, sys
h = open(sys.argv[1], encoding="utf-8").read()
print("len", len(h))
for m in re.finditer(r'role="group"', h):
    print(m.start(), repr(h[max(0, m.start() - 200):m.start() + 700]))
print("templates", re.findall(r'<template id="[^"]*"', h)[:10])
print("hidden", re.findall(r'<div hidden[^>]*>', h)[:10])
print("reveals", re.findall(r'\$R[CSX]\("[^)]*\)', h)[:10])
