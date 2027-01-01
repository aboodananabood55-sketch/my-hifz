#!/usr/bin/env python3
"""يبني ملف صفحات كل سورة من خط مجمع الملك فهد ونصه، ويتوقف إذا لم يتطابق أي شيء.
   الاستعمال: python3 tools/page_data.py 72        أو عدة سور: python3 tools/page_data.py 67 68 69
   يكتب data/NNN.pages.js وخطوط الصفحات في fonts/ .
   ما يتحقق منه: نص حفص كلمةً كلمة مع مصدر ثانٍ، ورموز كل آية مع تقطيع ثالث لها،
   وأسطر الصفحة من تخطيط طبعة ١٤٠٥ في مكتبة القرآن الشاملة مع عرض كل سطر في خط الصفحة."""
import sys, os, json, re, io, zipfile, sqlite3, urllib.request, urllib.parse
from fontTools.ttLib import TTFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = os.path.join(ROOT, '.cache'); os.makedirs(C, exist_ok=True)
G = 'https://raw.githubusercontent.com/'
Q = G + 'mustafa0x/qpc-fonts/f93bf5f3/'
def get(url, name):
    p = os.path.join(C, name)
    if not os.path.exists(p): urllib.request.urlretrieve(url, p)
    return p
glyph = [l.rstrip('\n').split(',', 1) for l in open(get(Q + 'mushaf.txt', 'mushaf.txt'), encoding='utf8') if ',' in l]
hafs = json.load(open(get(G + 'mustafa0x/qpc-fonts/master/' + urllib.parse.quote('text-mushafs/UthmanicHafs_V22/UthmanicHafs v22.json'), 'hafs.json'), encoding='utf-8-sig'))
info = json.load(open(get(G + 'fawazahmed0/quran-api/1/info.json', 'info.json'), encoding='utf8'))['chapters']
assert len(glyph) == len(hafs) == 6236, 'عدد الآيات'
# خطأ في الملف الأول: الآية ٣٥ من المطففين رموزها من خط الصفحة ٥٨٩ (كما في المصدرين الآخرين)، ومكتوب أنها في ٥٨٨
assert glyph[5882][0] in '588 589'.split() and glyph[5882][1] == '\ufb51\ufb52\ufb53\ufb54' and hafs[5882][1] == 5883; glyph[5882][0] = '589'
START = [0]
for c in info: START.append(START[-1] + len(c['verses']))
# تخطيط الأسطر (طبعة ١٤٠٥)
z = zipfile.ZipFile(get(G + 'blueheron786/quranic-universal-library-mushaf-layouts/5fe1704df9630ec9ed523c34a289ad920a99989e/qpc-v1-15-lines.db.zip', 'qul1405.zip'))
db = os.path.join(C, 'qul1405.db'); open(db, 'wb').write(z.read(next(n for n in z.namelist() if n.endswith('db'))))
LAY = {}
for p, n, t, a, b, s in sqlite3.connect(db).execute('select page_number,line_number,line_type,first_word_id,last_word_id,surah_number from pages order by 1,2'): LAY.setdefault(p, []).append((t, a, b, s))
# النص: مطابقة المصدرين بعد توحيد طريقة الترميز فقط
SUB = {'\u0657': '\u08f0', '\u065e': '\u08f1', '\u0656': '\u08f2', 'أ': 'ا\u0654', 'إ': 'ا\u0655', 'ئ': 'ي\u0654', 'ؤ': 'و\u0654', '\u200f': ''}
MARKS = '[\u06d6-\u06db]'
def norm(w):
    for a, b in SUB.items(): w = w.replace(a, b)
    return re.sub('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed\u08f0-\u08f2]+', lambda m: ''.join(sorted(m[0])), w)
join = lambda t: re.sub('۞ ', '۞', t)     # علامة الحزب جزء من الكلمة التي بعدها
def ayat(N):
    other = json.load(open(get(G + f'fawazahmed0/quran-api/1/editions/ara-quranuthmanihaf/{N}.json', f'o{N}.json'), encoding='utf8'))['chapter']
    count = len(info[N-1]['verses']); assert len(other) == count; A = []
    for i in range(count):
        k0 = START[N-1] + i; t = join(hafs[k0][0]).split(); o = join(re.sub('\u08f0 ا', '\u08f0ا', other[i]['text'])).split()
        assert [norm(x) for x in t] == [norm(x) for x in o], ('نص مختلف', N, i+1, t, o)
        g = glyph[k0][1]; p = int(glyph[k0][0]); k = []; j = 0
        size = [1 + bool(re.search(MARKS, w)) + ('۞' in w) + ('۩' in w) for w in t]
        if sum(size) != len(g) - 1: g, size = fused(N, i+1, len(t), g)
        for n in size: k.append(g[j:j+n]); j += n
        assert j == len(g) - 1, ('عدد الرموز', N, i+1, j, len(g))
        A.append((p, [dict(v=i+1, w=n+1, g=c, t=w) for n, (c, w) in enumerate(zip(k, t))] + [dict(v=i+1, w=0, g=g[-1], t='')]))
    return A
