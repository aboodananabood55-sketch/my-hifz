{
let N=72,S,T={},W=[];const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),DAY=864e5;
const day=t=>{try{return new Date(t).toLocaleDateString('ar-JO',{day:'numeric',month:'long'}).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])}catch(e){return''}};
const TY={forget:'نسيت',swap:'بدّلت كلمة',sim:'متشابه',har:'حركة',let:'حرف',add:'زدت شيئًا',stop:'وقف',taj:'تجويد',oth:'غير ذلك'};
const MARK={'\u064e':'فتحة','\u064f':'ضمة','\u0650':'كسرة','\u0651':'شدة','\u06e1':'سكون','\u0652':'ألف لا تُنطق','\u064b':'تنوين فتح','\u0657':'تنوين فتح','\u064c':'تنوين ضم','\u065e':'تنوين ضم','\u064d':'تنوين كسر','\u0656':'تنوين كسر','\u0670':'ألف خنجرية','\u0653':'مد','\u06e5':'صلة بواو','\u06e6':'صلة بياء','\u06e2':'ميم صغيرة','\u06ed':'ميم صغيرة','\u0654':'همزة'};
const PEN={r:'أحمر',b:'أزرق',g:'أخضر',p:'رصاص'},segOf=v=>v?S.segs.findIndex(g=>v>=g.a&&v<=g.b):-9;
/* السورة المفتوحة */
function use(n){N=HIFZ.S[n]?.segs?n:72;S=HIFZ.S[N];T={};W=[];for(const p of S.pages)for(const l of p.lines)for(const x of l)if(x&&x.w){T[x.v+'.'+x.w]=x.t;W.push(x)}}
const last=v=>W.filter(x=>x.v===v).length,rng=e=>{const o=[];for(let i=e.w;i<=(e.w2||e.w);i++)o.push(T[e.v+'.'+i]);return o};
/* الحرف مع كل ما فوقه وتحته */
const letters=t=>t.replace(/[\u06d6-\u06db]/g,'').match(/[^\u064b-\u065f\u0670\u06d6-\u06ed][\u064b-\u065f\u0670\u06d6-\u06ed]*/g)||[];
const redWord=e=>{const r=rng(e);if(e.l==null||e.l<0||r.length>1)return esc(r.join(' '));return letters(r[0]).map((c,i)=>i===e.l?`<span>${esc(c)}</span>`:esc(c)).join('')};
let U={n:72,tab:'mushaf',seg:-1,mode:'read',col:1,sim:0,er:1,mk:1,mg:1,first:0};try{Object.assign(U,JSON.parse(localStorage.getItem('hifz-ui')||'{}'))}catch(e){}
U.mode='read';const h=location.hash.slice(1);if(['mushaf','story','plan','errors'].includes(h))U.tab=h;
const keepU=()=>{try{localStorage.setItem('hifz-ui',JSON.stringify(U))}catch(e){}};
let sel=null,shown=new Set(),sh=null,lastW=null;
const errs=()=>Store.all('err',N),act=()=>errs().filter(e=>!e.ok),inSeg=(e,i)=>i<0||segOf(e.v)===i;
const level=i=>{const n=act().filter(e=>segOf(e.v)===i).length;return Math.min(5,S.segs[i].lv+(n>=5?2:n>=2?1:0))},dots=n=>`<span class="dots" aria-label="${ar(n)} من ٥">${'●'.repeat(n)}${'○'.repeat(5-n)}</span>`;
/* ---------- المصحف ---------- */
function pageHTML(P){
 const E=errs(),M=Store.all('mk',N),simW=new Set();if(U.sim)for(const s of S.sims)for(const[v,a,b]of s.r)for(let i=a;i<=b;i++)simW.add(v+'.'+i);
 const at=(L,x)=>L.filter(e=>e.v===x.v&&x.w>=e.w&&x.w<=(e.w2||e.w));
 const word=x=>{if(!x)return'';const s=segOf(x.v),k=x.v+'.'+x.w,c=['w'],end=!x.w;if(end)c.push('end');else{if(simW.has(k))c.push('sim');if(U.mode==='test'&&(U.seg<0||s===U.seg)&&!shown.has(k)&&!(U.first&&x.w===1))c.push('hid')}
  if(U.seg>=0&&s!==U.seg)c.push('dim');let d='';
  if(!end){for(const e of at(E,x)){const k=e.ok?'--pg':'--pr';if(e.l>=0&&!e.w2){const n=letters(x.t).length,below=/[\u0650\u0656\u064d]/.test(e.m||''),z=e.m?'.6em':'.95em';d+=`<s class="er" style="--k:var(${k});width:${z};height:${z};right:calc(${((e.l+.5)/n*100).toFixed(1)}% - ${e.m?'.3em':'.47em'});top:${e.m?(below?'1.3em':'.3em'):'.62em'}"></s>`}else d+=`<u class="er" style="--k:var(${k})"></u>`}
   for(const m of at(M,x)){d+=m.sh==='o'?`<s class="mk all" style="--k:var(--p${m.c})"></s>`:`<u class="mk" style="--k:var(--p${m.c})"></u>`;if(m.num&&x.w===m.w)d+=`<em class="mk" style="--k:var(--p${m.c})">${ar(m.num)}</em>`}}
  return`<span class="${c.join(' ')}" ${end?'':`data-w="${k}" role="button" aria-label="${esc(x.t)}"`} style="${U.col?`--c:var(--s${s})`:''}"><i>${x.g}</i>${d}</span>`};
 const R=P.p%2,first=P.lines.some(l=>l[0].v===1);
 return`<section class="leaf ${R?'R':'L'} ${U.mg?'':'nomg'}" data-p="${P.p}"><style>@font-face{font-family:P${P.p};src:url(fonts/p${P.p}.woff2);font-display:block}</style>
 <div class="pg"><div class="pin"><div class="top"><span>الجزء ${ar(S.juz)}</span><span>سورة ${S.name}</span></div><div class="lines">${first?`<div class="sn">${S.title}</div><div class="bs">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>`:''}${P.lines.map(l=>`<div class="ln" style="font-family:P${P.p}">${l.map(word).join('')}</div>`).join('')}</div></div><div class="no"><b>${ar(P.p)}</b></div></div>
 <div class="mg" title="اضغط على سطر فارغ لتكتب ملاحظة"></div><div class="ft"></div><svg aria-hidden="true"></svg></section>`}
