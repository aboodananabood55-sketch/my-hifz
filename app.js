{
let N=72,S=null,T={},W=[];const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),DAY=864e5;
const day=t=>{try{return new Date(t).toLocaleDateString('ar-JO',{day:'numeric',month:'long'}).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}catch(e){return''}};
const TY={forget:'نسيت',swap:'بدّلت كلمة',sim:'متشابه',har:'حركة',let:'حرف',add:'زدت شيئًا',stop:'وقف',taj:'تجويد',oth:'غير ذلك'};
const MARK={'\u064e':'فتحة','\u064f':'ضمة','\u0650':'كسرة','\u0651':'شدة','\u06e1':'سكون','\u0652':'ألف لا تُنطق','\u064b':'تنوين فتح','\u0657':'تنوين فتح','\u064c':'تنوين ضم','\u065e':'تنوين ضم','\u064d':'تنوين كسر','\u0656':'تنوين كسر','\u0670':'ألف خنجرية','\u0653':'مد','\u06e5':'صلة بواو','\u06e6':'صلة بياء','\u06e2':'ميم صغيرة','\u06ed':'ميم صغيرة','\u0654':'همزة'};
const PEN={r:'أحمر',b:'أزرق',g:'أخضر',p:'رصاص'},segOf=v=>v?S.segs.findIndex(g=>v>=g.a&&v<=g.b):-9;
/* ---------- المصحف المفتوح ----------
   U.bk رقم الصفحة اليمنى (الفردية) من الصفحتين المعروضتين، واليسرى U.bk+1. الصفحة المقابلة قد تكون من سورة أخرى، فتُحمَّل صفحاتها (HIFZ.pageOf). */
const sprd=p=>p%2?p:p-1;
const facing=n=>Promise.all([...new Set(HIFZ.S[n].pages.map(p=>p.p%2?p.p+1:p.p-1))].map(p=>{const s=HIFZ.pageOf[p]?.[0];return!s||HIFZ.S[s]?.pages?0:HIFZ.js('data/'+String(s).padStart(3,'0')+'.pages.js').catch(()=>{})}));
function pageAt(p){const o=S.pages.find(x=>x.p===p);if(o)return o;const s=HIFZ.pageOf[p]?.[0],q=s&&HIFZ.S[s]?.pages?.find(x=>x.p===p);return q&&{...q,own:s,lines:q.lines.map(l=>Array.isArray(l)?l.map(x=>x.s?x:{...x,s}):l)}}
/* السورة المفتوحة */
/* سطر الصفحة: {h} اسم سورة، أو {b} بسملة، أو كلمات. والكلمة التي فيها s من سورة مجاورة في الصفحة نفسها. */
const wordsOf=p=>p.lines.flatMap(l=>Array.isArray(l)?l:[]);
function use(n){N=n;S=HIFZ.S[N];T={};W=[];for(const p of S.pages)for(const x of wordsOf(p))if(x.w){T[(x.s?x.s+'.':'')+x.v+'.'+x.w]=x.t;if(!x.s)W.push(x)}}
/* بيانات السورة تُحمَّل عند فتحها فقط */
let turnId=0;
function turn(n,then,bk){if(!HIFZ.list[n])n=72;const id=++turnId;if(!S)$('#app').innerHTML='<p class="mu" style="padding:30px 0">جارٍ فتح السورة…</p>';
 return HIFZ.load(n).then(()=>facing(n)).then(()=>{if(id!==turnId)return;const same=S&&N===n,P=HIFZ.S[n].pages;U.n=n;if(!(bk&&P.some(p=>sprd(p.p)===bk))&&!(same&&then))bk=sprd(P[0].p);if(bk&&U.bk!==bk){U.bk=bk;if(same)draw()}if(!same){lisStop();if(U.mode==='listen'&&!HIFZ.audio[n])U.mode='read';U.seg=-1;shown.clear();lastW=null;sh=null;sel=null;use(n);sheet();draw();home()}then?.()}).catch(()=>{if(id!==turnId)return;toast('تعذّر فتح السورة. تحقق من الاتصال ثم أعد المحاولة.');if(S)draw();else $('#app').innerHTML='<p style="padding:30px 0"><button class="btn pri" data-re>أعد المحاولة</button></p>'})}
const last=v=>W.filter(x=>x.v===v).length,rng=e=>{const o=[];for(let i=e.w;i<=(e.w2||e.w);i++)o.push(T[(e.s&&e.s!==N?e.s+'.':'')+e.v+'.'+i]||'');return o};
/* الحرف مع كل ما فوقه وتحته */
const letters=t=>t.replace(/[\u06d6-\u06db]/g,'').match(/[^\u064b-\u065f\u0670\u06d6-\u06ed][\u064b-\u065f\u0670\u06d6-\u06ed]*/g)||[];
const redWord=e=>{const r=rng(e);if(e.l==null||e.l<0||r.length>1)return esc(r.join(' '));return letters(r[0]).map((c,i)=>i===e.l?`<span>${esc(c)}</span>`:esc(c)).join('')};
let U={n:72,tab:'mushaf',seg:-1,mode:'read',col:1,sim:0,er:1,mk:1,mg:1,first:0,zf:1};try{Object.assign(U,JSON.parse(localStorage.getItem('hifz-ui')||'{}'))}catch(e){}
U.mode='read';delete U.z;if(!(U.zf>=.5&&U.zf<=6))U.zf=1;const h=location.hash.slice(1);if(['mushaf','story','plan','errors'].includes(h))U.tab=h;
const keepU=()=>{try{localStorage.setItem('hifz-ui',JSON.stringify(U))}catch(e){}};
let sel=null,shown=new Set(),sh=null,lastW=null;
const errs=()=>Store.all('err',N),act=()=>errs().filter(e=>!e.ok),inSeg=(e,i)=>i<0||segOf(e.v)===i;
const level=i=>{const n=act().filter(e=>segOf(e.v)===i).length;return Math.min(5,S.segs[i].lv+(n>=5?2:n>=2?1:0))},dots=n=>`<span class="dots" aria-label="${ar(n)} من ٥">${'●'.repeat(n)}${'○'.repeat(5-n)}</span>`;
/* ---------- المصحف ---------- */
function pageHTML(P){
 const near=[...new Set(wordsOf(P).map(x=>x.s||N))],E=near.flatMap(s=>Store.all('err',s)),M=near.flatMap(s=>Store.all('mk',s)),simW=new Set();if(U.sim)for(const s of S.sims)for(const[v,a,b]of s.r)for(let i=a;i<=b;i++)simW.add(v+'.'+i);
 const at=(L,x)=>L.filter(e=>e.s===(x.s||N)&&e.v===x.v&&x.w>=e.w&&x.w<=(e.w2||e.w));
 const word=x=>{const s=x.s?-1:segOf(x.v),k=(x.s?x.s+'.':'')+x.v+'.'+x.w,c=['w'],end=!x.w;if(end)c.push('end');else{if(simW.has(k))c.push('sim');if(!x.s&&U.mode==='test'&&(U.seg<0||s===U.seg)&&!shown.has(k)&&!(U.first&&x.w===1))c.push('hid')}
  if(U.seg>=0&&s!==U.seg)c.push('dim');let d='';
  if(!end){for(const e of at(E,x)){const k=e.ok?'--pg':'--pr';if(e.l>=0&&!e.w2){const n=letters(x.t).length,below=/[\u0650\u0656\u064d]/.test(e.m||''),z=e.m?'.6em':'.95em';d+=`<s class="er" style="--k:var(${k});width:${z};height:${z};right:calc(${((e.l+.5)/n*100).toFixed(1)}% - ${e.m?'.3em':'.47em'});top:${e.m?(below?'1.15em':'.15em'):'.47em'}"></s>`}else d+=`<u class="er" style="--k:var(${k})"></u>`}
   for(const m of at(M,x)){d+=m.sh==='o'?`<s class="mk all" style="--k:var(--p${m.c})"></s>`:`<u class="mk" style="--k:var(--p${m.c})"></u>`;if(m.num&&x.w===m.w)d+=`<em class="mk" style="--k:var(--p${m.c})">${ar(m.num)}</em>`}}
  return`<span class="${c.join(' ')}" ${end?'':`data-w="${k}" role="button" aria-label="${esc(x.t)}"`} style="${U.col&&s>=0?`--c:var(--s${s})`:''}"><i>${x.g}</i>${d}</span>`};
 const R=P.p%2,line=l=>l.h?`<div class="sn">${HIFZ.list[l.h]}</div>`:l.b?'<div class="bs">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>':`<div class="ln" style="font-family:P${P.p}">${l.map(word).join('')}</div>`;
 return`<section class="leaf ${R?'R':'L'} ${U.mg&&!tight?'':'nomg'}" data-p="${P.p}"><style>@font-face{font-family:P${P.p};src:url(fonts/p${P.p}.woff2);font-display:block}</style>
 <div class="pg"><div class="pin"><div class="ptop"><span>الجزء ${ar(P.own?(P.own>=78?30:29):S.juz)}</span><span>سورة ${P.own?NM[P.own-1]:S.name}</span></div><div class="lines" style="--em:${Math.max(14.35,P.em+.11).toFixed(3)}">${P.lines.map(line).join('')}</div></div><div class="no"><b>${ar(P.p)}</b></div></div>
 <div class="mg" title="اضغط على سطر فارغ لتكتب ملاحظة"></div><div class="ft"></div><svg aria-hidden="true"></svg></section>`}
