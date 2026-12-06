/* MaxWell Ön Muhasebe — Firebase sürümü (web, masaüstü, Android) */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
{
/* ===== MaxWell Ön Muhasebe — çekirdek ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const BR=window.AndroidBridge||null;
const IMG={logo:'img/logo.png',mono:'img/mono.png'};
const DOMAIN='maxwell-proforma.example.com',EXP_DAYS=90,WARN_DAYS=7,DAY=864e5,CFGK='mw-fb-config';
const FBV='10.12.2',CDN=`https://www.gstatic.com/firebasejs/${FBV}/`;
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'unavailable'}),ms))]);

const CUR={TRY:{lbl:'TL',tr:'Türk Lirası',trs:'Kuruş',en:'Turkish Lira',ens:'Kuruş'},USD:{lbl:'USD',tr:'ABD Doları',trs:'Sent',en:'US Dollars',ens:'Cents'},EUR:{lbl:'EUR',tr:'Euro',trs:'Sent',en:'Euros',ens:'Cents'},GBP:{lbl:'GBP',tr:'İngiliz Sterlini',trs:'Peni',en:'Pounds Sterling',ens:'Pence'}};
const CURS=Object.keys(CUR);
const UNITS={'Adet':'Pcs','Hizmet':'Service','Saat':'Hour','Gün':'Day','Ay':'Month','Yıl':'Year','Kg':'Kg','Ton':'Tonne','Metre':'Metre','m²':'m²','m³':'m³','Litre':'Litre','Paket':'Pack','Kutu':'Box','Koli':'Carton','Takım':'Set','Set':'Set','Lot':'Lot','Rulo':'Roll'};
const VATS=[20,10,1,0];
const COND=[['payment','Ödeme Şekli','Payment Method'],['paymentTerm','Ödeme Vadesi','Payment Terms'],['delivery','Teslim Şekli','Delivery Terms'],['deliveryTime','Teslim Süresi','Delivery Time'],['shipping','Nakliye','Shipping'],['warranty','Garanti','Warranty']];
const PARTY=[['name','Firma ünvanı / Ad Soyad',1],['contact','Yetkili kişi'],['phone','Telefon'],['address','Adres',1],['city','İlçe / İl'],['country','Ülke'],['taxOffice','Vergi dairesi'],['taxNo','Vergi / T.C. kimlik no'],['email','E-posta',1]];
const MODS=[['dash','Güncel Durum'],['sales','Satışlar'],['purchases','Giderler'],['staff','Çalışanlar'],['cash','Kasa, Banka, Çek'],['stock','Stok ve Depo'],['reports','Raporlar'],['settings','Şirket ayarları']];
const KIND={
  quote:{t:'Teklif / Proforma',list:'Teklifler ve Proformalar',pre:'PF',perm:'sales',party:'customer',route:'quotes',title:['PROFORMA FATURA','PROFORMA INVOICE'],st:{draft:'Taslak',sent:'Gönderildi',ok:'Onaylandı',rejected:'Reddedildi',cancel:'İptal'},def:'draft'},
  order:{t:'Sipariş',list:'Siparişler',pre:'SP',perm:'sales',party:'customer',route:'orders',title:['SİPARİŞ ONAYI','ORDER CONFIRMATION'],st:{open:'Açık',shipped:'Sevk edildi',invoiced:'Faturalandı',cancel:'İptal'},def:'open'},
  sale:{t:'Satış Faturası',list:'Satış Faturaları',pre:'SF',perm:'sales',party:'customer',route:'sales',title:['FATURA','INVOICE'],st:{issued:'Kesildi',cancel:'İptal'},def:'issued'},
  purchase:{t:'Alış Faturası',list:'Alış Faturaları',pre:'AF',perm:'purchases',party:'supplier',route:'purchases',title:['ALIŞ FATURASI','PURCHASE INVOICE'],st:{recorded:'Kaydedildi',cancel:'İptal'},def:'recorded'},
  dispatch:{t:'İrsaliye',list:'İrsaliyeler',pre:'IR',perm:'stock',party:'any',route:'dispatches',title:['SEVK İRSALİYESİ','DELIVERY NOTE'],st:{issued:'Düzenlendi',cancel:'İptal'},def:'issued'}
};
const EXP_CATS=['Kira','Elektrik','Su','Doğalgaz','İnternet / Telefon','Yakıt','Yemek','Kırtasiye','Kargo','Bakım / Onarım','Vergi / Harç','Muhasebe','Sigorta','Banka masrafı','Diğer'];

/* numbers, dates, words */
const NF2=new Intl.NumberFormat('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2}),NFQ=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3}),NF4=new Intl.NumberFormat('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:4}),NF0=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0});
const f2=n=>NF2.format(n||0),fq=n=>NFQ.format(n||0),f0=n=>NF0.format(n||0);
const money=(n,c='TRY')=>`${f2(n)} ${(CUR[c]||{lbl:c}).lbl}`;
function num(v){if(typeof v==='number')return isFinite(v)?v:0;let s=String(v??'').trim().replace(/\s|%/g,'');if(!s)return 0;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const n=parseFloat(s);return isFinite(n)?n:0}
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const dmy=s=>{const d=pd(s);return d?`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`:''};
const addDays=(s,n)=>{const d=pd(s);if(!d)return'';d.setDate(d.getDate()+Math.round(n||0));return ymd(d)};
const daysBetween=(a,b)=>{const x=pd(a),y=pd(b);return x&&y?Math.round((y-x)/DAY):0};
const tsMs=x=>x?(typeof x.toMillis==='function'?x.toMillis():typeof x==='number'?x:(x.seconds?x.seconds*1000:0)):0;
const dmyMs=ms=>{if(!ms)return'—';const d=new Date(ms);return`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`};
const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const TO=['','Bir','İki','Üç','Dört','Beş','Altı','Yedi','Sekiz','Dokuz'],TT=['','On','Yirmi','Otuz','Kırk','Elli','Altmış','Yetmiş','Seksen','Doksan'];
const tr3=n=>{const h=Math.floor(n/100),t=Math.floor(n%100/10),o=n%10;return[h?(h>1?TO[h]+' ':'')+'Yüz':'',TT[t],TO[o]].filter(Boolean).join(' ')};
function trInt(n){if(!n)return'Sıfır';const g=[Math.floor(n/1e9),Math.floor(n/1e6)%1000,Math.floor(n/1e3)%1000,n%1000],nm=['Milyar','Milyon','Bin',''],o=[];g.forEach((x,i)=>{if(!x)return;o.push(i===2&&x===1?'Bin':(tr3(x)+' '+nm[i]).trim())});return o.join(' ')}
const EO=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],ET=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const en3=n=>{const h=Math.floor(n/100),r=n%100,s=[];if(h)s.push(EO[h]+' Hundred');if(r)s.push(r<20?EO[r]:ET[Math.floor(r/10)]+(r%10?'-'+EO[r%10]:''));return s.join(' ')};
function enInt(n){if(!n)return'Zero';const g=[Math.floor(n/1e9),Math.floor(n/1e6)%1000,Math.floor(n/1e3)%1000,n%1000],nm=['Billion','Million','Thousand',''],o=[];g.forEach((x,i)=>{if(x)o.push((en3(x)+' '+nm[i]).trim())});return o.join(' ')}
function words(total,m){const c=Math.round(Math.abs(total)*100),i=Math.floor(c/100),f=c%100;return{tr:`${trInt(i)} ${m.tr}${f?' '+tr3(f)+' '+m.trs:''}`,en:`${enInt(i)} ${m.en}${f?' and '+en3(f)+' '+m.ens:''}`}}
function lineAmt(it){const q=num(it.qty),p=num(it.price),d=Math.min(100,Math.max(0,num(it.disc)));return q*p*(1-d/100)}
const used=it=>!!(String(it.desc||'').trim()||String(it.code||'').trim()||it.productId||num(it.qty)&&num(it.price));
function calc(p){let gross=0,disc=0;const vat={};for(const it of p.items||[]){if(!used(it))continue;const g=num(it.qty)*num(it.price),n=lineAmt(it);gross+=g;disc+=g-n;const r=num(it.vat);vat[r]=(vat[r]||0)+n}
  const net=gross-disc,vr=Object.keys(vat).map(Number).sort((a,b)=>b-a).map(r=>({rate:r,base:r2(vat[r]),amt:r2(vat[r]*r/100)})),vt=vr.reduce((s,x)=>s+x.amt,0);
  return{gross:r2(gross),disc:r2(disc),net:r2(net),vr,vat:r2(vt),total:r2(r2(net)+vt)}}
const safeImg=x=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(String(x||''))?x:'';
const safeColor=x=>/^#[0-9a-fA-F]{6}$/.test(String(x||''))?x:'#FEED00';

/* toast + dialog */
function toast(t,kind){const d=document.createElement('div');d.textContent=t;if(kind==='err')d.className='err';$('#toast').appendChild(d);setTimeout(()=>d.remove(),kind==='err'?6500:3400)}
function ask(msg,ok='Tamam'){return new Promise(res=>{const d=$('#dlg');$('#dlgMsg').textContent=msg;$('#dlgOk').textContent=ok;d.hidden=false;$('#dlgOk').focus();const done=v=>{d.hidden=true;$('#dlgOk').onclick=$('#dlgNo').onclick=null;res(v)};$('#dlgOk').onclick=()=>done(true);$('#dlgNo').onclick=()=>done(false)})}
const busy=(b,t)=>{if(!b)return;b.disabled=true;b.dataset.t=b.textContent;b.textContent=t};
const unbusy=b=>{if(b){b.disabled=false;if(b.dataset.t)b.textContent=b.dataset.t}};
function loadScript(list){return new Promise((ok,no)=>{let i=0;const next=()=>{if(i>=list.length)return no(new Error('load'));const s=document.createElement('script');s.src=list[i++];s.onload=ok;s.onerror=()=>{s.remove();next()};document.head.appendChild(s)};next()})}
const I={
  up:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10l4-4 4 4"/></svg>',
  dn:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6l4 4 4-4"/></svg>',
  del:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>',
  menu:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 5.5h14M3 10h14M3 14.5h14"/></svg>',
  x:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  print:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 6V2.5h7V6M4.5 11.5h-2v-5h11v5h-2M4.5 9.5h7v4h-7z"/></svg>'
};

/* ===== state ===== */
const DEF={
  company:{name:'MAXWELL TECH',owner:'İbrahim Ethem YAKUT',address:'Gülveren Mh. Danışment Cd. No:13',city:'Polatlı / ANKARA',country:'Türkiye',taxOffice:'Polatlı',taxNo:'929 060 1911',idNo:'',phone:'',email:'',web:'',mersis:''},
  prefix:{quote:'PF',order:'SP',sale:'SF',dispatch:'IR'},startNo:1,validDays:15,payDays:30,currency:'TRY',vat:20,showStamp:true,showIdNo:true,stampImg:'',logoImg:'',accent:'#FEED00',bilingual:true,
  fx:{USD:'',EUR:'',GBP:'',date:''},expenseCats:EXP_CATS.slice(),
  cond:{payment:'Havale / EFT — Bank transfer',paymentTerm:'Sipariş onayında %100 peşin — 100% in advance upon order',delivery:'',deliveryTime:'',shipping:'',warranty:''},
  notes:'',invoiceNote:'',
  edoc:{eInvoice:false,eArchive:false,eDispatch:false,integrator:'',portalUrl:'',credits:'',creditsDate:'',sealExpiry:'',notes:''},
  terms:[
    {tr:'Bu belge proforma fatura niteliğindedir; resmi fatura yerine geçmez ve mali hükmü yoktur.',en:'This document is a proforma invoice; it does not replace an official invoice and has no fiscal validity.'},
    {tr:'Fiyatlar, belirtilen geçerlilik tarihine kadar geçerlidir.',en:'Prices are valid until the stated validity date.'},
    {tr:'Döviz cinsinden tekliflerde fatura tarihindeki T.C. Merkez Bankası döviz satış kuru esas alınır.',en:'For foreign-currency offers, the Central Bank of the Republic of Türkiye selling rate on the invoice date applies.'},
    {tr:'Sipariş, bu proformanın kaşeli ve imzalı bir nüshasının tarafımıza iletilmesiyle kesinleşir.',en:'The order is confirmed upon receipt of a stamped and signed copy of this proforma invoice.'},
    {tr:'Teslim süreleri stok durumuna göre değişiklik gösterebilir.',en:'Delivery times may vary depending on stock availability.'}
  ]
};
function withDefaults(s){const o=clone(DEF);if(!s)return o;for(const k in s){if(['company','cond','prefix','fx','edoc'].includes(k))o[k]={...o[k],...(s[k]||{})};else if(s[k]!==undefined)o[k]=s[k]}if(!Array.isArray(o.expenseCats)||!o.expenseCats.length)o.expenseCats=EXP_CATS.slice();return o}
let S=withDefaults(null),C=[],PRD=[],WH=[],DOCS=[],TX=[],CHQ=[],EMP=[],STK=[],US=[],ACCS=[];
let auth=null,fs=null,FV=null,me=null,meUid=null,unsubs=[],gateMsg=null,gateInfo=null,bootstrapping=false,appOn=false,firstRun=false,authSeq=0;
let DER=null;const invalidate=()=>{DER=null};
const COLS={accounts:v=>ACCS=v,contacts:v=>C=v,products:v=>PRD=v,warehouses:v=>WH=v,docs:v=>DOCS=v,txns:v=>TX=v,cheques:v=>CHQ=v,stock:v=>STK=v};
const arrOf=c=>({accounts:ACCS,contacts:C,products:PRD,warehouses:WH,docs:DOCS,txns:TX,cheques:CHQ,stock:STK,employees:EMP})[c];
const isAdmin=()=>!!(me&&me.role==='admin'&&me.active!==false);
const lvl=m=>isAdmin()?'edit':((me&&me.perms&&me.perms[m])||'none');
const canView=m=>m==='admin'?isAdmin():lvl(m)!=='none';
const canEdit=m=>m==='admin'?isAdmin():lvl(m)==='edit';
const FBE={'auth/invalid-credential':'Kullanıcı adı veya şifre hatalı.','auth/invalid-login-credentials':'Kullanıcı adı veya şifre hatalı.','auth/wrong-password':'Kullanıcı adı veya şifre hatalı.','auth/user-not-found':'Kullanıcı adı veya şifre hatalı.','auth/invalid-email':'Kullanıcı adı geçersiz.','auth/missing-password':'Şifrenizi yazın.','auth/too-many-requests':'Çok fazla hatalı deneme yapıldı. Biraz bekleyip tekrar deneyin.','auth/network-request-failed':'İnternet bağlantısı yok. Bağlantınızı kontrol edin.','auth/email-already-in-use':'Bu kullanıcı adı zaten kullanılıyor.','auth/weak-password':'Şifre çok zayıf.','auth/user-disabled':'Bu hesap devre dışı.','auth/operation-not-allowed':'Firebase’de “E-posta/Şifre” giriş yöntemi açılmamış (Kurulum rehberi, 2. adım).','auth/configuration-not-found':'Firebase’de “E-posta/Şifre” giriş yöntemi açılmamış (Kurulum rehberi, 2. adım).','auth/requires-recent-login':'Güvenlik için tekrar giriş yapmanız gerekiyor.','permission-denied':'Yetki hatası. Firestore güvenlik kuralları yüklenmemiş ya da bu işlem için yetkiniz yok.','unavailable':'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edin.','not-found':'Firestore veritabanı oluşturulmamış (Kurulum rehberi, 3. adım).'};
const fbErr=e=>FBE[e&&e.code]||(e&&e.code&&String(e.code).startsWith('auth/api-key')?'Sunucu ayarı (apiKey) geçersiz.':'')||(e&&e.message)||'Bilinmeyen hata';

/* ===== config ===== */
function cfgFromFile(){const c=window.MAXWELL_FIREBASE_CONFIG;return c&&c.apiKey&&c.projectId&&c.appId?c:null}
function cfg(){const f=cfgFromFile();if(f)return f;try{const j=JSON.parse(localStorage.getItem(CFGK)||'null');if(j&&j.apiKey)return j}catch(e){}return null}
function parseCfg(t){let o=null;try{o=JSON.parse(t)}catch(e){o={};for(const m of String(t).matchAll(/["']?(\w+)["']?\s*:\s*["']([^"']+)["']/g))o[m[1]]=m[2]}
  return o&&o.apiKey&&o.projectId&&o.appId&&o.authDomain?{apiKey:o.apiKey,authDomain:o.authDomain,projectId:o.projectId,storageBucket:o.storageBucket||'',messagingSenderId:o.messagingSenderId||'',appId:o.appId}:null}

/* ===== sign-in gate ===== */
const G=$('#gate');
function gate(html){G.innerHTML=`<div class="gcard"><img class="glogo" src="${IMG.logo}" alt="MaxWell"><div class="gtag">Ön Muhasebe ve Proforma Sistemi</div>${html}</div>`;G.hidden=false;const f=G.querySelector('input:not([type=checkbox])');if(f&&!BR)setTimeout(()=>f.focus(),60)}
const msgBox=(t,k='err')=>t?`<div class="gmsg ${k}">${esc(t)}</div>`:'';
const pwIn=(id,label,ac)=>`<label class="fld"><span>${label}</span><div class="pwr"><input type="password" id="${id}" autocomplete="${ac}" autocapitalize="none" spellcheck="false"><button type="button" class="eye" data-eye="${id}">Göster</button></div></label>`;
const rulesHTML=`<ul class="rules" id="pwRules"><li data-r="len">En az 8 karakter</li><li data-r="let">En az bir harf</li><li data-r="dig">En az bir rakam</li></ul>`;
const pwChecks=p=>({len:p.length>=8,let:/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(p),dig:/\d/.test(p)});
function pwProblem(p,u){const c=pwChecks(p);if(!c.len)return'Şifre en az 8 karakter olmalı.';if(!c.let||!c.dig)return'Şifre en az bir harf ve bir rakam içermeli.';if(u&&p.toLowerCase().includes(String(u).split('@')[0].toLowerCase()))return'Şifre kullanıcı adınızı içermemeli.';return''}
function liveRules(id){const i=$('#'+id);if(!i)return;const up=()=>{const c=pwChecks(i.value);$$('#pwRules li').forEach(li=>li.classList.toggle('ok',!!c[li.dataset.r]))};i.addEventListener('input',up);up()}
G.addEventListener('click',e=>{const b=e.target.closest('[data-eye]');if(!b)return;const i=$('#'+b.dataset.eye);i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'Göster':'Gizle'});
const normUser=s=>String(s||'').trim().toLowerCase();
const userProblem=u=>!u?'Kullanıcı adını yazın.':u.includes('@')?(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u)?'':'E-posta adresi geçersiz.'):(/^[a-z0-9._-]{3,30}$/.test(u)?'':'Kullanıcı adı 3–30 karakter olmalı; yalnızca a–z, 0–9, nokta, tire ve alt çizgi kullanılabilir (Türkçe karakter olmadan).');
const toEmail=u=>u.includes('@')?u:`${u}@${DOMAIN}`;
const takeMsg=()=>{const m=gateMsg;gateMsg=null;return m};const takeInfo=()=>{const m=gateInfo;gateInfo=null;return m};
const gateLoading=t=>gate(`<div class="gload"><div class="spin"></div><p>${esc(t)}</p></div>`);
function gateError(t){gate(`<h2>Bağlantı kurulamadı</h2>${msgBox(t)}<button class="btn pri" id="gRetry">Tekrar dene</button>${cfgFromFile()?'':'<div class="glinks"><button class="lnk" id="gCfg">Sunucu ayarını değiştir</button></div>'}`);$('#gRetry').onclick=()=>location.reload();const c=$('#gCfg');if(c)c.onclick=()=>gateConfig()}
function gateConfig(err){gate(`<h2>Sunucu bağlantısı</h2><p class="sub">Firebase projenizin yapılandırma bilgisini yapıştırın. Nereden kopyalanacağı kurulum rehberinin 4. adımında anlatılıyor.</p>${msgBox(err)}<form id="gf"><label class="fld"><span>firebaseConfig</span><textarea id="gcfg" rows="8" spellcheck="false" placeholder='const firebaseConfig = {&#10;  apiKey: "...",&#10;  authDomain: "...",&#10;  projectId: "...",&#10;  appId: "..."&#10;};'></textarea></label><button class="btn pri">Kaydet ve bağlan</button></form>`);
  $('#gf').onsubmit=e=>{e.preventDefault();const c=parseCfg($('#gcfg').value);if(!c)return gateConfig('Yapıştırılan metinde apiKey, authDomain, projectId ve appId bulunamadı.');try{localStorage.setItem(CFGK,JSON.stringify(c))}catch(er){}location.reload()}}
function rememberUser(u,rem){try{if(rem){localStorage.setItem('mw-user',u);localStorage.setItem('mw-rem','1')}else{localStorage.setItem('mw-user',u);localStorage.removeItem('mw-rem')}}catch(e){}}
function gateSetup(err){gate(`<h2>İlk kurulum</h2><p class="sub">Yönetici hesabını oluşturun. Diğer kullanıcıları ve yetkilerini daha sonra uygulamanın içinden belirlersiniz.</p>${msgBox(err)}<form id="gf" autocomplete="on">
<label class="fld"><span>Ad Soyad</span><input type="text" id="gn" autocomplete="name" value="İbrahim Ethem YAKUT"></label>
<label class="fld"><span>Kullanıcı adı veya e-posta</span><input type="text" id="gu" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ör. ibrahim veya ad@firma.com"></label>
${pwIn('g1','Şifre','new-password')}${pwIn('g2','Şifre (tekrar)','new-password')}${rulesHTML}
<p class="hint" style="margin:0 0 8px">Kullanıcı adı yerine e-posta adresi kullanırsanız şifrenizi unuttuğunuzda e-postayla sıfırlayabilirsiniz.</p>
<button class="btn pri">Yönetici hesabını oluştur</button></form>`);liveRules('g1');
  $('#gf').onsubmit=async e=>{e.preventDefault();const b=e.submitter||$('#gf .btn');const name=$('#gn').value.trim(),u=normUser($('#gu').value),p1=$('#g1').value,p2=$('#g2').value;
    const pr=(name?'':'Adınızı yazın.')||userProblem(u)||pwProblem(p1,u)||(p1!==p2?'Şifreler birbiriyle aynı değil.':'');if(pr)return gateSetup(pr);
    busy(b,'Oluşturuluyor…');bootstrapping=true;
    try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);let cred;
      try{cred=await auth.createUserWithEmailAndPassword(toEmail(u),p1)}catch(er){if(er.code==='auth/email-already-in-use')cred=await auth.signInWithEmailAndPassword(toEmail(u),p1);else throw er}
      const id=cred.user.uid,bt=fs.batch();
      bt.set(fs.doc('users/'+id),{username:u,name,role:'admin',active:true,mustChange:false,perms:{},passwordChangedAt:FV.serverTimestamp(),createdAt:FV.serverTimestamp(),createdBy:u,lastLoginAt:FV.serverTimestamp()});
      bt.set(fs.doc('meta/setup'),{by:id,at:FV.serverTimestamp()});
      await withTimeout(bt.commit(),20000);
      rememberUser(u,true);bootstrapping=false;firstRun=true;onAuth(auth.currentUser)}
    catch(er){bootstrapping=false;if(auth.currentUser){gateMsg=fbErr(er);auth.signOut()}else gateSetup(fbErr(er))}}}
function gateLogin(err,info){let last='',rem=false;try{last=localStorage.getItem('mw-user')||'';rem=localStorage.getItem('mw-rem')==='1'}catch(e){}
  gate(`<h2>Giriş</h2><p class="sub">Hesabınızla giriş yapın.</p>${msgBox(err)}${msgBox(info,'info')}<form id="gf" autocomplete="on">
<label class="fld"><span>Kullanıcı adı</span><input type="text" id="gu" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(last)}"></label>
${pwIn('gp','Şifre','current-password')}
<label class="chk"><input type="checkbox" id="grem"${rem?' checked':''}> Beni hatırla</label>
<button class="btn pri">Giriş yap</button></form>
<div class="glinks"><button type="button" class="lnk" id="gForgot">Şifremi unuttum</button>${cfgFromFile()?'':'<button type="button" class="lnk" id="gCfg">Sunucu ayarı</button>'}</div>
<div class="gfoot">“Beni hatırla” işaretli değilse uygulama kapandığında oturum kapanır.</div>`);
  if(last&&!BR)setTimeout(()=>$('#gp')&&$('#gp').focus(),80);
  $('#gf').onsubmit=async e=>{e.preventDefault();const b=e.submitter||$('#gf .btn'),u=normUser($('#gu').value),p=$('#gp').value,r=$('#grem').checked;
    if(!u||!p)return gateLogin(!u?'Kullanıcı adını yazın.':'Şifrenizi yazın.');busy(b,'Giriş yapılıyor…');
    try{await auth.setPersistence(r?firebase.auth.Auth.Persistence.LOCAL:firebase.auth.Auth.Persistence.SESSION);rememberUser(u,r);await auth.signInWithEmailAndPassword(toEmail(u),p)}
    catch(er){gateLogin(fbErr(er))}};
  $('#gForgot').onclick=async()=>{const u=normUser($('#gu').value);if(u.includes('@')){try{await auth.sendPasswordResetEmail(u);gateLogin(null,`Şifre sıfırlama bağlantısı ${u} adresine gönderildi. E-postanızı kontrol edin.`)}catch(er){gateLogin(fbErr(er))}}
    else gateLogin(null,'Şifrenizi unuttuysanız yöneticinize başvurun; size yeni bir giriş tanımlayabilir. Kullanıcı adı olarak e-posta adresi kullananlar, e-postayı yazıp bu bağlantıya basarak sıfırlama bağlantısı alabilir.')};
  const c=$('#gCfg');if(c)c.onclick=()=>gateConfig()}
const daysSince=u=>Math.floor((Date.now()-tsMs(u.passwordChangedAt))/DAY);
const daysLeft=u=>EXP_DAYS-daysSince(u);
const pwExpired=u=>!!u&&(u.mustChange===true||!tsMs(u.passwordChangedAt)||daysLeft(u)<=0);
function gateChangePw(forced,err){const first=me&&me.mustChange;
  gate(`<h2>${forced?(first?'Yeni şifre belirleyin':'Şifrenizin süresi doldu'):'Şifre değiştir'}</h2><p class="sub">${forced?(first?'İlk girişiniz. Devam etmek için kendinize yeni bir şifre belirleyin.':`Güvenliğiniz için şifrenin ${EXP_DAYS} günde bir değiştirilmesi zorunludur. Son değişiklikten bu yana ${daysSince(me)} gün geçti.`):`Yeni şifreniz ${EXP_DAYS} gün geçerli olacak.`}</p>${msgBox(err)}
<form id="gf" autocomplete="on"><input type="text" autocomplete="username" value="${esc(me?me.username:'')}" hidden>${pwIn('gc',first?'Geçici / mevcut şifre':'Mevcut şifre','current-password')}${pwIn('g1','Yeni şifre','new-password')}${pwIn('g2','Yeni şifre (tekrar)','new-password')}${rulesHTML}
<button class="btn pri">Şifreyi değiştir</button></form><div class="glinks"><button type="button" class="lnk" id="gOut">${forced?'Çıkış yap':'Vazgeç'}</button></div>`);liveRules('g1');
  $('#gOut').onclick=()=>{if(forced)logout(true);else G.hidden=true};
  $('#gf').onsubmit=async e=>{e.preventDefault();const b=e.submitter||$('#gf .btn'),c=$('#gc').value,n1=$('#g1').value,n2=$('#g2').value;
    const pr=(c?'':'Mevcut şifrenizi yazın.')||pwProblem(n1,me.username)||(n1!==n2?'Yeni şifreler birbiriyle aynı değil.':'')||(n1===c?'Yeni şifre eskisiyle aynı olamaz.':'');if(pr)return gateChangePw(forced,pr);
    busy(b,'Değiştiriliyor…');
    try{const u=auth.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,c));await u.updatePassword(n1);
      await withTimeout(fs.doc('users/'+u.uid).update({passwordChangedAt:FV.serverTimestamp(),mustChange:false}),20000);
      me.mustChange=false;me.passwordChangedAt=Date.now();toast(`Şifreniz değiştirildi. Yeni şifreniz ${EXP_DAYS} gün geçerli.`);if(appOn){G.hidden=true;renderUserBits()}else enterApp()}
    catch(er){gateChangePw(forced,['auth/invalid-credential','auth/wrong-password','auth/invalid-login-credentials'].includes(er.code)?'Mevcut şifre hatalı.':fbErr(er))}}}