const what=e=>e.m?MARK[e.m]:e.l>=0?'حرف':TY[e.t]||'خطأ';
const noteHTML=e=>e.k==='free'?`<q>${esc(e.n)}</q>`:`<b>${redWord(e)}</b>${e.n?`<q>${esc(e.n)}</q>`:` <small>${what(e)}</small>`}${e.d&&e.d.length>1?` <small>×${ar(e.d.length)}</small>`:''}`;
/* الملاحظات بجانب سطرها، وما لا يتسع ينزل أسفل الصفحة كما في الدفتر */
function margins(){$$('.leaf').forEach(leaf=>{const p=+leaf.dataset.p,mg=$('.mg',leaf),ft=$('.ft',leaf),svg=$('svg',leaf);mg.innerHTML=ft.innerHTML=svg.innerHTML='';if(!U.mg)return;
 const B=leaf.getBoundingClientRect(),mb=mg.getBoundingClientRect(),L=[];
 if(U.er&&U.mode!=='test')for(const e of errs()){if(!inSeg(e,U.seg))continue;const w=$(`[data-w="${e.v}.${e.w}"]`,leaf);if(w){const r=w.getBoundingClientRect();L.push({e,w:r,y:r.top+r.height*.25-mb.top,x:r.left})}}
 for(const e of Store.all('free',N))if(e.p===p)L.push({e,y:e.y*mb.height});
 L.sort((a,b)=>a.y-b.y||b.x-a.x);let y=0;const H=mb.height;
 for(const o of L){const n=document.createElement('button');n.className='nt'+(o.e.ok?' ok':'')+(sel===o.e.id?' on':'');n.dataset.n=o.e.id;n.innerHTML=noteHTML(o.e);mg.append(n);const h=n.offsetHeight,t=Math.max(y,Math.min(o.y,H-h));if(t+h>H+2){ft.append(n)}else{n.style.top=t+'px';y=t+h+3}o.n=n}
 const NS='http://www.w3.org/2000/svg';for(const o of L){if(!o.w)continue;const r=o.n.getBoundingClientRect(),inF=o.n.parentNode===ft;if(inF&&sel!==o.e.id)continue;const R=leaf.classList.contains('R'),wx=(R?o.w.right:o.w.left)-B.left,wy=o.w.bottom-B.top-o.w.height*.14,nx=(inF?r.left+r.width/2:R?r.left:r.right)-B.left,ny=(inF?r.top:r.top+10)-B.top;
  const q=document.createElementNS(NS,'path');q.setAttribute('d',`M${wx-3} ${wy}C${(wx+nx)/2} ${wy+3} ${(wx+nx)/2} ${ny} ${nx} ${ny}`);if(sel===o.e.id)q.setAttribute('class','on');svg.append(q)}})}