const what=e=>e.m?MARK[e.m]:e.l>=0?'حرف':TY[e.t]||'خطأ';
const noteHTML=e=>e.k==='free'?`<q>${esc(e.n)}</q>`:`<b>${redWord(e)}</b>${e.n?`<q>${esc(e.n)}</q>`:` <small>${what(e)}</small>`}${e.d&&e.d.length>1?` <small>×${ar(e.d.length)}</small>`:''}`;
/* الملاحظات بجانب سطرها، وما لا يتسع ينزل أسفل الصفحة كما في الدفتر */
const near=leaf=>{const P=pageAt(+leaf.dataset.p);return[...new Set(wordsOf(P).map(x=>x.s||N))].flatMap(s=>Store.all('err',s))};
function margins(){$$('.leaf').forEach(leaf=>{const p=+leaf.dataset.p,mg=$('.mg',leaf),ft=$('.ft',leaf),svg=$('svg',leaf);mg.innerHTML=ft.innerHTML=svg.innerHTML='';if(!U.mg)return;
 const B=leaf.getBoundingClientRect(),mb=mg.getBoundingClientRect(),L=[];
 if(U.er&&U.mode!=='test')for(const e of near(leaf)){if(U.seg>=0&&(e.s!==N||!inSeg(e,U.seg)))continue;const w=$(`[data-w="${e.s===N?'':e.s+'.'}${e.v}.${e.w}"]`,leaf);if(w){const r=w.getBoundingClientRect();L.push({e,w:r,y:r.top+r.height*.25-mb.top,x:r.left})}}
 for(const e of Object.values(Store.r))if(e&&!e.del&&e.k==='free'&&e.p===p)L.push({e,y:e.y*mb.height});
 L.sort((a,b)=>a.y-b.y||b.x-a.x);let y=0;const H=mb.height;
 for(const o of L){const n=document.createElement('button');n.className='nt'+(o.e.ok?' ok':'')+(sel===o.e.id?' on':'');n.dataset.n=o.e.id;n.innerHTML=noteHTML(o.e);mg.append(n);const h=n.offsetHeight,t=Math.max(y,Math.min(o.y,H-h));if(t+h>H+2){ft.append(n)}else{n.style.top=t+'px';y=t+h+3}o.n=n}
 const NS='http://www.w3.org/2000/svg';for(const o of L){if(!o.w)continue;const r=o.n.getBoundingClientRect(),inF=o.n.parentNode===ft;if(inF&&sel!==o.e.id)continue;const R=leaf.classList.contains('R'),wx=(R?o.w.right:o.w.left)-B.left,wy=o.w.bottom-B.top-o.w.height*.14,nx=(inF?r.left+r.width/2:R?r.left:r.right)-B.left,ny=(inF?r.top:r.top+10)-B.top;
  const q=document.createElementNS(NS,'path');q.setAttribute('d',`M${wx-3} ${wy}C${(wx+nx)/2} ${wy+3} ${(wx+nx)/2} ${ny} ${nx} ${ny}`);if(sel===o.e.id)q.setAttribute('class','on');svg.append(q)}})}
/* ---------- الأدوات ----------
   على الشاشة العريضة عمود جانبي فيه المقاطع كلها، وعلى الهاتف زر يفتحها في اللوح. لا شيء يحتاج إلى سحب جانبي. */
const segList=()=>`<div class="segs"><button class="${U.seg<0?'on':''}" data-seg="-1"><i style="--c:var(--ln)"></i><span>السورة كلها</span><small>${ar(S.segs.at(-1).b)} آية</small></button>${S.segs.map((g,i)=>{const n=act().filter(e=>segOf(e.v)===i).length;return`<button class="${U.seg===i?'on':''}" data-seg="${i}"><i style="--c:var(--s${i})"></i><span>${g.t}${n?`<em>${ar(n)} ${n===1?'خطأ':'أخطاء'}</em>`:''}</span><small>${ar(g.a)}–${ar(g.b)}</small></button>`}).join('')}</div>`;
const pct=()=>ar(Math.round(U.zf*100))+'٪';
const sizeHTML=()=>`<div class="size"><button data-z="0" class="${U.zf===1?'on':''}">الصفحة كاملة</button><button data-z="w">ملء العرض</button><div class="seg" role="group" aria-label="حجم المصحف"><button data-z="-1" aria-label="صغّر">−</button><span class="zp">${pct()}</span><button data-z="1" aria-label="كبّر">+</button></div></div>`;
const tools=()=>`<button class="pop segb" data-pop="seg" aria-haspopup="dialog"><i style="--c:${U.seg<0?'var(--ln)':`var(--s${U.seg})`}"></i><span>${U.seg<0?'السورة كلها':S.segs[U.seg].t}</span></button>
 <div class="seg mode"><button data-mode="read" class="${U.mode==='read'?'on':''}">قراءة</button><button data-mode="test" class="${U.mode==='test'?'on':''}">تسميع</button>${HIFZ.audio[N]?`<button data-mode="listen" class="${U.mode==='listen'?'on':''}">استماع</button>`:''}</div>
 <button class="pop" data-pop="view" aria-haspopup="dialog">العرض</button>
 <div class="wide"><h3>المقاطع</h3>${segList()}<h3>طريقة العرض</h3>${layHTML()}<h3>حجم الصفحة</h3>${sizeHTML()}</div>`;
/* طريقة العرض U.vw: book صفحتان متقابلتان كالمصحف المفتوح، one صفحة بعد صفحة. وإن لم يختر فالشاشة العريضة book. */
let two=false,tight=false;
const book=()=>U.vw?U.vw==='book':innerWidth>=900&&innerWidth>innerHeight*1.15;
const layHTML=()=>`<div class="lay"><button data-vw="book" class="${book()?'on':''}" aria-pressed="${book()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M3 5h18v14H3z"/></svg>صفحتان متقابلتان</button><button data-vw="one" class="${book()?'':'on'}" aria-pressed="${!book()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v18H7z"/></svg>صفحة صفحة</button></div>`;
const room=()=>{const B=$('#pages');return[B.offsetWidth-(two&&innerWidth>=900?120:16),B.offsetHeight-12]};
function spreads(){if(two)return`<div class="sp">${[U.bk,U.bk+1].map(p=>{const P=pageAt(p);return P?pageHTML(P):`<div class="nop"><p>الصفحة ${ar(p)}</p><p>${p<562?'من الجزء ٢٨، وليست على الموقع بعد.':'لم تُحمَّل. تحقق من الاتصال.'}</p></div>`}).join('')}</div>`;
 return S.pages.filter(p=>U.seg<0||wordsOf(p).some(x=>!x.s&&segOf(x.v)===U.seg)).map(p=>`<div class="sp">${pageHTML(p)}</div>`).join('')}
