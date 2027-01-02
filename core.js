/* البيانات والحفظ. كل سجل مستند مستقل {id,k,s,...,u}. الأنواع: err خطأ، mk علامة قلم، free ملاحظة حرة، log تسميع، st خطوات الخطة.
   لا تغيّر أسماء الحقول: سجلات الحفظ القديمة تعتمد عليها. */
const HIFZ={S:{},V:(document.currentScript.src.split('?')[1]||''),js(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u+'?'+this.V;s.onload=ok;s.onerror=()=>{s.remove();no(Error(u))};document.head.append(s)})},
 /* يحمّل ملفات السورة الثلاثة مرة واحدة. السور المتاحة وأسماؤها المشكولة في data/list.js */
 load(n){const f='data/'+String(n).padStart(3,'0');this.L=this.L||{};return this.L[n]=this.L[n]||Promise.all([f+'.pages.js',f+'.js',f+'.saadi.js'].map(u=>this.js(u))).catch(e=>{delete this.L[n];throw e})},
 surah(o){Object.assign(this.S[o.n]=this.S[o.n]||{},o)},pages(n,p){(this.S[n]=this.S[n]||{}).pages=p},saadi(n,t){(this.S[n]=this.S[n]||{}).saadi=t}};
const Store={r:{},on:()=>{},st:'على هذا الجهاز',col:null,KEY:'hifz-v1',
 /* لكل حساب سجله على الجهاز: hifz-v1-{uid}. والمفتاح hifz-v1 وحده لمن لم يدخل. hifz-who آخر من دخل. */
 read(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}},
 load(){let w='';try{w=localStorage.getItem('hifz-who')||''}catch(e){}this.KEY=w?'hifz-v1-'+w:'hifz-v1';this.r=this.read(this.KEY)},
 who(uid){const k=uid?'hifz-v1-'+uid:'hifz-v1';if(k!==this.KEY){this.keep();this.KEY=k;this.r=this.read(k)}
  if(uid){const g=this.read('hifz-v1');for(const x of Object.values(g))if(!this.r[x.id]||(x.u||0)>(this.r[x.id].u||0))this.r[x.id]=x;try{localStorage.removeItem('hifz-v1')}catch(e){}this.keep()}
  try{uid?localStorage.setItem('hifz-who',uid):localStorage.removeItem('hifz-who')}catch(e){}this.on()},
 keep(){try{localStorage.setItem(this.KEY,JSON.stringify(this.r))}catch(e){}},
 all(k,s){return Object.values(this.r).filter(x=>x&&!x.del&&x.k===k&&x.s===s)},
 put(o){o={...o,u:Date.now()};this.r[o.id]=o;this.keep();this.up(o);this.on();return o},
 del(id){const o=this.r[id];if(o)this.put({...o,del:true});return o},
 /* الحساب: مستند واحد users/{uid}/bank/hifz فيه السجلات كلها نصًا، ويُدمج كل سجل بالأحدث. المشروع نفسه في موقع النسائية، ومعه تسجيل الدخول. */
 user:null,auth:null,db:null,ready:null,tm:null,un:null,
 FB:{apiKey:'AIzaSyCqIIGQLwMe50xNCxt5YaoRNwuE5hZz14c',authDomain:'obgyn-study.firebaseapp.com',projectId:'obgyn-study',storageBucket:'obgyn-study.firebasestorage.app',messagingSenderId:'492267534275',appId:'1:492267534275:web:58b8e464d95ad4b77e2f76'},
 up(){if(!this.user)return;clearTimeout(this.tm);this.tm=setTimeout(()=>this.push(),900)},
 say(t){this.st=t;const e=document.getElementById('save');if(e)e.innerHTML='<b></b><small></small>',e.firstChild.textContent=this.user?(this.user.displayName||this.user.email||'حسابي').split(' ')[0]:'الدخول',e.lastChild.textContent=t,e.classList.toggle('warn',/لم يقبل|سيُحفظ/.test(t))},
 merge(L){let ch=false;for(const x of L)if(x&&x.id&&(!this.r[x.id]||(x.u||0)>(this.r[x.id].u||0))){this.r[x.id]={...x};ch=true}if(ch){this.keep();this.on()}return ch},
 doc(){return this.db.collection('users').doc(this.user.uid).collection('bank').doc('hifz')},
 async push(){const me=this.user;if(!me)return;try{let got=[];await this.db.runTransaction(async t=>{const d=this.doc(),s=await t.get(d);got=s.exists?JSON.parse(s.data().s||'[]'):[];const m=new Map(got.map(x=>[x.id,x]));let ch=!s.exists;for(const x of Object.values(this.r)){const y=m.get(x.id);if(!y||(x.u||0)>(y.u||0)){m.set(x.id,x);ch=true}}if(ch)t.set(d,{s:JSON.stringify([...m.values()]),u:Date.now()})});if(me!==this.user)return;this.merge(got);this.say('محفوظ في حسابك')}
  catch(e){this.say(e?.code==='permission-denied'?'الحساب لم يقبل الحفظ، والسجل على هذا الجهاز':'سيُحفظ في حسابك عند عودة الاتصال')}},
 boot(){return this.ready=this.ready||(async()=>{const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)}),b='https://www.gstatic.com/firebasejs/10.12.2/firebase-';await js(b+'app-compat.js');await Promise.all([js(b+'auth-compat.js'),js(b+'firestore-compat.js')]);firebase.initializeApp(this.FB);this.auth=firebase.auth();this.db=firebase.firestore();
  this.auth.onAuthStateChanged(u=>{this.user=u;clearTimeout(this.tm);this.who(u?.uid);this.un?.();this.un=null;try{u?localStorage.setItem('hifz-in','1'):localStorage.removeItem('hifz-in')}catch(e){}this.say(u?'جارٍ الحفظ':'على هذا الجهاز');if(u)this.push().then(()=>{if(this.user===u)this.un=this.doc().onSnapshot(s=>{if(this.user===u&&s.exists&&!s.metadata.hasPendingWrites)try{this.merge(JSON.parse(s.data().s))}catch(e){}},()=>{})})})})().catch(e=>{this.ready=null;throw e})},
 async signIn(){const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await this.auth.signInWithPopup(p)},
 cloud(){this.say(this.st);let f;try{f=localStorage.getItem('hifz-in')||localStorage.getItem('obg-learn-in')}catch(e){}if(f)this.boot().catch(()=>{});addEventListener('online',()=>this.push())}};
HIFZ.names=["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