function mushaf(){
 return`<div class="bar"><div class="chips"><button class="chip ${U.seg<0?'on':''}" data-seg="-1">السورة كلها</button>${S.segs.map((g,i)=>`<button class="chip ${U.seg===i?'on':''}" data-seg="${i}"><span class="tab" style="--c:var(--s${i})"></span> ${g.t} <small>${ar(g.a)}–${ar(g.b)}</small></button>`).join('')}</div>
 <div class="row tools"><div class="seg"><button data-mode="read" class="${U.mode==='read'?'on':''}">قراءة</button><button data-mode="test" class="${U.mode==='test'?'on':''}">تسميع</button></div>
 ${[['col','الألوان'],['er','الأخطاء'],['mk','الأقلام'],['sim','المتشابه'],['mg','الحاشية']].map(([k,t])=>`<button class="tg ${U[k]?'on':''}" data-tg="${k}" aria-pressed="${!!U[k]}">${t}</button>`).join('')}</div></div>
 <div id="pages" class="${U.er?'':'hide-er'} ${U.mk?'':'hide-mk'}">${S.pages.filter(p=>U.seg<0||p.lines.some(l=>l.some(x=>x&&segOf(x.v)===U.seg))).map(pageHTML).join('')}</div>
 ${U.mode==='test'?`<div class="tas"><button data-rv="w">الكلمة التالية</button><button data-rv="a">الآية كلها</button><button data-rv="e">أخطأتُ هنا</button><button class="g" data-rv="f">${U.first?'أخفِ أول كلمة':'أظهر أول كلمة'}</button><button class="g" data-rv="0">من البداية</button><button class="g" data-log="${U.seg}">سجّل التسميع</button></div>`:'<p class="mu">اضغط على أي كلمة لتسجّل خطأ أو تضع علامة بالقلم. واضغط على سطر فارغ في الحاشية لتكتب ملاحظة حرة.</p>'}`}
/* ---------- القصة ---------- */
const story=()=>S.segs.map((g,i)=>`<article class="card" style="--c:var(--s${i})"><div class="hd"><div><h2>${g.t}</h2><span class="mu">الآيات ${ar(g.a)} إلى ${ar(g.b)}</span></div><button class="btn" data-go="${i}">افتحه في المصحف</button></div>
 <ol class="chain">${g.chain.map((c,j)=>`<li><b>${ar(g.a+j)}</b>${c}</li>`).join('')}</ol><div class="story">${g.story.map(p=>`<p>${p}</p>`).join('')}</div>
 <p class="lnk"><strong>الرابط مع ما بعده:</strong> ${g.link}</p><dl>${g.words.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
 <p class="mu">المصدر: ${g.src}. الصياغة مختصرة منها، وليست نصها الحرفي.</p>
 <details><summary>نص تفسير السعدي لهذه الآيات</summary>${Array.from({length:g.b-g.a+1},(_,j)=>`<p><strong>${ar(g.a+j)}.</strong> ${esc(S.saadi[g.a+j]||'')}</p>`).join('')}</details></article>`).join('');
