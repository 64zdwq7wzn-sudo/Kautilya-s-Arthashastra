"""Extract verses from the SARIT TEI e-text of the Kautiliya Arthasastra (src/sarit.xml)
into src/sarit.json: {"KA b.c.v": IAST text}. Half-verses and verse lines are joined with " / ";
notes, labels and verse numbers are dropped. Reproduces the committed sarit.json byte for byte."""
import json, re, sys, os
from xml.etree import ElementTree as ET
HERE = os.path.dirname(os.path.abspath(__file__))
NS = '{http://www.tei-c.org/ns/1.0}'

def text_of(p):
    out = []
    def walk(el):
        if el.tag in (NS + 'note', NS + 'label'):
            if el.tail: out.append(el.tail)
            return
        if el.tag == NS + 'lb': out.append(' / ')
        if el.text: out.append(el.text)
        for c in el: walk(c)
        if el.tail and el is not p: out.append(el.tail)
    walk(p)
    return ' '.join(''.join(out).split())

def main(src, dst):
    root = ET.parse(src).getroot()
    verses, order = {}, []
    for p in root.iter():
        if p.tag not in (NS + 'p', NS + 'l'): continue
        lab = p.find(NS + 'label')
        if lab is None or not lab.text: continue
        m = re.match(r'KAZ(\d+)\.(\d+)\.(\d+)([a-z]*)\s*$', lab.text.strip())
        if not m: continue
        b, c, v, half = int(m[1]), int(m[2]), int(m[3]), m[4]
        t = text_of(p)
        t = re.sub(r'\s*\|\|?\s*\d+\s*\|\|?\s*$', '', t)   # verse number at the end
        t = re.sub(r'\s*\|\s*$', '', t)                    # closing danda
        key = f'KA {b}.{c}.{v}'
        if key in verses: verses[key] = verses[key] + ' / ' + t
        else: verses[key] = t; order.append(key)
    for k in verses: verses[k] = re.sub(r'\s+', ' ', verses[k]).strip()
    json.dump({k: verses[k] for k in order}, open(dst, 'w'), ensure_ascii=False, indent=0)
    print(len(verses), 'verses')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'sarit.xml'), sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'sarit.json'))