/* يقلب إلى الصفحتين التاليتين أو السابقتين، وينتقل إلى السورة التي فيهما إذا خرج من السورة المفتوحة */
const canFlip=d=>!!(HIFZ.pageOf[U.bk+2*d]||HIFZ.pageOf[U.bk+2*d+1]);
function flip(d){if(!canFlip(d))return;const b=U.bk+2*d,go=()=>{$('.zw')?.classList.add(d>0?'nx':'pv')};if(S.pages.some(p=>sprd(p.p)===b)){U.bk=b;draw();home();go()}else{const o=HIFZ.pageOf[d>0?b:b+1]||HIFZ.pageOf[d>0?b+1:b];turn(d>0?o[0]:o[1],go,b)}}
/* يفتح الصفحتين اللتين فيهما الكلمة إن لم تكونا معروضتين */
function bring(v,w=1){if(!two)return;const p=S.pages.find(p=>wordsOf(p).some(x=>!x.s&&x.v===v&&x.w===w));if(p&&sprd(p.p)!==U.bk){U.bk=sprd(p.p);draw()}}
const flipBar=()=>`<div class="flip"><button data-fl="-1" aria-label="الصفحتان السابقتان" ${canFlip(-1)?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><span>${ar(U.bk)} – ${ar(U.bk+1)}</span><button data-fl="1" aria-label="الصفحتان التاليتان" ${canFlip(1)?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></div>`;
function mushaf(){
 return`<div id="pages" class="${two?'book':''} ${U.er?'':'hide-er'} ${U.mk?'':'hide-mk'}"><div class="zw"></div></div><button id="zb" data-z="0" hidden>الصفحة كاملة</button>${two?flipBar():''}
 ${U.mode==='test'?`<div class="tas"><button data-rv="w">الكلمة التالية</button><button data-rv="a">الآية كلها</button><button data-rv="e">أخطأتُ هنا</button><button class="g" data-rv="f">${U.first?'أخفِ أول كلمة':'أظهر أول كلمة'}</button><button class="g" data-rv="0">من البداية</button><button class="g" data-log="${U.seg}">سجّل التسميع</button></div>`:U.mode==='listen'?lisBar():''}`}
/* ---------- الاستماع ----------
   ملف لكل آية: HIFZ.reciter.url + السورة والآية. السور التي لها صوت في HIFZ.audio (data/list.js). يبدأ وينتهي مع المقطع المختار. */
const REP=[1,3,5,0],L={v:0,on:false,i:0,a:null,nx:null,bs:false};
const lisRange=()=>U.seg<0?[1,S.segs.at(-1).b]:[S.segs[U.seg].a,S.segs[U.seg].b];
const src=(s,v)=>HIFZ.reciter.url+String(s).padStart(3,'0')+String(v).padStart(3,'0')+'.mp3';
const lisSay=()=>L.bs?'البسملة':L.v?'الآية '+ar(L.v):'اضغط على أي آية لتبدأ منها';
const repT=()=>{const r=REP[U.rep]??1;return r===0?'تكرار مستمر':r===1?'بلا تكرار':`كل آية ${ar(r)} مرات`};
const lisBar=()=>`<div class="lis"><p><strong>${HIFZ.reciter.name}</strong><span id="ls">${lisSay()}</span></p><div><button data-ls="-1" aria-label="الآية السابقة"><svg viewBox="0 0 24 24"><path d="M6 6l9 6-9 6zM18 6v12"/></svg></button><button class="pl" data-ls="p" aria-label="${L.on?'إيقاف مؤقت':'تشغيل'}"><svg viewBox="0 0 24 24"><path d="${L.on?'M8 5v14M16 5v14':'M7 5l12 7-12 7z'}"/></svg></button><button data-ls="1" aria-label="الآية التالية"><svg viewBox="0 0 24 24"><path d="M18 6l-9 6 9 6zM6 6v12"/></svg></button></div><button class="rp" data-ls="r">${repT()}</button></div>`;
function lisUI(go){if(go&&L.v&&!L.bs)bring(L.v);$$('.w.now').forEach(w=>w.classList.remove('now'));const b=$('.lis');if(!b)return;b.outerHTML=lisBar();if(!L.v||L.bs)return;const w=$$('.w[data-w]').filter(w=>w.dataset.w.startsWith(L.v+'.')&&w.dataset.w.split('.').length===2);w.forEach(x=>x.classList.add('now'));
 if(go&&w[0]){const r=w[0].getBoundingClientRect(),v=$('#pages').getBoundingClientRect();if(r.bottom>v.bottom-8||r.top<v.top)U.zf<=1&&w[0].closest('.sp').offsetHeight<=v.height+2?w[0].closest('.sp').scrollIntoView({block:'start'}):w[0].scrollIntoView({block:'center',inline:'center'})}}
function lisStop(){L.a?.pause();L.a=L.nx=null;L.v=0;L.i=0;L.on=L.bs=false}
function lisPlay(v,bs){L.a?.pause();L.v=v;L.bs=!!bs;L.on=true;const u=bs?src(1,1):src(N,v),a=L.a=L.nx?.src===u?L.nx:new Audio(u);a.currentTime=0;
 const e=lisRange()[1],n=bs?v:v+1;L.nx=null;if(n<=e){L.nx=new Audio(src(N,n));L.nx.preload='auto'}
 a.onended=()=>{if(a!==L.a)return;if(L.bs)return lisPlay(L.v);const r=REP[U.rep]??1;L.i++;if(r===0||L.i<r){a.currentTime=0;a.play();return}L.i=0;const[,z]=lisRange();if(L.v<z)lisPlay(L.v+1);else{lisStop();lisUI()}};
 a.onerror=()=>{if(a===L.a){L.on=false;L.a=null;lisUI();toast('تعذّر تشغيل الصوت. تحقق من الاتصال ثم أعد المحاولة.')}};
 a.play().catch(x=>{if(a===L.a&&x.name==='NotAllowedError'){L.on=false;lisUI()}});lisUI(true)}
const lisFrom=v=>{L.i=0;lisPlay(v,v===1&&L.v!==1)};
/* ---------- حجم المصحف ----------
   U.zf مضاعف للعرض الذي تظهر به الصفحة كاملة على الشاشة (base). ١ = الصفحة كاملة، وهو الأصل. */
const ZMIN=.5,ZMAX=6;let base=300,full=300;
function size(w){const B=$('#pages');B.style.setProperty('--w',w.toFixed(1)+'px');B.style.setProperty('--z',(w/(innerWidth<=620?352:760)).toFixed(3))}
function measure(){const B=$('#pages'),[W,H]=room();B.style.setProperty('--vh',B.offsetHeight+'px');full=W/(two?2:1);let w=full;for(let i=0;i<5;i++){size(w);const h=Math.max(...$$('.pg',B).map(x=>x.offsetHeight))+(U.mg&&!tight?46:10);w=Math.min(full,w*H/h)}base=Math.max(w,Math.min(full,two?170:240))}
function fit(){const B=$('#pages');if(!B)return;size(base*U.zf);B.classList.toggle('snap',U.zf<=1);$('#zb').hidden=U.zf<=1;$$('.zp').forEach(e=>e.textContent=pct());$$('.size [data-z="0"]').forEach(e=>e.classList.toggle('on',U.zf===1))}
/* يبقى ما تحت الإصبع أو المؤشر في مكانه: من (px,py) قبل التغيير إلى (x,y) بعده */
function zoom(z,x,y,px=x,py=y){const B=$('#pages');if(!B)return;
 const L=$$('.lines',B),far=l=>{const r=l.getBoundingClientRect();return Math.max(r.top-py,py-r.bottom,0)+Math.max(r.left-px,px-r.right,0)},leaf=L.reduce((a,b)=>far(b)<far(a)?b:a),a=leaf.getBoundingClientRect(),fx=(px-a.left)/a.width,fy=(py-a.top)/a.height;
 U.zf=Math.min(ZMAX,Math.max(ZMIN,z));fit();const b=leaf.getBoundingClientRect();B.scrollLeft+=b.left+fx*b.width-x;B.scrollTop+=b.top+fy*b.height-y}