/* ---------- الخطة: مراجعة تتباعد كلما سمّعت بدون أخطاء ---------- */
const GAP=[1,1,3,7,14,30],mid=t=>new Date(t).setHours(0,0,0,0);
function state(i){const L=Store.all('log',N).filter(l=>l.g===i||l.g===-1).sort((a,b)=>a.d-b.d);if(!L.length)return{n:0,t:'لم تسمّعه هنا بعد',due:0};let k=0;for(const l of L)k=l.c===0?Math.min(k+1,5):l.c<=2?Math.max(k,1):0;const z=L[L.length-1],due=mid(z.d)+GAP[k]*DAY,df=Math.round((due-mid(Date.now()))/DAY);return{n:L.length,k,z,due,df,t:df<=0?'مراجعته اليوم':df===1?'مراجعته غدًا':`مراجعته بعد ${ar(df)} أيام`}}
const NM=HIFZ.names,ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},loc=s=>new Date(s+'T00:00:00').getTime();
const SH=()=>Store.r.sheikh||{id:'sheikh',k:'sh',s:0,date:'',next:0,last:0,done:[]};
const when=s=>{if(!s)return'';const n=Math.round((loc(s)-mid(Date.now()))/DAY),w=new Date(loc(s)).toLocaleDateString('ar-JO',{weekday:'long'});return(n===0?'اليوم':n===1?'غدًا':n===2?'بعد غد':n>0?`بعد ${ar(n)} أيام`:'فات موعده')+`، ${w} ${day(loc(s))}`};
function sheikh(){const o=SH(),L=Object.values(Store.r).filter(x=>x.k==='log'&&!x.del&&x.ses).sort((a,b)=>b.d-a.d).slice(0,5),cell=n=>`<button data-dn="${n}" class="${o.done.includes(n)?'on':''} ${o.next===n?'nx':''}" aria-pressed="${o.done.includes(n)}">${NM[n-1]}</button>`,J=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),c30=J(78,114).filter(n=>o.done.includes(n)).length,c29=J(67,77).filter(n=>o.done.includes(n)).length;
 return`<div class="card shk"><h2>${o.next?`مع الشيخ: سورة ${NM[o.next-1]}`:'مع الشيخ'}</h2><p style="font-size:18px">${o.date?when(o.date):'لم تحدد موعدًا بعد.'}</p>
 ${o.next&&!HIFZ.S[o.next]?`<p class="mu">سورة ${NM[o.next-1]} ليست على الموقع بعد. قل لكلود: «أضف سورة ${NM[o.next-1]}».</p>`:''}
 <div class="row"><button class="btn pri" data-ses>سمّعتُ للشيخ</button><button class="btn" data-shk>غيّر الموعد أو السورة</button></div>
 <h3>الجزء ٢٩ <span class="mu">${ar(c29)} من ١١</span></h3><div class="sur">${J(67,77).map(cell).join('')}</div>
 <details><summary>الجزء ٣٠: ${c30===37?'مكتمل':ar(c30)+' من ٣٧'}</summary><div class="sur">${J(78,114).map(cell).join('')}</div></details><p class="mu" style="margin-top:8px">اضغط على السورة لتشير إلى أنك سمّعتها.</p>
 ${L.map(l=>`<div class="er-l"><div><strong>${NM[l.s-1]}</strong> <span class="mu">${day(l.d)}، أخطاء: ${ar(l.c)}</span>${l.n?`<br>${esc(l.n)}`:''}</div><button class="btn" data-dl="${l.id}">حذف</button></div>`).join('')}</div>`}
