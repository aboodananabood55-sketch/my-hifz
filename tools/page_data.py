#!/usr/bin/env python3
"""يبني ملف صفحات السورة من خط مجمع الملك فهد ونصه، ويتوقف إذا لم يتطابق أي شيء.
   الاستعمال: python3 tools/page_data.py 72
   يكتب data/NNN.pages.js وخطوط الصفحات في fonts/ ."""
import sys, os, json, re, functools, urllib.request, urllib.parse
from fontTools.ttLib import TTFont
N = int(sys.argv[1]); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = os.path.join(ROOT, '.cache'); os.makedirs(C, exist_ok=True)
G = 'https://raw.githubusercontent.com/'
Q = G + 'mustafa0x/qpc-fonts/f93bf5f3/'
def get(url, name):
    p = os.path.join(C, name)
    if not os.path.exists(p): urllib.request.urlretrieve(url, p)
    return p
glyph = [l.rstrip('\n').split(',', 1) for l in open(get(Q + 'mushaf.txt', 'mushaf.txt'), encoding='utf8') if ',' in l]
hafs = json.load(open(get(G + 'mustafa0x/qpc-fonts/master/' + urllib.parse.quote('text-mushafs/UthmanicHafs_V22/UthmanicHafs v22.json'), 'hafs.json'), encoding='utf-8-sig'))
other = json.load(open(get(G + f'fawazahmed0/quran-api/1/editions/ara-quranuthmanihaf/{N}.json', f'o{N}.json'), encoding='utf8'))['chapter']
info = json.load(open(get(G + 'fawazahmed0/quran-api/1/info.json', 'info.json'), encoding='utf8'))['chapters']
start = sum(len(c['verses']) for c in info[:N-1]); count = len(info[N-1]['verses'])
assert len(glyph) == len(hafs) == 6236, 'عدد الآيات'
# النص: مطابقة المصدرين بعد توحيد طريقة الترميز فقط
SUB = {'\u0657': '\u08f0', '\u065e': '\u08f1', '\u0656': '\u08f2', 'أ': 'ا\u0654', 'إ': 'ا\u0655', 'ئ': 'ي\u0654', 'ؤ': 'و\u0654'}
def norm(w):
    for a, b in SUB.items(): w = w.replace(a, b)
    return re.sub('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2]+', lambda m: ''.join(sorted(m[0])), w)
A = []
for i in range(count):
    t = hafs[start+i][0].split(); o = re.sub('\u08f0 ا', '\u08f0ا', other[i]['text']).split()
    assert [norm(x) for x in t] == [norm(x) for x in o], ('نص مختلف', i+1, t, o)
    g = list(glyph[start+i][1]); k = []; j = 0
    for w in t:
        n = 1 + bool(re.search('[\u06d6-\u06db]', w)); k.append(''.join(g[j:j+n])); j += n
    assert j == len(g) - 1, ('عدد الرموز', i+1, j, len(g))
    A.append((int(glyph[start+i][0]), [dict(v=i+1, w=n+1, g=c, t=w) for n, (c, w) in enumerate(zip(k, t))] + [dict(v=i+1, w=0, g=g[-1], t='')]))
pages = []
for p in sorted({a[0] for a in A}):
    f = get(Q + f'mushaf-woff2/QCF_P{p:03d}.woff2', f'p{p}.woff2'); font = TTFont(f); cm = font.getBestCmap(); hm = font['hmtx']; em = font['head'].unitsPerEm
    allv = [(i, l[1]) for i, l in enumerate(glyph) if int(l[0]) == p]
    items = []   # كل ما في الصفحة، حتى لو من سورة أخرى
    for i, g in allv:
        if start <= i < start+count: items += [(x, x['g']) for x in A[i-start][1]]
        else: items += [(dict(v=0, w=0, g=c, t=''), c) for c in g]
    heads = sum(1 for i, _ in allv if i in {sum(len(c['verses']) for c in info[:s]) for s in range(114)})
    n = 15 - 2*heads + (1 if N == 9 and heads else 0)
    W = [sum(hm[cm[ord(c)]][0] for c in g) for _, g in items]; P = [0]
    for w in W: P.append(P[-1] + w)
    avg = P[-1] / n
    @functools.lru_cache(None)
    def F(i, k):
        if k == 0: return (0, ()) if i == 0 else (1e18, ())
        return min(((F(j, k-1)[0] + (P[i]-P[j]-avg)**2, F(j, k-1)[1] + (i,)) for j in range(max(0, i-25), i)), default=(1e18, ()))
    b = (0,) + F(len(W), n)[1]; wid = [P[y]-P[x] for x, y in zip(b, b[1:])]
    if heads < 2: assert max(wid)/min(wid) < 1.03, ('أسطر غير متساوية، راجعها يدويًا', p, wid)
    pages.append(dict(p=p, em=round(max(wid)/em, 3), lines=[[x for x, _ in items[x0:x1]] for x0, x1 in zip(b, b[1:])]))
    open(os.path.join(ROOT, 'fonts', f'p{p}.woff2'), 'wb').write(open(f, 'rb').read())
out = os.path.join(ROOT, 'data', f'{N:03d}.pages.js')
open(out, 'w', encoding='utf8').write(f'HIFZ.pages({N},' + json.dumps(pages, ensure_ascii=False, separators=(',', ':')) + ');\n')
print('تم', N, 'آيات', count, 'صفحات', [(x['p'], len(x['lines'])) for x in pages], os.path.getsize(out))