/* ===== auth flow ===== */
async function onAuth(u){if(bootstrapping)return;if(u&&appOn&&meUid===u.uid)return;const my=++authSeq;stopData();
  if(!u){me=null;meUid=null;$('#app').hidden=true;gateLoading('Hazırlanıyor…');let setup=true;
    try{setup=(await withTimeout(fs.doc('meta/setup').get(),12000)).exists}catch(e){if(my!==authSeq)return;if(['permission-denied','not-found','failed-precondition'].includes(e&&e.code)){gateError(fbErr(e));return}setup=true}
    if(my!==authSeq)return;const m=takeMsg(),i=takeInfo();if(setup)gateLogin(m,i);else gateSetup(m);return}
  gateLoading('Hesap bilgileri alınıyor…');meUid=u.uid;let d;
  try{d=await withTimeout(fs.doc('users/'+u.uid).get(),15000)}catch(e){if(my===authSeq)gateError('Hesap bilgileri alınamadı: '+fbErr(e));return}
  if(my!==authSeq)return;
  if(!d.exists){gateMsg='Bu hesap uygulamaya tanımlı değil. Yöneticinize başvurun.';auth.signOut();return}
  me={...d.data({serverTimestamps:'estimate'}),uid:u.uid};
  if(me.active===false){gateMsg='Hesabınız devre dışı bırakılmış. Yöneticinize başvurun.';auth.signOut();return}
  if(pwExpired(me)){gateChangePw(true);return}
  enterApp()}
function enterApp(){G.hidden=true;$('#app').hidden=false;
  if(!appOn){appOn=true;startData();try{if(!sessionStorage.getItem('mw-ll')){sessionStorage.setItem('mw-ll','1');fs.doc('users/'+meUid).update({lastLoginAt:FV.serverTimestamp()}).catch(()=>{})}}catch(e){}
    renderNav();const start=firstRun?'company':(routeFromHash()||firstAllowed());go(start);
    if(firstRun){setTimeout(seedBasics,1500);toast('Hoş geldiniz! Şirket bilgilerinizi kontrol edin, logo ve kaşe görselini yükleyip kaydedin.');firstRun=false}}
  renderUserBits()}
function seedBasics(){if(!isAdmin())return;if(!WH.length)putDoc('warehouses',stamp({id:'main',name:'Merkez Depo',address:''}));
  if(!ACCS.length)putDoc('accounts',stamp({id:'kasa-tl',type:'cash',name:'Merkez Kasa',currency:'TRY',opening:'0',openingDate:today()}))}
function startData(){const onErr=e=>{if(e&&e.code==='permission-denied')return;toast('Veri bağlantısı hatası: '+fbErr(e),'err')};
  unsubs.push(fs.doc('users/'+meUid).onSnapshot(s=>{if(!s.exists||s.data().active===false){gateMsg='Hesabınız devre dışı bırakıldı.';auth.signOut();return}
    const was=JSON.stringify([me&&me.role,me&&me.perms]);me={...s.data({serverTimestamps:'estimate'}),uid:meUid};renderUserBits();
    if(was!==JSON.stringify([me.role,me.perms])){renderNav();if(isAdmin()&&!unsubs.users)subUsers();if(!canView(ROUTES[route]&&ROUTES[route].perm))go(firstAllowed());else rerender()}
    if(pwExpired(me)&&G.hidden)gateChangePw(true)},()=>{}));
  unsubs.push(fs.doc('settings/company').onSnapshot(s=>{S=withDefaults(s.exists?s.data():null);invalidate();if(!(route==='company'&&sDirty))rerenderSoon()},onErr));
  for(const col of Object.keys(COLS))unsubs.push(fs.collection(col).onSnapshot(q=>{COLS[col](q.docs.map(x=>({...x.data(),id:x.id})));invalidate();rerenderSoon()},onErr));
  if(canView('staff'))subEmployees();
  if(isAdmin())subUsers();setNet()}
function subEmployees(){if(unsubs.emp)return;const f=fs.collection('employees').onSnapshot(q=>{EMP=q.docs.map(x=>({...x.data(),id:x.id}));invalidate();rerenderSoon()},()=>{});unsubs.push(f);unsubs.emp=f}
function subUsers(){const f=fs.collection('users').onSnapshot(q=>{US=q.docs.map(x=>({...x.data({serverTimestamps:'estimate'}),uid:x.id}));if(route==='users')rerenderSoon()},()=>{});unsubs.push(f);unsubs.users=f}
function stopData(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[];ACCS=[];C=[];PRD=[];WH=[];DOCS=[];TX=[];CHQ=[];EMP=[];STK=[];US=[];invalidate();appOn=false;sDirty=false;cur=null;dirty=false;try{sessionStorage.removeItem('mw-ll')}catch(e){}}
async function logout(force){if(!force&&dirty&&!await ask('Kaydedilmemiş değişiklikler var. Yine de çıkış yapılsın mı?','Çıkış yap'))return;$('#umPop').hidden=true;gateInfo='Çıkış yaptınız.';await auth.signOut()}
function renderUserBits(){if(!me)return;const n=me.name||me.username||'';$('#umAv').textContent=n.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toLocaleUpperCase('tr')||'?';$('#umName').textContent=n;
  const left=daysLeft(me);$('#pwWarn').innerHTML=left<=WARN_DAYS&&left>0?`<div class="pwwarn"><span>Şifrenizin süresi ${left} gün içinde dolacak.</span><button data-chpw>Şimdi değiştir</button></div>`:'';
  $('#umPop').innerHTML=`<div class="who"><b>${esc(n)}</b><small>${esc(me.username)} · ${isAdmin()?'Yönetici':'Kullanıcı'}</small><small style="display:block">Şifre: ${left>0?left+' gün geçerli':'süresi doldu'}</small></div><button data-chpw>Şifremi değiştir</button>${isAdmin()?'<button data-go="users">Kullanıcılar ve yetkiler</button>':''}<button data-logout>Çıkış yap</button>`}
$('#umBtn').onclick=e=>{e.stopPropagation();const p=$('#umPop');p.hidden=!p.hidden;$('#umBtn').setAttribute('aria-expanded',String(!p.hidden))};
document.addEventListener('click',e=>{const p=$('#umPop');if(!p.hidden&&!e.target.closest('.um'))p.hidden=true;
  if(e.target.closest('[data-chpw]')){p.hidden=true;gateChangePw(false)}if(e.target.closest('[data-logout]'))logout()});
function setNet(){const on=navigator.onLine!==false,e=$('#sync');e.className='pill '+(on?'cloud':'err');e.textContent=on?'Çevrimiçi':'Çevrimdışı · bağlanınca gönderilecek'}
window.addEventListener('online',setNet);window.addEventListener('offline',setNet);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&appOn&&me&&pwExpired(me)&&G.hidden)gateChangePw(true)});

/* ===== storage ===== */
function putDoc(col,rec){if(!rec)return;const a=arrOf(col),i=a.findIndex(x=>x.id===rec.id);if(i<0)a.push(rec);else a[i]=rec;invalidate();fs.collection(col).doc(rec.id).set(clone(rec)).catch(e=>toast('Sunucuya kaydedilemedi: '+fbErr(e),'err'))}
function delDoc(col,id){const a=arrOf(col),i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1);invalidate();fs.collection(col).doc(id).delete().catch(e=>toast('Silinemedi: '+fbErr(e),'err'))}
function putSettings(){fs.doc('settings/company').set(clone(S)).catch(e=>toast('Ayarlar kaydedilemedi: '+fbErr(e),'err'))}
const stamp=rec=>{const now=Date.now(),n=(me&&me.name)||'';rec.createdAt=rec.createdAt||now;rec.createdBy=rec.createdBy||n;rec.updatedAt=now;rec.updatedBy=n;return rec};

/* ===== derived data: balances, open items, stock, monthly ===== */
const rate=c=>!c||c==='TRY'?1:num(S.fx&&S.fx[c]);
const docLive=d=>d.status!=='cancel';
const accById=id=>ACCS.find(a=>a.id===id),conById=id=>C.find(c=>c.id===id),prdById=id=>PRD.find(p=>p.id===id),whById=id=>WH.find(w=>w.id===id),empById=id=>EMP.find(e=>e.id===id);
const conName=id=>(conById(id)||{}).name||'—',accName=id=>(accById(id)||{}).name||'—',whName=id=>(whById(id)||{name:id==='main'?'Merkez Depo':'—'}).name;
const TXK={in:'Tahsilat',out:'Ödeme',expense:'Harcama / Fiş',income:'Diğer gelir',transfer:'Virman',salary:'Maaş tahakkuku',emppay:'Personel ödemesi'};
const EMPPAY={maas:'Maaş ödemesi',avans:'Avans',masraf:'Masraf ödemesi'};
const CHQ_IN={portfoy:'Portföyde',tahsil:'Tahsil edildi',ciro:'Ciro edildi',karsiliksiz:'Karşılıksız',iade:'Müşteriye iade'};
const CHQ_OUT={verildi:'Verildi',odendi:'Ödendi',iade:'Geri alındı'};
const isCust=c=>c&&(c.type==='customer'||c.type==='both'),isSupp=c=>c&&(c.type==='supplier'||c.type==='both');
function D(){if(!DER)DER=derive();return DER}
function derive(){
  const L={},add=(cid,e)=>{if(cid)(L[cid]=L[cid]||[]).push(e)};
  for(const c of C){const o=num(c.opening);if(o)add(c.id,{date:c.openingDate||'2000-01-01',due:c.openingDate||'2000-01-01',kind:'opening',no:'',desc:'Açılış bakiyesi',debit:o>0?o:0,credit:o<0?-o:0,cur:c.currency||'TRY'})}
  const docT={};
  for(const d of DOCS){if(d.kind!=='sale'&&d.kind!=='purchase')continue;const t=calc(d);docT[d.id]=t;if(!docLive(d))continue;
    const e={date:d.date,due:d.dueDate||d.date,kind:d.kind,no:d.no||'',desc:KIND[d.kind].t,cur:d.currency||'TRY',docId:d.id,ref:d.id};
    add(d.contactId,d.kind==='sale'?{...e,debit:t.total,credit:0}:{...e,debit:0,credit:t.total})}
  for(const t of TX){const a=num(t.amount),cur=t.currency||'TRY',ds=t.desc?' — '+t.desc:'';
    if(t.kind==='in')add(t.contactId,{date:t.date,due:t.date,kind:'in',no:t.no||'',desc:'Tahsilat ('+accName(t.accountId)+')'+ds,debit:0,credit:a,cur,ref:t.id});
    else if(t.kind==='out')add(t.contactId,{date:t.date,due:t.date,kind:'out',no:t.no||'',desc:'Ödeme ('+accName(t.accountId)+')'+ds,debit:a,credit:0,cur,ref:t.id});
    else if(t.kind==='expense'&&t.contactId&&!t.accountId)add(t.contactId,{date:t.date,due:t.dueDate||t.date,kind:'expense',no:t.no||'',desc:(t.category||'Harcama')+ds,debit:0,credit:a,cur,ref:t.id})}
  for(const q of CHQ){const a=num(q.amount),cur=q.currency||'TRY',nm=(q.type==='senet'?'Senet':'Çek')+(q.no?' '+q.no:'');
    if(q.dir==='in'){add(q.contactId,{date:q.issueDate||q.dueDate,due:q.issueDate||q.dueDate,kind:'chq',no:'',desc:nm+' alındı, vade '+dmy(q.dueDate),debit:0,credit:a,cur,ref:q.id});
      if(q.status==='karsiliksiz'||q.status==='iade')add(q.contactId,{date:q.statusDate||q.dueDate,due:q.statusDate||q.dueDate,kind:'chq',no:'',desc:nm+' — '+CHQ_IN[q.status],debit:a,credit:0,cur,ref:q.id});
      if(q.status==='ciro'&&q.endorsedTo)add(q.endorsedTo,{date:q.statusDate||q.dueDate,due:q.statusDate||q.dueDate,kind:'chq',no:'',desc:nm+' ciro edildi',debit:a,credit:0,cur,ref:q.id})}
    else{add(q.contactId,{date:q.issueDate||q.dueDate,due:q.issueDate||q.dueDate,kind:'chq',no:'',desc:nm+' verildi, vade '+dmy(q.dueDate),debit:a,credit:0,cur,ref:q.id});
      if(q.status==='iade')add(q.contactId,{date:q.statusDate||q.dueDate,due:q.statusDate||q.dueDate,kind:'chq',no:'',desc:nm+' geri alındı',debit:0,credit:a,cur,ref:q.id})}}
  const CB={},OPEN={},AGE={};
  for(const cid in L){L[cid].sort((x,y)=>(x.date||'').localeCompare(y.date||''));const byCur={};for(const e of L[cid])(byCur[e.cur]=byCur[e.cur]||[]).push(e);
    CB[cid]={};for(const cur in byCur){const es=byCur[cur];let run=0;for(const e of es){run=r2(run+e.debit-e.credit);e.bal=run}CB[cid][cur]=run;
      for(const side of ['debit','credit']){const other=side==='debit'?'credit':'debit';let pool=es.reduce((s,e)=>s+e[other],0);
        for(const e of es.filter(x=>x[side]>0).sort((x,y)=>(x.due||x.date||'').localeCompare(y.due||y.date||''))){const u=Math.min(pool,e[side]);pool-=u;const rem=r2(e[side]-u);if(e.docId)OPEN[e.docId]=rem;if(rem>0.004)(AGE[cid]=AGE[cid]||[]).push({...e,side,rem})}}}}
  const AB={},AL={},addA=(id,e)=>{if(id)(AL[id]=AL[id]||[]).push(e)};
  for(const a of ACCS){const o=num(a.opening);if(o)addA(a.id,{date:a.openingDate||'2000-01-01',desc:'Açılış bakiyesi',amt:o})}
  for(const t of TX){const a=num(t.amount),ds=t.desc?' — '+t.desc:'';
    if(t.kind==='in'){addA(t.accountId,{date:t.date,desc:'Tahsilat — '+conName(t.contactId)+ds,amt:a,ref:t.id,tk:'in'});if(num(t.commission))addA(t.accountId,{date:t.date,desc:'POS komisyonu — '+conName(t.contactId),amt:-num(t.commission),ref:t.id,tk:'in'})}
    else if(t.kind==='out')addA(t.accountId,{date:t.date,desc:'Ödeme — '+conName(t.contactId)+ds,amt:-a,ref:t.id,tk:'out'});
    else if(t.kind==='expense'&&t.accountId)addA(t.accountId,{date:t.date,desc:(t.category||'Harcama')+ds,amt:-a,ref:t.id,tk:'expense'});
    else if(t.kind==='income')addA(t.accountId,{date:t.date,desc:'Gelir — '+(t.category||'')+ds,amt:a,ref:t.id,tk:'income'});
    else if(t.kind==='transfer'){addA(t.accountId,{date:t.date,desc:'Virman → '+accName(t.toAccountId)+ds,amt:-a,ref:t.id,tk:'transfer'});addA(t.toAccountId,{date:t.date,desc:'Virman ← '+accName(t.accountId)+ds,amt:num(t.amountTo)||a,ref:t.id,tk:'transfer'})}
    else if(t.kind==='emppay')addA(t.accountId,{date:t.date,desc:(EMPPAY[t.payType]||'Personel ödemesi')+' — '+(t.empName||'')+ds,amt:-a,ref:t.id,tk:'emppay'})}
  for(const q of CHQ){const a=num(q.amount),nm=q.type==='senet'?'Senet':'Çek';
    if(q.dir==='in'&&q.status==='tahsil')addA(q.accountId,{date:q.statusDate||q.dueDate,desc:nm+' tahsili — '+conName(q.contactId),amt:a,ref:q.id,tk:'chq'});
    if(q.dir==='out'&&q.status==='odendi')addA(q.accountId,{date:q.statusDate||q.dueDate,desc:nm+' ödemesi — '+conName(q.contactId),amt:-a,ref:q.id,tk:'chq'})}
  for(const a of ACCS)AB[a.id]=0;
  for(const id in AL){AL[id].sort((x,y)=>(x.date||'').localeCompare(y.date||''));let b=0;for(const e of AL[id]){b=r2(b+e.amt);e.bal=b}AB[id]=b}
  const EB={},EL={};
  for(const t of TX){if(t.kind==='salary')(EL[t.employeeId]=EL[t.employeeId]||[]).push({date:t.date,desc:'Maaş tahakkuku'+(t.period?' — '+t.period:''),accr:num(t.amount),paid:0,ref:t.id});
    else if(t.kind==='emppay')(EL[t.employeeId]=EL[t.employeeId]||[]).push({date:t.date,desc:(EMPPAY[t.payType]||'Ödeme')+(t.desc?' — '+t.desc:''),accr:t.payType==='masraf'?num(t.amount):0,paid:num(t.amount),ref:t.id})}
  for(const id in EL){EL[id].sort((x,y)=>(x.date||'').localeCompare(y.date||''));let b=0;for(const e of EL[id]){b=r2(b+e.accr-e.paid);e.bal=b}EB[id]=b}
  const SQ={},SL=[],addS=(pid,wh,q,m)=>{if(!pid||!q)return;const p=prdById(pid);if(p&&p.kind==='service')return;wh=wh||'main';SQ[pid]=SQ[pid]||{};SQ[pid][wh]=r2((SQ[pid][wh]||0)+q);SL.push({...m,pid,wh,qty:q})};
  for(const d of DOCS){if(!docLive(d)||d.affectStock===false)continue;const sign=d.kind==='sale'?-1:d.kind==='purchase'?1:d.kind==='dispatch'?(d.dir==='in'?1:-1):0;if(!sign)continue;
    for(const it of d.items||[])if(it.productId)addS(it.productId,d.warehouseId,sign*num(it.qty),{date:d.date,desc:KIND[d.kind].t+' '+(d.no||'')+' — '+((d.buyer&&d.buyer.name)||''),ref:d.id,kind:d.kind})}
  for(const m of STK){if(m.kind==='transfer'){addS(m.productId,m.warehouseId,-num(m.qty),{date:m.date,desc:'Transfer → '+whName(m.toWarehouseId)+(m.desc?' — '+m.desc:''),ref:m.id,kind:'transfer'});addS(m.productId,m.toWarehouseId,num(m.qty),{date:m.date,desc:'Transfer ← '+whName(m.warehouseId)+(m.desc?' — '+m.desc:''),ref:m.id,kind:'transfer'})}
    else addS(m.productId,m.warehouseId,(m.kind==='out'?-1:1)*num(m.qty),{date:m.date,desc:(m.kind==='out'?'Stok çıkışı':'Stok girişi')+(m.desc?' — '+m.desc:''),ref:m.id,kind:m.kind})}
  SL.sort((x,y)=>(y.date||'').localeCompare(x.date||''));
  const MON={},mo=k=>MON[k]=MON[k]||{sales:0,other:0,purch:0,expn:0,staff:0,comm:0,vatOut:0,vatIn:0,missingFx:false};
  for(const d of DOCS){if(!docLive(d)||(d.kind!=='sale'&&d.kind!=='purchase')||!d.date)continue;const t=docT[d.id],o=mo(d.date.slice(0,7)),cur=d.currency||'TRY',f=cur==='TRY'?1:(num(d.fx)||rate(cur));if(!f)o.missingFx=true;
    if(d.kind==='sale'){o.sales+=t.net*f;o.vatOut+=t.vat*f}else{o.purch+=t.net*f;o.vatIn+=t.vat*f}}
  for(const t of TX){if(!t.date)continue;const k=t.date.slice(0,7),f=rate(t.currency||'TRY'),a=num(t.amount)*f;if(!f&&['expense','income','salary','emppay'].includes(t.kind))mo(k).missingFx=true;
    if(t.kind==='expense'){const v=num(t.vatAmount)*f,o=mo(k);o.expn+=a-v;o.vatIn+=v}
    else if(t.kind==='income')mo(k).other+=a;
    else if(t.kind==='salary')mo(k).staff+=a;
    else if(t.kind==='emppay'&&t.payType==='masraf')mo(k).expn+=a;
    if(t.kind==='in'&&num(t.commission))mo(k).comm+=num(t.commission)*f}
  for(const k in MON){const o=MON[k];for(const x of ['sales','other','purch','expn','staff','comm','vatOut','vatIn'])o[x]=r2(o[x]);o.inc=r2(o.sales+o.other);o.exp=r2(o.purch+o.expn+o.staff+o.comm);o.profit=r2(o.inc-o.exp)}
  return{L,CB,OPEN,AGE,AB,AL,EB,EL,SQ,SL,MON,docT}}
const balTRY=cid=>{const b=D().CB[cid]||{};let s=0;for(const c in b)s+=b[c]*rate(c);return r2(s)};
const balText=cid=>{const b=D().CB[cid]||{},ks=Object.keys(b).filter(k=>Math.abs(b[k])>0.004);if(!ks.length)return'<span class="mut">0,00</span>';return ks.map(k=>`<span class="${b[k]>0?'pos':'neg'}">${money(Math.abs(b[k]),k)} <small>${b[k]>0?'alacak':'borç'}</small></span>`).join('<br>')};
const stockOf=(pid,wh)=>{const q=D().SQ[pid]||{};if(wh)return q[wh]||0;return r2(Object.values(q).reduce((s,x)=>s+x,0))};
const monthKey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
function sumMonths(from,to){const o={sales:0,other:0,purch:0,expn:0,staff:0,comm:0,vatOut:0,vatIn:0,inc:0,exp:0,profit:0,missingFx:false};for(const k in D().MON){if(k>=from&&k<=to){const m=D().MON[k];for(const x in o)if(x!=='missingFx')o[x]=r2(o[x]+m[x]);if(m.missingFx)o.missingFx=true}}return o}
function expenseByCat(from,to){const r={};for(const t of TX){if(!t.date)continue;const k=t.date.slice(0,7);if(k<from||k>to)continue;const f=rate(t.currency||'TRY');
  if(t.kind==='expense'){const c=t.category||'Diğer';r[c]=r2((r[c]||0)+(num(t.amount)-num(t.vatAmount))*f)}else if(t.kind==='emppay'&&t.payType==='masraf'){r['Personel masrafları']=r2((r['Personel masrafları']||0)+num(t.amount)*f)}}return r}

/* ===== shell: routes, navigation, components ===== */
const ROUTES={
  dash:{t:'Güncel Durum',g:'',perm:'dash',r:()=>pageDash()},
  customers:{t:'Müşteriler',g:'Satışlar',perm:'sales',r:()=>pageContacts('customer')},
  quotes:{t:'Teklif ve Proformalar',g:'Satışlar',perm:'sales',r:()=>pageDocs('quote')},
  orders:{t:'Siparişler',g:'Satışlar',perm:'sales',r:()=>pageDocs('order')},
  sales:{t:'Satış Faturaları',g:'Satışlar',perm:'sales',r:()=>pageDocs('sale')},
  receivables:{t:'Tahsilat Raporu',g:'Satışlar',perm:'sales',r:()=>pageReceivables()},
  suppliers:{t:'Tedarikçiler',g:'Giderler',perm:'purchases',r:()=>pageContacts('supplier')},
  purchases:{t:'Alış Faturaları',g:'Giderler',perm:'purchases',r:()=>pageDocs('purchase')},
  expenses:{t:'Harcama ve Fişler',g:'Giderler',perm:'purchases',r:()=>pageExpenses()},
  staff:{t:'Çalışanlar',g:'Giderler',perm:'staff',r:()=>pageStaff()},
  accounts:{t:'Kasa ve Bankalar',g:'Nakit Yönetimi',perm:'cash',r:()=>pageAccounts()},
  cheques:{t:'Çek ve Senetler',g:'Nakit Yönetimi',perm:'cash',r:()=>pageCheques()},
  products:{t:'Ürün ve Hizmetler',g:'Stok ve Depo',perm:'stock',r:()=>pageProducts()},
  stockmoves:{t:'Stok Hareketleri',g:'Stok ve Depo',perm:'stock',r:()=>pageStockMoves()},
  warehouses:{t:'Depolar ve Transfer',g:'Stok ve Depo',perm:'stock',r:()=>pageWarehouses()},
  dispatches:{t:'İrsaliyeler',g:'Stok ve Depo',perm:'stock',r:()=>pageDocs('dispatch')},
  vat:{t:'KDV Raporu',g:'Raporlar',perm:'reports',r:()=>pageVat()},
  pnl:{t:'Kâr / Zarar',g:'Raporlar',perm:'reports',r:()=>pagePnl()},
  statement:{t:'Cari Hesap Ekstresi',g:'Raporlar',perm:'reports',r:()=>pageStatement()},
  company:{t:'Şirket ve Fatura Şablonu',g:'Ayarlar',perm:'settings',r:()=>pageCompany()},
  users:{t:'Kullanıcı Yetkilendirme',g:'Ayarlar',perm:'admin',r:()=>pageUsers()},
  edoc:{t:'e-Dönüşüm',g:'Ayarlar',perm:'settings',r:()=>pageEdoc()},
  contact:{t:'Cari Kart',g:null,perm:'sales',r:()=>pageContact()},
  account:{t:'Hesap Hareketleri',g:null,perm:'cash',r:()=>pageAccount()},
  doc:{t:'Belge',g:null,perm:null,r:()=>pageDocEditor()}
};
let route='dash',routeArg=null,curBody=null,curAfter=null,sDirty=false;
const Q={};// per-page filter state
function routeFromHash(){const h=location.hash.slice(1);return ROUTES[h]&&ROUTES[h].g!==null&&canView(ROUTES[h].perm)?h:null}
function firstAllowed(){return Object.keys(ROUTES).find(k=>ROUTES[k].g!==null&&canView(ROUTES[k].perm))||'dash'}
function renderNav(){let html='',g0='~';for(const[k,r]of Object.entries(ROUTES)){if(r.g===null||!canView(r.perm))continue;if(r.g!==g0){if(g0!=='~')html+='</div>';html+=`<div class="sg">${r.g?`<div class="sgt">${esc(r.g)}</div>`:''}`;g0=r.g}html+=`<button data-go="${k}" class="${route===k?'on':''}">${esc(r.t)}</button>`}
  $('#snav').innerHTML=html+'</div>';$('#sfoot').innerHTML=`<span>${esc(S.company.name||'')}</span><span>v${esc(BR&&BR.version?BR.version():'1.0')}</span>`}