const zoomEnd=()=>{margins();keepU()};
function pinch(B){let g=null,f=0;const at=t=>({d:Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)||1,x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
 B.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();g={...at(e.touches),z:U.zf};g.d0=g.d}},{passive:false});
 B.addEventListener('touchmove',e=>{if(!g||e.touches.length<2)return;e.preventDefault();const n=at(e.touches);if(f)return;f=requestAnimationFrame(()=>{f=0;if(!g)return;zoom(g.z*n.d/g.d0,n.x,n.y,g.x,g.y);g.x=n.x;g.y=n.y})},{passive:false});
 const end=e=>{if(g&&e.touches.length<2){g=null;if(Math.abs(U.zf-1)<.06)zoom(1,innerWidth/2,innerHeight/2);zoomEnd()}};B.addEventListener('touchend',end);B.addEventListener('touchcancel',end);
 let q=null;B.addEventListener('touchstart',e=>{q=e.touches.length===1&&two&&U.zf<=1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});B.addEventListener('touchend',e=>{if(!q)return;const t=e.changedTouches[0],x=t.clientX-q.x,y=t.clientY-q.y;q=null;if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(y))flip(x>0?1:-1)});
 let wt;B.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(U.zf*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.004),e.clientX,e.clientY);clearTimeout(wt);wt=setTimeout(zoomEnd,150)},{passive:false})}
/* إلى أول الصفحات */
const home=()=>{$('#app').scrollTop=0;const B=$('#pages');if(B){B.scrollTop=0;B.scrollLeft=0}};
/* ---------- القصة ---------- */
const verse=v=>`<span class="vs">${esc(W.filter(x=>x.v===v).map(x=>x.t).join(' '))} <b>${ar(v)}</b></span>`;
/* كل فقرة ومعها آياتها، من أرقام الآيات المكتوبة بين قوسين فيها */
function rows(g){let v=g.a;const R=g.story.map(t=>{const L=[...t.matchAll(/\(([٠-٩]+)\)/g)].map(m=>+m[1].replace(/./g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))).filter(n=>n>=g.a&&n<=g.b),z=L.length?Math.max(...L):0,a=[];while(v<=z)a.push(v++);return{t,a}});while(v<=g.b)R.at(-1).a.push(v++);
 return R.map(({t,a})=>`<div class="srow"><p>${t}</p>${a.length?`<div class="vss" aria-label="الآيات">${a.map(verse).join(' ')}</div>`:''}</div>`).join('')}
const chain=g=>g.chain?g.chain.map((c,j)=>`<li><b>${ar(g.a+j)}</b>${c}</li>`):Array.from({length:g.b-g.a+1},(_,j)=>`<li class="q"><b>${ar(g.a+j)}</b>${esc(W.filter(x=>x.v===g.a+j).slice(0,3).map(x=>x.t.replace(/[\u06d6-\u06db\u06de]/g,'').trim()).join(' '))}</li>`);
/* السعدي يشرح أحيانًا آيات متتابعة في موضع واحد، فتُجمع معه */
function saadi(g){const o=[];for(let v=g.a;v<=g.b;v++){let k=v;while(k>1&&!S.saadi[k])k--;const z=o.at(-1);if(z&&z.k===k)z.b=v;else o.push({k,a:v,b:v})}return o.map(x=>`<p><strong>${x.a===x.b?ar(x.a):ar(x.a)+'–'+ar(x.b)}.</strong> ${esc(S.saadi[x.k]||'')}</p>`).join('')}
const story=()=>S.segs.map((g,i)=>`<article class="card" style="--c:var(--s${i})"><div class="hd"><div><h2>${g.t}</h2><span class="mu">الآيات ${ar(g.a)} إلى ${ar(g.b)}</span></div><button class="btn" data-go="${i}">افتحه في المصحف</button></div>
 <ol class="chain">${chain(g).join('')}</ol><div class="story">${rows(g)}</div>
 <p class="lnk"><strong>الرابط مع ما بعده:</strong> ${g.link}</p><dl>${g.words.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
 <p class="mu">المصدر: ${g.src}. الصياغة مختصرة منها، وليست نصها الحرفي.</p>
 <details><summary>نص تفسير السعدي لهذه الآيات</summary>${saadi(g)}</details></article>`).join('');
/* ---------- الخطة: مراجعة تتباعد كلما سمّعت بدون أخطاء ---------- */
const GAP=[1,1,3,7,14,30],mid=t=>new Date(t).setHours(0,0,0,0);
function state(i){const L=Store.all('log',N).filter(l=>l.g===i||l.g===-1).sort((a,b)=>a.d-b.d);if(!L.length)return{n:0,t:'لم تسمّعه هنا بعد',due:0};let k=0;for(const l of L)k=l.c===0?Math.min(k+1,5):l.c<=2?Math.max(k,1):0;const z=L[L.length-1],due=mid(z.d)+GAP[k]*DAY,df=Math.round((due-mid(Date.now()))/DAY);return{n:L.length,k,z,due,df,t:df<=0?'مراجعته اليوم':df===1?'مراجعته غدًا':`مراجعته بعد ${ar(df)} أيام`}}
const NM=HIFZ.names,ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},loc=s=>new Date(s+'T00:00:00').getTime();
const SH=()=>Store.r.sheikh||{id:'sheikh',k:'sh',s:0,date:'',next:0,last:0,done:[]};
const when=s=>{if(!s)return'';const n=Math.round((loc(s)-mid(Date.now()))/DAY),w=new Date(loc(s)).toLocaleDateString('ar-JO',{weekday:'long'});return(n===0?'اليوم':n===1?'غدًا':n===2?'بعد غد':n>0?`بعد ${ar(n)} أيام`:'فات موعده')+`، ${w} ${day(loc(s))}`};
function sheikh(){const o=SH(),L=Object.values(Store.r).filter(x=>x.k==='log'&&!x.del&&x.ses).sort((a,b)=>b.d-a.d).slice(0,5),cell=n=>`<button data-dn="${n}" class="${o.done.includes(n)?'on':''} ${o.next===n?'nx':''}" aria-pressed="${o.done.includes(n)}">${NM[n-1]}</button>`,J=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),c30=J(78,114).filter(n=>o.done.includes(n)).length,c29=J(67,77).filter(n=>o.done.includes(n)).length;
 return`<div class="card shk"><h2>${o.next?`مع الشيخ: سورة ${NM[o.next-1]}`:'مع الشيخ'}</h2><p style="font-size:18px">${o.date?when(o.date):'لم تحدد موعدًا بعد.'}</p>
 ${o.next&&!HIFZ.list[o.next]?`<p class="mu">سورة ${NM[o.next-1]} ليست على الموقع بعد. قل لكلود: «أضف سورة ${NM[o.next-1]}».</p>`:''}
 <div class="row"><button class="btn pri" data-ses>سمّعتُ للشيخ</button><button class="btn" data-shk>غيّر الموعد أو السورة</button></div>
 <h3>الجزء ٢٩ <span class="mu">${ar(c29)} من ١١</span></h3><div class="sur">${J(67,77).map(cell).join('')}</div>
 <details><summary>الجزء ٣٠: ${c30===37?'مكتمل':ar(c30)+' من ٣٧'}</summary><div class="sur">${J(78,114).map(cell).join('')}</div></details><p class="mu" style="margin-top:8px">اضغط على السورة لتشير إلى أنك سمّعتها.</p>
 ${L.map(l=>`<div class="er-l"><div><strong>${NM[l.s-1]}</strong> <span class="mu">${day(l.d)}، أخطاء: ${ar(l.c)}</span>${l.n?`<br>${esc(l.n)}`:''}</div><button class="btn" data-dl="${l.id}">حذف</button></div>`).join('')}</div>`}