def third(p):
    return json.load(open(get(G + f'zonetecde/mushaf-layout/main/mushaf/page-{p:03d}.json', f'z{p}.json'), encoding='utf8'))['lines']
def words3(N, v, p):
    """تقطيع المصدر الثالث: الرموز لكل كلمة، والأخيرة معها رقم الآية"""
    return [w['qpcV1'].replace(' ', '') for q in (p-1, p, p+1) if 1 <= q <= 604 for l in third(q) for w in l.get('words', []) if re.fullmatch(f'{N}:{v}:\\d+', w['location'])]
def fused(N, v, n, g):
    """طبعة ١٤٠٥ تختلف عن النص في بعض علامات الوقف، فيؤخذ التقطيع من المصدر الثالث"""
    p = int(glyph[START[N-1]+v-1][0]); z = words3(N, v, p); s = ''.join(z); assert len(z) == n and g.startswith(s), ('تقطيع الرموز', N, v, z, g)
    font = TTFont(get(Q + f'mushaf-woff2/QCF_P{p:03d}.woff2', f'p{p}.woff2')); cm = font.getBestCmap()
    for c in g[len(s):]: assert font['glyf'][cm[ord(c)]].numberOfContours == 0, ('رمز زائد غير فارغ', N, v, hex(ord(c)))
    print('  علامة وقف تختلف بين الطبعتين أو رمز فارغ:', N, v); return s, [len(x) for x in z[:-1]] + [len(z[-1]) - 1]
ALL = {}
def surah(N):
    if N not in ALL: ALL[N] = ayat(N)
    return ALL[N]
def build(N):
    A = surah(N); pages = []
    for p in sorted({a[0] for a in A}):
        f = get(Q + f'mushaf-woff2/QCF_P{p:03d}.woff2', f'p{p}.woff2'); font = TTFont(f); cm = font.getBestCmap(); hm = font['hmtx']; em = font['head'].unitsPerEm
        items = []
        for M in range(1, 115):
            if START[M-1] <= max(i for i, l in enumerate(glyph) if int(l[0]) == p) and START[M] > min(i for i, l in enumerate(glyph) if int(l[0]) == p):
                items += [(M, x) for q, xs in surah(M) if q == p for x in xs]
        L = LAY[p]; base = min(a for t, a, b, s in L if t == 'ayah'); lines = []; wid = []; used = 0
        for t, a, b, s in L:
            if t == 'surah_name': lines.append(dict(h=int(s))); continue
            if t == 'basmallah': lines.append(dict(b=1)); continue
            assert a - base == used, ('ترتيب الأسطر', p, a, base, used)
            row = items[a-base:b-base+1]; used = b - base + 1; assert row, ('سطر فارغ', p)
            assert len({M for M, _ in row}) == 1, ('سورتان في سطر', p)
            lines.append([x if M == N else dict(s=M, **x) for M, x in row]); wid.append((len(row), sum(hm[cm[ord(c)]][0] for __, x in row for c in x['g']) / em))
        assert used == len(items), ('كلمات زائدة أو ناقصة', p, used, len(items))
        assert len(lines) == 15, ('عدد الأسطر', p, len(lines))
        full = sorted(w for _, w in wid)[len(wid)//2]; short = [round(w/full, 2) for _, w in wid if not .965 < w/full < 1.035]
        if short: print(f'  صفحة {p}: أسطر لا تملأ العرض {short}')
        assert all(x < 1 for x in short), ('سطر أعرض من الصفحة', p, short)
        pages.append(dict(p=p, em=round(max(w for _, w in wid), 3), lines=lines))
        open(os.path.join(ROOT, 'fonts', f'p{p}.woff2'), 'wb').write(open(f, 'rb').read())
    out = os.path.join(ROOT, 'data', f'{N:03d}.pages.js')
    open(out, 'w', encoding='utf8').write(f'HIFZ.pages({N},' + json.dumps(pages, ensure_ascii=False, separators=(',', ':')) + ');\n')
    print('تم', N, 'آيات', len(A), 'صفحات', [x['p'] for x in pages], os.path.getsize(out))
if __name__ == '__main__':
    for n in map(int, sys.argv[1:]): build(n)
