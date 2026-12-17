"""Merge the pilot data with the new content, validate every citation, write data.json."""
import json, re, sys, copy, importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

NV = load('new_verses'); CF = load('content_frauds'); CT = load('content_terms'); CC = load('content_chapters')
orig = json.load(open(os.path.join(HERE, '..', 'orig', 'data.json')))
sarit = json.load(open(os.path.join(HERE, 'sarit.json')))
D = copy.deepcopy(orig)
errors, warns = [], []

# ---------- Sanskrit clean-up ----------
def clean_sa(s):
    s = s.replace('puruWa', 'puruṣa').replace('W', 'ṣ')
    s = s.replace('madhu7', 'madhu').replace('āakaraṃ', 'ākaraṃ')
    return s
for v in D['verses']:
    v['sa'] = clean_sa(v['sa'])

# ---------- New verses ----------
def sa_for(vid):
    m = re.match(r'KA (\d+)\.(\d+)\.(\d+)(?:-(\d+))?$', vid)
    b, c, a, z = m.groups(); a = int(a); z = int(z) if z else a
    parts = []
    for i in range(a, z + 1):
        k = f'KA {b}.{c}.{i}'
        if k not in sarit: errors.append(f'no Sanskrit for {k}')
        else: parts.append(sarit[k])
    s = clean_sa(' / '.join(parts))
    for old, new in SA_FIX.get(vid, []):
        if old not in s: errors.append(f'{vid}: correction target {old!r} not found')
        s = s.replace(old, new)
    return s
# Slips in the e-text, corrected against Kangle's printed Part I (1960), pp. 46-58.
# See docs/SOURCES.md, "Corrections to the e-text".
SA_FIX = {
    'KA 2.10.42': [('pareṣu caiva', 'pureṣu caiva'), ('nṛpter', 'nṛpater')],
    'KA 2.10.62': [('varga.karaṇaṃ ca-avarga', 'varga.karaṇaṃ varge ca-avarga')],
    'KA 2.11.1': [('phalguṃ', 'phalgu')],
    'KA 2.11.33': [('saṃsthānavān achaḥ', 'saṃsthānavān acchaḥ')],
    'KA 2.11.35': [('śśukti', 'śukti')],
    'KA 2.11.41': [('nirāśri', 'niraśri')],
    'KA 2.11.60': [('asampluta.dhūmaṃ vimarda', 'asampluta.dhūmaṃ sama.gandhaṃ vimarda')],
    'KA 2.12.1': [('abhuta.pūrvaṃ', 'abhūta.pūrvaṃ')],
    'KA 2.12.26': [('aṣṭa.bhāgikam, śatam', 'aṣṭa.bhāgikaṃ śatam')],
    'KA 2.12.32': [('aniṣṛṣṭa', 'anisṛṣṭa')],
    'KA 2.12.37': [('ākara.prabhaḥ', 'ākara.prabhavaḥ')],
}
for vid, x in NV.V.items():
    ch = int(vid.split('.')[1])
    rec = dict(id=vid, ch=ch, sa=sa_for(vid), kangle=x['kangle'])
    if x['sham']: rec['sham'] = x['sham']; rec['shamRef'] = f"Shamasastry 1915, Book II, Chapter {['','','','','','V','VI','VII','VIII','IX','X','XI','XII'][ch]}"
    if x['diff']: rec['diff'] = x['diff']
    if x['var']: rec['var'] = x['var']
    D['verses'].append(rec)
    words = len([w for w in re.split(r'\s+', x['kangle'].replace('...', ' ')) if w])
    if words > 40: warns.append(f'{vid} Kangle quote is {words} words')
VID = {v['id'] for v in D['verses']}
def keyv(vid):
    p = re.match(r'KA (\d+)\.(\d+)\.(\d+)', vid).groups(); return tuple(map(int, p))
D['verses'].sort(key=lambda v: keyv(v['id']))

# ---------- Pronunciation ----------
VOW = ['ai', 'au', 'ā', 'ī', 'ū', 'ṝ', 'ṛ', 'ḷ', 'a', 'i', 'u', 'e', 'o']
CON = ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh', 'k', 'g', 'ṅ', 'c', 'j', 'ñ', 'ṭ', 'ḍ', 'ṇ', 't', 'd', 'n', 'p', 'b', 'm', 'y', 'r', 'l', 'v', 'ś', 'ṣ', 's', 'h', 'ṃ', 'ḥ']
VMAP = {'a': 'a', 'ā': 'aa', 'i': 'i', 'ī': 'ee', 'u': 'u', 'ū': 'oo', 'ṛ': 'ri', 'ṝ': 'ree', 'ḷ': 'lri', 'e': 'ay', 'o': 'oh', 'ai': 'ai', 'au': 'ow'}
CMAP = {'ṅ': 'ng', 'c': 'ch', 'ch': 'chh', 'ñ': 'ny', 'ṭ': 't', 'ṭh': 'th', 'ḍ': 'd', 'ḍh': 'dh', 'ṇ': 'n', 'ś': 'sh', 'ṣ': 'sh', 'ṃ': 'm', 'ḥ': 'h'}
def tokens(w):
    w = w.lower().replace("'", '').replace('-', '').replace('.', '').replace(' ', '')
    out, i = [], 0
    while i < len(w):
        for t in VOW + CON:
            if w.startswith(t, i): out.append(t); i += len(t); break
        else: raise ValueError(f'cannot tokenise {w!r} at {w[i:]!r}')
    return out