async function go(r,arg){if(!ROUTES[r])r='dash';if(route==='doc'&&r!=='doc'&&dirty&&!await ask('Belgede kaydedilmemiş değişiklikler var. Kaydetmeden çıkılsın mı?','Kaydetmeden çık'))return;
  if(route==='doc'&&r!=='doc'){dirty=false;cur=null}
  if(ROUTES[r].perm&&!canView(ROUTES[r].perm)){toast('Bu bölümü görme yetkiniz yok.','err');r=firstAllowed()}
  route=r;routeArg=arg===undefined?null:arg;closeSide();
  if(ROUTES[r].g!==null){try{history.replaceState(null,'','#'+r)}catch(e){}}
  $$('#snav button').forEach(b=>b.classList.toggle('on',b.dataset.go===r||(r==='contact'&&b.dataset.go===(Q.contactBack||'customers'))||(r==='account'&&b.dataset.go==='accounts')||(r==='doc'&&cur&&b.dataset.go===KIND[cur.kind].route)));
  const res=ROUTES[r].r()||{};$('#ptitle').textContent=res.title||ROUTES[r].t;curBody=res.body||null;curAfter=res.after||null;
  $('#page').className='page'+(res.full?' full':'');$('#page').innerHTML=res.full?res.html:`<div class="ph">${res.head||''}</div><div id="pbody">${curBody?curBody():''}</div>`;$('#page').scrollTop=0;if(curAfter)curAfter()}
function rerender(){if(!appOn)return;if(route==='doc'){docDataChanged();return}if(curBody&&$('#pbody')){const y=$('#page').scrollTop;$('#pbody').innerHTML=curBody();$('#page').scrollTop=y;if(curAfter)curAfter()}renderNavFoot()}
let rrT=0;const rerenderSoon=()=>{clearTimeout(rrT);rrT=setTimeout(rerender,60)};
const renderNavFoot=()=>{const f=$('#sfoot span');if(f)f.textContent=S.company.name||''};
const refreshBody=()=>{if(curBody&&$('#pbody')){$('#pbody').innerHTML=curBody();if(curAfter)curAfter()}};
function openSide(){$('#app').classList.add('so')}function closeSide(){$('#app').classList.remove('so')}
$('#hb').onclick=()=>$('#app').classList.toggle('so');$('#scrim').onclick=closeSide;
window.addEventListener('hashchange',()=>{const r=routeFromHash();if(r&&r!==route&&appOn)go(r)});

/* actions registry: data-act="name" data-id="..." */
const ACT={};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g&&!e.target.closest('#modal')){e.preventDefault();$('#umPop').hidden=true;go(g.dataset.go,g.dataset.arg);return}
  const a=e.target.closest('[data-act]');if(a&&ACT[a.dataset.act]){e.preventDefault();ACT[a.dataset.act](a.dataset.id,a,e)}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.q){Q[t.dataset.q]=t.value;refreshBody()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.qf){Q[t.dataset.qf]=t.value;refreshBody()}});