const STEP=['اسمعه من قارئ واحد','اقرأه نظرًا ١٠ مرات','غيبًا ٣ مرات','صلِّ به'];
function plan(){const X=S.segs.map((g,i)=>({g,i,s:state(i),e:act().filter(e=>segOf(e.v)===i).length})),D=X.filter(x=>x.s.due<=Date.now()).sort((a,b)=>(b.e-a.e)||level(b.i)-level(a.i)),d=D[0];
 return sheikh()+`<div class="card"><h2>${d?`ابدأ اليوم بمقطع «${d.g.t}»`:'لا مراجعة مستحقة اليوم'}</h2><p class="mu">${d?`الآيات ${ar(d.g.a)} إلى ${ar(d.g.b)}. أخطاؤك المفتوحة فيه: ${ar(d.e)}، وهو الأولى بين المقاطع المستحقة اليوم.`:'سمّعت كل المقاطع في وقتها. راجع السورة كاملة إن أحببت.'}</p><div class="row">${d?`<button class="btn pri" data-test="${d.i}">سمّعه الآن</button>`:''}<button class="btn" data-log="-1">سجّل تسميعًا</button></div></div>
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
 if(sh.kind==='shk')H=`<h2>الموعد القادم</h2><label for="sd">التاريخ</label><input id="sd" type="date" value="${esc(sh.date)}"><label for="ss">السورة</label><select id="ss">${NM.map((n,i)=>`<option value="${i+1}" ${sh.next===i+1?'selected':''}>${ar(i+1)}. ${n}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button class="btn pri" data-shs>احفظ</button></div>`;
 const y=$('.sheet')?.scrollTop||0;o.innerHTML=`<div class="sheet" role="dialog" aria-label="تفاصيل"><button class="x" data-cl aria-label="إغلاق">×</button>${H}</div>`;$('.sheet').scrollTop=y}
let tt;function toast(t,undo){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.innerHTML=`<span>${t}</span>${undo?'<button>تراجع</button>':''}`;if(undo)$('button',d).onclick=()=>{undo();d.remove()};document.body.append(d);clearTimeout(tt);tt=setTimeout(()=>d.remove(),6000)}
/* ---------- الرسم ---------- */
function draw(){document.body.dataset.tab=U.tab;$$('[data-tab]',$('nav')).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===U.tab));const x=$('.chips')?.scrollLeft;const pk=$('#pick');pk.innerHTML=Object.values(HIFZ.S).filter(s=>s.segs).map(s=>`<option value="${s.n}" ${s.n===N?'selected':''}>سورة ${s.name}</option>`).join('');$('#ttl').textContent='سورة '+S.name;pk.hidden=pk.options.length<2;$('#ttl').hidden=!pk.hidden;$('#sub').textContent=`الأخطاء المفتوحة: ${ar(act().length)}${SH().next&&SH().date?`. الشيخ ${when(SH().date).split('،')[0]}: ${NM[SH().next-1]}`:''}`;
 $('#app').innerHTML={mushaf,story,plan,errors}[U.tab]();if(x!=null&&$('.chips'))$('.chips').scrollLeft=x;if(U.tab==='mushaf'){mark();margins()}keepU()}