const STEP=['اسمعه من قارئ واحد','اقرأه نظرًا ١٠ مرات','غيبًا ٣ مرات','صلِّ به'];
function plan(){const X=S.segs.map((g,i)=>({g,i,s:state(i),e:act().filter(e=>segOf(e.v)===i).length})),D=X.filter(x=>x.s.due<=Date.now()).sort((a,b)=>(b.e-a.e)||level(b.i)-level(a.i)),d=D[0];
 return `<div class="card"><h2>${d?`ابدأ اليوم بمقطع «${d.g.t}»`:'لا مراجعة مستحقة اليوم'}</h2><p class="mu">${d?`الآيات ${ar(d.g.a)} إلى ${ar(d.g.b)}. أخطاؤك المفتوحة فيه: ${ar(d.e)}، وهو الأولى بين المقاطع المستحقة اليوم.`:'سمّعت كل المقاطع في وقتها. راجع السورة كاملة إن أحببت.'}</p><div class="row">${d?`<button class="btn pri" data-test="${d.i}">سمّعه الآن</button>`:''}<button class="btn" data-log="-1">سجّل تسميعًا</button></div></div>${sheikh()}
 <div class="card"><h2>المقاطع</h2><p class="mu">الصعوبة تقدير أولي حسب الطول والتشابه، وترتفع مع أخطائك المفتوحة. كل تسميع بلا خطأ يبعّد المراجعة: يوم، ثم ٣، ثم أسبوع، ثم أسبوعان، ثم شهر.</p>
 ${X.map(({g,i,s,e})=>{const st=Store.r[`st-${N}-${i}`]||{x:[]};return`<div style="--c:var(--s${i});border-top:1px solid var(--ln);padding:14px 0"><div class="hd"><div><h3 style="margin:0"><span class="tab"></span> ${g.t} <span class="mu">${ar(g.a)}–${ar(g.b)}</span></h3>${dots(level(i))} <span class="mu">${g.why}</span></div><div style="flex:0 1 170px"><strong>${s.t}</strong><div class="mu">${s.z?`آخر تسميع ${day(s.z.d)}، أخطاؤه ${ar(s.z.c)}`:`الأخطاء المفتوحة: ${ar(e)}`}</div></div></div>
 <div class="steps">${STEP.map((t,j)=>`<button data-st="${i}.${j}" class="${st.x?.includes(j)?'on':''}" aria-pressed="${!!st.x?.includes(j)}">${t}</button>`).join('')}<button data-log="${i}">سجّل تسميعه</button></div></div>`}).join('')}</div>`}