/* small builders */
const head=(desc,btns='',filters='')=>`<div class="phr"><p class="pdesc">${desc}</p><div class="pbtns">${btns}</div></div>${filters?`<div class="flt">${filters}</div>`:''}`;
const btn=(label,act,id='',cls='')=>`<button class="btn ${cls}" data-act="${act}"${id?` data-id="${esc(id)}"`:''}>${label}</button>`;
const search=(key,ph)=>`<input type="search" data-q="${key}" value="${esc(Q[key]||'')}" placeholder="${esc(ph)}" aria-label="Ara">`;
const selFilter=(key,opts,all='Tümü')=>`<select data-qf="${key}" aria-label="Filtre"><option value="">${all}</option>${opts.map(([v,l])=>`<option value="${esc(v)}"${Q[key]===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const periodOpts=()=>{const y=new Date().getFullYear(),m=monthKey();return[[m+'|'+m,'Bu ay'],[`${y}-01|${y}-12`,`${y} yılı`],[`${y-1}-01|${y-1}-12`,`${y-1} yılı`]]};
const inPeriod=(date,key)=>{const v=Q[key];if(!v)return true;const[a,b]=v.split('|'),k=(date||'').slice(0,7);return k>=a&&k<=b};
const qmatch=(key,...vals)=>{const q=(Q[key]||'').trim().toLocaleLowerCase('tr');return!q||vals.join(' ').toLocaleLowerCase('tr').includes(q)};
const kpis=items=>`<div class="kpis">${items.map(([l,v,s,cls])=>`<div class="kpi ${cls||''}"><span>${l}</span><b>${v}</b>${s?`<small>${s}</small>`:''}</div>`).join('')}</div>`;
function tbl(cols,rows,o={}){if(!rows.length)return`<div class="card"><p class="empty">${o.empty||'Kayıt yok.'}</p></div>`;
  return`<div class="card tcard"><table class="lt stack${o.cls?' '+o.cls:''}"><thead><tr>${cols.map(c=>`<th class="${c.c||''}">${c.l}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr${o.act?` data-act="${o.act}" data-id="${esc(r.id)}" class="clk"`:''}>${cols.map(c=>`<td class="${c.c||''}">${c.v(r)}</td>`).join('')}</tr>`).join('')}</tbody>${o.foot?`<tfoot>${o.foot}</tfoot>`:''}</table></div>`}
const stChip=(k,map,cls)=>`<span class="st ${esc(cls||k)}">${esc(map[k]||k||'')}</span>`;
const amtCell=(v,c)=>`<span class="${v<0?'neg':''}">${money(v,c)}</span>`;

/* modal form */
const MD=$('#modal');
function modal(html,wide){MD.innerHTML=`<div class="mcard${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div>`;MD.hidden=false;const f=MD.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea');if(f&&!BR)setTimeout(()=>f.focus(),50)}
function closeModal(){MD.hidden=true;MD.innerHTML=''}
MD.addEventListener('click',e=>{if(e.target===MD||e.target.closest('[data-mclose]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!MD.hidden)closeModal()});
const optsContacts=f=>C.filter(c=>!f||f==='any'||(f==='customer'?isCust(c):isSupp(c))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(c=>[c.id,c.name]);
const optsAccounts=(cur)=>ACCS.filter(a=>!a.archived&&(!cur||a.currency===cur)).map(a=>[a.id,`${a.name} (${a.currency})`]);
function fieldHTML(f,d){const v=d[f.k]??'',id='f_'+f.k,full=f.full?' full':'',lab=`<span>${f.l}${f.req?' *':''}</span>`;let inner;
  const sel=opts=>`<select id="${id}" data-k="${f.k}">${f.blank!==false?`<option value="">${esc(f.blank||'Seçin…')}</option>`:''}${opts.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  switch(f.t){
    case'area':inner=`<textarea id="${id}" data-k="${f.k}" rows="${f.rows||3}" placeholder="${esc(f.ph||'')}">${esc(v)}</textarea>`;break;
    case'select':inner=sel(typeof f.o==='function'?f.o(d):f.o);break;
    case'contact':inner=sel(optsContacts(f.f));break;
    case'account':inner=sel(optsAccounts(typeof f.cur==='function'?f.cur(d):f.cur));break;
    case'employee':inner=sel(EMP.filter(e=>e.active!==false).map(e=>[e.id,e.name]));break;
    case'product':inner=sel(PRD.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(p=>[p.id,`${p.code?p.code+' — ':''}${p.name}`]));break;
    case'warehouse':inner=sel(whOpts());break;
    case'currency':inner=`<select id="${id}" data-k="${f.k}">${CURS.map(c=>`<option${c===(v||'TRY')?' selected':''}>${c}</option>`).join('')}</select>`;break;
    case'vat':inner=`<select id="${id}" data-k="${f.k}">${VATS.map(x=>`<option value="${x}"${num(v===''?S.vat:v)===x?' selected':''}>%${x}</option>`).join('')}</select>`;break;
    case'check':return`<label class="chk${full}" data-row="${f.k}"><input type="checkbox" id="${id}" data-k="${f.k}"${v?' checked':''}> ${f.l}</label>`;
    case'info':return`<div class="finfo${full}" data-row="${f.k}">${typeof f.html==='function'?f.html(d):f.html}</div>`;
    default:inner=`<input type="${f.t==='date'?'date':'text'}" id="${id}" data-k="${f.k}" value="${esc(v)}" ${f.t==='num'?'inputmode="decimal"':''} ${f.list?`list="${f.list}"`:''} placeholder="${esc(f.ph||'')}" autocomplete="off">`}
  return`<label class="fld${full}" data-row="${f.k}">${lab}${inner}${f.hint?`<small class="fh">${f.hint}</small>`:''}</label>`}
function whOpts(){const w=WH.slice();if(!w.find(x=>x.id==='main'))w.unshift({id:'main',name:'Merkez Depo'});return w.map(x=>[x.id,x.name])}
function openForm(o){const d=clone(o.data||{});
  modal(`<div class="mh"><h3>${esc(o.title)}</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><form class="mb" id="mform" novalidate>${o.top||''}<div class="g2">${o.fields.map(f=>fieldHTML(f,d)).join('')}</div>${o.note?`<p class="hint">${o.note}</p>`:''}<div class="merr" id="merr"></div></form><div class="mf">${o.onDelete?`<button type="button" class="btn ghost danger" id="mdel">${I.del} Sil</button>`:''}<span class="sp"></span><button type="button" class="btn" data-mclose>Vazgeç</button><button type="button" class="btn pri" id="msave">${o.saveLabel||'Kaydet'}</button></div>`,o.wide);
  const read=()=>{for(const el of $$('[data-k]',MD))d[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;return d};
  const vis=()=>{for(const f of o.fields)if(f.show){const r=MD.querySelector(`[data-row="${f.k}"]`);if(r)r.hidden=!f.show(d)}for(const f of o.fields)if(f.t==='info'&&typeof f.html==='function'){const r=MD.querySelector(`[data-row="${f.k}"]`);if(r)r.innerHTML=f.html(d)}};
  const setVal=(k,v)=>{const el=MD.querySelector(`[data-k="${k}"]`);if(el){if(el.type==='checkbox')el.checked=!!v;else el.value=v}d[k]=v};
  const refill=(k,opts)=>{const el=MD.querySelector(`select[data-k="${k}"]`);if(!el)return;const v=el.value;el.innerHTML=`<option value="">Seçin…</option>`+opts.map(([a,b])=>`<option value="${esc(a)}">${esc(b)}</option>`).join('');el.value=opts.some(x=>x[0]===v)?v:'';d[k]=el.value};
  const onCh=e=>{const k=e.target.dataset.k;if(!k)return;read();if(o.onChange)o.onChange(d,k,setVal,refill);vis()};
  $('#mform').addEventListener('input',onCh);$('#mform').addEventListener('change',onCh);vis();
  $('#mform').addEventListener('submit',e=>e.preventDefault());
  $('#msave').onclick=async()=>{read();for(const f of o.fields){if(f.req&&(!f.show||f.show(d))&&!String(d[f.k]??'').trim()){$('#merr').textContent=`“${f.l}” alanı boş olamaz.`;return}}
    const r=await o.onSave(d);if(typeof r==='string'){$('#merr').textContent=r;return}closeModal()};
  if(o.onDelete)$('#mdel').onclick=async()=>{if(await ask(o.delMsg||'Bu kayıt kalıcı olarak silinsin mi? Bu işlem geri alınamaz.','Sil')){o.onDelete(d);closeModal()}}}

/* printing + PDF */
function printHTML(html,job){$('#printRoot').innerHTML=html;setTimeout(()=>{try{if(BR)BR.print(job||'MaxWell');else window.print()}catch(e){toast('Yazdırma açılamadı','err')}},60)}
function b64(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
async function saveFile(name,data,mime){
  if(BR){const enc=typeof data==='string'?b64(new TextEncoder().encode(data)):b64(data);const r=String(BR.saveFile(name,enc,mime));if(r.startsWith('err:'))throw new Error(r.slice(4));return r.slice(3)}
  const blob=new Blob([data],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return'İndirilenler'}
let libP=null;
function libs(){if(libP)return libP;libP=loadScript(['lib/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js']).then(()=>loadScript(['lib/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'])).catch(()=>{libP=null;throw new Error('PDF bileşeni yüklenemedi (internet bağlantısını kontrol edin)')});return libP}
async function makePDF(html,title){await libs();const st=$('#pdfStage');st.innerHTML=html;st.classList.add('on');try{if(document.fonts)await document.fonts.ready;await Promise.all($$('img',st).map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  const cv=await window.html2canvas(st.firstElementChild,{scale:2.4,backgroundColor:'#ffffff',logging:false});const{jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});
  const pxmm=cv.width/210,ph=Math.round(297*pxmm);let y=0,first=true;while(y<cv.height-8){const h=Math.min(ph,cv.height-y),pc=document.createElement('canvas');pc.width=cv.width;pc.height=h;const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,pc.width,h);x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);if(!first)pdf.addPage();pdf.addImage(pc.toDataURL('image/jpeg',.93),'JPEG',0,0,210,h/pxmm);first=false;y+=ph}
  pdf.setProperties({title,author:S.company.name||'',creator:'MaxWell Ön Muhasebe'});return pdf.output('arraybuffer')}finally{st.classList.remove('on');st.innerHTML=''}}
const safeName=s=>String(s||'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,80)||'Belge';
async function pdfDownload(html,name,b){busy(b,'PDF hazırlanıyor…');try{const buf=await makePDF(html,name);const w=await saveFile(safeName(name)+'.pdf',buf,'application/pdf');toast(BR?`PDF kaydedildi (${w})`:'PDF indirildi')}catch(e){toast('PDF oluşturulamadı: '+(e.message||e),'err')}finally{unbusy(b)}}

/* ===== documents: quotes, orders, invoices, dispatch notes ===== */
let cur=null,dirty=false,saving=false;
const L2=(tr,en)=>S.bilingual?`<span class="lb">${tr}<i>${en}</i></span>`:`<span class="lb">${tr}</span>`;
const sec2=(tr,en)=>`<div class="sec">${tr}${S.bilingual?`<i>${en}</i>`:''}</div>`;
const preOf=k=>((S.prefix&&S.prefix[k])||KIND[k].pre).trim();
function maxLocal(kind,pre,y){const re=new RegExp('^'+pre.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'-'+y+'-(\\d+)$');let mx=0;for(const d of DOCS){if(d.kind!==kind)continue;const m=re.exec(d.no||'');if(m)mx=Math.max(mx,+m[1])}return mx}
function nextNo(kind){if(kind==='purchase')return'';const y=new Date().getFullYear(),pre=preOf(kind),n=Math.max(maxLocal(kind,pre,y),Math.floor(num(S.startNo))-1)+1;return`${pre}-${y}-${String(n).padStart(4,'0')}`}
async function allocNo(kind){const y=new Date().getFullYear(),pre=preOf(kind),key=(pre+'-'+y).replace(/[^A-Za-z0-9_-]/g,'_'),base=Math.max(maxLocal(kind,pre,y),Math.floor(num(S.startNo))-1),ref=fs.doc('meta/counters');
  const n=await withTimeout(fs.runTransaction(async tx=>{const s=await tx.get(ref);const v=Math.max(Number(s.exists&&s.data()[key])||0,base)+1;tx.set(ref,{[key]:v},{merge:true});return v}),8000);return`${pre}-${y}-${String(n).padStart(4,'0')}`}
const blankItem=()=>({productId:'',code:'',desc:'',qty:'1',unit:'Adet',price:'',disc:'',vat:String(S.vat??20)});
const blankParty=()=>({name:'',contact:'',address:'',city:'',country:'',taxOffice:'',taxNo:'',phone:'',email:''});
function blankDoc(kind){const K=KIND[kind],d={id:uid(),kind,no:nextNo(kind),autoNo:kind!=='purchase',date:today(),currency:S.currency||'TRY',fx:'',ref:'',status:K.def,contactId:'',buyer:blankParty(),items:[blankItem()],notes:'',isNew:true,showStamp:S.showStamp!==false};
  if(kind==='quote'){d.validDays=String(S.validDays??15);d.cond=clone(S.cond);d.notes=S.notes||'';d.bankIds=null}
  if(kind==='order'){d.cond=clone(S.cond);d.deliveryDate='';d.bankIds=null}
  if(kind==='sale'){d.dueDate=addDays(d.date,num(S.payDays));d.eType='';d.ettn='';d.warehouseId='main';d.affectStock=true;d.cond={payment:S.cond.payment||'',paymentTerm:'',delivery:'',deliveryTime:'',shipping:'',warranty:''};d.bankIds=null}
  if(kind==='purchase'){d.dueDate=addDays(d.date,30);d.warehouseId='main';d.affectStock=true}
  if(kind==='dispatch'){d.dir='out';d.shipDate=today();d.plate='';d.driver='';d.deliveryAddress='';d.warehouseId='main';d.affectStock=true}
  return d}
function openEditor(d){cur=d;dirty=!!d.isNew&&!!d.sourceId;go('doc')}
ACT.newDoc=kind=>{if(!canEdit(KIND[kind].perm))return;openEditor(blankDoc(kind))};
ACT.openDoc=id=>{const d=DOCS.find(x=>x.id===id);if(!d)return;const c=clone(d);c.isNew=false;c.autoNo=false;cur=c;dirty=false;go('doc')};

/* ----- list page ----- */
function pageDocs(kind){const K=KIND[kind],ed=canEdit(K.perm),qk='dq_'+kind,pk='dp_'+kind,sk='ds_'+kind,money_=kind==='sale'||kind==='purchase';
  const desc={quote:'Müşterilere verilen fiyat teklifleri ve proforma faturalar. Onaylanan teklifi tek tıkla siparişe veya faturaya çevirebilirsiniz.',order:'Onaylanan siparişler. Sevk edildiğinde irsaliyeye, faturalandığında satış faturasına çevirin.',sale:'Kesilen satış faturaları. Fatura kesildiğinde müşteri bakiyesi ve stok otomatik güncellenir.',purchase:'Tedarikçilerden gelen faturalar. İşlendiğinde tedarikçi bakiyesi, indirilecek KDV ve stok güncellenir.',dispatch:'Sevk ve alış irsaliyeleri. Faturadan bağımsız stok hareketi oluşturur.'}[kind];
  return{head:head(desc,ed?btn('+ Yeni '+K.t.toLocaleLowerCase('tr'),'newDoc',kind,'pri'):'',search(qk,'No, cari, referans veya hazırlayan ara…')+selFilter(sk,Object.entries(K.st),'Tüm durumlar')+selFilter(pk,periodOpts(),'Tüm tarihler')),
    body:()=>{const T=D(),list=DOCS.filter(d=>d.kind===kind&&(!Q[sk]||d.status===Q[sk])&&inPeriod(d.date,pk)&&qmatch(qk,d.no,d.buyer&&d.buyer.name,d.ref,d.createdBy)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.no||'').localeCompare(a.no||''));
      let top='';if(money_){let tot=0,open=0,over=0;const td=today();for(const d of list){if(!docLive(d))continue;const t=T.docT[d.id]||calc(d),f=rate(d.currency),rem=T.OPEN[d.id]??t.total;tot+=t.total*f;open+=rem*f;if(rem>0.004&&(d.dueDate||d.date)<td)over+=rem*f}
        top=kpis([[`Toplam (${list.length} belge)`,money(tot),'TL karşılığı'],[kind==='sale'?'Tahsil edilmemiş':'Ödenmemiş',money(open)],['Vadesi geçmiş',money(over),'',over>0?'warn':'']])}
      else if(list.length){let tot=0;for(const d of list)if(docLive(d))tot+=calc(d).total*rate(d.currency);top=kind==='dispatch'?'':kpis([[`Toplam (${list.length} belge)`,money(tot),'TL karşılığı']])}
      const cols=[{l:'No',v:d=>`<b>${esc(d.no)||'—'}</b>${d.createdBy?`<small class="sub">${esc(d.createdBy)}</small>`:''}`},{l:'Tarih',v:d=>dmy(d.date)},{l:kind==='purchase'?'Tedarikçi':kind==='dispatch'?'Cari':'Müşteri',v:d=>esc(d.buyer&&d.buyer.name)||'<span class="mut">—</span>'}];
      if(money_)cols.push({l:'Vade',v:d=>{const rem=T.OPEN[d.id];const late=docLive(d)&&rem>0.004&&(d.dueDate||d.date)<today();return`<span class="${late?'late':''}">${dmy(d.dueDate)||'—'}</span>`}});
      if(kind==='dispatch')cols.push({l:'Yön',v:d=>d.dir==='in'?'Giriş':'Çıkış'});
      else cols.push({l:'Tutar',c:'n',v:d=>money((T.docT[d.id]||calc(d)).total,d.currency)});
      if(money_)cols.push({l:kind==='sale'?'Kalan':'Ödenecek',c:'n',v:d=>{if(!docLive(d))return'—';const rem=T.OPEN[d.id];return rem>0.004?money(rem,d.currency):'<span class="ok">Kapandı</span>'}});
      cols.push({l:'Durum',v:d=>stChip(d.status,K.st)+(d.eType&&d.ettn?` <span class="st sent">${esc(d.eType)}</span>`:'')});
      return top+tbl(cols,list,{act:'openDoc',empty:DOCS.some(d=>d.kind===kind)?'Filtreye uyan belge yok.':`Henüz ${K.t.toLocaleLowerCase('tr')} yok.${ed?' Sağ üstteki düğmeyle ilkini oluşturun.':''}`})}}}

/* ----- editor ----- */
function pageDocEditor(){if(!cur){setTimeout(()=>go('dash'),0);return{full:true,html:''}}const K=KIND[cur.kind];
  return{full:true,title:(cur.isNew?'Yeni ':'')+K.t,html:`<div class="ed" id="ed" data-m="form"><div class="form" id="form"></div><div class="stage" id="stage"><div class="tools"><div class="doc-id"><button class="btn sm ghost" data-go="${K.route}">← ${esc(K.list)}</button><div><b id="tNo">—</b><span id="tState"></span></div></div><div class="tbtns" id="tbtns"></div></div><div class="paperwrap" id="paperWrap"><div id="paper"></div></div></div></div><div class="mtabs" id="mtabs"><button data-m="form" class="on">Form</button><button data-m="paper">Önizleme</button></div>`,
    after:()=>{renderEditor();const ro=new ResizeObserver(()=>fit());ro.observe($('#stage'));$('#mtabs').onclick=e=>{const b=e.target.closest('button');if(b)setM(b.dataset.m)}}}}
function setM(m){const e=$('#ed');if(!e)return;e.dataset.m=m;$$('#mtabs button').forEach(x=>x.classList.toggle('on',x.dataset.m===m));requestAnimationFrame(fit)}
const ro_=()=>!canEdit(KIND[cur.kind].perm);
function fld(path,label,o={}){const v=path.split('.').reduce((a,k)=>a==null?'':a[k],cur);return`<label class="fld${o.full?' full':''}"><span>${label}</span>${o.area?`<textarea data-f="${path}" rows="${o.rows||2}" placeholder="${esc(o.ph||'')}">${esc(v)}</textarea>`:`<input type="${o.date?'date':'text'}" ${o.num?'inputmode="decimal"':''} ${o.list?`list="${o.list}"`:''} data-f="${path}" value="${esc(v)}" placeholder="${esc(o.ph||'')}" autocomplete="off">`}</label>`}
function selF(path,label,opts,o={}){const v=path.split('.').reduce((a,k)=>a==null?'':a[k],cur);return`<label class="fld${o.full?' full':''}"><span>${label}</span><select data-f="${path}">${o.blank?`<option value="">${esc(o.blank)}</option>`:''}${opts.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`}
function itemsHTML(){const disp=cur.kind==='dispatch',lb=(CUR[cur.currency]||CUR.TRY).lbl,showStock=canView('stock')&&(cur.kind==='sale'||cur.kind==='quote'||cur.kind==='order'||(disp&&cur.dir!=='in'));
  return cur.items.map((it,i)=>{const p=it.productId&&prdById(it.productId);const st=showStock&&p&&p.kind!=='service'?stockOf(p.id,cur.warehouseId||undefined):null;
  return`<div class="it" data-i="${i}"><div class="it-h"><b>${i+1}</b><input type="text" data-k="code" value="${esc(it.code)}" placeholder="Kod veya ürün ara" list="prodList" aria-label="Kod"><div class="acts"><button class="btn icon" data-ia="up" title="Yukarı" aria-label="Yukarı" ${i?'':'disabled'}>${I.up}</button><button class="btn icon" data-ia="dn" title="Aşağı" aria-label="Aşağı" ${i<cur.items.length-1?'':'disabled'}>${I.dn}</button><button class="btn icon" data-ia="del" title="Satırı sil" aria-label="Satırı sil">${I.del}</button></div></div>
<textarea data-k="desc" rows="2" placeholder="Açıklama${S.bilingual?' — Türkçe / English':''}" aria-label="Açıklama">${esc(it.desc)}</textarea>
<div class="it-n${disp?' disp':''}"><label class="fld"><span>Miktar</span><input type="text" inputmode="decimal" data-k="qty" value="${esc(it.qty)}"></label><label class="fld"><span>Birim</span><input type="text" list="unitList" data-k="unit" value="${esc(it.unit)}"></label>${disp?'':`<label class="fld"><span>Birim fiyat</span><input type="text" inputmode="decimal" data-k="price" value="${esc(it.price)}" placeholder="0,00"></label><label class="fld"><span>İsk. %</span><input type="text" inputmode="decimal" data-k="disc" value="${esc(it.disc)}" placeholder="0"></label><label class="fld"><span>KDV</span><select data-k="vat">${VATS.map(v=>`<option value="${v}"${num(it.vat)===v?' selected':''}>%${v}</option>`).join('')}</select></label>`}</div>
<div class="it-f"><span>${p?`<span class="tag">${p.kind==='service'?'Hizmet':'Ürün'}</span> `:''}${st!==null?`<span class="${st<num(it.qty)?'late':''}">Stok: ${fq(st)} ${esc(p.unit||'')}</span>`:''}</span>${disp?'':`<output>${f2(lineAmt(it))} ${esc(lb)}</output>`}</div></div>`}).join('')}
const prodListHTML=()=>PRD.map(p=>`<option value="${esc((p.code?p.code+' — ':'')+p.name)}">`).join('');
function partyOpts(){const K=KIND[cur.kind];return`<option value="">${K.party==='supplier'?'Kayıtlı tedarikçiden seç…':K.party==='any'?'Kayıtlı cariden seç…':'Kayıtlı müşteriden seç…'}</option>${optsContacts(K.party).map(([a,b])=>`<option value="${esc(a)}"${a===cur.contactId?' selected':''}>${esc(b)}</option>`).join('')}`}
const bankAccs=()=>ACCS.filter(a=>a.type==='bank'&&a.iban&&!a.archived);
function banksFor(p){const b=bankAccs();if(Array.isArray(p.bankIds))return b.filter(x=>p.bankIds.includes(x.id));const m=b.filter(x=>x.currency===p.currency&&x.print!==false);return m.length?m:b.filter(x=>x.print!==false)}
function banksPickHTML(){const b=bankAccs();if(!b.length)return`<p class="hint">Belgede banka bilgisi göstermek için <b>Kasa ve Bankalar</b>'a IBAN'lı bir banka hesabı ekleyin.</p>`;const sel=banksFor(cur).map(x=>x.id);return`<div class="banks">${b.map(x=>`<label><input type="checkbox" data-bank value="${esc(x.id)}"${sel.includes(x.id)?' checked':''}><span><b>${esc(x.bankName||x.name)}</b> · ${esc(x.currency)}<small>${esc(x.iban)}</small></span></label>`).join('')}</div>`}
function renderEditor(){if(!cur||!$('#form'))return;const k=cur.kind,K=KIND[k],f=$('#form'),st=f.scrollTop,sv=canView('stock');
  const docF=[fld('no',k==='purchase'?'Fatura no (tedarikçinin)':'Belge no',{ph:k==='purchase'?'ör. ABC2026000000123':''}),selF('status','Durum',Object.entries(K.st)),fld('date',k==='dispatch'?'Düzenleme tarihi':'Tarih',{date:1})];
  if(k==='quote')docF.push(fld('validDays','Geçerlilik (gün)',{num:1}));
  if(k==='order')docF.push(fld('deliveryDate','Teslim tarihi',{date:1}));
  if(k==='sale'||k==='purchase')docF.push(fld('dueDate','Vade tarihi',{date:1}));
  if(k==='dispatch')docF.push(selF('dir','İrsaliye türü',[['out','Sevk irsaliyesi (çıkış)'],['in','Alış irsaliyesi (giriş)']]),fld('shipDate','Fiili sevk tarihi',{date:1}),fld('plate','Araç plakası'),fld('driver','Şoför / taşıyıcı'));
  if(k!=='dispatch')docF.push(selF('currency','Para birimi',CURS.map(c=>[c,c+' — '+CUR[c].tr])),fld('fx','Döviz kuru (1 birim = ? TL)',{num:1,ph:cur.currency==='TRY'?'—':(S.fx[cur.currency]?'ayarlardaki: '+S.fx[cur.currency]:'kur girin')}));
  docF.push(fld('ref','Referans / sipariş no',{full:1,ph:'isteğe bağlı'}));
  if(k==='sale')docF.push(selF('eType','Resmi fatura türü',[['','Kağıt fatura / henüz gönderilmedi'],['e-Fatura','e-Fatura'],['e-Arşiv','e-Arşiv fatura']]),fld('ettn','e-Belge no / ETTN',{ph:'Entegratörden aldığınız numara'}));
  if(sv&&(k==='sale'||k==='purchase'||k==='dispatch'))docF.push(selF('warehouseId','Depo',whOpts()),`<label class="chk full"><input type="checkbox" data-f="affectStock"${cur.affectStock!==false?' checked':''}> Bu belge stoğu ${k==='purchase'||(k==='dispatch'&&cur.dir==='in')?'artırsın':'düşsün'}</label>`);
  const partyT=K.party==='supplier'?'Tedarikçi':k==='dispatch'?(cur.dir==='in'?'Gönderen':'Teslim alan'):'Müşteri';
  let html=`<fieldset ${ro_()?'disabled':''}><section class="card"><h3>${esc(K.t)} <small>${cur.sourceNo?'Kaynak: '+esc(cur.sourceNo):''}</small></h3><div class="g2">${docF.join('')}</div>${cur.isNew&&cur.autoNo?'<p class="hint">Numara kaydederken kesinleşir; aynı anda başka bir cihazda belge kesilirse bir sonraki numara verilir.</p>':''}${k==='sale'?'<p class="hint">e-Fatura / e-Arşiv gönderimi entegratör portalınızdan yapılır; aldığınız ETTN’yi buraya yazın.</p>':''}</section>
<section class="card"><h3>${partyT}</h3><div class="row" style="margin-bottom:12px"><select id="custPick" aria-label="Kayıtlı cari">${partyOpts()}</select>${cur.contactId?`<button type="button" class="btn sm" data-go="contact" data-arg="${esc(cur.contactId)}">Cari kart</button>`:''}</div><div class="g2">${PARTY.map(([kk,l,full])=>fld('buyer.'+kk,l,{full})).join('')}${k==='dispatch'?fld('deliveryAddress','Teslimat / sevk adresi',{area:1,full:1}):''}</div>${!cur.contactId?'<p class="hint">Listede olmayan bir cari yazarsanız belge kaydedilirken cari kart otomatik açılır.</p>':''}</section>
<section class="card"><h3>Kalemler</h3><div id="items">${itemsHTML()}</div><div class="row"><button type="button" class="btn sm" id="addItem">+ Satır ekle</button><select id="prodPick" aria-label="Ürün ekle"><option value="">${PRD.length?'Ürün / hizmet kartından ekle…':'Henüz ürün kartı yok'}</option>${PRD.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(p=>`<option value="${esc(p.id)}">${esc((p.code?p.code+' — ':'')+p.name)}</option>`).join('')}</select></div></section>`;
  if(k==='quote'||k==='order'||k==='sale')html+=`<section class="card"><h3>Ödeme ve teslimat</h3><div class="g2">${COND.map(([kk,tr,en])=>fld('cond.'+kk,S.bilingual?`${tr} · ${en}`:tr,{list:kk==='delivery'?'incoList':'',full:kk==='paymentTerm'})).join('')}</div><h3 style="margin-top:16px">Banka hesapları</h3><div id="bankPick">${banksPickHTML()}</div></section>`;
  html+=`<section class="card"><h3>Açıklamalar</h3>${fld('notes','Belgede görünecek not',{area:1,rows:3})}${k!=='purchase'?`<label class="chk"><input type="checkbox" data-f="showStamp"${cur.showStamp!==false?' checked':''}> Kaşe görselini imza alanında göster</label>`:''}</section></fieldset>`;
  if(!cur.isNew&&(k==='sale'||k==='purchase'))html+=docPaySection();
  f.innerHTML=html;f.scrollTop=st;$('#prodList').innerHTML=prodListHTML();renderTools();renderPreview()}
function docPaySection(){const rem=D().OPEN[cur.id],t=calc(cur),pays=TX.filter(x=>x.docId===cur.id);const can=canEdit('cash')||canEdit(KIND[cur.kind].perm);
  return`<section class="card" id="paySec"><h3>${cur.kind==='sale'?'Tahsilat durumu':'Ödeme durumu'}</h3><div class="kv"><span>Fatura toplamı</span><b>${money(t.total,cur.currency)}</b><span>${cur.kind==='sale'?'Kalan alacak':'Kalan borç'} (cari hesaba göre)</span><b class="${rem>0.004?'late':'ok'}">${rem>0.004?money(rem,cur.currency):'Kapandı'}</b></div>${pays.length?`<ul class="mini">${pays.map(p=>`<li>${dmy(p.date)} · ${money(num(p.amount),p.currency)} · ${esc(accName(p.accountId))}</li>`).join('')}</ul>`:''}${can&&docLive(cur)?`<button type="button" class="btn sm pri" data-act="docPay">${cur.kind==='sale'?'+ Tahsilat ekle':'+ Ödeme ekle'}</button>`:''}<p class="hint">Kalan tutar, cari hesaptaki tüm tahsilat ve ödemelerin en eski faturadan başlayarak kapatılmasıyla hesaplanır.</p></section>`}
function renderTools(){if(!cur)return;const k=cur.kind,K=KIND[k],ed=!ro_();$('#tNo').textContent=cur.no||(k==='purchase'?'Fatura no girilmedi':'—');const s=$('#tState');s.className=dirty?'dirty':'';s.textContent=dirty?'Kaydedilmemiş değişiklikler':cur.isNew?'Yeni — henüz kaydedilmedi':`Kaydedildi · ${new Date(cur.updatedAt).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})}${cur.updatedBy?' · '+cur.updatedBy:''}`;
  const conv={quote:[['order','Siparişe çevir'],['sale','Faturaya çevir']],order:[['sale','Faturaya çevir'],['dispatch','İrsaliye oluştur']],sale:[['dispatch','İrsaliye oluştur']],dispatch:[['sale','Faturaya çevir']],purchase:[]}[k].filter(([kk])=>canEdit(KIND[kk].perm));
  $('#tbtns').innerHTML=`${ed?'<button class="btn dark" id="btnSave">Kaydet</button>':''}${k!=='purchase'?'<button class="btn pri" id="btnPdf">PDF</button><button class="btn ghost" id="btnPrint">Yazdır</button>':''}${conv.length&&!cur.isNew?`<select id="convSel" class="btn"><option value="">Dönüştür…</option>${conv.map(([a,b])=>`<option value="${a}">${b}</option>`).join('')}</select>`:''}${ed?'<button class="btn ghost" id="btnDup">Çoğalt</button>':''}${ed&&!cur.isNew?`<button class="btn ghost danger" id="btnDel" title="Sil" aria-label="Sil">${I.del}</button>`:''}`;
  const b=id=>$('#'+id);if(b('btnSave'))b('btnSave').onclick=()=>saveDoc();if(b('btnPdf'))b('btnPdf').onclick=e=>docPdf(e.currentTarget);if(b('btnPrint'))b('btnPrint').onclick=()=>docPrint();
  if(b('btnDup'))b('btnDup').onclick=async()=>{if(dirty&&!await ask('Kaydedilmemiş değişiklikler var. Kaydetmeden kopyalansın mı?','Kopyala'))return;const n=clone(cur);Object.assign(n,{id:uid(),no:nextNo(k),autoNo:k!=='purchase',date:today(),status:K.def,isNew:true,createdAt:0,updatedAt:0,sourceId:'',sourceNo:'',ettn:'',eType:''});delete n.createdBy;delete n.updatedBy;if(k==='sale'||k==='purchase')n.dueDate=addDays(n.date,k==='sale'?num(S.payDays):30);cur=n;dirty=true;renderEditor();toast('Kopya oluşturuldu')};
  if(b('btnDel'))b('btnDel').onclick=async()=>{if(!await ask(`${K.t} ${cur.no||''} kalıcı olarak silinsin mi? Bağlı cari bakiye ve stok hareketleri de geri alınır.`,'Sil'))return;delDoc('docs',cur.id);dirty=false;toast('Silindi');const r=K.route;cur=null;go(r)};
  if(b('convSel'))b('convSel').onchange=e=>{const v=e.target.value;e.target.value='';if(v)convertDoc(v)}}
let raf=0;const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;renderPreview()})};
function renderPreview(){if(!cur||!$('#paper'))return;const h=docHTML(cur);$('#paper').innerHTML=h;$('#printRoot').innerHTML=h;fit()}
function fit(){const st=$('#stage'),pp=$('#paper .pp');if(!st||!pp||!st.clientWidth)return;const s=Math.min(1.2,Math.max(.3,(st.clientWidth-40)/pp.offsetWidth));$('#paper').style.transform=`scale(${s})`;const w=$('#paperWrap');w.style.width=pp.offsetWidth*s+'px';w.style.height=pp.offsetHeight*s+'px'}
function markDirty(){if(!dirty){dirty=true;renderTools()}}
function docDataChanged(){if(!cur||!$('#form'))return;if(cur.isNew&&cur.autoNo&&!dirty){cur.no=nextNo(cur.kind);const n=$('[data-f="no"]');if(n)n.value=cur.no}
  const cp=$('#custPick');if(cp)cp.innerHTML=partyOpts();const pl=$('#prodList');if(pl)pl.innerHTML=prodListHTML();const bp=$('#bankPick');if(bp)bp.innerHTML=banksPickHTML();const ps=$('#paySec');if(ps&&!cur.isNew)ps.outerHTML=docPaySection();renderTools();renderPreview()}
function applyProduct(it,p){it.productId=p.id;it.code=p.code||'';it.desc=p.desc||p.name||'';it.unit=p.unit||'Adet';it.vat=String(p.vat??S.vat);const pr=cur.kind==='purchase'?p.buyPrice:p.sellPrice;it.price=pr==null||pr===''?'':String(pr);
  const pc=p.currency||'TRY',dc=cur.currency||'TRY';if(it.price!==''&&pc!==dc&&cur.kind!=='dispatch'){const rf=rate(pc),rt=rate(dc);
    if(rf&&rt){const v=r2(num(pr)*rf/rt);it.price=String(v).replace('.',',');toast(`${p.name}: ${money(num(pr),pc)} → ${money(v,dc)} (ayarlardaki kurla çevrildi)`)}
    else toast(`Not: ${p.name} fiyatı ${pc} cinsinden kayıtlı; kur tanımlı olmadığı için çevrilmedi. Ayarlar'dan kur girin.`,'err')}}
document.addEventListener('input',onForm);document.addEventListener('change',onForm);
function onForm(e){const t=e.target;if(!cur||!t.closest||!t.closest('#form')||t.id==='custPick'||t.id==='prodPick')return;
  if(t.dataset.f){const k=t.dataset.f,v=t.type==='checkbox'?t.checked:t.value,ks=k.split('.');let o=cur;for(const x of ks.slice(0,-1))o=o[x]=o[x]||{};const last=ks[ks.length-1];if(o[last]===v)return;o[last]=v;
    if(k==='currency'){const bp=$('#bankPick');if(bp)bp.innerHTML=banksPickHTML();$('#items').innerHTML=itemsHTML()}
    if(k==='no'){cur.autoNo=false;$('#tNo').textContent=v}
    if(k==='date'&&(cur.kind==='sale')&&e.type==='change'){const c=conById(cur.contactId);cur.dueDate=addDays(v,num(c&&c.payDays||S.payDays));const dd=$('[data-f="dueDate"]');if(dd)dd.value=cur.dueDate}
    if(k==='dir'||k==='warehouseId')$('#items').innerHTML=itemsHTML()}
  else if(t.dataset.k){const i=+t.closest('.it').dataset.i,it=cur.items[i];if(it[t.dataset.k]===t.value)return;it[t.dataset.k]=t.value;
    if(t.dataset.k==='code'&&e.type==='change'){const p=PRD.find(p=>t.value===(p.code?p.code+' — ':'')+p.name||(p.code&&p.code===t.value));if(p){applyProduct(it,p);$('#items').innerHTML=itemsHTML()}}
    const o=t.closest('.it').querySelector('output');if(o)o.textContent=`${f2(lineAmt(it))} ${(CUR[cur.currency]||CUR.TRY).lbl}`}
  else if(t.dataset.bank!==undefined){const ids=$$('[data-bank]').filter(x=>x.checked).map(x=>x.value);if(JSON.stringify(ids)===JSON.stringify(cur.bankIds))return;cur.bankIds=ids}
  else return;
  markDirty();schedule()}
document.addEventListener('change',e=>{const t=e.target;if(!cur||!t.closest||!t.closest('#form'))return;
  if(t.id==='custPick'&&t.value){const c=conById(t.value);if(c){cur.contactId=c.id;cur.buyer={...blankParty(),...Object.fromEntries(PARTY.map(([k])=>[k,c[k]||'']))};if(cur.kind==='sale')cur.dueDate=addDays(cur.date,num(c.payDays||S.payDays));if(cur.kind==='dispatch'&&!cur.deliveryAddress)cur.deliveryAddress=[c.address,c.city].filter(Boolean).join(', ');if(c.currency&&cur.kind!=='dispatch'&&cur.isNew&&(cur.currency||'TRY')===(S.currency||'TRY')&&!cur.items.some(used))cur.currency=c.currency;markDirty();renderEditor()}}
  if(t.id==='prodPick'&&t.value){const p=prdById(t.value);if(p){const it=blankItem();applyProduct(it,p);const last=cur.items[cur.items.length-1];if(last&&!used(last))cur.items[cur.items.length-1]=it;else cur.items.push(it);markDirty();$('#items').innerHTML=itemsHTML();t.value='';schedule()}}});
document.addEventListener('click',e=>{const b=e.target.closest('#form button');if(!b||!cur)return;
  if(b.id==='addItem'){cur.items.push(blankItem());$('#items').innerHTML=itemsHTML();markDirty();schedule();return}
  const ia=b.dataset.ia;if(!ia)return;const i=+b.closest('.it').dataset.i;
  if(ia==='del'){cur.items.splice(i,1);if(!cur.items.length)cur.items.push(blankItem())}
  else if(ia==='up'&&i>0)[cur.items[i-1],cur.items[i]]=[cur.items[i],cur.items[i-1]];
  else if(ia==='dn'&&i<cur.items.length-1)[cur.items[i+1],cur.items[i]]=[cur.items[i],cur.items[i+1]];
  $('#items').innerHTML=itemsHTML();markDirty();schedule()});
async function saveDoc(quiet){if(!cur||saving||ro_())return false;const k=cur.kind,K=KIND[k];
  if(!String(cur.buyer.name||'').trim()&&(k==='sale'||k==='purchase')){toast(`${K.party==='supplier'?'Tedarikçi':'Müşteri'} adını yazın veya listeden seçin.`,'err');return false}
  if(!cur.items.some(used)){toast('En az bir kalem girin.','err');return false}
  if(k!=='dispatch'&&cur.currency&&cur.currency!=='TRY'&&!num(cur.fx)&&rate(cur.currency)){cur.fx=String(rate(cur.currency)).replace('.',',');const fi=$('[data-f="fx"]');if(fi)fi.value=cur.fx}
  saving=true;const b=$('#btnSave');busy(b,'Kaydediliyor…');
  try{if(cur.isNew&&cur.autoNo){try{cur.no=await allocNo(k)}catch(e){cur.no=nextNo(k)}}
    if(cur.no&&DOCS.some(x=>x.id!==cur.id&&x.kind===k&&x.no===cur.no&&(k!=='purchase'||x.contactId===cur.contactId))){if(cur.autoNo)cur.no=nextNo(k);else{toast('Bu numara başka bir belgede kullanılıyor.','err');return false}}
    if(!cur.contactId&&String(cur.buyer.name||'').trim()){const ex=C.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===cur.buyer.name.trim().toLocaleLowerCase('tr'));
      if(ex)cur.contactId=ex.id;else{const c=stamp({id:uid(),type:K.party==='supplier'?'supplier':'customer',...clone(cur.buyer),currency:cur.currency||'TRY',payDays:'',opening:'',iban:'',notes:''});putDoc('contacts',c);cur.contactId=c.id;toast(`${c.name} için cari kart açıldı`)}}
    const t=calc(cur),rec=clone(cur);delete rec.isNew;delete rec.autoNo;Object.assign(rec,{total:t.total,net:t.net,vatTotal:t.vat,buyerName:cur.buyer.name||''});stamp(rec);
    const wasNew=cur.isNew;putDoc('docs',rec);
    if(wasNew&&rec.sourceId){const src=DOCS.find(x=>x.id===rec.sourceId);if(src&&canEdit(KIND[src.kind].perm)){const ns=src.kind==='quote'?'ok':src.kind==='order'?(k==='sale'?'invoiced':'shipped'):null;if(ns&&src.status!==ns&&KIND[src.kind].st[ns])putDoc('docs',stamp({...clone(src),status:ns}))}}
    Object.assign(cur,{isNew:false,autoNo:false,createdAt:rec.createdAt,createdBy:rec.createdBy,updatedAt:rec.updatedAt,updatedBy:rec.updatedBy});dirty=false;
    if(!$('#form'))return true;renderEditor();if(!quiet)toast(`${K.t} ${rec.no||''} kaydedildi`);return true}
  finally{saving=false;unbusy(b)}}
async function docPrint(){if(dirty&&!ro_()&&!await saveDoc(true))return;printHTML(docHTML(cur),cur.no)}
async function docPdf(b){if(dirty&&!ro_()&&!await saveDoc(true))return;pdfDownload(docHTML(cur),`${cur.no||KIND[cur.kind].t} ${(cur.buyer&&cur.buyer.name)||''}`,b)}
async function convertDoc(kind){if(dirty&&!await saveDoc(true))return;const src=cur,n=blankDoc(kind);
  Object.assign(n,{contactId:src.contactId,buyer:clone(src.buyer),items:clone(src.items),notes:src.notes||'',showStamp:src.showStamp,sourceId:src.id,sourceNo:src.no,ref:src.ref||src.no||''});
  if(kind!=='dispatch'){n.currency=src.currency;n.fx=src.fx||'';if(src.cond)n.cond=clone(src.cond);if(src.bankIds)n.bankIds=clone(src.bankIds)}
  if(kind==='sale'){const c=conById(src.contactId);n.dueDate=addDays(n.date,num(c&&c.payDays||S.payDays));n.affectStock=src.kind!=='dispatch';if(src.warehouseId)n.warehouseId=src.warehouseId}
  if(kind==='dispatch'){n.dir='out';n.affectStock=src.kind!=='sale';n.deliveryAddress=[src.buyer.address,src.buyer.city].filter(Boolean).join(', ');if(src.warehouseId)n.warehouseId=src.warehouseId}
  cur=n;dirty=true;go('doc');toast(`${KIND[src.kind].t} ${src.no} → yeni ${KIND[kind].t.toLocaleLowerCase('tr')}`)}
ACT.docPay=()=>{if(!cur)return;const rem=D().OPEN[cur.id]??calc(cur).total;openTxnForm(cur.kind==='sale'?'in':'out',{contactId:cur.contactId,amount:rem>0?String(r2(rem)).replace('.',','):'',currency:cur.currency||'TRY',docId:cur.id,desc:`${KIND[cur.kind].t} ${cur.no||''}`})};

/* ----- printable document ----- */
function companyBlock(c){const kv=(l,v)=>String(v||'').trim()?`<span style="white-space:nowrap"><b>${l}:</b> ${esc(v)}</span>`:'';const ln=a=>{a=a.filter(Boolean);return a.length?`<div class="ln">${a.join(' &nbsp;·&nbsp; ')}</div>`:''};
  return`<div class="nm">${esc(c.name)}</div>${c.owner?`<div class="ln">${esc(c.owner)}</div>`:''}${[c.address,c.city,c.country].filter(x=>String(x||'').trim()).length?`<div class="ln">${[c.address,c.city,c.country].filter(x=>String(x||'').trim()).map(esc).join(', ')}</div>`:''}${ln([kv(S.bilingual?'V.D. / Tax Office':'Vergi Dairesi',c.taxOffice),kv(S.bilingual?'VKN / Tax No':'VKN',c.taxNo)])}${S.showIdNo&&c.idNo?ln([kv(S.bilingual?'T.C. Kimlik No / ID No':'T.C. Kimlik No',c.idNo)]):''}${ln([kv('Tel',c.phone),kv(S.bilingual?'E-posta / E-mail':'E-posta',c.email)])}${ln([kv('Web',c.web),kv('Mersis',c.mersis)])}`}
function partyBlock(b,sub){const kv=(l,v)=>String(v||'').trim()?`<span style="white-space:nowrap"><b>${l}:</b> ${esc(v)}</span>`:'';const ln=a=>{a=a.filter(Boolean);return a.length?`<div class="ln">${a.join(' &nbsp;·&nbsp; ')}</div>`:''};
  return`${sub?`<div class="sub">${sub}</div>`:''}<div class="nm">${esc(b.name)||'&nbsp;'}</div>${ln([kv(S.bilingual?'Yetkili / Attn.':'Yetkili',b.contact)])}${[b.address,b.city,b.country].filter(x=>String(x||'').trim()).length?`<div class="ln">${[b.address,b.city,b.country].filter(x=>String(x||'').trim()).map(esc).join(', ')}</div>`:''}${ln([kv(S.bilingual?'V.D. / Tax Office':'Vergi Dairesi',b.taxOffice),kv(S.bilingual?'Vergi No / Tax ID':'Vergi No',b.taxNo)])}${ln([kv('Tel',b.phone),kv(S.bilingual?'E-posta / E-mail':'E-posta',b.email)])}`}
function ppOpen(titleTr,titleEn){const logo=safeImg(S.logoImg)||IMG.logo;return`<div class="pp" style="--acc:${safeColor(S.accent)}"><div class="tb"></div><div class="bd"><div class="hd"><img src="${logo}" alt="Logo"><div class="ttl"><h1>${titleTr}</h1>${S.bilingual&&titleEn?`<div>${titleEn}</div>`:''}</div></div><div class="rl2"><b></b><i></i></div>`}
function ppClose(no){const c=S.company;return`</div><div class="ft"><div class="fl"><img src="${IMG.mono}" alt=""><span>${[c.name,[c.address,c.city].filter(Boolean).join(' '),c.phone&&'Tel: '+c.phone,c.email,c.web].filter(x=>String(x||'').trim()).map(esc).join(' &nbsp;·&nbsp; ')}</span><span>${esc(no||'')}</span></div><div class="fb"><b></b><i></i></div></div></div>`}
function docHTML(p){const k=p.kind,K=KIND[k],c=S.company,m=CUR[p.currency]||CUR.TRY,t=calc(p),w=words(t.total,m),items=(p.items||[]).filter(used),fx=num(p.fx),b=p.buyer||{},stampI=safeImg(S.stampImg),disp=k==='dispatch';
  const metaF={quote:[['Proforma No','No.',p.no],['Tarih','Date',dmy(p.date)],['Geçerlilik','Valid Until',dmy(addDays(p.date,num(p.validDays)))],['Para Birimi','Currency',p.currency],['Referans','Reference',p.ref||'—']],
    order:[['Sipariş No','Order No.',p.no],['Tarih','Date',dmy(p.date)],['Teslim Tarihi','Delivery Date',dmy(p.deliveryDate)||'—'],['Para Birimi','Currency',p.currency],['Referans','Reference',p.ref||'—']],
    sale:[['Fatura No','Invoice No.',p.no],['Tarih','Date',dmy(p.date)],['Vade','Due Date',dmy(p.dueDate)||'—'],['Para Birimi','Currency',p.currency],[p.ettn?'ETTN':'Referans',p.ettn?'Doc. ID':'Reference',p.ettn||p.ref||'—']],
    purchase:[['Fatura No','Invoice No.',p.no||'—'],['Tarih','Date',dmy(p.date)],['Vade','Due Date',dmy(p.dueDate)||'—'],['Para Birimi','Currency',p.currency],['Referans','Reference',p.ref||'—']],
    dispatch:[['İrsaliye No','Note No.',p.no],['Düzenleme','Issue Date',dmy(p.date)],['Sevk Tarihi','Ship Date',dmy(p.shipDate)||'—'],['Plaka','Vehicle',p.plate||'—'],['Referans','Reference',p.ref||'—']]}[k];
  let left,right;const sub=S.bilingual?'Sayın / Messrs.':'Sayın';
  if(k==='purchase'){left=sec2('TEDARİKÇİ','SUPPLIER')+partyBlock(b);right=sec2('ALICI','BUYER')+companyBlock(c)}
  else if(disp&&p.dir==='in'){left=sec2('GÖNDEREN','SENDER')+partyBlock(b);right=sec2('TESLİM ALAN','CONSIGNEE')+companyBlock(c)}
  else if(disp){left=sec2('SEVK EDEN','SHIPPER')+companyBlock(c);right=sec2('TESLİM ALAN','CONSIGNEE')+partyBlock(b,sub)+(p.deliveryAddress?`<div class="ln"><b>${S.bilingual?'Teslimat adresi / Delivery':'Teslimat adresi'}:</b> ${esc(p.deliveryAddress)}</div>`:'')}
  else{left=sec2('SATICI','SELLER')+companyBlock(c);right=sec2('ALICI','BUYER')+partyBlock(b,sub)}
  const th=(tr,en,cls,wd)=>`<th class="${cls||''}"${wd?` style="width:${wd}mm"`:''}>${tr}${S.bilingual?`<i>${en}</i>`:''}</th>`;
  const head_=disp?`${th('#','No','c',7)}${th('Kod','Code','',24)}${th('Açıklama','Description')}${th('Miktar','Qty','r',20)}${th('Birim','Unit','c',18)}`:`${th('#','No','c',7)}${th('Kod','Code','',19)}${th('Açıklama','Description')}${th('Miktar','Qty','r',14)}${th('Birim','Unit','c',15)}${th('Birim Fiyat','Unit Price','r',22)}${th('İsk.','Disc.','c',11)}${th('KDV','VAT','c',11)}${th('Tutar ('+esc(m.lbl)+')','Amount','r',25)}`;
  const rows=items.map((it,i)=>{const d=num(it.disc),en=UNITS[it.unit],unit=`${esc(it.unit)}${S.bilingual&&en&&en!==it.unit?`<i>${esc(en)}</i>`:''}`;return disp?`<tr><td class="c">${i+1}</td><td>${esc(it.code)}</td><td>${esc(it.desc).replace(/\n/g,'<br>')}</td><td class="r b">${fq(num(it.qty))}</td><td class="c">${unit}</td></tr>`:`<tr><td class="c">${i+1}</td><td>${esc(it.code)}</td><td>${esc(it.desc).replace(/\n/g,'<br>')}</td><td class="r">${fq(num(it.qty))}</td><td class="c">${unit}</td><td class="r">${f2(num(it.price))}</td><td class="c">${d?'%'+fq(d):'—'}</td><td class="c">%${fq(num(it.vat))}</td><td class="r b">${f2(lineAmt(it))}</td></tr>`}).join('')+`<tr class="e">${'<td></td>'.repeat(disp?5:9)}</tr>`.repeat(Math.max(0,3-items.length));
  const banks=k==='purchase'||disp?'':banksFor(p).map(x=>`<div class="a"><div><b>${esc(x.bankName||x.name)}</b>${x.branch?' — '+esc(x.branch):''} <span style="color:#8A8A85">(${esc(x.currency)})</span>${x.holder?` &nbsp;·&nbsp; <span style="color:#6E6E68">${S.bilingual?'Hesap sahibi / Account holder':'Hesap sahibi'}:</span> ${esc(x.holder)}`:''}</div><div><span class="ib">IBAN: ${esc(x.iban)}</span>${x.swift?` &nbsp;·&nbsp; SWIFT / BIC: ${esc(x.swift)}`:''}</div></div>`).join('');
  const conds=p.cond?COND.filter(([kk])=>String(p.cond[kk]||'').trim()).map(([kk,tr,en])=>`<div>${L2(tr,en)}<strong>${esc(p.cond[kk])}</strong></div>`).join(''):'';
  const terms=k==='quote'?(S.terms||[]).filter(x=>x.tr||x.en).map(x=>`<li>${esc(x.tr)}${S.bilingual&&x.en?`<i>${esc(x.en)}</i>`:''}</li>`).join(''):'';
  const legal=k==='sale'&&p.eType&&p.ettn?`<div class="blk keep"><div class="nts" style="color:#6E6E68">Bu belge bilgi amaçlıdır. Yasal fatura ${esc(p.eType)} olarak düzenlenmiştir. ETTN: ${esc(p.ettn)}</div></div>`:(k==='sale'&&S.invoiceNote?`<div class="blk keep"><div class="nts" style="color:#6E6E68">${esc(S.invoiceNote)}</div></div>`:'');
  const sumH=disp?`<div class="sm keep"><div class="lf"></div><div class="rt tt"><div class="nt"><span>Toplam miktar${S.bilingual?'<i>Total Qty</i>':''}</span><strong>${fq(items.reduce((s,it)=>s+num(it.qty),0))}</strong></div></div></div>`
   :`<div class="sm keep"><div class="lf"><div class="wd"><p class="t">Yalnız: ${esc(w.tr)}.</p>${S.bilingual?`<p class="e">Say: ${esc(w.en)} only.</p>`:''}</div>${banks?`<div class="bk">${sec2('BANKA BİLGİLERİ','BANK DETAILS')}${banks}</div>`:''}</div>
<div class="rt tt"><div><span>Ara Toplam${S.bilingual?'<i>Subtotal</i>':''}</span><strong>${f2(t.gross)}</strong></div>${t.disc?`<div><span>İskonto${S.bilingual?'<i>Discount</i>':''}</span><strong>−${f2(t.disc)}</strong></div>`:''}
<div class="nt"><span>KDV Matrahı${S.bilingual?'<i>Net Amount</i>':''}</span><strong>${f2(t.net)}</strong></div>${(t.vr.length?t.vr:[{rate:0,amt:0}]).map(v=>`<div><span>KDV %${fq(v.rate)}${S.bilingual?`<i>VAT ${fq(v.rate)}%</i>`:''}</span><strong>${f2(v.amt)}</strong></div>`).join('')}
<div class="gt"><span>${k==='purchase'?'FATURA TOPLAMI':'GENEL TOPLAM'}${S.bilingual?'<i>Grand Total</i>':''}</span><strong>${f2(t.total)} ${esc(m.lbl)}</strong></div>
${fx>0&&p.currency!=='TRY'?`<div class="fx"><span>TL karşılığı${S.bilingual?' / TRY equivalent':''} (1 ${esc(p.currency)} = ${NF4.format(fx)} TL)</span><strong>${f2(r2(t.total*fx))} TL</strong></div>`:''}</div></div>`;
  const stampBox=`<div class="bx">${p.showStamp!==false&&stampI?`<img src="${stampI}" alt="">`:''}</div>`;
  const approve=(tr,en)=>`${sec2(tr,en)}<div class="bx"><div class="ap">${S.bilingual?'Ad Soyad / Name':'Ad Soyad'}</div><div class="ap">${S.bilingual?'Tarih / Date':'Tarih'}</div><div class="ap">${S.bilingual?'Kaşe ve İmza / Stamp &amp; Signature':'Kaşe ve İmza'}</div></div>`;
  const sig=k==='purchase'?'':`<div class="btm keep"><div class="tm">${terms?`${sec2('ŞARTLAR VE KOŞULLAR','TERMS &amp; CONDITIONS')}<ol>${terms}</ol>`:''}</div><div class="sg">${disp?sec2('TESLİM EDEN','DELIVERED BY'):sec2('SATICI — KAŞE / İMZA','SELLER')}${stampBox}${k==='quote'||k==='order'?approve('ALICI ONAYI','BUYER’S APPROVAL'):approve('TESLİM ALAN','RECEIVED BY')}</div></div>`;
  return ppOpen(K.title[0],K.title[1])+`<div class="meta">${metaF.map(([a,bb,v])=>`<div>${L2(a,bb)}<strong>${esc(v)}</strong></div>`).join('')}</div>
<div class="pt keep"><div>${left}</div><div>${right}</div></div>
<table><thead><tr>${head_}</tr></thead><tbody>${rows}</tbody></table>${sumH}
${conds&&k!=='purchase'?`<div class="blk keep">${sec2('ÖDEME VE TESLİMAT KOŞULLARI','PAYMENT &amp; DELIVERY TERMS')}<div class="cd">${conds}</div></div>`:''}
${String(p.notes||'').trim()?`<div class="blk keep">${sec2('AÇIKLAMALAR','NOTES')}<div class="nts">${esc(p.notes)}</div></div>`:''}${legal}${sig}`+ppClose(p.no)}
/* generic report sheet for statements and reports */
function reportHTML(trT,enT,meta,body,foot){return ppOpen(trT,enT)+(meta&&meta.length?`<div class="meta">${meta.map(([a,v])=>`<div><span class="lb">${a}</span><strong>${esc(v)}</strong></div>`).join('')}</div>`:'')+`<div class="rep">${body}</div>${foot||''}`+ppClose('')}

/* ===== Güncel Durum ===== */
function pageDash(){const qb=[canEdit('sales')?btn('+ Satış faturası','newDoc','sale','pri'):'',canEdit('sales')?btn('+ Teklif','newDoc','quote'):'',canEdit('cash')?btn('+ Tahsilat','txn','in'):'',canEdit('purchases')?btn('+ Harcama','newExpense'):''].join('');
  return{head:head(`${esc(S.company.name||'')} · ${dmy(today())}`+(missingRates()?' · <span class="late">Döviz kurları girilmemiş; TL karşılıkları eksik olabilir (Şirket ayarları → Döviz kurları).</span>':''),qb),body:dashBody,after:drawDashChart}}
const missingRates=()=>{const used=new Set([...ACCS.map(a=>a.currency),...DOCS.map(d=>d.currency)]);return[...used].some(c=>c&&c!=='TRY'&&!num(S.fx[c]))};
function openItems(side,kinds,cust){const T=D(),out=[];for(const cid in T.AGE){const c=conById(cid);if(!c)continue;if(cust===true&&!isCust(c))continue;if(cust===false&&!isSupp(c))continue;for(const e of T.AGE[cid])if(e.side===side&&kinds.includes(e.kind))out.push({...e,cid,cname:c.name})}return out}
function dashBody(){const T=D(),td=today(),in14=addDays(td,14),mk=monthKey(),m=sumMonths(mk,mk),y=String(new Date().getFullYear()),ys=sumMonths(y+'-01',y+'-12');
  let cash=0,bank=0;for(const a of ACCS){if(a.archived)continue;const v=(T.AB[a.id]||0)*rate(a.currency);if(a.type==='bank')bank+=v;else cash+=v}
  let ar=0,ap=0,nar=0,nap=0;for(const c of C){const b=balTRY(c.id);if(b>0.004){ar+=b;nar++}else if(b<-0.004){ap+=-b;nap++}}
  const rec=openItems('debit',['sale','opening','chq'],null),pay=openItems('credit',['purchase','expense','opening','chq'],null);
  const over=a=>a.filter(e=>(e.due||e.date)<td),soon=a=>a.filter(e=>(e.due||e.date)>=td&&(e.due||e.date)<=in14),sumT=a=>a.reduce((s,e)=>s+e.rem*rate(e.cur),0);
  const chq=CHQ.filter(q=>(q.dir==='in'&&q.status==='portfoy')||(q.dir==='out'&&q.status==='verildi')).filter(q=>q.dueDate<=addDays(td,30)).sort((a,b)=>(a.dueDate||'').localeCompare(b.dueDate||''));
  const crit=PRD.filter(p=>p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical));
  const canC=canView('cash'),canS=canView('sales')||canView('purchases');
  let h='';
  if(canC)h+=`<h2 class="h2">Nakit akışı</h2>`+kpis([['Kasalar (TL karşılığı)',money(cash)],['Bankalar (TL karşılığı)',money(bank)],['Toplam nakit',money(cash+bank),'',cash+bank<0?'warn':'acc']])+
    `<div class="accs">${ACCS.filter(a=>!a.archived).map(a=>`<button class="acc" data-go="account" data-arg="${esc(a.id)}"><span>${a.type==='bank'?'Banka':'Kasa'} · ${esc(a.currency)}</span><b>${esc(a.name)}</b><strong class="${(T.AB[a.id]||0)<0?'neg':''}">${money(T.AB[a.id]||0,a.currency)}</strong></button>`).join('')||'<p class="empty">Henüz kasa veya banka hesabı yok.</p>'}</div>`;
  if(canS)h+=`<h2 class="h2">Alacak ve borçlar</h2>`+kpis([['Toplam alacak',money(ar),`${nar} cariden`],['Vadesi geçmiş alacak',money(sumT(over(rec))),`${over(rec).length} kalem`,over(rec).length?'warn':''],['Toplam borç',money(ap),`${nap} cariye`],['Vadesi geçmiş borç',money(sumT(over(pay))),`${over(pay).length} kalem`,over(pay).length?'warn':'']])+
    `<div class="g2c">${dueCard('Tahsil edilecekler',[...over(rec),...soon(rec)],'Vadesi geçen veya 14 gün içinde gelen alacak yok.')}${dueCard('Ödenecekler',[...over(pay),...soon(pay)],'Vadesi geçen veya 14 gün içinde gelen borç yok.')}</div>`;
  if(canView('reports')||canView('dash'))h+=`<h2 class="h2">Gelir, gider ve kârlılık</h2>`+kpis([['Bu ay gelir',money(m.inc)],['Bu ay gider',money(m.exp)],['Bu ay kâr',money(m.profit),'',m.profit<0?'warn':'acc'],[`${y} kârı`,money(ys.profit),`Gelir ${money(ys.inc)} · Gider ${money(ys.exp)}`,ys.profit<0?'warn':'']])+
    `<div class="card"><div class="ch-h"><b>Son 12 ay — gelir ve gider (TL)</b><div class="lgd"><span><i style="background:var(--s1)"></i>Gelir</span><span><i style="background:var(--s2)"></i>Gider</span></div></div><div class="fig" id="dashFig"></div><div class="tip" id="dashTip" hidden></div><details class="tview"><summary>Tablo olarak göster</summary>${monthTable()}</details></div>`;
  const side=[];if(canC&&chq.length)side.push(`<div class="card"><h3>Vadesi yaklaşan çek ve senetler</h3><ul class="mini">${chq.slice(0,8).map(q=>`<li><span class="${q.dueDate<td?'late':''}">${dmy(q.dueDate)}</span> · ${q.dir==='in'?'Alınan':'Verilen'} ${q.type==='senet'?'senet':'çek'} · ${esc(conName(q.contactId))} · <b>${money(num(q.amount),q.currency)}</b></li>`).join('')}</ul></div>`);
  if(canView('stock')&&crit.length)side.push(`<div class="card"><h3>Kritik stok uyarıları</h3><ul class="mini">${crit.slice(0,10).map(p=>`<li><b>${esc(p.name)}</b> · stok ${fq(stockOf(p.id))} ${esc(p.unit||'')} (kritik seviye ${fq(num(p.critical))})</li>`).join('')}</ul></div>`);
  if(side.length)h+=`<div class="g2c">${side.join('')}</div>`;
  return h||'<div class="card"><p class="empty">Bu ekranda görebileceğiniz bir bölüm yok. Yöneticinizden yetki isteyin.</p></div>'}
function dueCard(t,items,empty){const td=today();items.sort((a,b)=>(a.due||a.date).localeCompare(b.due||b.date));
  return`<div class="card"><h3>${t}</h3>${items.length?`<table class="lt slim"><tbody>${items.slice(0,8).map(e=>`<tr class="clk" data-go="contact" data-arg="${esc(e.cid)}"><td><b>${esc(e.cname)}</b><small class="sub">${esc(e.no?e.desc+' '+e.no:e.desc)}</small></td><td class="${(e.due||e.date)<td?'late':''}">${dmy(e.due||e.date)}</td><td class="n">${money(e.rem,e.cur)}</td></tr>`).join('')}</tbody></table>${items.length>8?`<p class="hint">+${items.length-8} kalem daha</p>`:''}`:`<p class="empty">${empty}</p>`}</div>`}
function last12(){const out=[],d=new Date();d.setDate(1);for(let i=11;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);const k=monthKey(x),m=D().MON[k]||{inc:0,exp:0,profit:0};out.push({k,l:MONTHS[x.getMonth()].slice(0,3)+(x.getMonth()===0||i===11?' '+String(x.getFullYear()).slice(2):''),inc:m.inc||0,exp:m.exp||0,profit:m.profit||0})}return out}
function monthTable(){const a=last12();return`<table class="lt slim"><thead><tr><th>Ay</th><th class="n">Gelir</th><th class="n">Gider</th><th class="n">Kâr</th></tr></thead><tbody>${a.map(r=>`<tr><td>${r.l}</td><td class="n">${f2(r.inc)}</td><td class="n">${f2(r.exp)}</td><td class="n ${r.profit<0?'neg':''}">${f2(r.profit)}</td></tr>`).join('')}</tbody></table>`}
function drawDashChart(){const fig=$('#dashFig');if(!fig)return;const data=last12();
  const draw=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;const pl=W<520?44:64,pr=10,pt=12,pb=28,iw=W-pl-pr,ih=H-pt-pb;const mx=Math.max(1,...data.map(d=>Math.max(d.inc,d.exp)));
    const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v)));const n=v/p;return(n<=1?1:n<=2?2:n<=5?5:10)*p};const top=nice(mx),ticks=4,y=v=>pt+ih-(v/top)*ih,gw=iw/data.length,bw=Math.max(3,Math.min(18,(gw-8)/2));
    let s='';for(let i=0;i<=ticks;i++){const v=top*i/ticks,yy=y(v);s+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" class="gr"/>`;if(W>=360||i%2===0)s+=`<text x="${pl-6}" y="${yy+4}" text-anchor="end" class="ax">${v>=1e6?f0(v/1e6)+' Mn':v>=1e3?f0(v/1e3)+' B':f0(v)}</text>`}
    data.forEach((d,i)=>{const cx=pl+gw*i+gw/2,x1=cx-bw-1,x2=cx+1;const bar=(x,v,cl)=>{const hh=Math.max(0,ih-(y(v)-pt));if(hh<=0)return'';const r=Math.min(4,bw/2,hh);return`<path class="${cl}" d="M${x},${pt+ih}V${pt+ih-hh+r}Q${x},${pt+ih-hh} ${x+r},${pt+ih-hh}H${x+bw-r}Q${x+bw},${pt+ih-hh} ${x+bw},${pt+ih-hh+r}V${pt+ih}Z"/>`};
      s+=bar(x1,d.inc,'b1')+bar(x2,d.exp,'b2');if(W>=520||i%2===0)s+=`<text x="${cx}" y="${H-8}" text-anchor="middle" class="ax">${esc(d.l)}</text>`;s+=`<rect x="${pl+gw*i}" y="${pt}" width="${gw}" height="${ih}" fill="transparent" data-i="${i}" class="hit"/>`});
    s+=`<line x1="${pl}" x2="${W-pr}" y1="${pt+ih}" y2="${pt+ih}" class="bl"/>`;
    fig.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Son 12 ayın gelir ve gider grafiği">${s}</svg>`};
  draw();const ro=new ResizeObserver(draw);ro.observe(fig);
  const tip=$('#dashTip');fig.onmousemove=e=>{const r=e.target.closest('.hit');if(!r){tip.hidden=true;return}const d=data[+r.dataset.i];tip.innerHTML=`<b>${esc(d.l)}</b><span><i style="background:var(--s1)"></i>Gelir ${money(d.inc)}</span><span><i style="background:var(--s2)"></i>Gider ${money(d.exp)}</span><span>Kâr <b class="${d.profit<0?'neg':''}">${money(d.profit)}</b></span>`;tip.hidden=false;const b=fig.getBoundingClientRect(),x=e.clientX-b.left;tip.style.left=Math.min(b.width-190,Math.max(0,x+12))+'px';tip.style.top='8px'};fig.onmouseleave=()=>{tip.hidden=true}}

/* ===== Cariler ===== */
const CTYPE={customer:'Müşteri',supplier:'Tedarikçi',both:'Müşteri ve tedarikçi'};
function contactFields(){return[{k:'type',l:'Cari türü',t:'select',o:Object.entries(CTYPE),blank:false},{k:'name',l:'Firma ünvanı / Ad Soyad',full:1,req:1},{k:'contact',l:'Yetkili kişi'},{k:'phone',l:'Telefon'},{k:'email',l:'E-posta'},{k:'taxOffice',l:'Vergi dairesi'},{k:'taxNo',l:'Vergi / T.C. kimlik no'},{k:'address',l:'Adres',full:1},{k:'city',l:'İlçe / İl'},{k:'country',l:'Ülke'},{k:'iban',l:'IBAN'},{k:'currency',l:'Çalışma para birimi',t:'currency'},{k:'payDays',l:'Vade (gün)',t:'num',ph:String(S.payDays)},{k:'opening',l:'Açılış bakiyesi',t:'num',hint:'Size borçluysa artı (+), siz borçluysanız eksi (−) yazın.'},{k:'openingDate',l:'Açılış tarihi',t:'date'},{k:'notes',l:'Notlar',t:'area',full:1,rows:2}]}
function openContactForm(c,type){const isNew=!c;const d=c||{type:type||'customer',currency:'TRY',openingDate:today()};
  openForm({title:isNew?'Yeni cari kart':'Cari kartı düzenle',fields:contactFields(),data:d,onSave:v=>{const ex=C.find(x=>x.id!==v.id&&(x.name||'').trim().toLocaleLowerCase('tr')===v.name.trim().toLocaleLowerCase('tr'));if(ex)return'Bu isimde bir cari zaten var.';const rec=stamp({...v,id:v.id||uid()});putDoc('contacts',rec);toast('Cari kart kaydedildi');if(isNew&&route!=='doc')go('contact',rec.id)},
    onDelete:!isNew&&isAdmin()?v=>{if(D().L[v.id]&&D().L[v.id].some(e=>e.kind!=='opening')){toast('Bu cariye bağlı hareketler var; önce onları silin veya kartı pasifleştirin.','err');return}delDoc('contacts',v.id);toast('Silindi');go(Q.contactBack||'customers')}:null})}
ACT.newContact=type=>openContactForm(null,type);ACT.editContact=id=>openContactForm(conById(id));
function pageContacts(type){const r=type==='customer'?'customers':'suppliers',ed=canEdit(type==='customer'?'sales':'purchases'),qk='cq_'+type;Q.contactBack=r;
  return{head:head(type==='customer'?'Müşteri cari kartları, iletişim ve vergi bilgileri, bakiyeleri. Bir müşteriye tıklayınca hesap ekstresi açılır.':'Mal veya hizmet aldığınız firmaların cari hesap kartları ve bakiyeleri.',ed?btn('+ Yeni '+(type==='customer'?'müşteri':'tedarikçi'),'newContact',type,'pri'):'',search(qk,'Ünvan, vergi no, telefon ara…')),
    body:()=>{const list=C.filter(c=>(type==='customer'?isCust(c):isSupp(c))&&qmatch(qk,c.name,c.taxNo,c.phone,c.city,c.contact)).sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr'));
      let tot=0;for(const c of list)tot+=balTRY(c.id);
      return kpis([[type==='customer'?'Müşteri sayısı':'Tedarikçi sayısı',String(list.length)],[type==='customer'?'Net alacak (TL karşılığı)':'Net borç (TL karşılığı)',money(Math.abs(tot)),tot>=0?'Alacak':'Borç']])+
        tbl([{l:'Ünvan',v:c=>`<b>${esc(c.name)}</b><small class="sub">${esc([c.city,c.contact].filter(Boolean).join(' · '))}</small>`},{l:'Vergi no',v:c=>esc(c.taxNo)||'—'},{l:'Telefon',v:c=>esc(c.phone)||'—'},{l:'Bakiye',c:'n',v:c=>balText(c.id)}],list,{act:'openContact',empty:'Henüz kayıt yok.'})}}}
ACT.openContact=id=>go('contact',id);
function pageContact(){const c=conById(routeArg);if(!c)return{head:'<p class="empty">Cari bulunamadı.</p>',body:()=>''};const sale=canEdit('sales'),pur=canEdit('purchases'),cash=canEdit('cash');
  return{title:c.name,head:head(`${esc(CTYPE[c.type]||'')}${c.taxNo?' · VKN/TCKN '+esc(c.taxNo):''}${c.phone?' · '+esc(c.phone):''}`,[canEdit(isCust(c)?'sales':'purchases')?btn('Düzenle','editContact',c.id):'',isCust(c)&&sale?btn('+ Satış faturası','newDocFor','sale|'+c.id,'pri'):'',isCust(c)&&sale?btn('+ Teklif','newDocFor','quote|'+c.id):'',isSupp(c)&&pur?btn('+ Alış faturası','newDocFor','purchase|'+c.id,'pri'):'',cash&&isCust(c)?btn('+ Tahsilat','txnFor','in|'+c.id):'',cash&&isSupp(c)?btn('+ Ödeme','txnFor','out|'+c.id):'',canView('reports')?btn('Ekstre / mutabakat','stmtFor',c.id):''].join('')),
    body:()=>{const c2=conById(routeArg);if(!c2)return'';const T=D(),led=(T.L[c2.id]||[]).slice().reverse(),open=(T.AGE[c2.id]||[]).filter(e=>['sale','purchase','opening','expense'].includes(e.kind)).sort((a,b)=>(a.due||'').localeCompare(b.due||'')),td=today();
      const docs=DOCS.filter(d=>d.contactId===c2.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      return`<div class="g2c"><div class="card"><h3>Bakiye</h3><div class="bigbal">${balText(c2.id)}</div><p class="hint">“alacak”: bu cariden alacağınız var · “borç”: bu cariye borcunuz var.</p><div class="kv">${[['Yetkili',c2.contact],['E-posta',c2.email],['Adres',[c2.address,c2.city,c2.country].filter(Boolean).join(', ')],['Vergi dairesi',c2.taxOffice],['IBAN',c2.iban],['Vade',c2.payDays?c2.payDays+' gün':''],['Not',c2.notes]].filter(x=>x[1]).map(([a,b])=>`<span>${a}</span><b>${esc(b)}</b>`).join('')}</div></div>
<div class="card"><h3>Açık kalemler</h3>${open.length?`<table class="lt slim"><thead><tr><th>Belge</th><th>Vade</th><th class="n">Kalan</th></tr></thead><tbody>${open.map(e=>`<tr${e.docId?` class="clk" data-act="openDoc" data-id="${esc(e.docId)}"`:''}><td>${esc(e.desc)} ${esc(e.no)}</td><td class="${(e.due||e.date)<td?'late':''}">${dmy(e.due||e.date)}</td><td class="n">${money(e.rem,e.cur)} <small>${e.side==='debit'?'alacak':'borç'}</small></td></tr>`).join('')}</tbody></table>`:'<p class="empty">Açık kalem yok.</p>'}</div></div>
<h2 class="h2">Hesap hareketleri</h2>${tbl([{l:'Tarih',v:e=>dmy(e.date)},{l:'Açıklama',v:e=>`${esc(e.desc)}${e.no?' <b>'+esc(e.no)+'</b>':''}`},{l:'Borç',c:'n',v:e=>e.debit?money(e.debit,e.cur):''},{l:'Alacak',c:'n',v:e=>e.credit?money(e.credit,e.cur):''},{l:'Bakiye',c:'n',v:e=>`${money(Math.abs(e.bal),e.cur)} <small>${e.bal>0?'alacak':e.bal<0?'borç':''}</small>`}],led.map(e=>({...e,id:e.docId||''})),{empty:'Henüz hareket yok.'})}
${docs.filter(d=>d.kind!=='sale'&&d.kind!=='purchase').length?`<h2 class="h2">Teklif, sipariş ve irsaliyeler</h2>`+tbl([{l:'Belge',v:d=>`${esc(KIND[d.kind].t)} <b>${esc(d.no)}</b>`},{l:'Tarih',v:d=>dmy(d.date)},{l:'Tutar',c:'n',v:d=>d.kind==='dispatch'?'—':money(calc(d).total,d.currency)},{l:'Durum',v:d=>stChip(d.status,KIND[d.kind].st)}],docs.filter(d=>d.kind!=='sale'&&d.kind!=='purchase'),{act:'openDoc'}):''}`}}}
ACT.newDocFor=v=>{const[kind,cid]=v.split('|'),c=conById(cid),d=blankDoc(kind);if(c){d.contactId=c.id;d.buyer={...blankParty(),...Object.fromEntries(PARTY.map(([k])=>[k,c[k]||'']))};if(c.currency&&kind!=='dispatch')d.currency=c.currency;if(kind==='sale')d.dueDate=addDays(d.date,num(c.payDays||S.payDays))}openEditor(d)};
ACT.txnFor=v=>{const[k,cid]=v.split('|');const c=conById(cid);openTxnForm(k,{contactId:cid,currency:(c&&c.currency)||'TRY'})};
ACT.stmtFor=id=>{Q.stContact=id;go('statement')};

/* ===== Kasa ve bankalar ===== */
const ATYPE={cash:'Kasa',bank:'Banka hesabı'};
function openAccountForm(a){const isNew=!a,d=a||{type:'cash',currency:'TRY',openingDate:today(),print:true,holder:S.company.name};
  openForm({title:isNew?'Yeni kasa / banka hesabı':'Hesabı düzenle',fields:[{k:'type',l:'Hesap türü',t:'select',o:Object.entries(ATYPE),blank:false},{k:'name',l:'Hesap adı',req:1,ph:'ör. Merkez Kasa TL, Ziraat TL'},{k:'currency',l:'Para birimi',t:'currency'},
    {k:'bankName',l:'Banka',show:v=>v.type==='bank'},{k:'branch',l:'Şube',show:v=>v.type==='bank'},{k:'iban',l:'IBAN',full:1,show:v=>v.type==='bank'},{k:'swift',l:'SWIFT / BIC',show:v=>v.type==='bank'},{k:'holder',l:'Hesap sahibi',show:v=>v.type==='bank'},{k:'posRate',l:'POS komisyon oranı (%)',t:'num',show:v=>v.type==='bank',hint:'Kredi kartı tahsilatlarında komisyon otomatik hesaplanır.'},
    {k:'opening',l:'Açılış bakiyesi',t:'num'},{k:'openingDate',l:'Açılış tarihi',t:'date'},{k:'print',l:'IBAN’ı teklif ve faturalarda göster',t:'check',full:1,show:v=>v.type==='bank'},{k:'archived',l:'Hesap kapalı (listelerde gösterme)',t:'check',full:1}],data:d,
    onSave:v=>{const rec=stamp({...v,id:v.id||uid()});putDoc('accounts',rec);toast('Hesap kaydedildi')},
    onDelete:!isNew&&isAdmin()?v=>{if((D().AL[v.id]||[]).some(e=>e.desc!=='Açılış bakiyesi')){toast('Bu hesapta hareket var; silmek yerine “Hesap kapalı” işaretleyin.','err');return}delDoc('accounts',v.id);go('accounts')}:null})}
ACT.newAccount=()=>openAccountForm();ACT.editAccount=id=>openAccountForm(accById(id));
function pageAccounts(){const ed=canEdit('cash');
  return{head:head('Nakit TL, Dolar ve Euro kasaları ile banka hesaplarının bakiyeleri ve tüm para hareketleri.',ed?[btn('+ Tahsilat','txn','in','pri'),btn('+ Ödeme','txn','out'),btn('+ Virman','txn','transfer'),btn('+ Diğer gelir','txn','income'),btn('+ Hesap','newAccount')].join(''):'',search('aq','Açıklama veya cari ara…')+selFilter('ak',Object.entries(TXK).filter(([k])=>!['salary'].includes(k)),'Tüm hareketler')+selFilter('ap',periodOpts(),'Tüm tarihler')),
    body:()=>{const T=D(),list=TX.filter(t=>t.kind!=='salary'&&(!Q.ak||t.kind===Q.ak)&&inPeriod(t.date,'ap')&&qmatch('aq',t.desc,conName(t.contactId),t.empName,t.category,accName(t.accountId))).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||0)-(a.createdAt||0));
      const accs=ACCS.slice().sort((a,b)=>(a.archived?1:0)-(b.archived?1:0)||(a.type||'').localeCompare(b.type||'')||(a.name||'').localeCompare(b.name||'','tr'));
      return`<div class="accs">${accs.map(a=>`<button class="acc${a.archived?' arch':''}" data-go="account" data-arg="${esc(a.id)}"><span>${ATYPE[a.type]||''} · ${esc(a.currency)}${a.iban?' · '+esc(a.iban.slice(-6)):''}</span><b>${esc(a.name)}</b><strong class="${(T.AB[a.id]||0)<0?'neg':''}">${money(T.AB[a.id]||0,a.currency)}</strong></button>`).join('')||'<div class="card"><p class="empty">Henüz hesap yok. “+ Hesap” ile kasa veya banka hesabı ekleyin.</p></div>'}</div><h2 class="h2">Para hareketleri</h2>`+
        tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Tür',v:t=>`${esc(TXK[t.kind]||t.kind)}${t.kind==='emppay'?' · '+esc(EMPPAY[t.payType]||''):''}`},{l:'Hesap',v:t=>esc(accName(t.accountId))+(t.kind==='transfer'?' → '+esc(accName(t.toAccountId)):'')},{l:'Cari / açıklama',v:t=>esc(t.contactId?conName(t.contactId):t.empName||t.category||'')+(t.desc?`<small class="sub">${esc(t.desc)}</small>`:'')},{l:'Tutar',c:'n',v:t=>{const out=['out','expense','emppay','transfer'].includes(t.kind);return`<span class="${out?'neg':'pos'}">${out?'−':'+'}${money(num(t.amount),t.currency)}</span>`}}],list,{act:'editTxn',empty:'Henüz para hareketi yok.'})}}}
function pageAccount(){const a=accById(routeArg);if(!a)return{head:'<p class="empty">Hesap bulunamadı.</p>',body:()=>''};
  return{title:a.name,head:head(`${ATYPE[a.type]||''} · ${esc(a.currency)}${a.iban?' · IBAN '+esc(a.iban):''}`,[canEdit('cash')?btn('Düzenle','editAccount',a.id):'',canEdit('cash')?btn('+ Tahsilat','txnAcc','in|'+a.id,'pri'):'',canEdit('cash')?btn('+ Ödeme','txnAcc','out|'+a.id):'',btn(I.print+' Yazdır','printAccount',a.id,'ghost')].join('')),
    body:()=>{const T=D(),led=(T.AL[a.id]||[]).slice().reverse();return kpis([['Güncel bakiye',money(T.AB[a.id]||0,a.currency),'',(T.AB[a.id]||0)<0?'warn':'acc'],['Hareket sayısı',String(led.length)]])+
      tbl([{l:'Tarih',v:e=>dmy(e.date)},{l:'Açıklama',v:e=>esc(e.desc)},{l:'Giriş',c:'n',v:e=>e.amt>0?money(e.amt,a.currency):''},{l:'Çıkış',c:'n',v:e=>e.amt<0?money(-e.amt,a.currency):''},{l:'Bakiye',c:'n',v:e=>money(e.bal,a.currency)}],led.map(e=>({...e,id:e.ref||''})),{act:'editTxnOrChq',empty:'Bu hesapta hareket yok.'})}}}
ACT.txnAcc=v=>{const[k,id]=v.split('|'),a=accById(id);openTxnForm(k,{accountId:id,currency:a?a.currency:'TRY'})};
ACT.printAccount=id=>{const a=accById(id),led=D().AL[id]||[];printHTML(reportHTML('HESAP EKSTRESİ','ACCOUNT STATEMENT',[['Hesap',a.name],['Para birimi',a.currency],['Tarih',dmy(today())],['Bakiye',money(D().AB[id]||0,a.currency)]],`<table><thead><tr><th>Tarih</th><th>Açıklama</th><th class="r">Giriş</th><th class="r">Çıkış</th><th class="r">Bakiye</th></tr></thead><tbody>${led.map(e=>`<tr><td>${dmy(e.date)}</td><td>${esc(e.desc)}</td><td class="r">${e.amt>0?f2(e.amt):''}</td><td class="r">${e.amt<0?f2(-e.amt):''}</td><td class="r b">${f2(e.bal)}</td></tr>`).join('')}</tbody></table>`),a.name)};
ACT.editTxnOrChq=id=>{if(TX.find(t=>t.id===id))ACT.editTxn(id);else if(CHQ.find(q=>q.id===id))ACT.editChq(id)};
ACT.txn=k=>openTxnForm(k,{});
ACT.editTxn=id=>{const t=TX.find(x=>x.id===id);if(!t)return;if(t.kind==='expense')return openExpenseForm(t);if(t.kind==='salary'||t.kind==='emppay')return openEmpTxnForm(t.kind,t);openTxnForm(t.kind,t,true)};
function openTxnForm(kind,preset,existing){if(!ACCS.length){toast('Önce Kasa ve Bankalar bölümünden bir hesap ekleyin.','err');return}
  const ed=canEdit('cash')||(kind==='in'&&canEdit('sales'))||(kind==='out'&&canEdit('purchases'));const d={date:today(),method:kind==='in'?'transfer':'',...preset};if(!d.accountId){const a=ACCS.find(a=>!a.archived&&a.currency===(d.currency||'TRY'))||ACCS.find(a=>!a.archived);d.accountId=a?a.id:''}
  const curOf=v=>(accById(v.accountId)||{}).currency||'TRY';
  const F={in:[{k:'date',l:'Tarih',t:'date',req:1},{k:'contactId',l:'Müşteri',t:'contact',f:'customer',req:1},{k:'method',l:'Tahsilat şekli',t:'select',o:[['cash','Nakit'],['transfer','Havale / EFT'],['pos','Kredi kartı (POS)']],blank:false},{k:'accountId',l:'Kasa / banka hesabı',t:'account',req:1},{k:'amount',l:'Tutar',t:'num',req:1},{k:'posRate',l:'POS komisyonu (%)',t:'num',show:v=>v.method==='pos'},{k:'commission',l:'Komisyon tutarı',t:'num',show:v=>v.method==='pos'},{k:'cinfo',l:'',t:'info',full:1,html:v=>`Hesap para birimi: <b>${curOf(v)}</b>${v.method==='pos'&&num(v.commission)?` · Hesaba geçecek net tutar: <b>${money(num(v.amount)-num(v.commission),curOf(v))}</b>`:''}`},{k:'no',l:'Makbuz / dekont no'},{k:'desc',l:'Açıklama',full:1}],
    out:[{k:'date',l:'Tarih',t:'date',req:1},{k:'contactId',l:'Tedarikçi / cari',t:'contact',f:'any',req:1},{k:'accountId',l:'Ödemenin yapıldığı hesap',t:'account',req:1},{k:'amount',l:'Tutar',t:'num',req:1},{k:'cinfo',l:'',t:'info',full:1,html:v=>`Hesap para birimi: <b>${curOf(v)}</b>`},{k:'no',l:'Dekont no'},{k:'desc',l:'Açıklama',full:1}],
    transfer:[{k:'date',l:'Tarih',t:'date',req:1},{k:'accountId',l:'Çıkan hesap',t:'account',req:1},{k:'toAccountId',l:'Giren hesap',t:'account',req:1},{k:'amount',l:'Tutar (çıkan hesap para birimi)',t:'num',req:1},{k:'amountTo',l:'Giren tutar (farklı para biriminde ise)',t:'num',show:v=>v.toAccountId&&curOf(v)!==((accById(v.toAccountId)||{}).currency)},{k:'desc',l:'Açıklama',full:1}],
    income:[{k:'date',l:'Tarih',t:'date',req:1},{k:'accountId',l:'Hesap',t:'account',req:1},{k:'category',l:'Gelir türü',ph:'ör. Faiz geliri, Kira geliri'},{k:'amount',l:'Tutar',t:'num',req:1},{k:'desc',l:'Açıklama',full:1}]}[kind];
  openForm({title:(existing?'':'Yeni ')+TXK[kind].toLocaleLowerCase('tr').replace(/^./,x=>x.toLocaleUpperCase('tr')),fields:F,data:d,saveLabel:ed?'Kaydet':'Kapat',
    onChange:(v,k,set)=>{if(kind==='in'&&(k==='method'||k==='accountId')&&v.method==='pos'){const a=accById(v.accountId);if(a&&a.posRate&&!v.posRate)set('posRate',a.posRate)}if(kind==='in'&&(k==='amount'||k==='posRate'||k==='method')&&v.method==='pos')set('commission',num(v.posRate)?String(r2(num(v.amount)*num(v.posRate)/100)).replace('.',','):'')},
    onSave:v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';if(kind==='transfer'&&v.accountId===v.toAccountId)return'Çıkan ve giren hesap aynı olamaz.';
      const rec=stamp({...v,id:v.id||uid(),kind,currency:curOf(v)});if(kind!=='in'||v.method!=='pos'){delete rec.commission;delete rec.posRate}if(kind!=='transfer'){delete rec.toAccountId;delete rec.amountTo}delete rec.cinfo;putDoc('txns',rec);toast(TXK[kind]+' kaydedildi')},
    onDelete:existing&&ed?v=>{delDoc('txns',v.id);toast('Silindi')}:null})}

/* ===== Çek ve senetler ===== */
function openChqForm(q,dir){const isNew=!q,ed=canEdit('cash'),d=q||{dir:dir||'in',type:'cek',currency:'TRY',issueDate:today(),dueDate:addDays(today(),30),status:dir==='out'?'verildi':'portfoy'};
  openForm({title:isNew?(d.dir==='in'?'Alınan çek / senet':'Verilen çek / senet'):`${d.dir==='in'?'Alınan':'Verilen'} ${d.type==='senet'?'senet':'çek'} — ${d.no||''}`,fields:[
    {k:'type',l:'Tür',t:'select',o:[['cek','Çek'],['senet','Senet']],blank:false},{k:'no',l:'Seri / no'},{k:'contactId',l:d.dir==='in'?'Alındığı cari':'Verildiği cari',t:'contact',f:d.dir==='in'?'customer':'any',req:1},
    {k:'amount',l:'Tutar',t:'num',req:1},{k:'currency',l:'Para birimi',t:'currency'},{k:'issueDate',l:d.dir==='in'?'Alış tarihi':'Veriliş tarihi',t:'date',req:1},{k:'dueDate',l:'Vade tarihi',t:'date',req:1},
    {k:'bank',l:'Banka',show:v=>v.type==='cek'},{k:'branch',l:'Şube',show:v=>v.type==='cek'},{k:'drawer',l:'Keşideci / borçlu',show:()=>d.dir==='in'},
    {k:'status',l:'Durum',t:'select',o:Object.entries(d.dir==='in'?CHQ_IN:CHQ_OUT),blank:false},{k:'statusDate',l:'Durum tarihi',t:'date',show:v=>v.status&&!['portfoy','verildi'].includes(v.status)},
    {k:'accountId',l:d.dir==='in'?'Tahsil edildiği hesap':'Ödendiği hesap',t:'account',show:v=>v.status==='tahsil'||v.status==='odendi'},{k:'endorsedTo',l:'Ciro edildiği tedarikçi',t:'contact',f:'supplier',show:v=>v.status==='ciro'},{k:'desc',l:'Açıklama',full:1}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onChange:(v,k,set)=>{if(k==='status'&&!v.statusDate&&!['portfoy','verildi'].includes(v.status))set('statusDate',today())},
    onSave:v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';if((v.status==='tahsil'||v.status==='odendi')&&!v.accountId)return'Hesap seçin.';if(v.status==='ciro'&&!v.endorsedTo)return'Ciro edilen tedarikçiyi seçin.';
      const a=accById(v.accountId);if(a&&a.currency!==v.currency)return`Seçilen hesap ${a.currency}; çek ${v.currency}. Aynı para biriminde bir hesap seçin.`;putDoc('cheques',stamp({...v,id:v.id||uid(),dir:d.dir}));toast('Kaydedildi')},
    onDelete:!isNew&&ed?v=>{delDoc('cheques',v.id);toast('Silindi')}:null})}
ACT.newChq=dir=>openChqForm(null,dir);ACT.editChq=id=>openChqForm(CHQ.find(q=>q.id===id));
function pageCheques(){const ed=canEdit('cash');
  return{head:head('Müşterilerden alınan ve tedarikçilere verilen çek ve senetlerin vade ve tahsilat durumu.',ed?btn('+ Alınan çek / senet','newChq','in','pri')+btn('+ Verilen çek / senet','newChq','out'):'',selFilter('qd',[['in','Alınanlar'],['out','Verilenler']],'Alınan ve verilen')+selFilter('qs',[['open','Bekleyenler'],['closed','Sonuçlananlar']],'Tüm durumlar')+search('qq','No, cari, banka ara…')),
    body:()=>{const td=today(),isOpen=q=>q.dir==='in'?q.status==='portfoy':q.status==='verildi';
      const list=CHQ.filter(q=>(!Q.qd||q.dir===Q.qd)&&(!Q.qs||(Q.qs==='open'?isOpen(q):!isOpen(q)))&&qmatch('qq',q.no,conName(q.contactId),q.bank,q.drawer)).sort((a,b)=>(a.dueDate||'').localeCompare(b.dueDate||''));
      const pf=CHQ.filter(q=>q.dir==='in'&&q.status==='portfoy'),gv=CHQ.filter(q=>q.dir==='out'&&q.status==='verildi'),s=a=>a.reduce((t,q)=>t+num(q.amount)*rate(q.currency),0);
      return kpis([['Portföydeki (alınan)',money(s(pf)),`${pf.length} adet`],['30 gün içinde tahsil edilecek',money(s(pf.filter(q=>q.dueDate<=addDays(td,30)))),''],['Ödenecek (verilen)',money(s(gv)),`${gv.length} adet`,gv.some(q=>q.dueDate<td)?'warn':'']])+
        tbl([{l:'Tür',v:q=>`${q.dir==='in'?'Alınan':'Verilen'} ${q.type==='senet'?'senet':'çek'}<small class="sub">${esc(q.no||'')}</small>`},{l:'Cari',v:q=>esc(conName(q.contactId))},{l:'Banka',v:q=>esc(q.bank||'—')},{l:'Vade',v:q=>{const n=daysBetween(td,q.dueDate);return`<span class="${isOpen(q)&&n<0?'late':''}">${dmy(q.dueDate)}</span><small class="sub">${isOpen(q)?(n<0?-n+' gün geçti':n===0?'bugün':n+' gün kaldı'):''}</small>`}},{l:'Tutar',c:'n',v:q=>money(num(q.amount),q.currency)},{l:'Durum',v:q=>stChip(q.status,q.dir==='in'?CHQ_IN:CHQ_OUT,{portfoy:'sent',verildi:'sent',tahsil:'ok',odendi:'ok',ciro:'ok',karsiliksiz:'cancel',iade:''}[q.status])}],list,{act:'editChq',empty:'Kayıtlı çek veya senet yok.'})}}}

/* ===== Harcama ve fişler ===== */
function openExpenseForm(t){const isNew=!t,ed=canEdit('purchases')||canEdit('cash');const d=t?{...t,paid:t.accountId?'paid':'unpaid'}:{date:today(),category:S.expenseCats[0],vatRate:'20',paid:'paid',currency:'TRY'};if(!d.accountId&&d.paid==='paid'){const a=ACCS.find(a=>!a.archived&&a.type==='cash')||ACCS[0];d.accountId=a?a.id:''}
  openForm({title:isNew?'Yeni harcama / fiş':'Harcamayı düzenle',fields:[{k:'date',l:'Tarih',t:'date',req:1},{k:'category',l:'Gider türü',t:'select',o:()=>S.expenseCats.map(c=>[c,c]),blank:false},{k:'desc',l:'Açıklama',full:1,ph:'ör. Aralık ayı ofis kirası'},
    {k:'amount',l:'Tutar (KDV dahil)',t:'num',req:1},{k:'vatRate',l:'KDV oranı',t:'select',o:VATS.map(v=>[String(v),'%'+v]),blank:false},{k:'vatAmount',l:'KDV tutarı (indirilecek)',t:'num'},{k:'no',l:'Fiş / belge no'},
    {k:'paid',l:'Ödeme durumu',t:'select',o:[['paid','Ödendi (kasa / banka)'],['unpaid','Ödenmedi (tedarikçiye borç)']],blank:false},{k:'accountId',l:'Ödendiği hesap',t:'account',show:v=>v.paid==='paid'},{k:'contactId',l:'Tedarikçi',t:'contact',f:'supplier',show:v=>v.paid==='unpaid'},{k:'dueDate',l:'Son ödeme tarihi',t:'date',show:v=>v.paid==='unpaid'},{k:'currency',l:'Para birimi',t:'currency',show:v=>v.paid==='unpaid'}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onChange:(v,k,set)=>{if(k==='amount'||k==='vatRate'){const r=num(v.vatRate),a=num(v.amount);set('vatAmount',a&&r?String(r2(a*r/(100+r))).replace('.',','):'0')}},
    onSave:v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';if(v.paid==='paid'&&!v.accountId)return'Ödendiği hesabı seçin.';if(v.paid==='unpaid'&&!v.contactId)return'Borçlu olduğunuz tedarikçiyi seçin.';
      const rec=stamp({...v,id:v.id||uid(),kind:'expense'});if(v.paid==='paid'){rec.currency=(accById(v.accountId)||{}).currency||'TRY';rec.contactId='';delete rec.dueDate}else rec.accountId='';delete rec.paid;putDoc('txns',rec);toast('Harcama kaydedildi')},
    onDelete:!isNew&&ed?v=>{delDoc('txns',v.id);toast('Silindi')}:null})}
ACT.newExpense=()=>openExpenseForm();
function pageExpenses(){const ed=canEdit('purchases')||canEdit('cash');if(!Q.ep)Q.ep=monthKey()+'|'+monthKey();
  return{head:head('Kira, elektrik, yakıt, yemek gibi genel işletme giderleri ve fişler. KDV’si indirilecek KDV raporuna otomatik girer.',ed?btn('+ Harcama / fiş','newExpense','','pri'):'',selFilter('ep',periodOpts(),'Tüm tarihler')+selFilter('ec',S.expenseCats.map(c=>[c,c]),'Tüm gider türleri')+search('eq','Açıklama ara…')),
    body:()=>{const list=TX.filter(t=>t.kind==='expense'&&inPeriod(t.date,'ep')&&(!Q.ec||t.category===Q.ec)&&qmatch('eq',t.desc,t.category,t.no,conName(t.contactId))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      const by={};let tot=0,vat=0;for(const t of list){const f=rate(t.currency);by[t.category]=(by[t.category]||0)+num(t.amount)*f;tot+=num(t.amount)*f;vat+=num(t.vatAmount)*f}const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);
      return kpis([['Toplam harcama',money(tot),`${list.length} kayıt`],['İndirilecek KDV',money(vat)],...top.map(([c,v])=>[c,money(v)])])+
        tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Gider türü',v:t=>`<b>${esc(t.category)}</b>${t.desc?`<small class="sub">${esc(t.desc)}</small>`:''}`},{l:'Ödeme',v:t=>t.accountId?esc(accName(t.accountId)):`<span class="late">Ödenmedi</span> · ${esc(conName(t.contactId))}`},{l:'KDV',c:'n',v:t=>money(num(t.vatAmount),t.currency)},{l:'Tutar',c:'n',v:t=>money(num(t.amount),t.currency)}],list,{act:'editTxn',empty:'Bu dönemde harcama yok.'})}}}

/* ===== Çalışanlar ===== */
function openEmployeeForm(e){const isNew=!e,ed=canEdit('staff');openForm({title:isNew?'Yeni çalışan':'Çalışanı düzenle',fields:[{k:'name',l:'Ad Soyad',req:1},{k:'position',l:'Görevi'},{k:'tckn',l:'T.C. kimlik no'},{k:'phone',l:'Telefon'},{k:'email',l:'E-posta'},{k:'iban',l:'IBAN'},{k:'startDate',l:'İşe giriş tarihi',t:'date'},{k:'salary',l:'Net maaş (TL)',t:'num'},{k:'active',l:'Çalışıyor',t:'check'},{k:'notes',l:'Notlar',t:'area',full:1,rows:2}],data:e||{active:true,startDate:today()},saveLabel:ed?'Kaydet':'Kapat',
  onSave:v=>{if(!ed)return;const rec=stamp({...v,id:v.id||uid()});const a=arrOf('employees'),i=a.findIndex(x=>x.id===rec.id);if(i<0)a.push(rec);else a[i]=rec;invalidate();fs.collection('employees').doc(rec.id).set(clone(rec)).catch(er=>toast('Kaydedilemedi: '+fbErr(er),'err'));toast('Çalışan kaydedildi');refreshBody()},
  onDelete:!isNew&&isAdmin()?v=>{const a=arrOf('employees'),i=a.findIndex(x=>x.id===v.id);if(i>=0)a.splice(i,1);fs.collection('employees').doc(v.id).delete().catch(()=>{});refreshBody()}:null})}
ACT.newEmployee=()=>openEmployeeForm();ACT.editEmployee=id=>openEmployeeForm(empById(id));
function openEmpTxnForm(kind,t){const isNew=!t||!t.id,ed=canEdit('staff');const d=t&&t.id?clone(t):{date:today(),payType:'maas',...(t||{})};if(kind==='emppay'&&!d.accountId){const a=ACCS.find(a=>!a.archived&&a.currency==='TRY');d.accountId=a?a.id:''}
  const F=kind==='salary'?[{k:'date',l:'Tahakkuk tarihi',t:'date',req:1},{k:'employeeId',l:'Çalışan',t:'employee',req:1},{k:'period',l:'Dönem',ph:'ör. Aralık 2026'},{k:'amount',l:'Net maaş tutarı',t:'num',req:1},{k:'desc',l:'Açıklama',full:1}]
   :[{k:'date',l:'Tarih',t:'date',req:1},{k:'employeeId',l:'Çalışan',t:'employee',req:1},{k:'payType',l:'Ödeme türü',t:'select',o:Object.entries(EMPPAY),blank:false},{k:'accountId',l:'Ödendiği hesap',t:'account',req:1},{k:'amount',l:'Tutar',t:'num',req:1},{k:'desc',l:'Açıklama',full:1,ph:'Masraf ödemesinde masrafın ne olduğunu yazın'}];
  openForm({title:kind==='salary'?'Maaş tahakkuku':'Personel ödemesi',fields:F,data:d,saveLabel:ed?'Kaydet':'Kapat',
    onChange:(v,k,set)=>{if(k==='employeeId'&&kind==='salary'){const e=empById(v.employeeId);if(e&&e.salary&&!v.amount)set('amount',e.salary)}},
    onSave:v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';const e=empById(v.employeeId);putDoc('txns',stamp({...v,id:v.id||uid(),kind,empName:e?e.name:'',currency:kind==='salary'?'TRY':((accById(v.accountId)||{}).currency||'TRY')}));toast('Kaydedildi')},
    onDelete:!isNew&&ed?v=>{delDoc('txns',v.id);toast('Silindi')}:null})}
ACT.empPay=id=>openEmpTxnForm('emppay',{employeeId:id||''});ACT.empAccr=id=>openEmpTxnForm('salary',{employeeId:id||''});
ACT.bulkSalary=async()=>{const act=EMP.filter(e=>e.active!==false&&num(e.salary)>0);if(!act.length){toast('Maaşı girilmiş aktif çalışan yok.','err');return}const p=MONTHS[new Date().getMonth()]+' '+new Date().getFullYear();
  if(TX.some(t=>t.kind==='salary'&&t.period===p)&&!await ask(`${p} için tahakkuk kaydı zaten var. Yine de tekrar oluşturulsun mu?`,'Oluştur'))return;
  if(!await ask(`${act.length} çalışan için ${p} maaş tahakkuku oluşturulacak (toplam ${money(act.reduce((s,e)=>s+num(e.salary),0))}). Devam edilsin mi?`,'Oluştur'))return;
  for(const e of act)putDoc('txns',stamp({id:uid(),kind:'salary',date:today(),employeeId:e.id,empName:e.name,period:p,amount:e.salary,currency:'TRY',desc:''}));toast('Maaş tahakkukları oluşturuldu')};
function pageStaff(){const ed=canEdit('staff');
  return{head:head('Çalışan kartları, maaş tahakkukları, maaş, avans ve masraf ödemeleri. Bakiye, çalışana olan borcunuzu gösterir.',ed?[btn('+ Çalışan','newEmployee','','pri'),btn('Bu ayın maaş tahakkuku','bulkSalary'),btn('+ Ödeme / avans','empPay')].join(''):''),
    body:()=>{const T=D(),list=EMP.slice().sort((a,b)=>(a.active===false)-(b.active===false)||(a.name||'').localeCompare(b.name||'','tr'));const pay=TX.filter(t=>t.kind==='salary'||t.kind==='emppay').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,40);
      return kpis([['Aktif çalışan',String(EMP.filter(e=>e.active!==false).length)],['Aylık net maaş toplamı',money(EMP.filter(e=>e.active!==false).reduce((s,e)=>s+num(e.salary),0))],['Çalışanlara borç',money(Object.values(T.EB).reduce((s,v)=>s+Math.max(0,v),0))]])+
        tbl([{l:'Çalışan',v:e=>`<b>${esc(e.name)}</b><small class="sub">${esc(e.position||'')}${e.active===false?' · ayrıldı':''}</small>`},{l:'Net maaş',c:'n',v:e=>num(e.salary)?money(num(e.salary)):'—'},{l:'Bakiye',c:'n',v:e=>{const b=T.EB[e.id]||0;return b>0?`<span class="neg">${money(b)} borç</span>`:b<0?`<span class="pos">${money(-b)} avans</span>`:'0,00'}}],list,{act:'editEmployee',empty:'Henüz çalışan eklenmedi.'})+
        `<h2 class="h2">Son tahakkuk ve ödemeler</h2>`+tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Çalışan',v:t=>esc(t.empName)},{l:'Tür',v:t=>t.kind==='salary'?'Maaş tahakkuku'+(t.period?' — '+esc(t.period):''):esc(EMPPAY[t.payType]||'')},{l:'Hesap',v:t=>t.accountId?esc(accName(t.accountId)):'—'},{l:'Tutar',c:'n',v:t=>money(num(t.amount),t.currency)}],pay,{act:'editTxn',empty:'Henüz kayıt yok.'})}}}

/* ===== Ürün ve hizmetler ===== */
function openProductForm(p){const isNew=!p,ed=canEdit('stock');const d=p||{kind:'product',unit:'Adet',currency:'TRY',vat:String(S.vat)};
  openForm({title:isNew?'Yeni ürün / hizmet':'Ürün / hizmet kartı',wide:true,fields:[{k:'kind',l:'Tür',t:'select',o:[['product','Ürün (stok takipli)'],['service','Hizmet']],blank:false},{k:'code',l:'Kod'},{k:'name',l:'Ad',req:1,full:1},{k:'desc',l:'Belgelerde görünecek açıklama',t:'area',full:1,rows:2,ph:S.bilingual?'Türkçe / English':''},
    {k:'unit',l:'Birim',list:'unitList'},{k:'vat',l:'KDV oranı',t:'vat'},{k:'buyPrice',l:'Alış fiyatı',t:'num'},{k:'sellPrice',l:'Satış fiyatı',t:'num'},{k:'currency',l:'Fiyat para birimi',t:'currency'},{k:'barcode',l:'Barkod'},{k:'critical',l:'Kritik stok seviyesi',t:'num',show:v=>v.kind!=='service'},
    {k:'stockinfo',l:'',t:'info',full:1,show:v=>!!v.id&&v.kind!=='service',html:v=>{const q=D().SQ[v.id]||{};const ks=Object.keys(q);return ks.length?'Depo stokları: '+ks.map(w=>`<b>${esc(whName(w))}</b> ${fq(q[w])}`).join(' · '):'Henüz stok hareketi yok.'}}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onSave:v=>{if(!ed)return;if(v.code&&PRD.some(x=>x.id!==v.id&&x.code===v.code))return'Bu kod başka bir üründe kullanılıyor.';const rec=stamp({...v,id:v.id||uid()});delete rec.stockinfo;putDoc('products',rec);toast('Kaydedildi')},
    onDelete:!isNew&&isAdmin()?v=>{if(D().SL.some(m=>m.pid===v.id)){toast('Bu ürünün stok hareketleri var; silinemez.','err');return}delDoc('products',v.id)}:null})}
ACT.newProduct=()=>openProductForm();ACT.editProduct=id=>openProductForm(prdById(id));
function pageProducts(){const ed=canEdit('stock');
  return{head:head('Satılan ürünlerin ve verilen hizmetlerin alış-satış fiyatları, KDV oranları, barkodları ve stok durumları.',ed?btn('+ Ürün / hizmet','newProduct','','pri'):'',search('pq','Kod, ad veya barkod ara…')+selFilter('pk',[['product','Ürünler'],['service','Hizmetler'],['crit','Kritik stoktakiler']],'Tümü')),
    body:()=>{const list=PRD.filter(p=>qmatch('pq',p.code,p.name,p.barcode,p.desc)&&(!Q.pk||(Q.pk==='crit'?p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical):p.kind===Q.pk))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr'));
      return tbl([{l:'Ürün / hizmet',v:p=>`<b>${esc(p.name)}</b><small class="sub">${esc([p.code,p.barcode].filter(Boolean).join(' · '))}</small>`},{l:'Tür',v:p=>p.kind==='service'?'Hizmet':'Ürün'},{l:'Alış',c:'n',v:p=>p.buyPrice?money(num(p.buyPrice),p.currency):'—'},{l:'Satış',c:'n',v:p=>p.sellPrice?money(num(p.sellPrice),p.currency):'—'},{l:'KDV',c:'n',v:p=>'%'+fq(num(p.vat))},{l:'Stok',c:'n',v:p=>{if(p.kind==='service')return'—';const s=stockOf(p.id),cr=num(p.critical)>0&&s<=num(p.critical);return`<span class="${cr||s<0?'late':''}">${fq(s)} ${esc(p.unit||'')}</span>${cr?'<small class="sub late">kritik</small>':''}`}}],list,{act:'editProduct',empty:'Henüz ürün veya hizmet kartı yok.'})}}}
/* ===== Stok hareketleri ===== */
function openStockForm(m,kind){const isNew=!m,ed=canEdit('stock');const d=m||{kind:kind||'in',date:today(),warehouseId:'main',qty:'1'};
  openForm({title:{in:'Stok girişi',out:'Stok çıkışı',transfer:'Depolar arası transfer'}[d.kind],fields:[{k:'date',l:'Tarih',t:'date',req:1},{k:'productId',l:'Ürün',t:'product',req:1},{k:'warehouseId',l:d.kind==='transfer'?'Çıkış deposu':'Depo',t:'warehouse',blank:false},{k:'toWarehouseId',l:'Giriş deposu',t:'warehouse',show:()=>d.kind==='transfer',req:d.kind==='transfer'},{k:'qty',l:'Miktar',t:'num',req:1},
    {k:'sinfo',l:'',t:'info',full:1,html:v=>v.productId?`Mevcut stok (${esc(whName(v.warehouseId||'main'))}): <b>${fq(stockOf(v.productId,v.warehouseId||'main'))}</b>`:''},{k:'desc',l:'Açıklama',full:1,ph:d.kind==='out'?'ör. Fire, numune, sayım farkı':'ör. Açılış stoğu, sayım fazlası'}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onSave:v=>{if(!ed)return;if(num(v.qty)<=0)return'Miktar sıfırdan büyük olmalı.';if(v.kind==='transfer'&&v.warehouseId===v.toWarehouseId)return'Çıkış ve giriş deposu aynı olamaz.';const rec=stamp({...v,id:v.id||uid(),kind:d.kind});delete rec.sinfo;putDoc('stock',rec);toast('Kaydedildi')},
    onDelete:!isNew&&ed?v=>delDoc('stock',v.id):null})}
ACT.stockIn=()=>openStockForm(null,'in');ACT.stockOut=()=>openStockForm(null,'out');ACT.transfer=()=>openStockForm(null,'transfer');
ACT.openMove=id=>{const m=STK.find(x=>x.id===id);if(m)return openStockForm(m);if(DOCS.find(d=>d.id===id))ACT.openDoc(id)};
function pageStockMoves(){const ed=canEdit('stock');
  return{head:head('Depoya giren ve çıkan ürünler. Faturalar ve irsaliyeler stok hareketini otomatik oluşturur; sayım farkı, fire, açılış stoğu gibi durumlar için elle giriş/çıkış yapın.',ed?btn('+ Stok girişi','stockIn','','pri')+btn('+ Stok çıkışı','stockOut'):'',selFilter('sp_',PRD.filter(p=>p.kind!=='service').map(p=>[p.id,p.name]),'Tüm ürünler')+selFilter('sw',whOpts(),'Tüm depolar')+selFilter('sper',periodOpts(),'Tüm tarihler')),
    body:()=>{const T=D(),list=T.SL.filter(m=>(!Q.sp_||m.pid===Q.sp_)&&(!Q.sw||m.wh===Q.sw)&&inPeriod(m.date,'sper'));const crit=PRD.filter(p=>p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical));
      return(crit.length?`<div class="alert">Kritik stok seviyesinde ${crit.length} ürün var: ${crit.slice(0,6).map(p=>`<b>${esc(p.name)}</b> (${fq(stockOf(p.id))})`).join(', ')}${crit.length>6?'…':''}</div>`:'')+
        tbl([{l:'Tarih',v:m=>dmy(m.date)},{l:'Ürün',v:m=>esc((prdById(m.pid)||{}).name||'—')},{l:'Depo',v:m=>esc(whName(m.wh))},{l:'Açıklama',v:m=>esc(m.desc)},{l:'Miktar',c:'n',v:m=>`<span class="${m.qty<0?'neg':'pos'}">${m.qty>0?'+':''}${fq(m.qty)} ${esc((prdById(m.pid)||{}).unit||'')}</span>`}],list.slice(0,500).map(m=>({...m,id:m.ref})),{act:'openMove',empty:'Stok hareketi yok.'})}}}
/* ===== Depolar ===== */
function openWhForm(w){const isNew=!w,ed=canEdit('stock');openForm({title:isNew?'Yeni depo / şube':'Depoyu düzenle',fields:[{k:'name',l:'Depo / şube adı',req:1},{k:'address',l:'Adres',full:1}],data:w||{},saveLabel:ed?'Kaydet':'Kapat',
  onSave:v=>{if(!ed)return;putDoc('warehouses',stamp({...v,id:v.id||uid()}));toast('Kaydedildi')},onDelete:!isNew&&isAdmin()&&w.id!=='main'?v=>{if(D().SL.some(m=>m.wh===v.id)){toast('Bu depoda stok hareketi var; silinemez.','err');return}delDoc('warehouses',v.id)}:null})}
ACT.newWh=()=>openWhForm();ACT.editWh=id=>openWhForm(whById(id)||{id:'main',name:'Merkez Depo'});
function pageWarehouses(){const ed=canEdit('stock');
  return{head:head('Birden fazla depo veya şubeniz varsa stoklar depo bazında izlenir; ürünleri depolar arasında transfer edebilirsiniz.',ed?btn('+ Transfer','transfer','','pri')+btn('+ Depo / şube','newWh'):''),
    body:()=>{const T=D(),ws=whOpts().map(([id,name])=>({id,name,...(whById(id)||{})}));
      return tbl([{l:'Depo',v:w=>`<b>${esc(w.name)}</b><small class="sub">${esc(w.address||'')}</small>`},{l:'Ürün çeşidi',c:'n',v:w=>String(Object.values(T.SQ).filter(q=>Math.abs(q[w.id]||0)>0).length)},{l:'Toplam miktar',c:'n',v:w=>fq(Object.values(T.SQ).reduce((s,q)=>s+(q[w.id]||0),0))}],ws,{act:'editWh'})+
        `<h2 class="h2">Transferler</h2>`+tbl([{l:'Tarih',v:m=>dmy(m.date)},{l:'Ürün',v:m=>esc((prdById(m.productId)||{}).name||'—')},{l:'Nereden → nereye',v:m=>`${esc(whName(m.warehouseId))} → ${esc(whName(m.toWarehouseId))}`},{l:'Miktar',c:'n',v:m=>fq(num(m.qty))}],STK.filter(m=>m.kind==='transfer').sort((a,b)=>(b.date||'').localeCompare(a.date||'')),{act:'openMove',empty:'Henüz transfer yok.'})}}}

/* ===== Tahsilat raporu ===== */
function pageReceivables(){return{head:head('Hangi müşteriden ne kadar alacağınız kaldığı ve vadesine göre dağılımı. Tahsilatlar en eski faturadan başlayarak kapatılır.',btn(I.print+' Yazdır','printRecv','','ghost'),search('rq','Müşteri ara…')),body:()=>recvTable(false)}}
function recvRows(){const td=today(),rows=[];for(const c of C){if(!isCust(c))continue;const items=(D().AGE[c.id]||[]).filter(e=>e.side==='debit');if(!items.length)continue;const r={id:c.id,name:c.name,cur:{}};
  for(const e of items){const o=r.cur[e.cur]=r.cur[e.cur]||{t:0,b0:0,b30:0,b60:0,b90:0,nd:0};const late=daysBetween(e.due||e.date,td);o.t+=e.rem;if(late<=0)o.nd+=e.rem;else if(late<=30)o.b0+=e.rem;else if(late<=60)o.b30+=e.rem;else if(late<=90)o.b60+=e.rem;else o.b90+=e.rem}
  for(const k in r.cur)rows.push({id:c.id,name:c.name,cur:k,...r.cur[k]})}return rows.sort((a,b)=>b.t*rate(b.cur)-a.t*rate(a.cur))}
function recvTable(forPrint){const rows=recvRows().filter(r=>qmatch('rq',r.name)),s=k=>rows.reduce((t,r)=>t+r[k]*rate(r.cur),0);
  if(forPrint)return`<table><thead><tr><th>Müşteri</th><th class="r">Vadesi gelmemiş</th><th class="r">1–30 gün</th><th class="r">31–60 gün</th><th class="r">61–90 gün</th><th class="r">90+ gün</th><th class="r">Toplam</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td>${['nd','b0','b30','b60','b90'].map(k=>`<td class="r">${r[k]?f2(r[k]):''}</td>`).join('')}<td class="r b">${money(r.t,r.cur)}</td></tr>`).join('')}</tbody></table>`;
  return kpis([['Toplam alacak',money(s('t')),'TL karşılığı'],['Vadesi gelmemiş',money(s('nd'))],['Vadesi geçmiş',money(s('t')-s('nd')),'',s('t')-s('nd')>0?'warn':''],['90 günden eski',money(s('b90')),'',s('b90')>0?'warn':'']])+
    tbl([{l:'Müşteri',v:r=>`<b>${esc(r.name)}</b>`},{l:'Vadesi gelmemiş',c:'n',v:r=>r.nd?money(r.nd,r.cur):''},{l:'1–30 gün',c:'n',v:r=>r.b0?money(r.b0,r.cur):''},{l:'31–60 gün',c:'n',v:r=>r.b30?`<span class="late">${money(r.b30,r.cur)}</span>`:''},{l:'61–90 gün',c:'n',v:r=>r.b60?`<span class="late">${money(r.b60,r.cur)}</span>`:''},{l:'90+ gün',c:'n',v:r=>r.b90?`<span class="late">${money(r.b90,r.cur)}</span>`:''},{l:'Toplam',c:'n',v:r=>`<b>${money(r.t,r.cur)}</b>`}],rows,{act:'openContact',empty:'Açık alacak yok.'})}
ACT.printRecv=()=>printHTML(reportHTML('TAHSİLAT RAPORU','RECEIVABLES AGING',[['Tarih',dmy(today())],['Müşteri sayısı',String(recvRows().length)]],recvTable(true)),'Tahsilat raporu');

/* ===== KDV raporu ===== */
function pageVat(){if(!Q.vy)Q.vy=String(new Date().getFullYear());const ys=[...new Set([new Date().getFullYear(),...DOCS.map(d=>+(d.date||'').slice(0,4)).filter(Boolean)])].sort((a,b)=>b-a);
  return{head:head('Hesaplanan KDV (satışlar) ile indirilecek KDV (alışlar ve harcamalar) farkı; ödenecek veya bir sonraki aya devreden KDV.',btn(I.print+' Yazdır','printVat','','ghost'),`<select data-qf="vy" aria-label="Yıl">${ys.map(y=>`<option${String(y)===Q.vy?' selected':''}>${y}</option>`).join('')}</select>`),body:()=>vatBody(false)}}
function vatRows(y){let carry=0;const out=[];for(let m=1;m<=12;m++){const k=`${y}-${pad(m)}`,o=D().MON[k]||{vatOut:0,vatIn:0};const diff=r2(o.vatOut-o.vatIn-carry);const pay=diff>0?diff:0,nc=diff<0?-diff:0;out.push({k,l:MONTHS[m-1],out:o.vatOut||0,in_:o.vatIn||0,prev:carry,pay,carry:r2(nc),miss:o.missingFx});carry=r2(nc)}return out}
function vatBody(pr){const rows=vatRows(Q.vy),tp=rows.reduce((s,r)=>s+r.pay,0),cur=rows.find(r=>r.k===monthKey());
  const t=`<table class="${pr?'':'lt'}"><thead><tr><th>Ay</th><th class="${pr?'r':'n'}">Hesaplanan KDV</th><th class="${pr?'r':'n'}">İndirilecek KDV</th><th class="${pr?'r':'n'}">Önceki aydan devreden</th><th class="${pr?'r':'n'}">Ödenecek KDV</th><th class="${pr?'r':'n'}">Sonraki aya devreden</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.l}${r.miss?' *':''}</td><td class="${pr?'r':'n'}">${f2(r.out)}</td><td class="${pr?'r':'n'}">${f2(r.in_)}</td><td class="${pr?'r':'n'}">${f2(r.prev)}</td><td class="${pr?'r b':'n'}"><b>${f2(r.pay)}</b></td><td class="${pr?'r':'n'}">${f2(r.carry)}</td></tr>`).join('')}</tbody></table>`;
  if(pr)return t;return kpis([[`${Q.vy} ödenen / ödenecek KDV`,money(tp)],cur?['Bu ay ödenecek',money(cur.pay),cur.carry?`Devreden ${money(cur.carry)}`:'']:['—',''],cur?['Bu ay hesaplanan / indirilecek',`${f2(cur.out)} / ${f2(cur.in_)}`]:['—','']])+`<div class="card tcard">${t}</div><p class="hint">Tutarlar TL’dir. Döviz cinsinden belgeler belgedeki kurla, kur yoksa ayarlardaki kurla çevrilir (* kur eksik). Bu rapor bilgi amaçlıdır; beyanname için muhasebecinizin kayıtları esastır.</p>`}
ACT.printVat=()=>printHTML(reportHTML('KDV RAPORU','VAT REPORT',[['Yıl',Q.vy],['Tarih',dmy(today())]],vatBody(true)),'KDV raporu');

/* ===== Kâr / zarar ===== */
function pagePnl(){if(!Q.pl)Q.pl=`${new Date().getFullYear()}-01|${new Date().getFullYear()}-12`;
  return{head:head('Seçilen dönemde gelirler, giderler ve net kâr. Basit ön muhasebe hesabıdır; stok değerlemesi ve amortisman içermez.',btn(I.print+' Yazdır','printPnl','','ghost'),selFilter('pl',periodOpts().concat([[`${new Date().getFullYear()}-01|${monthKey()}`,'Yıl başından bugüne']]),'Tüm zamanlar')),body:()=>pnlBody(false)}}
function pnlBody(pr){const[a,b]=(Q.pl||'0000-00|9999-99').split('|'),s=sumMonths(a,b),cats=expenseByCat(a,b);
  const rows=[['Satış gelirleri (KDV hariç)',s.sales,1],['Diğer gelirler',s.other,1],['Toplam gelir',s.inc,2],['Alış faturaları (KDV hariç)',-s.purch,1],...Object.entries(cats).sort((x,y)=>y[1]-x[1]).map(([c,v])=>['Gider — '+c,-v,1]),['Personel maaşları',-s.staff,1],['POS komisyonları',-s.comm,1],['Toplam gider',-s.exp,2],[s.profit>=0?'NET KÂR':'NET ZARAR',s.profit,3]];
  const t=`<table class="${pr?'':'lt'} pnl"><tbody>${rows.map(([l,v,w])=>`<tr class="w${w}"><td>${esc(l)}</td><td class="${pr?'r':'n'} ${v<0?'neg':''}">${f2(v)}</td></tr>`).join('')}</tbody></table>`;
  if(pr)return t;return kpis([['Toplam gelir',money(s.inc)],['Toplam gider',money(s.exp)],[s.profit>=0?'Net kâr':'Net zarar',money(s.profit),s.inc?`Kâr marjı %${fq(r2(s.profit/s.inc*100))}`:'',s.profit<0?'warn':'acc']])+`<div class="card tcard">${t}</div>${s.missingFx?'<p class="hint late">Bazı döviz cinsinden kayıtlar için kur bulunamadı; Şirket ayarları → Döviz kurları bölümünü doldurun.</p>':''}`}
ACT.printPnl=()=>{const[a,b]=(Q.pl||'').split('|');printHTML(reportHTML('KÂR / ZARAR TABLOSU','PROFIT &amp; LOSS',[['Dönem',a?`${a} — ${b}`:'Tüm zamanlar'],['Tarih',dmy(today())]],pnlBody(true)),'Kar zarar')};

/* ===== Cari hesap ekstresi ===== */
function pageStatement(){if(!Q.stFrom)Q.stFrom=`${new Date().getFullYear()}-01-01`;if(!Q.stTo)Q.stTo=today();
  return{head:head('Müşteri veya tedarikçiye gönderilecek hesap ekstresi ve mutabakat mektubu.',btn(I.print+' Yazdır','printStmt','','ghost')+btn('PDF','pdfStmt','','pri'),`<select data-qf="stContact" aria-label="Cari"><option value="">Cari seçin…</option>${optsContacts('any').map(([a,b])=>`<option value="${esc(a)}"${Q.stContact===a?' selected':''}>${esc(b)}</option>`).join('')}</select><input type="date" data-qf="stFrom" value="${esc(Q.stFrom)}" aria-label="Başlangıç"><input type="date" data-qf="stTo" value="${esc(Q.stTo)}" aria-label="Bitiş">`),
    body:()=>Q.stContact?`<div class="card"><div class="mini-prev">${stmtHTML()}</div></div>`:'<div class="card"><p class="empty">Ekstresini almak istediğiniz cariyi seçin.</p></div>'}}
function stmtData(){const c=conById(Q.stContact),all=(D().L[Q.stContact]||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')),out={};
  for(const e of all){const o=out[e.cur]=out[e.cur]||{open:0,rows:[],end:0};if((e.date||'')<Q.stFrom)o.open=r2(o.open+e.debit-e.credit);else if((e.date||'')<=Q.stTo)o.rows.push(e)}
  for(const k in out){let b=out[k].open;for(const e of out[k].rows){b=r2(b+e.debit-e.credit);e.rb=b}out[k].end=b}return{c,out}}
function stmtHTML(){const{c,out}=stmtData();if(!c)return'';const curs=Object.keys(out);const co=S.company;
  const body=curs.length?curs.map(k=>{const o=out[k];return`<table><thead><tr><th style="width:20mm">Tarih</th><th>Açıklama</th><th style="width:22mm">Vade</th><th class="r" style="width:26mm">Borç</th><th class="r" style="width:26mm">Alacak</th><th class="r" style="width:30mm">Bakiye (${esc((CUR[k]||{lbl:k}).lbl)})</th></tr></thead><tbody><tr><td>${dmy(Q.stFrom)}</td><td><b>Devreden bakiye</b></td><td></td><td></td><td></td><td class="r b">${f2(Math.abs(o.open))} ${o.open>0?'(B)':o.open<0?'(A)':''}</td></tr>${o.rows.map(e=>`<tr><td>${dmy(e.date)}</td><td>${esc(e.desc)}${e.no?' '+esc(e.no):''}</td><td>${e.kind==='sale'||e.kind==='purchase'?dmy(e.due):''}</td><td class="r">${e.debit?f2(e.debit):''}</td><td class="r">${e.credit?f2(e.credit):''}</td><td class="r">${f2(Math.abs(e.rb))} ${e.rb>0?'(B)':e.rb<0?'(A)':''}</td></tr>`).join('')}</tbody></table><div class="sbal">${dmy(Q.stTo)} itibarıyla bakiye: <b>${money(Math.abs(o.end),k)} ${o.end>0?'firmamıza borçlu':o.end<0?'firmamızdan alacaklı':''}</b> görünmektedir.</div>`}).join(''):'<p>Bu dönemde hareket yok.</p>';
  const mut=`<div class="blk keep"><div class="sec">MUTABAKAT</div><div class="nts">Sayın ${esc(c.name)},\nKayıtlarımıza göre ${dmy(Q.stTo)} tarihi itibarıyla cari hesap bakiyeniz yukarıda belirtilmiştir. Mutabık olduğunuzu ya da farklılık varsa hesap ekstrenizi 15 gün içinde tarafımıza iletmenizi rica ederiz. Bu süre içinde yanıt alınamazsa bakiye kabul edilmiş sayılacaktır.</div></div>
<div class="sg2 keep"><div>${sec2(co.name,'')}<div class="bx">${safeImg(S.stampImg)?`<img src="${safeImg(S.stampImg)}" alt="">`:''}</div></div><div>${sec2(esc(c.name),'')}<div class="bx"><div class="ap">□ Mutabıkız &nbsp;&nbsp; □ Mutabık değiliz</div><div class="ap">Ad Soyad / Tarih</div><div class="ap">Kaşe ve İmza</div></div></div></div>`;
  return ppOpen('CARİ HESAP EKSTRESİ','STATEMENT OF ACCOUNT')+`<div class="meta st"><div><span class="lb">Cari</span><strong>${esc(c.name)}</strong></div><div><span class="lb">Vergi no</span><strong>${esc(c.taxNo||'—')}</strong></div><div><span class="lb">Dönem</span><strong>${dmy(Q.stFrom)} – ${dmy(Q.stTo)}</strong></div><div><span class="lb">Düzenleme</span><strong>${dmy(today())}</strong></div></div><div class="rep">${body}</div>${mut}`+ppClose('')}
ACT.printStmt=()=>{if(!Q.stContact)return toast('Önce cari seçin.','err');printHTML(stmtHTML(),'Ekstre')};
ACT.pdfStmt=(id,b)=>{if(!Q.stContact)return toast('Önce cari seçin.','err');pdfDownload(stmtHTML(),'Ekstre '+conName(Q.stContact)+' '+dmy(Q.stTo),b)};

/* ===== Şirket ve fatura şablonu ===== */
let SD=null;
function pageCompany(){if(!sDirty||!SD)SD=clone(S);const ed=canEdit('settings');
  return{head:head('Firma unvanı, logo, kaşe, döviz kurları, belge numaraları ve fatura şablonu. Buradaki bilgiler tüm kullanıcıların belgelerinde kullanılır.',ed?`<button class="btn pri" id="setSave">Ayarları kaydet</button>`:''),body:companyBody,after:()=>{const b=$('#setSave');if(b)b.onclick=saveSettings}}}
function sf(path,l,o={}){const v=path.split('.').reduce((a,k)=>a==null?'':a[k],SD);return`<label class="fld${o.full?' full':''}"><span>${l}</span>${o.area?`<textarea data-s="${path}" rows="${o.rows||3}">${esc(v)}</textarea>`:`<input type="${o.date?'date':o.color?'color':'text'}" data-s="${path}" value="${esc(v)}" ${o.num?'inputmode="decimal"':''} ${o.list?`list="${o.list}"`:''} placeholder="${esc(o.ph||'')}">`}</label>`}
const scheck=(path,l)=>`<label class="chk"><input type="checkbox" data-s="${path}"${path.split('.').reduce((a,k)=>a==null?'':a[k],SD)?' checked':''}> ${l}</label>`;
function companyBody(){const s=SD,logo=safeImg(s.logoImg),stampI=safeImg(s.stampImg),COMP=[['name','Firma unvanı'],['owner','Yetkili / sahibi'],['address','Adres'],['city','İlçe / İl'],['country','Ülke'],['taxOffice','Vergi dairesi'],['taxNo','Vergi kimlik no (VKN)'],['idNo','T.C. kimlik no'],['mersis','Mersis no'],['phone','Telefon'],['email','E-posta'],['web','Web sitesi']];
  return`<fieldset ${canEdit('settings')?'':'disabled'}><section class="card"><h3>Şirket bilgileri</h3><div class="g2">${COMP.map(([k,l])=>sf('company.'+k,l,{full:k==='name'||k==='address'})).join('')}</div>${scheck('showIdNo','T.C. kimlik numarası belgelerde görünsün')}</section>
<section class="card"><h3>Logo ve kaşe</h3><div class="g2"><div><div class="row"><button type="button" class="btn sm" data-act="upImg" data-id="logoImg">${logo?'Logoyu değiştir':'Logo yükle'}</button>${logo?'<button type="button" class="btn sm ghost" data-act="delImg" data-id="logoImg">Varsayılan logo</button>':''}</div><img class="stamp-prev" src="${logo||IMG.logo}" alt="Logo"></div><div><div class="row"><button type="button" class="btn sm" data-act="upImg" data-id="stampImg">${stampI?'Kaşeyi değiştir':'Kaşe görseli yükle'}</button>${stampI?'<button type="button" class="btn sm ghost" data-act="delImg" data-id="stampImg">Kaldır</button>':''}</div>${stampI?`<img class="stamp-prev" src="${stampI}" alt="Kaşe">`:'<p class="hint">Arka planı şeffaf PNG önerilir (pakette kase.png hazır).</p>'}</div></div>${scheck('showStamp','Yeni belgelerde kaşe görseli imza alanında görünsün')}</section>
<section class="card"><h3>Fatura şablonu tasarımı</h3><div class="g3">${sf('accent','Vurgu rengi',{color:1})}<label class="fld"><span>Hazır renkler</span><div class="row">${['#FEED00','#1F6FEB','#0F9D58','#E8710A','#C2185B','#262626'].map(c=>`<button type="button" class="sw" style="background:${c}" data-act="setAccent" data-id="${c}" aria-label="${c}"></button>`).join('')}</div></label><div></div></div>${scheck('bilingual','Belgeler Türkçe + İngilizce olsun (kapalıysa yalnızca Türkçe)')}<div class="g2" style="margin-top:10px">${sf('invoiceNote','Satış faturası alt notu',{area:1,full:1,rows:2})}</div><div class="tplprev">${tplPreview()}</div></section>
<section class="card"><h3>Döviz kurları <small>TL karşılıkları için</small></h3><div class="g3">${sf('fx.USD','1 USD = ? TL',{num:1})}${sf('fx.EUR','1 EUR = ? TL',{num:1})}${sf('fx.GBP','1 GBP = ? TL',{num:1})}${sf('fx.date','Kur tarihi',{date:1})}</div><p class="hint">Gösterge panelindeki toplamlar ve raporlardaki TL karşılıkları bu kurlarla hesaplanır. Belgede ayrıca kur girilmişse belgedeki kur kullanılır.</p></section>
<section class="card"><h3>Belge numaraları ve varsayılanlar</h3><div class="g3">${sf('prefix.quote','Teklif ön eki')}${sf('prefix.order','Sipariş ön eki')}${sf('prefix.sale','Satış faturası ön eki')}${sf('prefix.dispatch','İrsaliye ön eki')}${sf('startNo','Bu yıl başlangıç sıra no',{num:1})}${sf('validDays','Teklif geçerliliği (gün)',{num:1})}${sf('payDays','Varsayılan vade (gün)',{num:1})}<label class="fld"><span>Varsayılan para birimi</span><select data-s="currency">${CURS.map(x=>`<option${x===s.currency?' selected':''}>${x}</option>`).join('')}</select></label><label class="fld"><span>Varsayılan KDV</span><select data-s="vat">${VATS.map(x=>`<option value="${x}"${num(s.vat)===x?' selected':''}>%${x}</option>`).join('')}</select></label></div></section>
<section class="card"><h3>Varsayılan ödeme ve teslimat koşulları</h3><div class="g2">${COND.map(([k,tr,en])=>sf('cond.'+k,`${tr} · ${en}`,{list:k==='delivery'?'incoList':'',full:k==='paymentTerm'})).join('')}${sf('notes','Teklif varsayılan notu',{area:1,full:1})}</div></section>
<section class="card"><h3>Proforma şartları ve koşulları</h3><div id="termRows">${(s.terms||[]).map((t,i)=>`<div class="trow" data-ti="${i}"><b>${i+1}.</b><label class="fld"><span>Türkçe</span><textarea data-tk="tr" rows="2">${esc(t.tr)}</textarea></label><label class="fld"><span>English</span><textarea data-tk="en" rows="2">${esc(t.en)}</textarea></label><button type="button" class="btn icon" data-act="delTerm" data-id="${i}" aria-label="Maddeyi sil">${I.del}</button></div>`).join('')}</div><button type="button" class="btn sm" data-act="addTerm" style="margin-top:10px">+ Madde ekle</button></section>
<section class="card"><h3>Gider türleri</h3><label class="fld"><span>Her satıra bir gider türü</span><textarea data-s="expenseCatsText" rows="5">${esc((s.expenseCats||[]).join('\n'))}</textarea></label></section></fieldset>
${isAdmin()?`<section class="card"><h3>Yedekleme</h3><p class="hint" style="margin:0 0 12px">Tüm kayıtlar tek bir JSON dosyasında. Claude’daki eski proforma uygulamasından aldığınız yedeği de buradan yükleyebilirsiniz.</p><div class="row"><button type="button" class="btn" data-act="expJson">Yedeği indir</button><button type="button" class="btn ghost" data-act="impJson">Yedekten geri yükle</button></div></section>`:''}`}
function tplPreview(){const o=S;S=withDefaults(clone(SD));const d=blankDoc('sale');d.no='SF-2026-0001';d.buyer.name='ÖRNEK MÜŞTERİ A.Ş.';d.items=[{...blankItem(),code:'MW-001',desc:'Örnek ürün',qty:'2',price:'1500'}];const h=docHTML(d);S=o;return`<div class="tplwrap"><div class="tplsc">${h}</div></div><p class="hint">Küçük önizleme — örnek veriyle. Ayarları kaydedince tüm belgelere uygulanır.</p>`}
const pgx=$('#page');
pgx.addEventListener('input',onSet);pgx.addEventListener('change',onSet);
function onSet(e){const t=e.target;if((route!=='company'&&route!=='edoc')||!SD||!t.closest('#pbody'))return;
  if(t.dataset.s){const v=t.type==='checkbox'?t.checked:t.value;if(t.dataset.s==='expenseCatsText'){SD.expenseCats=v.split('\n').map(x=>x.trim()).filter(Boolean)}else{const ks=t.dataset.s.split('.');let o=SD;for(const x of ks.slice(0,-1))o=o[x]=o[x]||{};o[ks[ks.length-1]]=v}}
  else if(t.dataset.tk){SD.terms[+t.closest('[data-ti]').dataset.ti][t.dataset.tk]=t.value}else return;sDirty=true;
  if(['accent','bilingual','invoiceNote','showIdNo'].some(k=>t.dataset.s===k)||String(t.dataset.s||'').startsWith('company.')){const p=$('.tplprev');if(p)p.innerHTML=tplPreview()}}
ACT.setAccent=c=>{SD.accent=c;sDirty=true;const i=$('[data-s="accent"]');if(i)i.value=c;const p=$('.tplprev');if(p)p.innerHTML=tplPreview()};
ACT.addTerm=()=>{SD.terms.push({tr:'',en:''});sDirty=true;refreshBody()};ACT.delTerm=i=>{SD.terms.splice(+i,1);sDirty=true;refreshBody()};
ACT.upImg=k=>{const f=$('#imgFile');f.dataset.k=k;f.click()};ACT.delImg=k=>{SD[k]='';sDirty=true;refreshBody()};
$('#imgFile').addEventListener('change',async e=>{const f=e.target.files[0],k=e.target.dataset.k;e.target.value='';if(!f||!SD)return;
  try{const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    let w=im.naturalWidth,h=im.naturalHeight;const s=Math.min(1,900/w);w=Math.round(w*s);h=Math.round(h*s);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);let out=c.toDataURL('image/png');
    if(out.length>600000){const c2=document.createElement('canvas');c2.width=Math.round(w*.6);c2.height=Math.round(h*.6);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);out=c2.toDataURL('image/png')}
    SD[k]=out;sDirty=true;refreshBody();toast('Görsel eklendi; “Ayarları kaydet”e basmayı unutmayın.')}catch(er){toast('Görsel okunamadı.','err')}});
function saveSettings(){if(!SD||!canEdit('settings'))return;const n=withDefaults(clone(SD));n.startNo=Math.max(1,Math.floor(num(n.startNo))||1);n.validDays=num(n.validDays);n.payDays=num(n.payDays);n.vat=num(n.vat);n.stampImg=safeImg(n.stampImg);n.logoImg=safeImg(n.logoImg);n.accent=safeColor(n.accent);delete n.expenseCatsText;
  S=n;invalidate();putSettings();sDirty=false;SD=clone(S);toast('Ayarlar kaydedildi');renderNav();if(route==='company')refreshBody();else if(route==='edoc')refreshBody()}
ACT.expJson=async()=>{try{const w=await saveFile(`MaxWell-Yedek-${today()}.json`,JSON.stringify({app:'maxwell-proforma',version:3,exportedAt:new Date().toISOString(),settings:S,accounts:ACCS,contacts:C,products:PRD,warehouses:WH,docs:DOCS,txns:TX,cheques:CHQ,stock:STK,employees:canView('staff')?EMP:[]},null,1),'application/json');toast(BR?`Yedek kaydedildi (${w})`:'Yedek indirildi')}catch(er){toast('Yedek alınamadı: '+(er.message||er),'err')}};
ACT.impJson=()=>$('#importFile').click();
$('#importFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(er){toast('Dosya okunamadı: geçerli bir yedek değil.','err');return}
  if(!d||d.app!=='maxwell-proforma'){toast('Bu dosya bir MaxWell yedeği değil.','err');return}
  const sets={accounts:d.accounts||[],contacts:d.contacts||[],products:d.products||[],warehouses:d.warehouses||[],docs:d.docs||[],txns:d.txns||[],cheques:d.cheques||[],stock:d.stock||[],employees:d.employees||[]};
  if(Array.isArray(d.customers))for(const c of d.customers)sets.contacts.push({...c,type:'customer',currency:'TRY'});
  if(Array.isArray(d.proformas))for(const p of d.proformas){const{buyerName,total,...rest}=p;sets.docs.push({...rest,kind:'quote',status:({draft:'draft',sent:'sent',ok:'ok',cancel:'cancel'})[p.status]||'draft'})}
  if(!d.version||d.version<3)sets.products=sets.products.map(p=>p.name?p:{...p,kind:'product',name:String(p.desc||p.code||'Ürün').split('\n')[0].slice(0,80),sellPrice:p.price,currency:p.currency||'TRY'});
  if(d.settings&&Array.isArray(d.settings.banks))for(const b of d.settings.banks)sets.accounts.push({id:b.id||uid(),type:'bank',name:(b.bank||'Banka')+' '+(b.currency||''),bankName:b.bank,branch:b.branch,holder:b.holder,currency:b.currency||'TRY',iban:b.iban,swift:b.swift,print:true,opening:'0'});
  const n=Object.values(sets).reduce((s,a)=>s+a.length,0);if(!await ask(`Yedekten toplam ${n} kayıt yüklenecek; şirket ayarları yedektekiyle değiştirilecek. Aynı kayıtların üzerine yazılır. Devam edilsin mi?`,'Geri yükle'))return;
  if(d.settings){const keep={stampImg:S.stampImg,logoImg:S.logoImg};S=withDefaults(d.settings);delete S.banks;if(!S.stampImg)S.stampImg=keep.stampImg;if(!S.logoImg)S.logoImg=keep.logoImg;putSettings()}
  for(const col in sets)for(const r of sets[col]){if(!r||!r.id)continue;if(col==='employees'){fs.collection('employees').doc(r.id).set(clone(r)).catch(()=>{})}else putDoc(col,r)}
  sDirty=false;SD=clone(S);toast('Yedek yüklendi');refreshBody()});

/* ===== e-Dönüşüm ===== */
function pageEdoc(){if(!sDirty||!SD)SD=clone(S);const e=SD.edoc,ed=canEdit('settings');
  return{head:head('e-Fatura, e-Arşiv ve e-İrsaliye mükellefiyet bilgileri, entegratör ve kontör takibi.',ed?`<button class="btn pri" id="setSave">Kaydet</button>`:''),after:()=>{const b=$('#setSave');if(b)b.onclick=()=>{saveSettings();}},
    body:()=>`<div class="alert info"><b>GİB’e gönderim bu uygulamadan yapılmaz.</b> e-Fatura, e-Arşiv ve e-İrsaliye ancak GİB’e bağlı bir özel entegratör (ör. Uyumsoft, Logo, Foriba/Sovos, İzibiz) üzerinden, mali mühür veya e-imza ile gönderilebilir. Bu uygulamada faturayı kesip PDF’ini alırsınız; entegratör portalınızdan gönderdikten sonra verilen ETTN’yi faturanın “e-Belge no / ETTN” alanına yazarsınız. Böylece hangi faturanın resmileştiği listede görünür.</div>
<fieldset ${ed?'':'disabled'}><section class="card"><h3>Mükellefiyet</h3>${scheck('edoc.eInvoice','e-Fatura mükellefiyim')}${scheck('edoc.eArchive','e-Arşiv fatura kullanıyorum')}${scheck('edoc.eDispatch','e-İrsaliye mükellefiyim')}</section>
<section class="card"><h3>Entegratör ve mali mühür</h3><div class="g2">${sf('edoc.integrator','Özel entegratör',{ph:'ör. Uyumsoft'})}${sf('edoc.portalUrl','Entegratör portal adresi',{ph:'https://...'})}${sf('edoc.sealExpiry','Mali mühür / e-imza bitiş tarihi',{date:1})}${sf('edoc.credits','Kalan kontör',{num:1})}${sf('edoc.creditsDate','Kontör güncelleme tarihi',{date:1})}${sf('edoc.notes','Notlar',{area:1,full:1,rows:2})}</div>
${e.portalUrl&&/^https:\/\//.test(e.portalUrl)?`<p><a href="${esc(e.portalUrl)}" target="_blank" rel="noopener">Entegratör portalını aç →</a></p>`:''}${e.sealExpiry&&daysBetween(today(),e.sealExpiry)<=30?`<div class="alert">Mali mühür / e-imza ${daysBetween(today(),e.sealExpiry)<0?'süresi dolmuş':daysBetween(today(),e.sealExpiry)+' gün içinde doluyor'}.</div>`:''}</section></fieldset>
<section class="card"><h3>Gönderim durumu</h3>${kpis([['Kesilen satış faturası',String(DOCS.filter(d=>d.kind==='sale'&&docLive(d)).length)],['ETTN girilmiş',String(DOCS.filter(d=>d.kind==='sale'&&docLive(d)&&d.ettn).length)],['ETTN bekleyen',String(DOCS.filter(d=>d.kind==='sale'&&docLive(d)&&!d.ettn).length),'',DOCS.some(d=>d.kind==='sale'&&docLive(d)&&!d.ettn)?'warn':'']])}<p class="hint">Banka hesaplarına canlı bağlantı da (banka entegrasyonu) bankalarla ayrı sözleşme gerektirdiği için bu uygulamada yoktur; banka hareketleri Kasa ve Bankalar bölümünden girilir.</p></section>`}}

/* ===== Kullanıcı yetkilendirme ===== */
let uSel=null,lastCred=null;
function genPw(){const L='abcdefghjkmnpqrstuvwxyz',U='ABCDEFGHJKLMNPQRSTUVWXYZ',Dg='23456789',r=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n},pick=s=>s[r(s.length)];let p=pick(U)+pick(L)+pick(L)+pick(Dg)+pick(Dg);while(p.length<10)p+=pick(L+Dg+U);return p}
function pwState(u){if(u.active===false)return'<span class="chip off">Pasif</span>';if(u.mustChange)return'<span class="chip warn">İlk girişte değiştirecek</span>';const l=daysLeft(u);return l<=0?'<span class="chip off">Şifre süresi doldu</span>':l<=WARN_DAYS?`<span class="chip warn">${l} gün kaldı</span>`:`<span class="chip">${l} gün kaldı</span>`}
const PRESETS={sales:{dash:'view',sales:'edit',stock:'view',cash:'view'},acc:{dash:'view',sales:'edit',purchases:'edit',staff:'none',cash:'edit',stock:'view',reports:'view'},stock:{stock:'edit',sales:'view'},view:{dash:'view',sales:'view',purchases:'view',cash:'view',stock:'view',reports:'view'}};
function permGrid(p,dis){return`<table class="lt slim perm"><thead><tr><th>Bölüm</th><th>Göremez</th><th>Görür</th><th>Düzenler</th></tr></thead><tbody>${MODS.map(([m,l])=>`<tr><td>${l}</td>${['none','view','edit'].map(v=>`<td><input type="radio" name="pm_${m}" value="${v}" data-pm="${m}"${(p[m]||'none')===v?' checked':''}${dis?' disabled':''} aria-label="${l} ${v}"></td>`).join('')}</tr>`).join('')}</tbody></table>`}
function pageUsers(){return{head:head(`Uygulamaya giriş yapabilecek kişiler ve hangi bölümleri görebilecekleri. Şifreler ${EXP_DAYS} günde bir değiştirilmek zorundadır.`,btn('+ Yeni kullanıcı','uNew','','pri')),body:usersBody}}
function usersBody(){if(!isAdmin())return'';const list=US.slice().sort((a,b)=>(a.name||a.username||'').localeCompare(b.name||b.username||'','tr'));const sel=uSel&&uSel!=='new'?US.find(x=>x.uid===uSel):null;
  const form=uSel==='new'?`<h3>Yeni kullanıcı</h3><div class="g2"><label class="fld full"><span>Ad Soyad</span><input type="text" id="unName"></label><label class="fld"><span>Kullanıcı adı veya e-posta</span><input type="text" id="unUser" autocapitalize="none" spellcheck="false" placeholder="ör. ahmet"></label><label class="fld"><span>Rol</span><select id="unRole"><option value="user">Kullanıcı (yetkiye göre)</option><option value="admin">Yönetici (her şey)</option></select></label><label class="fld full"><span>Geçici şifre</span><input type="text" id="unPw" value="${genPw()}" spellcheck="false"></label></div><h3 style="margin-top:14px">Yetkiler <small>Hazır: ${Object.entries({sales:'Satış',acc:'Muhasebe',stock:'Depo',view:'Yalnızca görüntüleme'}).map(([k,l])=>`<button type="button" class="lnk" data-act="preset" data-id="${k}">${l}</button>`).join(' · ')}</small></h3><div id="permBox">${permGrid(PRESETS.sales)}</div><div class="row" style="margin-top:12px"><button class="btn pri" data-act="uCreate">Kullanıcıyı oluştur</button><button class="btn ghost" data-act="uCancel">Vazgeç</button></div>${lastCred?`<div class="cred">Oluşturuldu. Kullanıcıya iletin:<br>Kullanıcı adı: <code>${esc(lastCred.u)}</code><br>Geçici şifre: <code>${esc(lastCred.p)}</code></div>`:''}`
   :sel?`<h3>${esc(sel.name||sel.username)}</h3><div class="g2"><label class="fld full"><span>Ad Soyad</span><input type="text" id="ueName" value="${esc(sel.name)}"></label><label class="fld"><span>Kullanıcı adı</span><input type="text" value="${esc(sel.username)}" disabled></label><label class="fld"><span>Rol</span><select id="ueRole"><option value="user"${sel.role!=='admin'?' selected':''}>Kullanıcı (yetkiye göre)</option><option value="admin"${sel.role==='admin'?' selected':''}>Yönetici (her şey)</option></select></label></div><label class="chk"><input type="checkbox" id="ueActive"${sel.active!==false?' checked':''}${sel.uid===meUid?' disabled':''}> Hesap aktif (giriş yapabilir)</label>
<h3 style="margin-top:14px">Yetkiler <small>${sel.role==='admin'?'Yöneticiler her bölümü görür ve düzenler.':''}</small></h3><div id="permBox">${permGrid(sel.perms||{},sel.role==='admin')}</div>
<p class="hint">Oluşturulma: ${dmyMs(tsMs(sel.createdAt))}${sel.createdBy?' · '+esc(sel.createdBy):''} · Son şifre değişikliği: ${dmyMs(tsMs(sel.passwordChangedAt))} · Son giriş: ${dmyMs(tsMs(sel.lastLoginAt))}</p>
<div class="row" style="margin-top:12px"><button class="btn pri" data-act="uSave">Kaydet</button><button class="btn" data-act="uForce"${sel.mustChange?' disabled':''}>Şifre değişikliğini zorunlu kıl</button>${String(sel.username).includes('@')?'<button class="btn ghost" data-act="uReset">Sıfırlama e-postası gönder</button>':''}</div>
<p class="hint">Şifresini unutan ve e-posta ile giriş yapmayan bir kullanıcı için bu hesabı pasif yapıp yeni bir kullanıcı adıyla hesap oluşturun.</p>`:'<p class="empty">Bir kullanıcı seçin veya yeni kullanıcı ekleyin.</p>';
  return`<div class="split"><div class="card tcard"><table class="lt"><thead><tr><th>Kullanıcı</th><th>Rol</th><th>Şifre / durum</th></tr></thead><tbody>${list.map(u=>`<tr class="clk${uSel===u.uid?' sel':''}" data-act="uPick" data-id="${esc(u.uid)}"><td><b>${esc(u.name||u.username)}</b><small class="sub">${esc(u.username)}</small></td><td>${u.role==='admin'?'<span class="chip adm">Yönetici</span>':'<span class="chip">Kullanıcı</span>'}</td><td>${pwState(u)}</td></tr>`).join('')||'<tr><td colspan="3" class="empty">Yükleniyor…</td></tr>'}</tbody></table></div><div class="card" id="uForm">${form}</div></div>`}
const readPerms=()=>{const p={};for(const[m]of MODS){const r=$(`input[data-pm="${m}"]:checked`);p[m]=r?r.value:'none'}return p};
ACT.uNew=()=>{uSel='new';lastCred=null;refreshBody()};ACT.uCancel=()=>{uSel=null;lastCred=null;refreshBody()};ACT.uPick=id=>{uSel=id;lastCred=null;refreshBody()};
ACT.preset=k=>{$('#permBox').innerHTML=permGrid(PRESETS[k])};
ACT.uCreate=async(id,b)=>{const name=$('#unName').value.trim(),u=normUser($('#unUser').value),role=$('#unRole').value,pw=$('#unPw').value,perms=readPerms();
  const pr=(name?'':'Ad soyad yazın.')||userProblem(u)||pwProblem(pw,u);if(pr){toast(pr,'err');return}busy(b,'Oluşturuluyor…');
  try{const sec=firebase.apps.find(a=>a.name==='sec')||firebase.initializeApp(cfg(),'sec'),sa=sec.auth();await sa.setPersistence(firebase.auth.Auth.Persistence.NONE);
    const cred=await sa.createUserWithEmailAndPassword(toEmail(u),pw),nid=cred.user.uid;await sa.signOut();
    await withTimeout(fs.doc('users/'+nid).set({username:u,name,role,perms,active:true,mustChange:true,passwordChangedAt:FV.serverTimestamp(),createdAt:FV.serverTimestamp(),createdBy:me.name||me.username}),20000);
    lastCred={u,p:pw};toast(`${name} oluşturuldu`);refreshBody()}catch(er){toast(fbErr(er),'err');unbusy(b)}};
ACT.uSave=()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;const role=$('#ueRole').value,active=$('#ueActive').checked,name=$('#ueName').value.trim()||sel.username,perms=readPerms();
  const admins=US.filter(x=>x.role==='admin'&&x.active!==false);if(sel.role==='admin'&&(role!=='admin'||!active)&&admins.length<=1){toast('En az bir aktif yönetici kalmalı.','err');return}
  if(sel.uid===meUid&&!active){toast('Kendi hesabınızı pasif yapamazsınız.','err');return}
  fs.doc('users/'+sel.uid).update({name,role,active,perms}).then(()=>toast('Kullanıcı güncellendi')).catch(er=>toast(fbErr(er),'err'))};
ACT.uForce=async()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;if(!await ask(`${sel.name||sel.username} bir sonraki girişinde (veya uygulamayı açtığında) şifresini değiştirmek zorunda kalacak. Devam edilsin mi?`,'Zorunlu kıl'))return;fs.doc('users/'+sel.uid).update({mustChange:true}).then(()=>toast('Şifre değişikliği zorunlu kılındı')).catch(er=>toast(fbErr(er),'err'))};
ACT.uReset=async()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;try{await auth.sendPasswordResetEmail(sel.username);toast(`Sıfırlama bağlantısı ${sel.username} adresine gönderildi`)}catch(er){toast(fbErr(er),'err')}};