const mark=()=>{$$('.w.sel').forEach(w=>w.classList.remove('sel'));if(sh?.kind==='word')for(let i=sh.w;i<=(sh.w2||sh.w);i++)$(`[data-w="${sh.v}.${i}"]`)?.classList.add('sel')};
const open=o=>{sh=o;$('#over').innerHTML='';sheet();if(U.tab==='mushaf'){mark();margins()}};
const close=()=>{sh=null;sel=null;sheet();if(U.tab==='mushaf'){mark();margins()}};
const go=()=>W.filter(x=>U.seg<0||segOf(x.v)===U.seg).filter(x=>!(U.first&&x.w===1));
const reveal=a=>{a.forEach(x=>shown.add(x.v+'.'+x.w));lastW=a.at(-1)||lastW;$$('.w.hid').forEach(w=>{if(shown.has(w.dataset.w))w.classList.remove('hid')});const w=lastW&&$(`[data-w="${lastW.v}.${lastW.w}"]`);if(w){const r=w.getBoundingClientRect();if(r.bottom>innerHeight-170||r.top<130)w.scrollIntoView({block:'center'})}};
Store.on=()=>{const a=document.activeElement;if(sh&&a&&/TEXTAREA|INPUT/.test(a.tagName)){if(U.tab==='mushaf')draw()}else{draw();if(sh)sheet()}};
const grab=()=>{const n=$('#nn'),m=$('#num');if(n&&sh)sh.n=n.value;if(m&&sh)sh.num=m.value};
document.addEventListener('input',grab);
document.addEventListener('click',ev=>{const b=ev.target.closest('button,[data-w],.mg');if(!b)return;const d=b.dataset;
 if(d.tab){U.tab=d.tab;close();history.replaceState(null,'','#'+d.tab);draw();scrollTo(0,0)}
 else if(d.seg){U.seg=+d.seg;shown.clear();draw()}
 else if(d.mode){U.mode=d.mode;shown.clear();lastW=null;close();draw()}
 else if(d.tg){U[d.tg]=U[d.tg]?0:1;draw()}
 else if(d.go||d.test){U.seg=+(d.go||d.test);U.tab='mushaf';U.mode=d.test?'test':'read';shown.clear();history.replaceState(null,'','#mushaf');draw();scrollTo(0,0)}
 else if(d.w){const[v,w]=d.w.split('.').map(Number);if(b.classList.contains('hid')){const L=go(),i=L.findIndex(x=>x.v===v&&x.w===w);reveal(L.slice(0,i+1).filter(x=>!shown.has(x.v+'.'+x.w)))}else{const e=errs().find(x=>x.v===v&&w>=x.w&&w<=(x.w2||x.w));sel=e?.id||null;open(blank(v,w))}}
 else if(d.rv){const L=go(),r=L.filter(x=>!shown.has(x.v+'.'+x.w));if(d.rv==='w')reveal(r.slice(0,1));if(d.rv==='a'&&r[0])reveal(r.filter(x=>x.v===r[0].v));if(d.rv==='0'){shown.clear();lastW=null;draw()}if(d.rv==='f'){U.first=U.first?0:1;draw()}if(d.rv==='e'){if(lastW)open(blank(lastW.v,lastW.w));else toast('اكشف كلمة أولًا، ثم سجّل الخطأ عليها')}if(/[wa]/.test(d.rv)&&r.length&&!L.some(x=>!shown.has(x.v+'.'+x.w)))toast('وصلت إلى آخر المقطع. سجّل التسميع إذا انتهيت.')}
 else if(d.n){const e=Store.r[d.n];if(!e)return;sel=e.id;if(e.k==='free')open({kind:'free',id:e.id,n:e.n});else open(blank(e.v,e.w))}
 else if(b.classList.contains('mg')){if(U.mode==='test')return;const r=b.getBoundingClientRect();open({kind:'free',id:'',n:'',p:+b.closest('.leaf').dataset.p,y:Math.min(.97,Math.floor((ev.clientY-r.top)/34)*34/r.height)});$('#nn').focus()}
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sh)close();if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.w){e.preventDefault();e.target.click()}});
document.addEventListener('change',async e=>{if(e.target.id!=='bf'||!e.target.files[0])return;try{const L=JSON.parse(await e.target.files[0].text());if(!Array.isArray(L))throw 0;const G=L.filter(x=>x&&typeof x.id==='string'&&/^(err|mk|free|log|st|sh)$/.test(x.k));Store.merge(G);Store.up();toast('استُرجع السجل: '+ar(G.length))}catch(x){toast('الملف غير صالح')}});
$('#pick').onchange=e=>{U.n=+e.target.value;U.seg=-1;shown.clear();lastW=null;use(U.n);close();draw();scrollTo(0,0)};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>U.tab==='mushaf'&&margins(),120)});
Store.load();use(U.n);draw();document.fonts.ready.then(()=>U.tab==='mushaf'&&margins());Store.cloud();
}