def pron(iast):
    words = []
    for w in iast.split():
        T = tokens(w); vi = [i for i, t in enumerate(T) if t in VOW]
        if not vi: words.append(w); continue
        sylls, start = [], 0
        for k, v in enumerate(vi):
            nxt = vi[k + 1] if k + 1 < len(vi) else None
            if nxt is None: end = len(T)
            else:
                cl = nxt - v - 1
                end = v + 1 if cl <= 1 else v + 2
                if cl == 2 and T[v + 2] == 'r' and T[v + 1] not in ('ṃ', 'ḥ', 'r'): end = v + 1
                # anusvara / visarga stay in the coda
                while end < nxt and T[end] in ('ṃ', 'ḥ'): end += 1
            sylls.append(T[start:end]); start = end
        words.append('-'.join(''.join(VMAP.get(t) or CMAP.get(t, t) for t in s) for s in sylls))
    return ' '.join(words).replace('oh-h', 'o-h').replace('ay-y', 'e-y')

# ---------- Terms ----------
for t in D['terms']:
    en, cat, sig = CT.EXIST[t['id']]
    t.update(en=en, cat=cat, sig=sig)
for row in CT.NEW:
    tid, deva, iast, en, cat, d, sig, modern, verses, rel = row
    D['terms'].append(dict(id=tid, iast=iast, deva=deva, en=en, cat=cat, **{'def': d}, sig=sig, modern=modern, verses=verses, related=rel))
TID = {t['id'] for t in D['terms']}
if len(TID) != len(D['terms']): errors.append('duplicate term ids')
for t in D['terms']:
    t['pron'] = pron(t['iast'])
    t['ch'] = sorted({int(v.split('.')[1]) for v in t['verses']})
    t['related'] = [r for r in t.get('related', []) if r in TID and r != t['id']]
# related by shared verse where none given
for t in D['terms']:
    if len(t['related']) < 2:
        share = [u['id'] for u in D['terms'] if u['id'] != t['id'] and set(u['verses']) & set(t['verses']) and u['id'] not in t['related']]
        t['related'] = (t['related'] + share)[:4]
D['terms'].sort(key=lambda t: t['iast'].lower())

# ---------- Roles ----------
rid = {r['id']: r for r in D['roles']}
rid['rupadarshaka']['ch'] = [5, 12]
rid['rupadarshaka']['duties'].append(dict(text='Fixes the currency for trade and for receipts into the treasury, with its fees', verses=['KA 2.12.25', 'KA 2.12.26']))
rid['raja']['ch'] = [7, 8, 9, 10]
rid['raja']['duties'] += [dict(text="Has officers' work inspected constantly; treated here as the 'he' of Ch. IX", verses=['KA 2.9.2'], reading=True),
                          dict(text='Gives the command that the scribe writes down', verses=['KA 2.10.4'])]
D['roles'] += CC.ROLES
RID = {r['id'] for r in D['roles']}

D['records'] += CC.RECORDS
D['processes'] += CC.PROCESSES
D['rules'] += [dict(id=a, ch=b, type=c, statement=d, verses=e) for a, b, c, d, e in CC.RULES]

# ---------- Controls ----------
D['controls'] += CC.CONTROLS
for c in D['controls']:
    c.update(CF.C[c['id']])
    c['ch'] = keyv(c['verses'][0])[1]

# ---------- Frauds ----------
STAGES = ['collected', 'stored', 'recorded', 'reviewed']
for f in D['frauds']:
    f.update(CF.F[f['n']])
    f['iast'] = f['iast']
D['risks'] = CF.RISKS
for f in D['frauds']:
    if f['risk'] not in CF.RISKS: errors.append(f"fraud {f['n']} bad risk")
    cov = [c['id'] for c in D['controls'] if f['n'] in c['catches'] and STAGES.index(c['stage']) >= STAGES.index(f['stage'])]
    pilot = [c for c in cov if int(c[2:]) <= 20]
    for cid in re.findall(r'C-\d\d', f['hist']):
        if cid not in [c['id'] for c in D['controls']]: errors.append(f"fraud {f['n']} hist cites unknown {cid}")