/* ===== boot ===== */
window.__back=()=>{if(!$('#dlg').hidden){$('#dlgNo').click();return true}if(!MD.hidden){closeModal();return true}if(!$('#umPop').hidden){$('#umPop').hidden=true;return true}if($('#app').classList.contains('so')){closeSide();return true}
  if(!G.hidden){if(appOn&&me&&!pwExpired(me)){G.hidden=true;return true}return false}
  if(route==='doc'&&$('#ed')&&$('#ed').dataset.m==='paper'&&window.innerWidth<=980){setM('form');return true}
  if(route==='doc'&&cur){go(KIND[cur.kind].route);return true}if(route==='contact'){go(Q.contactBack||'customers');return true}if(route==='account'){go('accounts');return true}
  const f=firstAllowed();if(route!==f){go(f);return true}return false};
document.addEventListener('keydown',e=>{if(!appOn||!G.hidden||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
  if(k==='s'){if(route==='doc'){e.preventDefault();saveDoc()}else if(route==='company'||route==='edoc'){e.preventDefault();saveSettings()}}
  else if(k==='p'&&route==='doc'&&cur&&cur.kind!=='purchase'){e.preventDefault();docPrint()}});
window.addEventListener('beforeunload',e=>{if(dirty||sDirty){e.preventDefault();e.returnValue=''}});
$('#unitList').innerHTML=Object.keys(UNITS).map(u=>`<option value="${esc(u)}">`).join('');
$('#incoList').innerHTML=['EXW — Fabrikada teslim / Ex Works','FCA — Taşıyıcıya teslim / Free Carrier','FOB — Gemide teslim / Free on Board','CFR — Masraflar ve navlun / Cost and Freight','CIF — Masraflar, sigorta, navlun / Cost, Insurance, Freight','CPT — Taşıma ücreti ödenmiş / Carriage Paid To','CIP — Taşıma ve sigorta ödenmiş / Carriage and Insurance Paid','DAP — Belirtilen yerde teslim / Delivered at Place','DPU — Boşaltılmış teslim / Delivered at Place Unloaded','DDP — Gümrük vergileri ödenmiş / Delivered Duty Paid','Alıcı adresine teslim / Delivered to buyer’s address'].map(u=>`<option value="${esc(u)}">`).join('');
(async()=>{
  if(!BR&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  const c=cfg();if(!c){gateConfig();return}
  gateLoading('Bağlanılıyor…');
  try{await loadScript(['lib/firebase-app-compat.js',CDN+'firebase-app-compat.js']);await loadScript(['lib/firebase-auth-compat.js',CDN+'firebase-auth-compat.js']);await loadScript(['lib/firebase-firestore-compat.js',CDN+'firebase-firestore-compat.js'])}
  catch(e){gateError('Uygulama bileşenleri yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.');return}
  try{firebase.initializeApp(c);auth=firebase.auth();fs=firebase.firestore();FV=firebase.firestore.FieldValue;try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}}
  catch(e){gateConfig('Sunucu ayarı hatalı: '+(e.message||e));return}
  auth.onAuthStateChanged(u=>{onAuth(u).catch(er=>gateError(fbErr(er)))});
})();

}