/* ---------- أخطائي ---------- */
let filt='open';
function errors(){const E=errs(),A=act(),bySeg=S.segs.map((g,i)=>[g.t,A.filter(e=>segOf(e.v)===i).length]),mx=Math.max(1,...bySeg.map(x=>x[1])),byT=Object.entries(TY).map(([k,t])=>[t,A.filter(e=>e.t===k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),mt=Math.max(1,...byT.map(x=>x[1])),L=Store.all('log',N).sort((a,b)=>b.d-a.d);
 const bar=(R,m)=>R.map(([t,n])=>`<div class="hb"><span>${t}</span><i style="width:${n/m*100}%;${n?'':'opacity:.2'}"></i><b>${ar(n)}</b></div>`).join('');
 const V=E.filter(e=>filt==='all'||(filt==='open')!==!!e.ok).sort((a,b)=>a.v-b.v||a.w-b.w);
 return`<div class="card"><h2>${A.length?`أكثر أخطائك المفتوحة في «${bySeg.reduce((a,b)=>b[1]>a[1]?b:a)[0]}»`:'لا توجد أخطاء مفتوحة'}</h2><div class="big"><div><b>${ar(A.length)}</b>مفتوح</div><div><b>${ar(E.length-A.length)}</b>أُتقن</div><div><b>${ar(L.length)}</b>مرات التسميع</div></div>${A.length?`<h3>حسب المقطع</h3>${bar(bySeg,mx)}<h3>حسب النوع</h3>${bar(byT,mt)}`:''}</div>
 <div class="card"><div class="hd"><div><h2>السجل</h2></div><div class="seg">${[['open','المفتوح'],['ok','المُتقَن'],['all','الكل']].map(([k,t])=>`<button data-f="${k}" class="${filt===k?'on':''}">${t}</button>`).join('')}</div></div>
 ${V.map(e=>`<button class="er-l ${e.ok?'ok':''}" data-n="${e.id}"><b>${redWord(e)}</b><div>${esc(e.n||what(e))}<div class="mu">الآية ${ar(e.v)}، ${TY[e.t]||''}${e.m?`، ${MARK[e.m]||''}`:''}${e.d?.length>1?`، تكرر ${ar(e.d.length)} مرات`:''}</div></div></button>`).join('')||'<p class="mu">لا شيء هنا.</p>'}</div>
 ${L.length?`<div class="card"><h2>التسميع</h2>${L.map(l=>`<div class="er-l"><div><strong>${l.g<0?'السورة كلها':S.segs[l.g].t}</strong> <span class="mu">${day(l.d)}، ${esc(l.who)}، أخطاء: ${ar(l.c)}</span></div><button class="btn" data-dl="${l.id}">حذف</button></div>`).join('')}</div>`:''}
 <div class="card"><h2>نسخة من سجلي</h2><p class="mu">احفظ سجلك في ملف، أو استرجعه من ملف سابق. الاسترجاع يضيف ولا يحذف.</p><div class="row"><button class="btn" data-bk="o">احفظ في ملف</button><label class="btn" style="margin:0;display:inline-flex;align-items:center;cursor:pointer">استرجع من ملف<input type="file" id="bf" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></div>`}
/* ---------- اللوح ---------- */
const blank=(v,w)=>({kind:'word',v,w,w2:0,l:-1,m:'',t:'',n:'',id:'',pen:'',num:'',shp:'u'});
function sheet(){const o=$('#over');if(!sh){o.innerHTML='';return}let H='';
 if(sh.kind==='word'){const e={v:sh.v,w:sh.w,w2:sh.w2,l:sh.l},one=!sh.w2,L=letters(T[sh.v+'.'+sh.w]),ms=one&&sh.l>=0?[...L[sh.l].slice(1)].filter(c=>MARK[c]):[],mine=errs().filter(x=>x.v===sh.v&&sh.w>=x.w&&sh.w<=(x.w2||x.w)&&x.id!==sh.id),pens=Store.all('mk',N).filter(x=>x.v===sh.v&&sh.w>=x.w&&sh.w<=(x.w2||x.w)),sim=S.sims.filter(s=>s.r.some(([v,a,b])=>v===sh.v&&sh.w>=a&&sh.w<=b));
  H=`<p class="bw">${redWord(e)}</p><p class="mu" style="text-align:center">الآية ${ar(sh.v)}</p>
  ${mine.map(x=>`<div class="old"><strong>${esc(x.n||what(x))}</strong> <span class="mu">${TY[x.t]||''}، ${ar(x.d?.length||1)} مرة، آخرها ${day(x.d?.at(-1))}</span><div class="row" style="margin-top:6px"><button class="btn" data-ag="${x.id}">تكرر اليوم</button><button class="btn" data-ok="${x.id}">${x.ok?'أعده مفتوحًا':'أتقنته'}</button><button class="btn" data-ed="${x.id}">تعديل</button><button class="btn bad" data-de="${x.id}">حذف</button></div></div>`).join('')}
  ${sim.map(s=>`<p class="lnk"><strong>متشابه «${s.t}»:</strong> ${s.tip}</p>`).join('')}
  <h3>${sh.id?'تعديل الخطأ':'خطأ جديد'}</h3><span class="lab">أين الخطأ؟</span><div class="opt let"><button data-l="-1" class="${sh.l<0?'on':''}" style="font:inherit">${one?'الكلمة كلها':'الكلمات كلها'}</button>${one?L.map((c,i)=>`<button data-l="${i}" class="${sh.l===i?'on':''}">${esc(c)}</button>`).join(''):''}</div>
  ${ms.length?`<span class="lab">الحرف أم حركته؟</span><div class="opt"><button data-m="" class="${sh.m?'':'on'}">الحرف</button>${ms.map(c=>`<button data-m="${c}" class="${sh.m===c?'on':''}">${MARK[c]}</button>`).join('')}</div>`:''}
  <div class="row"><span>عدد الكلمات: <strong>${ar((sh.w2||sh.w)-sh.w+1)}</strong></span><button class="btn" data-x="1" ${(sh.w2||sh.w)>=last(sh.v)?'disabled':''}>زِد كلمة</button><button class="btn" data-x="-1" ${sh.w2?'':'disabled'}>أنقص</button></div>
  <span class="lab">نوعه</span><div class="opt">${Object.entries(TY).map(([k,t])=>`<button data-t="${k}" class="${sh.t===k?'on':''}">${t}</button>`).join('')}</div>
  <label for="nn">ملاحظتك على الحاشية</label><textarea id="nn" rows="2" placeholder="مثال: وليس «يقولون»">${esc(sh.n)}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-sv>${sh.id?'احفظ التعديل':'سجّل الخطأ'}</button></div>
  ${sh.id?'':`<h3>أو ضع عليها علامة بالقلم</h3>${pens.map(p=>`<div class="old row"><span style="flex:1">علامة ${PEN[p.c]}${p.num?`، رقم ${ar(p.num)}`:''}</span><button class="btn bad" data-de="${p.id}">امسحها</button></div>`).join('')}<div class="opt">${Object.entries(PEN).map(([k,t])=>`<button class="pen ${sh.pen===k?'on':''}" data-pen="${k}" style="--k:var(--p${k})" aria-label="${t}"></button>`).join('')}<button data-shp="u" class="${sh.shp==='u'?'on':''}">خط تحتها</button><button data-shp="o" class="${sh.shp==='o'?'on':''}">دائرة</button></div><div class="row"><label for="num" style="margin:0">رقم فوقها</label><input id="num" type="number" min="1" max="99" style="width:90px" value="${esc(sh.num)}"><button class="btn" data-pv ${sh.pen?'':'disabled'}>ضع العلامة</button></div>`}`}
 if(sh.kind==='free')H=`<h2>${sh.id?'تعديل الملاحظة':'ملاحظة على الحاشية'}</h2><textarea id="nn" rows="3" aria-label="الملاحظة">${esc(sh.n)}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-fv>احفظ</button>${sh.id?`<button class="btn bad" data-de="${sh.id}">حذف</button>`:''}</div>`;
 if(sh.kind==='log')H=`<h2>سجّل تسميعًا</h2><label for="lg">ماذا سمّعت؟</label><select id="lg"><option value="-1">السورة كلها</option>${S.segs.map((g,i)=>`<option value="${i}" ${sh.g===i?'selected':''}>${g.t} (${ar(g.a)}–${ar(g.b)})</option>`).join('')}</select><span class="lab">على من؟</span><div class="opt">${['الشيخ','شخص متقن','وحدي'].map(t=>`<button data-who="${t}" class="${sh.who===t?'on':''}">${t}</button>`).join('')}</div><span class="lab">كم خطأ؟</span><div class="row"><button class="btn" data-c="-1" aria-label="أنقص">−</button><b style="font:700 32px Khat;min-width:48px;text-align:center">${ar(sh.c)}</b><button class="btn" data-c="1" aria-label="زد">+</button></div><div class="row" style="margin-top:16px"><button class="btn pri" data-lv>احفظ التسميع</button></div>`;
 if(sh.kind==='acct')H=Store.user?`<h2>حسابي</h2><p>${esc(Store.user.email||'')}</p><p class="mu">${esc(Store.st)}. لا يرى هذا السجل أحد غيرك. والدخول مشترك مع موقع النسائية، فالخروج هنا خروج منه أيضًا.</p><button class="btn" data-gout>تسجيل الخروج</button>`:`<h2>احفظ سجلك في حسابك</h2><p>ادخل بحساب جوجل، فيظهر سجلك وأخطاؤك على الهاتف والحاسوب. لكل شخص سجله الخاص، ولا يظهر لغيره. من دون دخول يبقى السجل على هذا الجهاز فقط.</p><button class="btn pri" data-gin>المتابعة بحساب جوجل</button>`;
 if(sh.kind==='ses')H=`<h2>تسميع سورة ${NM[sh.s-1]} للشيخ</h2><span class="lab">كم خطأ؟</span><div class="row"><button class="btn" data-c="-1" aria-label="أنقص">−</button><b style="font:700 32px Khat;min-width:48px;text-align:center">${ar(sh.c)}</b><button class="btn" data-c="1" aria-label="زد">+</button></div><label for="nn">ملاحظات الشيخ</label><textarea id="nn" rows="2">${esc(sh.n)}</textarea><p class="mu">عند الحفظ ينتقل الموعد أسبوعًا، وتصير السورة التالية ${NM[sh.s]||'كما تختار'}. ويمكنك تغييرهما.</p><button class="btn pri" data-ssv>احفظ</button>`;
 /* اختيار السورة: كل جزء وحده، والسورة المفتوحة مميزة */
 if(sh.kind==='pick'){const G=[['الجزء ٢٩',67,77],['الجزء ٣٠',78,114],['سور أخرى',1,66]],A=Object.keys(HIFZ.list).map(Number);
  H='<h2>اختر السورة</h2>'+G.map(([t,a,b])=>{const L=A.filter(n=>n>=a&&n<=b);return L.length?`<h3>${t}</h3><div class="sur pk">${L.map(n=>`<button data-su="${n}" class="${n===N?'on':''}" ${n===N?'aria-current="true"':''}>${NM[n-1]}</button>`).join('')}</div>`:''}).join('')}
 if(sh.kind==='seg')H='<h2>اختر المقطع</h2>'+segList();
 if(sh.kind==='view')H=`<h2>العرض</h2><h3>طريقة العرض</h3>${layHTML()}<h3>حجم الصفحة</h3>${sizeHTML()}<h3>ما يظهر على الصفحة</h3><div class="tgs">${[['col','الألوان','لون خفيف لكل مقطع'],['er','الأخطاء','ما سجّلته من أخطاء'],['mk','الأقلام','علاماتك بالقلم'],['sim','المتشابه','خط منقّط تحت المتشابه'],['mg','الحاشية','الملاحظات بجانب الصفحة']].map(([k,t,n])=>`<button role="switch" aria-checked="${!!U[k]}" data-tg="${k}"><span>${t}<small>${n}</small></span><i></i></button>`).join('')}</div>
  <h3>كيف تستعمله</h3><p class="mu">اضغط على أي كلمة لتسجّل خطأ أو تضع علامة بالقلم. واضغط على سطر فارغ في الحاشية لتكتب ملاحظة. وكبّر الصفحة بإصبعين، أو بزر التحكم مع عجلة الفأرة.</p>`;
 if(sh.kind==='shk')H=`<h2>الموعد القادم</h2><label for="sd">التاريخ</label><input id="sd" type="date" value="${esc(sh.date)}"><label for="ss">السورة</label><select id="ss">${NM.map((n,i)=>`<option value="${i+1}" ${sh.next===i+1?'selected':''}>${ar(i+1)}. ${n}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button class="btn pri" data-shs>احفظ</button></div>`;
 const y=$('.sheet')?.scrollTop||0;o.innerHTML=`<div class="sheet" role="dialog" aria-label="تفاصيل"><button class="x" data-cl aria-label="إغلاق">×</button>${H}</div>`;$('.sheet').scrollTop=y}
let tt;function toast(t,undo){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.innerHTML=`<span>${t}</span>${undo?'<button>تراجع</button>':''}`;if(undo)$('button',d).onclick=()=>{undo();d.remove()};document.body.append(d);clearTimeout(tt);tt=setTimeout(()=>d.remove(),6000)}
/* ---------- الرسم ---------- */
function draw(){if(!S)return;const B0=$('#pages'),bx=B0&&[B0.scrollLeft,B0.scrollTop];document.body.dataset.tab=U.tab;$$('[data-tab]',$('nav')).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===U.tab));document.body.dataset.mode=U.mode;$('#ttl').textContent='سورة '+S.name;$('#sub').textContent=`الأخطاء المفتوحة: ${ar(act().length)}${SH().next&&SH().date?`. الشيخ ${when(SH().date).split('،')[0]}: ${NM[SH().next-1]}`:''}`;
 two=book();tight=two&&innerWidth<900;$('#app').innerHTML={mushaf,story,plan,errors}[U.tab]();$('#tools').innerHTML=U.tab==='mushaf'?tools():'';$$('[data-mv]').forEach(b=>b.disabled=!HIFZ.list[N+ +b.dataset.mv]);if(U.tab==='mushaf'){const B=$('#pages');B.firstChild.innerHTML=spreads();measure();fit();pinch(B);if(bx){B.scrollLeft=bx[0];B.scrollTop=bx[1]}mark();margins();if(U.mode==='listen')lisUI()}keepU()}
const mark=()=>{$$('.w.sel').forEach(w=>w.classList.remove('sel'));if(sh?.kind==='word')for(let i=sh.w;i<=(sh.w2||sh.w);i++)$(`[data-w="${sh.v}.${i}"]`)?.classList.add('sel')};
const open=o=>{sh=o;$('#over').innerHTML='';sheet();if(U.tab==='mushaf'){mark();margins()}};
const close=()=>{sh=null;sel=null;sheet();if(U.tab==='mushaf'){mark();margins()}};
/* يفتح كلمة في السورة بعد الانتقال إليها */
const at=(v,w)=>{sel=errs().find(x=>x.v===v&&w>=x.w&&w<=(x.w2||x.w))?.id||null;bring(v,w);open(blank(v,w));$(`[data-w="${v}.${w}"]`)?.scrollIntoView({block:'center',inline:'center'})};
const go=()=>W.filter(x=>U.seg<0||segOf(x.v)===U.seg).filter(x=>!(U.first&&x.w===1));
const reveal=a=>{a.forEach(x=>shown.add(x.v+'.'+x.w));lastW=a.at(-1)||lastW;if(a.length)bring(lastW.v,lastW.w);$$('.w.hid').forEach(w=>{if(shown.has(w.dataset.w))w.classList.remove('hid')});const w=lastW&&$(`[data-w="${lastW.v}.${lastW.w}"]`);if(w){const r=w.getBoundingClientRect(),v=$('#pages').getBoundingClientRect();if(r.bottom>v.bottom-8||r.top<v.top+4||r.left<v.left||r.right>v.right)U.zf<=1&&w.closest('.sp').offsetHeight<=v.height+2?w.closest('.sp').scrollIntoView({block:'start'}):w.scrollIntoView({block:'center',inline:'center'})}};
Store.on=()=>{if(!S)return;const a=document.activeElement;if(sh&&a&&/TEXTAREA|INPUT/.test(a.tagName)){if(U.tab==='mushaf')draw()}else{draw();if(sh)sheet()}};
const grab=()=>{const n=$('#nn'),m=$('#num');if(n&&sh)sh.n=n.value;if(m&&sh)sh.num=m.value};
document.addEventListener('input',grab);
document.addEventListener('click',ev=>{const b=ev.target.closest('button,[data-w],.mg');if(!b)return;const d=b.dataset;
 if(d.tab){lisStop();U.tab=d.tab;close();history.replaceState(null,'','#'+d.tab);draw();home()}
 else if(d.seg){lisStop();U.seg=+d.seg;if(U.seg>=0){const v=S.segs[U.seg].a;U.bk=sprd(S.pages.find(p=>wordsOf(p).some(x=>!x.s&&x.v===v)).p)}else U.bk=sprd(S.pages[0].p);shown.clear();lastW=null;if(sh)close();draw();home()}
 else if(d.pop)open({kind:d.pop});
 else if(d.mv)turn(N+ +d.mv);
 else if(d.z!=null){const r=$('#pages').getBoundingClientRect(),z=+d.z;zoom(d.z==='w'?full/base:z?Math.round(U.zf*(z>0?1.2:1/1.2)*20)/20:1,(r.left+r.right)/2,(r.top+r.bottom)/2);if(d.z==='w'||!z){if(sh)close()}zoomEnd()}
 else if('re'in d)turn(U.n);
 else if(d.ls){const[x,z]=lisRange();if(d.ls==='r'){U.rep=((U.rep||0)+1)%REP.length;L.i=0;keepU();lisUI()}else if(d.ls==='p'){if(L.on){L.a?.pause();L.on=false;lisUI()}else if(L.a){L.on=true;L.a.play();lisUI()}else lisFrom(L.v>=x&&L.v<=z?L.v:x)}else{const v=L.v?Math.min(z,Math.max(x,L.v+ +d.ls)):x;L.i=0;lisPlay(v)}}
 else if(d.mode){lisStop();U.mode=d.mode;shown.clear();lastW=null;close();draw()}
 else if(d.tg){U[d.tg]=U[d.tg]?0:1;draw();if(sh)sheet()}
 else if(d.fl)flip(+d.fl);
 else if(d.vw){const p=two?S.pages.find(x=>sprd(x.p)===U.bk)?.p:+$$('.leaf').find(l=>l.getBoundingClientRect().bottom>$('#pages').getBoundingClientRect().top+80)?.dataset.p;U.vw=d.vw;U.zf=1;if(p)U.bk=sprd(p);if(sh)close();draw();home();if(!two&&p)$(`.leaf[data-p="${p}"]`)?.closest('.sp').scrollIntoView({block:'start'})}
 else if(d.go||d.test){U.seg=+(d.go||d.test);{const v=S.segs[U.seg].a;U.bk=sprd(S.pages.find(p=>wordsOf(p).some(x=>!x.s&&x.v===v)).p)}U.tab='mushaf';U.mode=d.test?'test':'read';shown.clear();history.replaceState(null,'','#mushaf');draw();home()}
 else if(d.w&&U.mode==='listen'&&d.w.split('.').length===2){const v=+d.w.split('.')[0],[x,z]=lisRange();if(v>=x&&v<=z){L.i=0;lisPlay(v)}}
 else if(d.w){const q=d.w.split('.').map(Number),[v,w]=q.slice(-2);if(q.length>2){if(U.mode!=='test')turn(q[0],()=>at(v,w))}else if(b.classList.contains('hid')){const L=go(),i=L.findIndex(x=>x.v===v&&x.w===w);reveal(L.slice(0,i+1).filter(x=>!shown.has(x.v+'.'+x.w)))}else{const e=errs().find(x=>x.v===v&&w>=x.w&&w<=(x.w2||x.w));sel=e?.id||null;open(blank(v,w))}}
 else if(d.rv){const L=go(),r=L.filter(x=>!shown.has(x.v+'.'+x.w));if(d.rv==='w')reveal(r.slice(0,1));if(d.rv==='a'&&r[0])reveal(r.filter(x=>x.v===r[0].v));if(d.rv==='0'){shown.clear();lastW=null;draw()}if(d.rv==='f'){U.first=U.first?0:1;draw()}if(d.rv==='e'){if(lastW)open(blank(lastW.v,lastW.w));else toast('اكشف كلمة أولًا، ثم سجّل الخطأ عليها')}if(/[wa]/.test(d.rv)&&r.length&&!L.some(x=>!shown.has(x.v+'.'+x.w)))toast('وصلت إلى آخر المقطع. سجّل التسميع إذا انتهيت.')}
 else if(d.n){const e=Store.r[d.n];if(!e)return;sel=e.id;if(e.k==='free')open({kind:'free',id:e.id,n:e.n});else if(e.s!==N)turn(e.s,()=>at(e.v,e.w));else open(blank(e.v,e.w))}
 else if(b.classList.contains('mg')){if(U.mode!=='read')return;const r=b.getBoundingClientRect();open({kind:'free',id:'',n:'',p:+b.closest('.leaf').dataset.p,y:Math.min(.97,Math.floor((ev.clientY-r.top)/34)*34/r.height)});$('#nn').focus()}
 else if(b.id==='pick')open({kind:'pick'});
 else if(d.su){close();turn(+d.su)}
 else if('cl'in d)close();
 else if(d.l!=null){sh.l=+d.l;sh.m='';if(sh.l>=0&&!sh.t)sh.t='let';sheet()}
 else if(d.m!=null){sh.m=d.m;if(!sh.t||sh.t==='let'||sh.t==='har')sh.t=d.m?'har':'let';sheet()}
 else if(d.x){const z=(sh.w2||sh.w)+ +d.x;sh.w2=z>sh.w?Math.min(z,last(sh.v)):0;sh.l=-1;sh.m='';sheet();mark()}
 else if(d.t){sh.t=sh.t===d.t?'':d.t;sheet()}
 else if('sv'in d){grab();const o=Store.r[sh.id]||{id:'e'+uid(),k:'err',s:N,d:[Date.now()],ok:false},r={...o,v:sh.v,w:sh.w,w2:sh.w2,l:sh.l,m:sh.m,t:sh.t||'oth',n:sh.n.trim()};sh=null;sel=null;sheet();Store.put(r);toast('حُفظ الخطأ')}
 else if(d.ed){const e=Store.r[d.ed];open({...blank(e.v,e.w),w2:e.w2||0,l:e.l??-1,m:e.m||'',t:e.t,n:e.n||'',id:e.id})}
 else if(d.ag){const e=Store.r[d.ag];Store.put({...e,ok:false,d:[...(e.d||[]),Date.now()]});sheet();toast('سُجّل التكرار')}
 else if(d.ok){const e=Store.r[d.ok];Store.put({...e,ok:!e.ok});sheet()}
 else if(d.de||d.dl){const o=Store.r[d.de||d.dl];if(sh&&(sh.kind==='free'||sh.id)){sh=null;sheet()}Store.del(o.id);if(sh)sheet();toast('حُذف',()=>{Store.put({...o,del:false});if(sh)sheet()})}
 else if(d.pen){grab();sh.pen=d.pen;sheet()}
 else if(d.shp){grab();sh.shp=d.shp;sheet()}
 else if('pv'in d){grab();const r={id:'m'+uid(),k:'mk',s:N,v:sh.v,w:sh.w,w2:sh.w2,c:sh.pen,sh:sh.shp,num:+sh.num||0};sh=null;sel=null;sheet();Store.put(r)}
 else if('fv'in d){grab();const n=sh.n.trim();if(!n)return;const o=Store.r[sh.id]||{id:'f'+uid(),k:'free',s:N,p:sh.p,y:sh.y};sh=null;sel=null;sheet();Store.put({...o,n})}
 else if(d.log!=null)open({kind:'log',g:+d.log,who:'الشيخ',c:0});
 else if(d.who){sh.g=+$('#lg').value;sh.who=d.who;sheet()}
 else if(d.c){grab();if($('#lg'))sh.g=+$('#lg').value;sh.c=Math.max(0,sh.c+ +d.c);sheet()}
 else if('lv'in d){const g=+$('#lg').value,o={id:'l'+uid(),k:'log',s:N,g,who:sh.who,c:sh.c,d:Date.now()};sh=null;sheet();Store.put(o);toast('حُفظ التسميع')}
 else if(d.st){const[i,j]=d.st.split('.').map(Number),id=`st-${N}-${i}`,o=Store.r[id]||{id,k:'st',s:N,x:[]},x=o.x.includes(j)?o.x.filter(a=>a!==j):[...o.x,j];Store.put({...o,g:i,x})}
 else if('ses'in d){const o=SH();if(o.next)open({kind:'ses',s:o.next,c:0,n:''});else open({kind:'shk',date:ymd(Date.now()),next:1})}
 else if('shk'in d){const o=SH();open({kind:'shk',date:o.date||ymd(Date.now()),next:o.next||1})}
 else if('shs'in d){const v=$('#sd').value,n=+$('#ss').value;sh=null;sheet();Store.put({...SH(),date:v,next:n})}
 else if('ssv'in d){grab();const o=SH(),s=sh.s,L={id:'l'+uid(),k:'log',s,g:-1,who:'الشيخ',c:sh.c,n:sh.n.trim(),d:Date.now(),ses:true};let nd=new Date(loc(o.date||ymd(Date.now())));do nd.setDate(nd.getDate()+7);while(nd.getTime()<=mid(Date.now()));sh=null;sheet();Store.put(L);Store.put({...o,last:s,next:Math.min(114,s+1),date:ymd(nd),done:[...new Set([...o.done,s])]});toast('تقبّل الله منك. حُفظ التسميع')}
 else if(d.dn){const o=SH(),n=+d.dn;Store.put({...o,done:o.done.includes(n)?o.done.filter(x=>x!==n):[...o.done,n]})}
 else if(d.f){filt=d.f;draw()}
 else if(d.bk==='o'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(Object.values(Store.r))],{type:'application/json'}));l.download='سجل حفظي.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)}
 else if(b.id==='save'){Store.boot().catch(()=>{});open({kind:'acct'})}
 else if('gin'in d){if(!Store.auth)return toast('لحظة، ما زال التحميل جاريًا');Store.signIn().then(()=>{close();toast('سجّلت الدخول')}).catch(e=>toast({'auth/popup-blocked':'المتصفح حجب نافذة الدخول. اسمح بها ثم أعد المحاولة.','auth/network-request-failed':'لا يوجد اتصال.'}[e.code]||'لم يكتمل الدخول. جرّب من كروم أو سفاري.'))}
 else if('gout'in d){Store.push().finally(()=>Store.auth.signOut().then(()=>{close();toast('سجّلت الخروج.')}))}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sh)close();if(!sh&&two&&U.tab==='mushaf'&&/^Arrow(Left|Right)$/.test(e.key)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();flip(e.key==='ArrowLeft'?1:-1);return}if(!sh&&U.tab==='mushaf'&&U.mode==='test'&&!/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)&&(e.key===' '||e.key==='Enter')){e.preventDefault();$(`[data-rv=${e.key===' '?'w':'a'}]`).click();return}if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.w){e.preventDefault();e.target.click()}});
document.addEventListener('change',async e=>{if(e.target.id!=='bf'||!e.target.files[0])return;try{const L=JSON.parse(await e.target.files[0].text());if(!Array.isArray(L))throw 0;const G=L.filter(x=>x&&typeof x.id==='string'&&/^(err|mk|free|log|st|sh)$/.test(x.k));Store.merge(G);Store.up();toast('استُرجع السجل: '+ar(G.length))}catch(x){toast('الملف غير صالح')}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>S&&U.tab==='mushaf'&&(two!==book()||tight!==(two&&innerWidth<900)?draw():(measure(),fit(),margins())),120)});
Store.load();turn(U.n,null,U.bk).then(()=>document.fonts.ready).then(()=>S&&U.tab==='mushaf'&&margins());Store.cloud();
}