# ---------- Trail ----------
TR = {
 'collected': dict(account="The Administrator must raise income, cut expenditure and remedy the reverse; the estimate is the yardstick for what should have come in.", accountV=['KA 2.6.28', 'KA 2.6.14'],
      also=[dict(ch=12, text='Before collection there is a source. Mines feed the treasury, and Ch. XII collects ten heads of income from them.', verses=['KA 2.12.37', 'KA 2.12.35-36'])]),
 'stored': dict(account="The Director of Stores must answer for receipts, expenditure and balance even a hundred years back; fraud at receipt is punished by the value of the goods.", accountV=['KA 2.5.22', 'KA 2.5.9'],
      also=[dict(ch=11, text='Precious articles are received by the Superintendent of the Treasury, presiding over bureaus of experts.', verses=['KA 2.11.1'])]),
 'recorded': dict(account="Officers bring sealed books and balances and are kept apart; a gap between balance and books is charged to the superintendent.", accountV=['KA 2.7.17', 'KA 2.7.19'],
      also=[dict(ch=10, text="Orders that move money are written by a qualified scribe; an accounts officer who alters income or expenditure against the writ is fined.", verses=['KA 2.10.3', 'KA 2.7.34']),
            dict(ch=9, text='Each department head reports income and expenditure in detail and in aggregate.', verses=['KA 2.9.19'])]),
 'reviewed': dict(account="Each person in the chain is questioned alone; a false answer is itself punished.", accountV=['KA 2.8.22', 'KA 2.8.23'],
      also=[dict(ch=9, text="Ch. IX adds constant inspection, spies and rotation: officers are moved so that they cannot keep consuming.", verses=['KA 2.9.4', 'KA 2.9.12', 'KA 2.9.31'])]),
}
for st in D['trail']:
    st.update(TR[st['stage']])

D['chapters'] = CC.CHAPTERS
D['tools'] = dict(exam=CC.EXAM, decrees=CC.DECREES, excellences=CC.EXCELLENCES, defects=CC.DEFECTS, mineHeads=CC.MINE_HEADS)
D['sources']['counts'].update({'9': 36, '10': 63, '11': 119, '12': 37})
D['sources']['kangle']['pages'] = 'Chapters V-XII: pp. 82-126 (1963)'
D['sources']['sanskrit']['checkedAgainst'] = 'Kangle Part I, 1st ed., Bombay 1960 (scan, pages 40-58)'

# ---------- Citation check ----------
def walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('verses', 'accountV') and isinstance(v, list) and path != '':
                for vid in v:
                    if vid not in VID: errors.append(f'{path}.{k}: unknown verse {vid}')
            elif k in ('goodV', 'badV') and v and v not in VID: errors.append(f'{path}.{k}: unknown verse {v}')
            walk(v, path + '.' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, (list, tuple)) and len(v) >= 3 and isinstance(v[2], str) and v[2].startswith('KA ') and v[2] not in VID:
                errors.append(f'{path}[{i}] unknown verse {v[2]}')
            if isinstance(v, (list, tuple)) and len(v) >= 4 and isinstance(v[3], str) and v[3].startswith('KA ') and v[3] not in VID:
                errors.append(f'{path}[{i}] unknown verse {v[3]}')
            walk(v, f'{path}[{i}]')
    elif isinstance(o, str):
        for m in re.finditer(r'KA (\d)\.(\d+)\.(\d+)', o):
            vid = m.group(0)
            if vid not in VID and not any(x['id'].startswith(vid + '-') for x in D['verses']):
                warns.append(f'prose cites {vid} not in verse file ({path})')
walk(D)
for r in D['roles']:
    if r.get('term') and r['term'] not in TID: errors.append(f"role {r['id']} term {r['term']}")
for p in D['processes']:
    for s in p['steps']:
        if s['role'] not in RID: errors.append(f"{p['id']} step {s['n']} role {s['role']}")
for c in D['controls']:
    if c['owner'] not in RID: errors.append(f"{c['id']} owner {c['owner']}")
if len(D['frauds']) != 40 or [f['n'] for f in D['frauds']] != list(range(1, 41)): errors.append('fraud list broken')
# Uniqueness of modern comparisons
mods = [f['modern'] for f in D['frauds']]
if len(set(mods)) != 40: errors.append('modern comparisons not unique')

for w in warns: print('WARN', w)
for e in errors: print('ERROR', e)
json.dump(D, open(os.path.join(HERE, 'data.json'), 'w'), ensure_ascii=False, indent=1)
print('verses', len(D['verses']), 'terms', len(D['terms']), 'roles', len(D['roles']), 'rules', len(D['rules']), 'controls', len(D['controls']), 'processes', len(D['processes']))
sys.exit(1 if errors else 0)
