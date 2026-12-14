/* MaxWell Ön Muhasebe — Firebase sürümü (web, masaüstü, Android) */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
{
/* ===== MaxWell Ön Muhasebe — çekirdek ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const BR=window.AndroidBridge||null;
/* iPhone / iPad: Safari veya ana ekrana eklenmiş web uygulaması */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=(()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}})();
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
const MODS=[['dash','Güncel Durum'],['sales','Satışlar'],['service','Teknik Servis'],['purchases','Giderler'],['staff','Çalışanlar'],['cash','Kasa, Banka, Çek'],['stock','Stok ve Depo'],['reports','Raporlar'],['settings','Şirket ayarları']];
const KIND={
  quote:{t:'Teklif / Proforma',list:'Teklifler ve Proformalar',pre:'PF',perm:'sales',party:'customer',route:'quotes',title:['PROFORMA FATURA','PROFORMA INVOICE'],st:{draft:'Taslak',sent:'Gönderildi',ok:'Onaylandı',rejected:'Reddedildi',cancel:'İptal'},def:'draft'},
  order:{t:'Sipariş',list:'Siparişler',pre:'SP',perm:'sales',party:'customer',route:'orders',title:['SİPARİŞ ONAYI','ORDER CONFIRMATION'],st:{open:'Açık',shipped:'Sevk edildi',invoiced:'Faturalandı',cancel:'İptal'},def:'open'},
  sale:{t:'Satış Faturası',list:'Satış Faturaları',pre:'SF',perm:'sales',party:'customer',route:'sales',title:['FATURA','INVOICE'],st:{issued:'Kesildi',cancel:'İptal'},def:'issued'},
  purchase:{t:'Alış Faturası',list:'Alış Faturaları',pre:'AF',perm:'purchases',party:'supplier',route:'purchases',title:['ALIŞ FATURASI','PURCHASE INVOICE'],st:{recorded:'Kaydedildi',cancel:'İptal'},def:'recorded'},
  service:{t:'Teknik Servis Raporu',list:'Servis Raporları',pre:'TS',perm:'service',party:'customer',route:'services',title:['TEKNİK SERVİS RAPORU','TECHNICAL SERVICE REPORT'],st:{open:'Açık',progress:'Devam ediyor',waiting:'Parça bekleniyor',done:'Tamamlandı',invoiced:'Faturalandı',cancel:'İptal'},def:'open'},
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
  prefix:{quote:'PF',order:'SP',sale:'SF',dispatch:'IR',service:'TS'},startNo:1,validDays:15,payDays:30,currency:'TRY',vat:20,showStamp:true,showIdNo:true,stampImg:'',logoImg:'',accent:'#FEED00',bilingual:true,
  fx:{USD:'',EUR:'',GBP:'',date:''},expenseCats:EXP_CATS.slice(),
  cond:{payment:'Havale / EFT — Bank transfer',paymentTerm:'Sipariş onayında %100 peşin — 100% in advance upon order',delivery:'',deliveryTime:'',shipping:'',warranty:''},
  notes:'',invoiceNote:'',salaryDay:'',minVersion:'',fxAuto:true,svcRate:'',svcNote:'',lockDate:'',babsLimit:'5000',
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
function gate(html){G.innerHTML=`${iosHintOn()?iosHintHTML():''}<div class="gcard"><img class="glogo" src="${IMG.logo}" alt="MaxWell"><div class="gtag">Ön Muhasebe ve Proforma Sistemi</div>${html}</div>`;G.hidden=false;const f=G.querySelector('input:not([type=checkbox])');if(f&&!BR)setTimeout(()=>f.focus(),60)}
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
  if(!appOn){appOn=true;startData();setTimeout(extOnApp,800);try{if(!sessionStorage.getItem('mw-ll')){sessionStorage.setItem('mw-ll','1');fs.doc('users/'+meUid).update({lastLoginAt:FV.serverTimestamp()}).catch(()=>{})}}catch(e){}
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
  $('#umPop').innerHTML=`<div class="who"><b>${esc(n)}</b><small>${esc(me.username)} · ${isAdmin()?'Yönetici':'Kullanıcı'}</small><small style="display:block">Şifre: ${left>0?left+' gün geçerli':'süresi doldu'}</small></div><button data-chpw>Şifremi değiştir</button><button data-act="nSettings">Bildirim ayarları</button><button data-act="themeSheet">Görünüm: ${esc((THEMES.find(t=>t[0]===themePref())||THEMES[1])[1])}</button>${isAdmin()?'<button data-go="users">Kullanıcılar ve yetkiler</button><button data-go="safety">Veri güvenliği</button>':''}<button data-logout>Çıkış yap</button>`}
$('#umBtn').onclick=e=>{e.stopPropagation();const p=$('#umPop');p.hidden=!p.hidden;$('#umBtn').setAttribute('aria-expanded',String(!p.hidden))};
document.addEventListener('click',e=>{const p=$('#umPop');if(!p.hidden&&!e.target.closest('.um'))p.hidden=true;
  if(e.target.closest('[data-chpw]')){p.hidden=true;gateChangePw(false)}if(e.target.closest('[data-logout]'))logout()});
function setNet(){const on=navigator.onLine!==false,e=$('#sync');e.className='pill '+(on?'cloud':'err');e.textContent=on?'Çevrimiçi':'Çevrimdışı · bağlanınca gönderilecek'}
window.addEventListener('online',setNet);window.addEventListener('offline',setNet);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&appOn&&me&&pwExpired(me)&&G.hidden)gateChangePw(true)});

/* ===== storage ===== */
/* Her kayıt değişikliği, işlem geçmişi satırıyla aynı toplu yazımda gider; silinen kayıt silinenler kutusuna taşınır.
   Kilitli dönemdeki kayıtlar değiştirilemez (aynı kural Firestore güvenlik kurallarında da var). */
function putDoc(col,rec,o={}){if(!rec)return false;const a=arrOf(col),i=a.findIndex(x=>x.id===rec.id),old=i<0?null:a[i];
  const lk=lockHit(col,old,rec);if(lk){toast(lk,'err');return false}
  if(i<0)a.push(rec);else a[i]=rec;invalidate();const data=clone(rec),ref=fs.collection(col).doc(rec.id),b=fs.batch();b.set(ref,data);
  const ch=old?diffRec(col,old,rec):null;if(!(old&&!o.act&&ch&&!ch.length))auditAdd(b,o.act||(old?'update':'create'),col,rec,old,{...o,ch:o.ch||ch||undefined});
  b.commit().catch(e=>{if(e&&e.code==='permission-denied'&&!auditOff&&!lockHit(col,old,rec))ref.set(data).then(()=>{auditOff=true}).catch(er=>toast('Sunucuya kaydedilemedi: '+fbErr(er),'err'));else toast('Sunucuya kaydedilemedi: '+fbErr(e),'err')});return true}
function delDoc(col,id,o={}){const a=arrOf(col),i=a.findIndex(x=>x.id===id),old=i>=0?a[i]:null;
  const lk=lockHit(col,old,null);if(lk){toast(lk,'err');return false}
  if(i>=0)a.splice(i,1);invalidate();const ref=fs.collection(col).doc(id),b=fs.batch();
  if(old&&!auditOff)b.set(fs.collection('trash').doc(col+'__'+id),{col,rid:id,data:clone(old),at:FV.serverTimestamp(),ms:Date.now(),by:(me&&(me.name||me.username))||'',uid:meUid,label:recLabel(col,old).slice(0,160)});
  b.delete(ref);auditAdd(b,'delete',col,old||{id},null,o);
  b.commit().catch(e=>{if(e&&e.code==='permission-denied'&&!auditOff)ref.delete().then(()=>{auditOff=true;if(old&&old.fileIds)dropFiles(old.fileIds)}).catch(er=>toast('Silinemedi: '+fbErr(er),'err'));else toast('Silinemedi: '+fbErr(e),'err')});return true}
function putSettings(old){const b=fs.batch();b.set(fs.doc('settings/company'),clone(S));if(old){const ch=settingsDiff(old,S);if(ch.length)auditAdd(b,'update','settings',{id:'company'},null,{label:'Şirket ayarları',ch})}
  b.commit().catch(e=>{if(e&&e.code==='permission-denied'&&old&&!auditOff){auditOff=true;putSettings()}else toast('Ayarlar kaydedilemedi: '+fbErr(e),'err')})}
const stamp=rec=>{const now=Date.now(),n=(me&&me.name)||'';rec.createdAt=rec.createdAt||now;rec.createdBy=rec.createdBy||n;rec.updatedAt=now;rec.updatedBy=n;return rec};

/* ===== derived data: balances, open items, stock, monthly ===== */
const rate=c=>!c||c==='TRY'?1:(S.fxAuto!==false&&window.__fx&&window.__fx[c]>0?window.__fx[c]:num(S.fx&&S.fx[c]));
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
  for(const d of DOCS){if(!docLive(d)||d.affectStock===false)continue;const sign=d.kind==='sale'||d.kind==='service'?-1:d.kind==='purchase'?1:d.kind==='dispatch'?(d.dir==='in'?1:-1):0;if(!sign)continue;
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
  services:{t:'Servis Raporları',g:'Teknik Servis',perm:'service',r:()=>pageDocs('service')},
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
  accountant:{t:'Muhasebeci Paketi',g:'Raporlar',perm:'reports',r:()=>pageAccountant()},
  babs:{t:'Ba-Bs Formları',g:'Raporlar',perm:'reports',r:()=>pageBabs()},
  company:{t:'Şirket ve Fatura Şablonu',g:'Ayarlar',perm:'settings',r:()=>pageCompany()},
  users:{t:'Kullanıcı Yetkilendirme',g:'Ayarlar',perm:'admin',r:()=>pageUsers()},
  edoc:{t:'e-Dönüşüm',g:'Ayarlar',perm:'settings',r:()=>pageEdoc()},
  safety:{t:'Veri Güvenliği',g:'Ayarlar',perm:'admin',r:()=>pageSafety()},
  audit:{t:'İşlem Geçmişi',g:'Ayarlar',perm:'admin',r:()=>pageAudit()},
  trash:{t:'Silinenler Kutusu',g:'Ayarlar',perm:'admin',r:()=>pageTrash()},
  contact:{t:'Cari Kart',g:null,perm:'sales',r:()=>pageContact()},
  account:{t:'Hesap Hareketleri',g:null,perm:'cash',r:()=>pageAccount()},
  doc:{t:'Belge',g:null,perm:null,r:()=>pageDocEditor()}
};
let route='dash',routeArg=null,curBody=null,curAfter=null,sDirty=false;
const Q={};// per-page filter state
function routeFromHash(){const h=location.hash.slice(1);return ROUTES[h]&&ROUTES[h].g!==null&&canView(ROUTES[h].perm)?h:null}
function firstAllowed(){return Object.keys(ROUTES).find(k=>ROUTES[k].g!==null&&canView(ROUTES[k].perm))||'dash'}
function renderNav(){let html='',g0='~';for(const[k,r]of Object.entries(ROUTES)){if(r.g===null||!canView(r.perm))continue;if(r.g!==g0){if(g0!=='~')html+='</div>';html+=`<div class="sg">${r.g?`<div class="sgt">${esc(r.g)}</div>`:''}`;g0=r.g}html+=`<button data-go="${k}" class="${route===k?'on':''}">${NI[k]||''}<span>${esc(r.t)}</span></button>`}
  $('#snav').innerHTML=html+'</div>';$('#sfoot').innerHTML=`<span>${esc(S.company.name||'')}</span><span>v${esc(appVer()||'1.0')}</span>`;renderBnav()}
async function go(r,arg){if(!ROUTES[r])r='dash';if(route==='doc'&&r!=='doc'&&dirty&&!await ask('Belgede kaydedilmemiş değişiklikler var. Kaydetmeden çıkılsın mı?','Kaydetmeden çık'))return;
  if(route==='doc'&&r!=='doc'){dirty=false;cur=null}
  if(ROUTES[r].perm&&!canView(ROUTES[r].perm)){toast('Bu bölümü görme yetkiniz yok.','err');r=firstAllowed()}
  route=r;routeArg=arg===undefined?null:arg;closeSide();
  if(ROUTES[r].g!==null){try{history.replaceState(null,'','#'+r)}catch(e){}}
  $$('#snav button').forEach(b=>b.classList.toggle('on',b.dataset.go===r||(r==='contact'&&b.dataset.go===(Q.contactBack||'customers'))||(r==='account'&&b.dataset.go==='accounts')||(r==='doc'&&cur&&b.dataset.go===KIND[cur.kind].route)));
  const res=ROUTES[r].r()||{};$('#ptitle').textContent=res.title||ROUTES[r].t;curBody=res.body||null;curAfter=res.after||null;
  $('#page').className='page'+(res.full?' full':'');$('#page').innerHTML=res.full?res.html:`<div class="ph">${res.head||''}</div><div id="pbody">${curBody?curBody():''}</div>`;$('#page').scrollTop=0;if(curAfter)curAfter();mobChrome()}
function rerender(){if(!appOn)return;if(route==='doc'){docDataChanged();return}if(curBody&&$('#pbody')){const y=$('#page').scrollTop;$('#pbody').innerHTML=curBody();$('#page').scrollTop=y;if(curAfter)curAfter()}renderNavFoot();nRefreshSoon();renderUpd()}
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
/* Mobilde tablo satırları kart olur: t başlık, s alt başlık, a tutar, b durum, h gizli, diğerleri küçük bilgi satırı */
function mroles(cols,m){const r=cols.map(()=>'mm');if(m){for(const k in m)for(const i of[].concat(m[k]))if(i!=null&&i>=0&&i<r.length)r[i]='m'+k;return r}
  r[0]='mt';let a=-1;cols.forEach((c,i)=>{if(i&&/(^|\s)n(\s|$)/.test(c.c||''))a=i});if(a>0)r[a]='ma';const b=cols.findIndex(c=>/^Durum/.test(c.l));if(b>0)r[b]='mb';return r}
function tbl(cols,rows,o={}){if(!rows.length)return`<div class="card"><p class="empty">${o.empty||'Kayıt yok.'}</p></div>`;const R=mroles(cols,o.m);
  return`<div class="card tcard"><table class="lt stack${o.cls?' '+o.cls:''}"><thead><tr>${cols.map(c=>`<th class="${c.c||''}">${c.l}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr${o.act?` data-act="${o.act}" data-id="${esc(r.id)}" class="clk"`:''}>${cols.map((c,i)=>`<td class="${c.c||''} ${R[i]}">${c.v(r)}</td>`).join('')}</tr>`).join('')}</tbody>${o.foot?`<tfoot>${o.foot}</tfoot>`:''}</table></div>`}
const stChip=(k,map,cls)=>`<span class="st ${esc(cls||k)}">${esc(map[k]||k||'')}</span>`;
const amtCell=(v,c)=>`<span class="${v<0?'neg':''}">${money(v,c)}</span>`;

/* modal form */
const MD=$('#modal');
function modal(html,wide){onModalClose=null;MD.innerHTML=`<div class="mcard${wide===true?' wide':wide?' '+wide:''}" role="dialog" aria-modal="true">${html}</div>`;MD.className=wide==='sheet'?'msheet':'';MD.hidden=false;const f=MD.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea');if(f&&!BR)setTimeout(()=>f.focus(),50)}
let onModalClose=null;
function closeModal(){const f=onModalClose;onModalClose=null;MD.hidden=true;MD.innerHTML='';if(f)setTimeout(f,0)}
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
function openForm(o){const d=clone(o.data||{}),orig=o.col&&d.id?arrOf(o.col).find(x=>x.id===d.id):null,locked=!!(orig&&inLock(o.col,orig));if(locked)o.onDelete=null;
  modal(`<div class="mh"><h3>${esc(o.title)}</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><form class="mb" id="mform" novalidate>${locked?`<div class="alert lockn">${I.lock}<span>${esc(lockMsg())}</span></div>`:''}${o.top||''}<fieldset${locked?' disabled':''}><div class="g2">${o.fields.map(f=>fieldHTML(f,d)).join('')}</div></fieldset>${o.note?`<p class="hint">${o.note}</p>`:''}<div class="merr" id="merr"></div></form><div class="mf">${o.onDelete?`<button type="button" class="btn ghost danger" id="mdel">${I.del} Sil</button>`:''}${orig?histBtn(orig.id,recLabel(o.col,orig)):''}<span class="sp"></span><button type="button" class="btn" data-mclose>${locked?'Kapat':'Vazgeç'}</button>${locked?'':`<button type="button" class="btn pri" id="msave">${o.saveLabel||'Kaydet'}</button>`}</div>`,o.wide);
  onModalClose=o.onClose||null;
  const read=()=>{for(const el of $$('[data-k]',MD))d[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;return d};
  const vis=()=>{for(const f of o.fields)if(f.show){const r=MD.querySelector(`[data-row="${f.k}"]`);if(r)r.hidden=!f.show(d)}for(const f of o.fields)if(f.t==='info'&&typeof f.html==='function'){const r=MD.querySelector(`[data-row="${f.k}"]`);if(r)r.innerHTML=f.html(d)}};
  const setVal=(k,v)=>{const el=MD.querySelector(`[data-k="${k}"]`);if(el){if(el.type==='checkbox')el.checked=!!v;else el.value=v}d[k]=v};
  const refill=(k,opts)=>{const el=MD.querySelector(`select[data-k="${k}"]`);if(!el)return;const v=el.value;el.innerHTML=`<option value="">Seçin…</option>`+opts.map(([a,b])=>`<option value="${esc(a)}">${esc(b)}</option>`).join('');el.value=opts.some(x=>x[0]===v)?v:'';d[k]=el.value};
  const onCh=e=>{const k=e.target.dataset.k;if(!k)return;read();if(o.onChange)o.onChange(d,k,setVal,refill);vis()};
  $('#mform').addEventListener('input',onCh);$('#mform').addEventListener('change',onCh);vis();
  $('#mform').addEventListener('submit',e=>e.preventDefault());
  if($('#msave'))$('#msave').onclick=async()=>{read();for(const f of o.fields){if(f.req&&(!f.show||f.show(d))&&!String(d[f.k]??'').trim()){$('#merr').textContent=`“${f.l}” alanı boş olamaz.`;return}}
    if(o.col){const lk=lockHit(o.col,orig,{...(orig||{}),...d});if(lk){$('#merr').textContent=lk;return}}
    const r=await o.onSave(d);if(typeof r==='string'){$('#merr').textContent=r;return}closeModal()};
  if(o.onDelete)$('#mdel').onclick=async()=>{if(await ask(o.delMsg||'Bu kayıt silinsin mi? Yönetici, silinenler kutusundan 30 gün içinde geri alabilir.','Sil')){o.onDelete(d);closeModal()}}}

/* printing + PDF */
function printHTML(html,job){$('#printRoot').innerHTML=html;setTimeout(()=>{try{if(BR)BR.print(job||'MaxWell');else window.print()}catch(e){toast('Yazdırma açılamadı','err')}},60)}
function b64(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
/* iPhone'da dosya, paylaşım sayfasıyla verilir (Dosyalara Kaydet, Mail, WhatsApp). Uzun bir hazırlıktan sonra
   iOS paylaşımı reddederse kullanıcının dokunacağı bir düğme gösterilir. */
const SHARED='\u0000shared';
async function iosShare(file){try{await navigator.share({files:[file],title:file.name})}catch(e){if(!e||e.name!=='AbortError')throw e}}
function savedToast(l,w){if(w!==SHARED)toast(BR?`${l} kaydedildi (${w})`:`${l} indirildi`)}
async function saveFile(name,data,mime){
  if(IOS&&!BR&&navigator.canShare){const file=new File([data],name,{type:mime});if(navigator.canShare({files:[file]})){
    try{await iosShare(file);return SHARED}catch(e){}
    await new Promise(res=>{const kb=file.size>1048576?(file.size/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(file.size/1024))+' KB';
      modal(`<div class="mh"><h3>Dosya hazır</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><div class="mb"><p style="margin-top:0"><b>${esc(name)}</b> <span class="mut">${kb}</span></p><p class="hint">“Paylaş” ile “Dosyalara Kaydet”, Mail veya WhatsApp’ı seçebilirsiniz.</p></div><div class="mf"><span class="sp"></span><button type="button" class="btn" data-mclose>Kapat</button><button type="button" class="btn pri" id="ioShare">Paylaş / kaydet</button></div>`);
      onModalClose=res;$('#ioShare').onclick=async()=>{try{await iosShare(file)}catch(e){toast('Paylaşılamadı: '+(e.message||e),'err')}closeModal()}});return SHARED}}
  if(BR){const enc=typeof data==='string'?b64(new TextEncoder().encode(data)):b64(data);const r=String(BR.saveFile(name,enc,mime));if(r.startsWith('err:'))throw new Error(r.slice(4));return r.slice(3)}
  const blob=new Blob([data],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return'İndirilenler'}
let libP=null;
function libs(){if(libP)return libP;libP=loadScript(['lib/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js']).then(()=>loadScript(['lib/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'])).catch(()=>{libP=null;throw new Error('PDF bileşeni yüklenemedi (internet bağlantısını kontrol edin)')});return libP}
async function makePDF(html,title){await libs();const st=$('#pdfStage');st.innerHTML=html;st.classList.add('on');try{if(document.fonts)await document.fonts.ready;await Promise.all($$('img',st).map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  const cv=await window.html2canvas(st.firstElementChild,{scale:2.4,backgroundColor:'#ffffff',logging:false});const{jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});
  const pxmm=cv.width/210,ph=Math.round(297*pxmm);let y=0,first=true;while(y<cv.height-8){const h=Math.min(ph,cv.height-y),pc=document.createElement('canvas');pc.width=cv.width;pc.height=h;const x=pc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,pc.width,h);x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);if(!first)pdf.addPage();pdf.addImage(pc.toDataURL('image/jpeg',.93),'JPEG',0,0,210,h/pxmm);first=false;y+=ph}
  pdf.setProperties({title,author:S.company.name||'',creator:'MaxWell Ön Muhasebe'});return pdf.output('arraybuffer')}finally{st.classList.remove('on');st.innerHTML=''}}
const safeName=s=>String(s||'').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,80)||'Belge';
async function pdfDownload(html,name,b){busy(b,'PDF hazırlanıyor…');try{const buf=await makePDF(html,name);const w=await saveFile(safeName(name)+'.pdf',buf,'application/pdf');savedToast('PDF',w)}catch(e){toast('PDF oluşturulamadı: '+(e.message||e),'err')}finally{unbusy(b)}}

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
  if(kind==='service')svcDefaults(d);
  if(kind==='dispatch'){d.dir='out';d.shipDate=today();d.plate='';d.driver='';d.deliveryAddress='';d.warehouseId='main';d.affectStock=true}
  return d}
function openEditor(d){cur=d;dirty=!!d.isNew&&!!d.sourceId;go('doc')}
ACT.newDoc=kind=>{if(!canEdit(KIND[kind].perm))return;openEditor(blankDoc(kind))};
ACT.openDoc=id=>{const d=DOCS.find(x=>x.id===id);if(!d)return;const c=clone(d);c.isNew=false;c.autoNo=false;cur=c;dirty=false;go('doc')};

/* ----- list page ----- */
function pageDocs(kind){const K=KIND[kind],ed=canEdit(K.perm),qk='dq_'+kind,pk='dp_'+kind,sk='ds_'+kind,money_=kind==='sale'||kind==='purchase';
  const desc={quote:'Müşterilere verilen fiyat teklifleri ve proforma faturalar. Onaylanan teklifi tek tıkla siparişe veya faturaya çevirebilirsiniz.',order:'Onaylanan siparişler. Sevk edildiğinde irsaliyeye, faturalandığında satış faturasına çevirin.',sale:'Kesilen satış faturaları. Fatura kesildiğinde müşteri bakiyesi ve stok otomatik güncellenir.',service:'Arıza, bakım ve kurulum ziyaretlerinin raporları. Cihaz, yapılan işlem, kullanılan parça, fotoğraf ve müşteri imzası tek raporda; tek tıkla faturaya çevrilir.',purchase:'Tedarikçilerden gelen faturalar. İşlendiğinde tedarikçi bakiyesi, indirilecek KDV ve stok güncellenir.',dispatch:'Sevk ve alış irsaliyeleri. Faturadan bağımsız stok hareketi oluşturur.'}[kind];
  return{head:head(desc,(ed&&kind==='purchase'?`<button class="btn pri" data-act="scanInvoice">${I.scan} PDF / XML’den oku</button>`:'')+(ed?btn('+ Yeni '+K.t.toLocaleLowerCase('tr'),'newDoc',kind,kind==='purchase'?'':'pri'):''),search(qk,'No, cari, referans veya hazırlayan ara…')+selFilter(sk,Object.entries(K.st),'Tüm durumlar')+selFilter(pk,periodOpts(),'Tüm tarihler'))+(ed&&kind==='purchase'?`<div class="drop" data-drop="inv">${I.scan}<p>Gelen e-Fatura / e-Arşiv PDF’lerini veya XML dosyalarını buraya sürükleyin. Satıcı, numara, tarih, ETTN ve kalemler okunur; tedarikçi kayıtlı değilse cari kart açılır.</p></div>`:''),
    body:()=>{const T=D(),list=DOCS.filter(d=>d.kind===kind&&(!Q[sk]||d.status===Q[sk])&&inPeriod(d.date,pk)&&qmatch(qk,d.no,d.buyer&&d.buyer.name,d.ref,d.createdBy,d.svc&&d.svc.device,d.svc&&d.svc.serial,d.svc&&d.svc.techs)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.no||'').localeCompare(a.no||''));
      let top='';if(money_){let tot=0,open=0,over=0;const td=today();for(const d of list){if(!docLive(d))continue;const t=T.docT[d.id]||calc(d),f=rate(d.currency),rem=T.OPEN[d.id]??t.total;tot+=t.total*f;open+=rem*f;if(rem>0.004&&(d.dueDate||d.date)<td)over+=rem*f}
        top=kpis([[`Toplam (${list.length} belge)`,money(tot),'TL karşılığı'],[kind==='sale'?'Tahsil edilmemiş':'Ödenmemiş',money(open)],['Vadesi geçmiş',money(over),'',over>0?'warn':'']])}
      else if(kind==='service'){const by=st=>list.filter(d=>d.status===st).length;top=kpis([['Açık',String(by('open')),'yeni kayıt'],['Devam eden',String(by('progress')+by('waiting')),`${by('waiting')} parça bekliyor`,by('waiting')?'warn':''],['Tamamlanan',String(by('done')+by('invoiced')),`${by('invoiced')} faturalandı`]])}
      else if(list.length){let tot=0;for(const d of list)if(docLive(d))tot+=calc(d).total*rate(d.currency);top=kind==='dispatch'?'':kpis([[`Toplam (${list.length} belge)`,money(tot),'TL karşılığı']])}
      const cols=[{l:'No',v:d=>`<b>${esc(d.no)||'—'}</b>${d.createdBy?`<small class="sub">${esc(d.createdBy)}</small>`:''}`},{l:'Tarih',v:d=>dmy(d.date)},{l:kind==='purchase'?'Tedarikçi':kind==='dispatch'?'Cari':'Müşteri',v:d=>esc(d.buyer&&d.buyer.name)||'<span class="mut">—</span>'}];
      if(money_)cols.push({l:'Vade',v:d=>{const rem=T.OPEN[d.id];const late=docLive(d)&&rem>0.004&&(d.dueDate||d.date)<today();return`<span class="${late?'late':''}">${dmy(d.dueDate)||'—'}</span>`}});
      if(kind==='dispatch')cols.push({l:'Yön',v:d=>d.dir==='in'?'Giriş':'Çıkış'});
      else if(kind==='service')cols.push({l:'Cihaz',v:d=>{const s=d.svc||{};return`${esc(s.device||'—')}<small class="sub">${esc([s.type,s.brand,s.model].filter(Boolean).join(' · '))}</small>`}},{l:'Teknisyen',v:d=>esc((d.svc&&d.svc.techs)||'—')});
      else cols.push({l:'Tutar',c:'n',v:d=>money((T.docT[d.id]||calc(d)).total,d.currency)});
      if(money_)cols.push({l:kind==='sale'?'Kalan':'Ödenecek',c:'n',v:d=>{if(!docLive(d))return'—';const rem=T.OPEN[d.id];return rem>0.004?money(rem,d.currency):'<span class="ok">Kapandı</span>'}});
      cols.push({l:'Durum',v:d=>stChip(d.status,K.st)+(d.eType&&d.ettn?` <span class="st sent">${esc(d.eType)}</span>`:'')});
      return top+tbl(cols,list,{act:'openDoc',m:{t:2,s:0,a:cols.findIndex(c=>c.l==='Tutar'),b:cols.length-1},empty:DOCS.some(d=>d.kind===kind)?'Filtreye uyan belge yok.':`Henüz ${K.t.toLocaleLowerCase('tr')} yok.${ed?' Sağ üstteki düğmeyle ilkini oluşturun.':''}`})}}}

/* ----- editor ----- */
function pageDocEditor(){if(!cur){setTimeout(()=>go('dash'),0);return{full:true,html:''}}const K=KIND[cur.kind];
  return{full:true,title:(cur.isNew?'Yeni ':'')+K.t,html:`<div class="ed" id="ed" data-m="form"><div class="form" id="form"></div><div class="stage" id="stage"><div class="tools"><div class="doc-id"><button class="btn sm ghost" data-go="${K.route}">← ${esc(K.list)}</button><div><b id="tNo">—</b><span id="tState"></span></div></div><div class="tbtns" id="tbtns"></div></div><div class="paperwrap" id="paperWrap"><div id="paper"></div></div></div></div><div class="mtabs" id="mtabs"><div class="seg"><button type="button" data-m="form" class="on">Form</button><button type="button" data-m="paper">Önizleme</button></div><button type="button" class="btn icon ghost" id="mMore" aria-label="Diğer işlemler">${I.more}</button><button type="button" class="btn pri" id="mSave">Kaydet</button></div>`,
    after:()=>{renderEditor();const ro=new ResizeObserver(()=>fit());ro.observe($('#stage'));$('#mtabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b)setM(b.dataset.m)}}}}
function setM(m){const e=$('#ed');if(!e)return;e.dataset.m=m;$$('#mtabs button').forEach(x=>x.classList.toggle('on',x.dataset.m===m));requestAnimationFrame(fit)}
const docLocked=()=>!!(cur&&!cur.isNew&&inLock('docs',DOCS.find(x=>x.id===cur.id)||cur));
const ro_=()=>!canEdit(KIND[cur.kind].perm)||docLocked();
function fld(path,label,o={}){const v=path.split('.').reduce((a,k)=>a==null?'':a[k],cur);return`<label class="fld${o.full?' full':''}"><span>${label}</span>${o.area?`<textarea data-f="${path}" rows="${o.rows||2}" placeholder="${esc(o.ph||'')}">${esc(v)}</textarea>`:`<input type="${o.date?'date':'text'}" ${o.num?'inputmode="decimal"':''} ${o.list?`list="${o.list}"`:''} data-f="${path}" value="${esc(v)}" placeholder="${esc(o.ph||'')}" autocomplete="off">`}</label>`}
function selF(path,label,opts,o={}){const v=path.split('.').reduce((a,k)=>a==null?'':a[k],cur);return`<label class="fld${o.full?' full':''}"><span>${label}</span><select data-f="${path}">${o.blank?`<option value="">${esc(o.blank)}</option>`:''}${opts.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`}
function itemsHTML(){const disp=cur.kind==='dispatch',lb=(CUR[cur.currency]||CUR.TRY).lbl,showStock=canView('stock')&&(cur.kind==='sale'||cur.kind==='service'||cur.kind==='quote'||cur.kind==='order'||(disp&&cur.dir!=='in'));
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
function renderEditor(){if(!cur||!$('#form'))return;if(cur.kind==='service')return renderSvcEditor();const k=cur.kind,K=KIND[k],f=$('#form'),st=f.scrollTop,sv=canView('stock');
  const docF=[fld('no',k==='purchase'?'Fatura no (tedarikçinin)':'Belge no',{ph:k==='purchase'?'ör. ABC2026000000123':''}),selF('status','Durum',Object.entries(K.st)),fld('date',k==='dispatch'?'Düzenleme tarihi':'Tarih',{date:1})];
  if(k==='quote')docF.push(fld('validDays','Geçerlilik (gün)',{num:1}));
  if(k==='order')docF.push(fld('deliveryDate','Teslim tarihi',{date:1}));
  if(k==='sale'||k==='purchase')docF.push(fld('dueDate','Vade tarihi',{date:1}));
  if(k==='dispatch')docF.push(selF('dir','İrsaliye türü',[['out','Sevk irsaliyesi (çıkış)'],['in','Alış irsaliyesi (giriş)']]),fld('shipDate','Fiili sevk tarihi',{date:1}),fld('plate','Araç plakası'),fld('driver','Şoför / taşıyıcı'));
  if(k!=='dispatch')docF.push(selF('currency','Para birimi',CURS.map(c=>[c,c+' — '+CUR[c].tr])),fld('fx','Döviz kuru (1 birim = ? TL)',{num:1,ph:cur.currency==='TRY'?'—':(rate(cur.currency)?'güncel: '+NF4.format(rate(cur.currency)):'kur girin')}));
  docF.push(fld('ref','Referans / sipariş no',{full:1,ph:'isteğe bağlı'}));
  if(k==='sale')docF.push(selF('eType','Resmi fatura türü',[['','Kağıt fatura / henüz gönderilmedi'],['e-Fatura','e-Fatura'],['e-Arşiv','e-Arşiv fatura']]),fld('ettn','e-Belge no / ETTN',{ph:'Entegratörden aldığınız numara'}));
  if(k==='purchase')docF.push(fld('ettn','ETTN (e-Fatura ise)',{ph:'Faturadaki ETTN'}));
  if(sv&&(k==='sale'||k==='purchase'||k==='dispatch'))docF.push(selF('warehouseId','Depo',whOpts()),`<label class="chk full"><input type="checkbox" data-f="affectStock"${cur.affectStock!==false?' checked':''}> Bu belge stoğu ${k==='purchase'||(k==='dispatch'&&cur.dir==='in')?'artırsın':'düşsün'}</label>`);
  const partyT=K.party==='supplier'?'Tedarikçi':k==='dispatch'?(cur.dir==='in'?'Gönderen':'Teslim alan'):'Müşteri';
  let html=(docLocked()?`<div class="alert lockn">${I.lock}<span>${esc(lockMsg())}</span></div>`:'')+scanInfoHTML(cur)+`<fieldset ${ro_()?'disabled':''}><section class="card"><h3>${esc(K.t)} <small>${cur.sourceNo?'Kaynak: '+esc(cur.sourceNo):''}</small></h3><div class="g2">${docF.join('')}</div>${cur.isNew&&cur.autoNo?'<p class="hint">Numara kaydederken kesinleşir; aynı anda başka bir cihazda belge kesilirse bir sonraki numara verilir.</p>':''}${k==='sale'?'<p class="hint">e-Fatura / e-Arşiv gönderimi entegratör portalınızdan yapılır; aldığınız ETTN’yi buraya yazın.</p>':''}</section>
<section class="card"><h3>${partyT}</h3><div class="row" style="margin-bottom:12px"><select id="custPick" aria-label="Kayıtlı cari">${partyOpts()}</select>${cur.contactId?`<button type="button" class="btn sm" data-go="contact" data-arg="${esc(cur.contactId)}">Cari kart</button>`:''}</div><div class="g2">${PARTY.map(([kk,l,full])=>fld('buyer.'+kk,l,{full})).join('')}${k==='dispatch'?fld('deliveryAddress','Teslimat / sevk adresi',{area:1,full:1}):''}</div>${!cur.contactId?'<p class="hint">Listede olmayan bir cari yazarsanız belge kaydedilirken cari kart otomatik açılır.</p>':''}</section>
<section class="card"><h3>Kalemler</h3><div id="items">${itemsHTML()}</div><div class="row"><button type="button" class="btn sm" id="addItem">+ Satır ekle</button><select id="prodPick" aria-label="Ürün ekle"><option value="">${PRD.length?'Ürün / hizmet kartından ekle…':'Henüz ürün kartı yok'}</option>${PRD.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(p=>`<option value="${esc(p.id)}">${esc((p.code?p.code+' — ':'')+p.name)}</option>`).join('')}</select></div></section>`;
  if(k==='quote'||k==='order'||k==='sale')html+=`<section class="card"><h3>Ödeme ve teslimat</h3><div class="g2">${COND.map(([kk,tr,en])=>fld('cond.'+kk,S.bilingual?`${tr} · ${en}`:tr,{list:kk==='delivery'?'incoList':'',full:kk==='paymentTerm'})).join('')}</div><h3 style="margin-top:16px">Banka hesapları</h3><div id="bankPick">${banksPickHTML()}</div></section>`;
  html+=`<section class="card"><h3>Açıklamalar</h3>${fld('notes','Belgede görünecek not',{area:1,rows:3})}${k!=='purchase'?`<label class="chk"><input type="checkbox" data-f="showStamp"${cur.showStamp!==false?' checked':''}> Kaşe görselini imza alanında göster</label>`:''}</section></fieldset>`;
  if((cur.fileIds||[]).length||(cur.pendingFiles||[]).length){pendView=cur.pendingFiles||null;html+=`<section class="card"><h3>Ekli belge <small>${cur.pendingFiles?'kaydedince saklanır':''}</small></h3>${attachHTML(cur.fileIds,cur.pendingFiles)}</section>`}
  if(!cur.isNew&&(k==='sale'||k==='purchase'))html+=docPaySection();
  f.innerHTML=html;f.scrollTop=st;$('#prodList').innerHTML=prodListHTML();renderTools();renderPreview()}
function docPaySection(){const rem=D().OPEN[cur.id],t=calc(cur),pays=TX.filter(x=>x.docId===cur.id);const can=canEdit('cash')||canEdit(KIND[cur.kind].perm);
  return`<section class="card" id="paySec"><h3>${cur.kind==='sale'?'Tahsilat durumu':'Ödeme durumu'}</h3><div class="kv"><span>Fatura toplamı</span><b>${money(t.total,cur.currency)}</b><span>${cur.kind==='sale'?'Kalan alacak':'Kalan borç'} (cari hesaba göre)</span><b class="${rem>0.004?'late':'ok'}">${rem>0.004?money(rem,cur.currency):'Kapandı'}</b></div>${pays.length?`<ul class="mini">${pays.map(p=>`<li>${dmy(p.date)} · ${money(num(p.amount),p.currency)} · ${esc(accName(p.accountId))}</li>`).join('')}</ul>`:''}${can&&docLive(cur)?`<button type="button" class="btn sm pri" data-act="docPay">${cur.kind==='sale'?'+ Tahsilat ekle':'+ Ödeme ekle'}</button>`:''}<p class="hint">Kalan tutar, cari hesaptaki tüm tahsilat ve ödemelerin en eski faturadan başlayarak kapatılmasıyla hesaplanır.</p></section>`}
function renderTools(){if(!cur)return;const k=cur.kind,K=KIND[k],ed=!ro_();$('#tNo').textContent=cur.no||(k==='purchase'?'Fatura no girilmedi':'—');const s=$('#tState');s.className=dirty?'dirty':'';s.textContent=dirty?'Kaydedilmemiş değişiklikler':cur.isNew?'Yeni — henüz kaydedilmedi':`Kaydedildi · ${new Date(cur.updatedAt).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})}${cur.updatedBy?' · '+cur.updatedBy:''}`;
  const conv={quote:[['order','Siparişe çevir'],['sale','Faturaya çevir']],order:[['sale','Faturaya çevir'],['dispatch','İrsaliye oluştur'],['service','Servis raporu oluştur']],sale:[['dispatch','İrsaliye oluştur']],dispatch:[['sale','Faturaya çevir']],purchase:[],service:[['sale','Faturaya çevir'],['quote','Teklif hazırla']]}[k].filter(([kk])=>canEdit(KIND[kk].perm));
  $('#tbtns').innerHTML=`${ed?'<button class="btn dark" id="btnSave">Kaydet</button>':''}${k!=='purchase'?'<button class="btn pri" id="btnPdf">PDF</button><button class="btn ghost" id="btnPrint">Yazdır</button>':''}${conv.length&&!cur.isNew?`<select id="convSel" class="btn"><option value="">Dönüştür…</option>${conv.map(([a,b])=>`<option value="${a}">${b}</option>`).join('')}</select>`:''}${ed?'<button class="btn ghost" id="btnDup">Çoğalt</button>':''}${!cur.isNew?histBtn(cur.id,recLabel('docs',cur)):''}${ed&&!cur.isNew?`<button class="btn ghost danger" id="btnDel" title="Sil" aria-label="Sil">${I.del}</button>`:''}`;
  const b=id=>$('#'+id);if(b('btnSave'))b('btnSave').onclick=()=>saveDoc();if(b('btnPdf'))b('btnPdf').onclick=e=>docPdf(e.currentTarget);if(b('btnPrint'))b('btnPrint').onclick=()=>docPrint();
  if(b('btnDup'))b('btnDup').onclick=async()=>{if(dirty&&!await ask('Kaydedilmemiş değişiklikler var. Kaydetmeden kopyalansın mı?','Kopyala'))return;const n=clone(cur);Object.assign(n,{id:uid(),no:nextNo(k),autoNo:k!=='purchase',date:today(),status:K.def,isNew:true,createdAt:0,updatedAt:0,sourceId:'',sourceNo:'',ettn:'',eType:''});if(k==='service'){n.sig={c:'',cName:'',t:'',tName:(me&&me.name)||''};n.fileIds=[];delete n.pendingFiles}delete n.createdBy;delete n.updatedBy;if(k==='sale'||k==='purchase')n.dueDate=addDays(n.date,k==='sale'?num(S.payDays):30);cur=n;dirty=true;renderEditor();toast('Kopya oluşturuldu')};
  if(b('btnDel'))b('btnDel').onclick=async()=>{if(!await ask(`${K.t} ${cur.no||''} silinsin mi? Bağlı cari bakiye ve stok hareketleri de geri alınır. Yönetici, silinenler kutusundan 30 gün içinde geri alabilir.`,'Sil'))return;if(!delDoc('docs',cur.id))return;dirty=false;toast('Silindi');const r=K.route;cur=null;go(r)};
  if(b('convSel'))b('convSel').onchange=e=>{const v=e.target.value;e.target.value='';if(v)convertDoc(v)};syncMBar()}
let raf=0;const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;renderPreview()})};
function renderPreview(){if(!cur||!$('#paper'))return;const h=docHTML(cur);$('#paper').innerHTML=h;$('#printRoot').innerHTML=h;fit()}
function fit(){const st=$('#stage'),pp=$('#paper .pp');if(!st||!pp||!st.clientWidth)return;const s=Math.min(1.2,Math.max(.3,(st.clientWidth-40)/pp.offsetWidth));$('#paper').style.transform=`scale(${s})`;const w=$('#paperWrap');w.style.width=pp.offsetWidth*s+'px';w.style.height=pp.offsetHeight*s+'px'}
function markDirty(){if(!dirty){dirty=true;renderTools()}}
function docDataChanged(){if(!cur||!$('#form'))return;if(cur.isNew&&cur.autoNo&&!dirty){cur.no=nextNo(cur.kind);const n=$('[data-f="no"]');if(n)n.value=cur.no}
  const cp=$('#custPick');if(cp)cp.innerHTML=partyOpts();const pl=$('#prodList');if(pl)pl.innerHTML=prodListHTML();const bp=$('#bankPick');if(bp)bp.innerHTML=banksPickHTML();const ps=$('#paySec');if(ps&&!cur.isNew)ps.outerHTML=docPaySection();renderTools();renderPreview()}
function applyProduct(it,p){it.productId=p.id;it.code=p.code||'';it.desc=p.desc||p.name||'';it.unit=p.unit||'Adet';it.vat=String(p.vat??S.vat);const pr=cur.kind==='purchase'?p.buyPrice:p.sellPrice;it.price=pr==null||pr===''?'':String(pr);
  const pc=p.currency||'TRY',dc=cur.currency||'TRY';if(it.price!==''&&pc!==dc&&cur.kind!=='dispatch'){const rf=rate(pc),rt=rate(dc);
    if(rf&&rt){const v=r2(num(pr)*rf/rt);it.price=String(v).replace('.',',');toast(`${p.name}: ${money(num(pr),pc)} → ${money(v,dc)} (güncel kurla çevrildi)`)}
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
  if(!String(cur.buyer.name||'').trim()&&(k==='sale'||k==='purchase'||k==='service')){toast(`${K.party==='supplier'?'Tedarikçi':'Müşteri'} adını yazın veya listeden seçin.`,'err');return false}
  if(k!=='service'&&!cur.items.some(used)){toast('En az bir kalem girin.','err');return false}
  if(k!=='dispatch'&&cur.currency&&cur.currency!=='TRY'&&!num(cur.fx)&&rate(cur.currency)){cur.fx=String(rate(cur.currency)).replace('.',',');const fi=$('[data-f="fx"]');if(fi)fi.value=cur.fx}
  {const lk=lockHit('docs',DOCS.find(x=>x.id===cur.id),cur);if(lk){toast(lk,'err');return false}}
  saving=true;const b=$('#btnSave');busy(b,'Kaydediliyor…');
  try{if(cur.isNew&&cur.autoNo){try{cur.no=await allocNo(k)}catch(e){cur.no=nextNo(k)}}
    if(cur.no&&DOCS.some(x=>x.id!==cur.id&&x.kind===k&&x.no===cur.no&&(k!=='purchase'||x.contactId===cur.contactId))){if(cur.autoNo)cur.no=nextNo(k);else{toast('Bu numara başka bir belgede kullanılıyor.','err');return false}}
    if(!cur.contactId&&String(cur.buyer.name||'').trim()){const ex=C.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===cur.buyer.name.trim().toLocaleLowerCase('tr'));
      if(ex)cur.contactId=ex.id;else{const c=stamp({id:uid(),type:K.party==='supplier'?'supplier':'customer',...clone(cur.buyer),currency:cur.currency||'TRY',payDays:'',opening:'',iban:'',notes:''});putDoc('contacts',c);cur.contactId=c.id;toast(`${c.name} için cari kart açıldı`)}}
    if(cur.pendingFiles&&cur.pendingFiles.length){try{await flushPending(cur)}catch(e){toast('Ek kaydedilemedi: '+(e.message||e),'err')}}
    const t=calc(cur),rec=clone(cur);delete rec.isNew;delete rec.autoNo;delete rec.scanInfo;delete rec.pendingFiles;const dropNow=rec.dropIds||[];delete rec.dropIds;delete cur.dropIds;if(dropNow.length)dropFiles(dropNow);Object.assign(rec,{total:t.total,net:t.net,vatTotal:t.vat,buyerName:cur.buyer.name||''});stamp(rec);
    const wasNew=cur.isNew;if(!putDoc('docs',rec))return false;
    if(wasNew&&rec.sourceId){const src=DOCS.find(x=>x.id===rec.sourceId);if(src&&canEdit(KIND[src.kind].perm)){const ns=src.kind==='quote'?'ok':src.kind==='order'?(k==='sale'?'invoiced':k==='service'?null:'shipped'):src.kind==='service'&&k==='sale'?'invoiced':null;if(ns&&src.status!==ns&&KIND[src.kind].st[ns])putDoc('docs',stamp({...clone(src),status:ns}))}}
    Object.assign(cur,{isNew:false,autoNo:false,createdAt:rec.createdAt,createdBy:rec.createdBy,updatedAt:rec.updatedAt,updatedBy:rec.updatedBy});dirty=false;
    if(!$('#form'))return true;renderEditor();if(!quiet)toast(`${K.t} ${rec.no||''} kaydedildi`);return true}
  finally{saving=false;unbusy(b)}}
async function docPrint(){if(dirty&&!ro_()&&!await saveDoc(true))return;await svcPrefetch(cur);printHTML(docHTML(cur),cur.no)}
async function docPdf(b){if(dirty&&!ro_()&&!await saveDoc(true))return;await svcPrefetch(cur);pdfDownload(docHTML(cur),`${cur.no||KIND[cur.kind].t} ${(cur.buyer&&cur.buyer.name)||''}`,b)}
async function convertDoc(kind){if(dirty&&!await saveDoc(true))return;const src=cur,n=blankDoc(kind);
  Object.assign(n,{contactId:src.contactId,buyer:clone(src.buyer),items:clone(src.items),notes:src.notes||'',showStamp:src.showStamp,sourceId:src.id,sourceNo:src.no,ref:src.ref||src.no||''});
  if(kind!=='dispatch'){n.currency=src.currency;n.fx=src.fx||'';if(src.cond)n.cond=clone(src.cond);if(src.bankIds)n.bankIds=clone(src.bankIds)}
  if(kind==='sale'){const c=conById(src.contactId);n.dueDate=addDays(n.date,num(c&&c.payDays||S.payDays));n.affectStock=src.kind!=='dispatch'&&!(src.kind==='service'&&src.affectStock!==false);if(src.warehouseId)n.warehouseId=src.warehouseId}
  if(kind==='dispatch'){n.dir='out';n.affectStock=src.kind!=='sale';n.deliveryAddress=[src.buyer.address,src.buyer.city].filter(Boolean).join(', ');if(src.warehouseId)n.warehouseId=src.warehouseId}
  if(src.kind==='service'){n.items=(n.items||[]).filter(used);if(!n.items.length)n.items=[blankItem()];n.notes=[src.svc&&src.svc.work?'Yapılan işlem: '+src.svc.work:'',src.notes||''].filter(Boolean).join('\n')}
  if(kind==='service'){n.items=(n.items||[]).filter(used);n.svc.location=[src.buyer.address,src.buyer.city].filter(Boolean).join(', ')}
  cur=n;dirty=true;go('doc');toast(`${KIND[src.kind].t} ${src.no} → yeni ${KIND[kind].t.toLocaleLowerCase('tr')}`)}
ACT.docPay=()=>{if(!cur)return;const rem=D().OPEN[cur.id]??calc(cur).total;openTxnForm(cur.kind==='sale'?'in':'out',{contactId:cur.contactId,amount:rem>0?String(r2(rem)).replace('.',','):'',currency:cur.currency||'TRY',docId:cur.id,desc:`${KIND[cur.kind].t} ${cur.no||''}`})};

/* ----- printable document ----- */
function companyBlock(c){const kv=(l,v)=>String(v||'').trim()?`<span style="white-space:nowrap"><b>${l}:</b> ${esc(v)}</span>`:'';const ln=a=>{a=a.filter(Boolean);return a.length?`<div class="ln">${a.join(' &nbsp;·&nbsp; ')}</div>`:''};
  return`<div class="nm">${esc(c.name)}</div>${c.owner?`<div class="ln">${esc(c.owner)}</div>`:''}${[c.address,c.city,c.country].filter(x=>String(x||'').trim()).length?`<div class="ln">${[c.address,c.city,c.country].filter(x=>String(x||'').trim()).map(esc).join(', ')}</div>`:''}${ln([kv(S.bilingual?'V.D. / Tax Office':'Vergi Dairesi',c.taxOffice),kv(S.bilingual?'VKN / Tax No':'VKN',c.taxNo)])}${S.showIdNo&&c.idNo?ln([kv(S.bilingual?'T.C. Kimlik No / ID No':'T.C. Kimlik No',c.idNo)]):''}${ln([kv('Tel',c.phone),kv(S.bilingual?'E-posta / E-mail':'E-posta',c.email)])}${ln([kv('Web',c.web),kv('Mersis',c.mersis)])}`}
function partyBlock(b,sub){const kv=(l,v)=>String(v||'').trim()?`<span style="white-space:nowrap"><b>${l}:</b> ${esc(v)}</span>`:'';const ln=a=>{a=a.filter(Boolean);return a.length?`<div class="ln">${a.join(' &nbsp;·&nbsp; ')}</div>`:''};
  return`${sub?`<div class="sub">${sub}</div>`:''}<div class="nm">${esc(b.name)||'&nbsp;'}</div>${ln([kv(S.bilingual?'Yetkili / Attn.':'Yetkili',b.contact)])}${[b.address,b.city,b.country].filter(x=>String(x||'').trim()).length?`<div class="ln">${[b.address,b.city,b.country].filter(x=>String(x||'').trim()).map(esc).join(', ')}</div>`:''}${ln([kv(S.bilingual?'V.D. / Tax Office':'Vergi Dairesi',b.taxOffice),kv(S.bilingual?'Vergi No / Tax ID':'Vergi No',b.taxNo)])}${ln([kv('Tel',b.phone),kv(S.bilingual?'E-posta / E-mail':'E-posta',b.email)])}`}
function ppOpen(titleTr,titleEn){const logo=safeImg(S.logoImg)||IMG.logo;return`<div class="pp" style="--acc:${safeColor(S.accent)}"><div class="tb"></div><div class="bd"><div class="hd"><img src="${logo}" alt="Logo"><div class="ttl"><h1>${titleTr}</h1>${S.bilingual&&titleEn?`<div>${titleEn}</div>`:''}</div></div><div class="rl2"><b></b><i></i></div>`}
function ppClose(no){const c=S.company;return`</div><div class="ft"><div class="fl"><img src="${IMG.mono}" alt=""><span>${[c.name,[c.address,c.city].filter(Boolean).join(' '),c.phone&&'Tel: '+c.phone,c.email,c.web].filter(x=>String(x||'').trim()).map(esc).join(' &nbsp;·&nbsp; ')}</span><span>${esc(no||'')}</span></div><div class="fb"><b></b><i></i></div></div></div>`}
function docHTML(p){if(p.kind==='service')return svcHTML(p);const k=p.kind,K=KIND[k],c=S.company,m=CUR[p.currency]||CUR.TRY,t=calc(p),w=words(t.total,m),items=(p.items||[]).filter(used),fx=num(p.fx),b=p.buyer||{},stampI=safeImg(S.stampImg),disp=k==='dispatch';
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

/* ===== Teknik servis raporu ===== */
const SVC_TYPES=['Arıza','Periyodik bakım','Kurulum','Devreye alma','Garanti','Keşif','Yazılım / parametre','Diğer'];
const SVC_RESULT=[['','Seçin…'],['solved','Arıza giderildi'],['partial','Kısmen giderildi'],['waiting','Parça bekleniyor'],['notsolved','Giderilemedi'],['done','İş tamamlandı']];
const SVC_RESULT_EN={solved:'Resolved',partial:'Partially resolved',waiting:'Awaiting parts',notsolved:'Not resolved',done:'Completed'};
function svcDefaults(d){d.svc={type:'Arıza',location:'',contact:'',phone:'',device:'',brand:'',model:'',serial:'',complaint:'',diagnosis:'',work:'',advice:'',start:'',end:'',techs:(me&&me.name)||'',km:'',result:'',warranty:'no'};
  d.sig={c:'',cName:'',t:'',tName:(me&&me.name)||''};d.warehouseId='main';d.affectStock=true;d.showPrices=false;d.printPhotos=true;d.notes=S.svcNote||'';d.fileIds=[];return d}
const svcDur=s=>{if(!s||!s.start||!s.end)return'';const a=new Date(s.start),b=new Date(s.end),m=Math.round((b-a)/60000);if(!(m>0))return'';return(m>=60?Math.floor(m/60)+' sa ':'')+(m%60?m%60+' dk':'')};
const dtx=v=>{if(!v)return'—';const d=new Date(v);return isNaN(d)?esc(v):d.toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})};

function renderSvcEditor(){const f=$('#form'),st=f.scrollTop,sv=canView('stock'),s=cur.svc=cur.svc||svcDefaults({}).svc;cur.sig=cur.sig||{c:'',cName:'',t:'',tName:''};const K=KIND.service;
  const dtf=(path,label)=>{const v=path.split('.').reduce((a,k)=>a==null?'':a[k],cur);return`<label class="fld"><span>${label}</span><input type="datetime-local" data-f="${path}" value="${esc(v)}"></label>`};
  const docF=[fld('no','Rapor no'),selF('status','Durum',Object.entries(K.st)),fld('date','Tarih',{date:1}),selF('svc.type','Servis türü',SVC_TYPES.map(x=>[x,x])),fld('ref','Referans / iş emri no',{ph:'isteğe bağlı'})];
  if(sv)docF.push(selF('warehouseId','Parçaların çıkacağı depo',whOpts()),`<label class="chk full"><input type="checkbox" data-f="affectStock"${cur.affectStock!==false?' checked':''}> Kullanılan parçalar stoktan düşsün</label>`);
  let html=`<fieldset ${ro_()?'disabled':''}><section class="card"><h3>${esc(K.t)} <small>${cur.sourceNo?'Kaynak: '+esc(cur.sourceNo):''}</small></h3><div class="g2">${docF.join('')}</div>${cur.isNew&&cur.autoNo?'<p class="hint">Numara kaydederken kesinleşir.</p>':''}</section>
<section class="card"><h3>Müşteri</h3><div class="row" style="margin-bottom:12px"><select id="custPick" aria-label="Kayıtlı cari">${partyOpts()}</select>${cur.contactId?`<button type="button" class="btn sm" data-go="contact" data-arg="${esc(cur.contactId)}">Cari kart</button>`:''}</div><div class="g2">${PARTY.map(([kk,l,full])=>fld('buyer.'+kk,l,{full})).join('')}</div></section>
<section class="card"><h3>Servis yeri ve zamanı</h3><div class="g2">${fld('svc.location','Servis yeri / adres',{full:1,ph:'Müşterinin adresi dışındaysa yazın'})}${fld('svc.contact','Yerinde görüşülen kişi')}${fld('svc.phone','Telefon')}${dtf('svc.start','Başlangıç')}${dtf('svc.end','Bitiş')}${fld('svc.techs','Teknisyen(ler)',{full:1})}${fld('svc.km','Yol (km)',{num:1})}<div class="fld"><span>Süre</span><input type="text" value="${esc(svcDur(s)||'—')}" readonly tabindex="-1"></div></div></section>
<section class="card"><h3>Cihaz / ekipman</h3><div class="g2">${fld('svc.device','Cihaz',{full:1,ph:'ör. Pano, PLC, sürücü, kompresör'})}${fld('svc.brand','Marka')}${fld('svc.model','Model')}${fld('svc.serial','Seri no')}</div></section>
<section class="card"><h3>Arıza ve yapılan işlem</h3>${fld('svc.complaint','Bildirilen arıza / müşteri şikayeti',{area:1,rows:2})}${fld('svc.diagnosis','Tespit',{area:1,rows:2})}${fld('svc.work','Yapılan işlemler',{area:1,rows:4})}${fld('svc.advice','Öneriler',{area:1,rows:2})}<div class="g2" style="margin-top:10px">${selF('svc.result','Sonuç',SVC_RESULT)}${selF('svc.warranty','Garanti kapsamında mı?',[['no','Hayır'],['yes','Evet']])}</div></section>
<section class="card"><h3>Kullanılan parça ve işçilik</h3><div id="items">${itemsHTML()}</div><div class="row"><button type="button" class="btn sm" id="addItem">+ Satır ekle</button><button type="button" class="btn sm" id="addLabor">+ İşçilik</button><select id="prodPick" aria-label="Ürün ekle"><option value="">${PRD.length?'Ürün / hizmet kartından ekle…':'Henüz ürün kartı yok'}</option>${PRD.slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr')).map(p=>`<option value="${esc(p.id)}">${esc((p.code?p.code+' — ':'')+p.name)}</option>`).join('')}</select></div>
<label class="chk" style="margin-top:10px"><input type="checkbox" data-f="showPrices"${cur.showPrices?' checked':''}> Fiyatları ve toplamı raporda göster</label></section>
<section class="card"><h3>Fotoğraflar <small>${(cur.fileIds||[]).length+(cur.pendingFiles||[]).length} adet</small></h3><div class="phgrid" id="phgrid">${svcPhotosHTML()}</div><div class="row" style="margin-top:10px"><button type="button" class="btn sm" id="phCam">${I.cam} Fotoğraf çek</button><button type="button" class="btn sm" id="phGal">${I.img} Galeriden ekle</button></div><label class="chk" style="margin-top:8px"><input type="checkbox" data-f="printPhotos"${cur.printPhotos!==false?' checked':''}> Fotoğrafları rapora ekle</label></section>
<section class="card"><h3>İmzalar</h3><div class="sigs"><div><div class="sigl">Teknisyen</div><canvas class="sigpad" data-sig="t" aria-label="Teknisyen imzası"></canvas>${fld('sig.tName','Ad soyad')}<button type="button" class="btn sm ghost" data-sigclr="t">İmzayı temizle</button></div><div><div class="sigl">Müşteri onayı</div><canvas class="sigpad" data-sig="c" aria-label="Müşteri imzası"></canvas>${fld('sig.cName','Ad soyad')}<button type="button" class="btn sm ghost" data-sigclr="c">İmzayı temizle</button></div></div><p class="hint">Parmakla ya da fareyle imza atın. İmza rapora eklenir.</p></section>
<section class="card"><h3>Açıklamalar</h3>${fld('notes','Raporda görünecek not',{area:1,rows:3})}</section></fieldset>`;
  f.innerHTML=html;f.scrollTop=st;$('#prodList').innerHTML=prodListHTML();bindSigPads();svcLoadThumbs();renderTools();renderPreview()}
function svcPhotosHTML(){const ids=cur.fileIds||[],pend=cur.pendingFiles||[];if(!ids.length&&!pend.length)return'<p class="hint" style="margin:0">Arızanın, cihazın ve yapılan işin fotoğraflarını ekleyebilirsiniz.</p>';
  return ids.map(id=>{const f=FCACHE.get(id);return`<div class="ph"><img data-fid="${esc(id)}" src="${f?`data:${f.mime};base64,${f.b64}`:''}" alt="" data-act="viewFile" data-id="${esc(id)}"><button type="button" data-phdel="${esc(id)}" aria-label="Fotoğrafı kaldır">${I.x}</button></div>`}).join('')+pend.map((f,i)=>`<div class="ph"><img src="data:${f.mime};base64,${f.b64}" alt=""><button type="button" data-phdelp="${i}" aria-label="Fotoğrafı kaldır">${I.x}</button></div>`).join('')}
async function svcLoadThumbs(){const need=(cur&&cur.fileIds||[]).filter(id=>!FCACHE.has(id));if(!need.length)return;for(const id of need){try{await loadFile(id)}catch(e){}}if(cur&&cur.kind==='service'&&$('#phgrid')){$('#phgrid').innerHTML=svcPhotosHTML();renderPreview()}}
async function svcPrefetch(d){if(!d||d.kind!=='service'||d.printPhotos===false)return;for(const id of d.fileIds||[]){try{await loadFile(id)}catch(e){}}}
async function svcAddPhotos(files){const imgs=files.filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp)$/i.test(f.name));if(!imgs.length)return toast('Fotoğraf seçin.','err');scanOv(true,'Fotoğraflar hazırlanıyor','',0);
  try{for(let i=0;i<imgs.length;i++){scanOv(true,null,`${i+1} / ${imgs.length}`,(i+1)/imgs.length);const bmp=await loadBitmap(imgs[i]);const c=compressImg(bmp);(cur.pendingFiles=cur.pendingFiles||[]).push({...c,name:(imgs[i].name||'foto').replace(/\.\w+$/,'')+'.jpg',kind:'service'})}}
  catch(e){toast('Fotoğraf eklenemedi: '+(e.message||e),'err')}finally{scanOv(false)}markDirty();renderSvcEditor()}
document.addEventListener('click',async e=>{if(!cur||cur.kind!=='service'||!e.target.closest('#form'))return;const b=e.target.closest('button');if(!b)return;
  if(b.id==='phCam'){pick('#camFile',svcAddPhotos);return}if(b.id==='phGal'){pick('#galFile',svcAddPhotos);return}
  if(b.id==='addLabor'){const s=cur.svc||{};let h=1;if(s.start&&s.end){const m=(new Date(s.end)-new Date(s.start))/60000;if(m>0)h=Math.max(.5,Math.round(m/30)/2)}const it={...blankItem(),desc:'İşçilik'+(s.techs?' — '+s.techs:''),qty:String(h).replace('.',','),unit:'Saat',price:S.svcRate?String(S.svcRate):''};const last=cur.items[cur.items.length-1];if(last&&!used(last))cur.items[cur.items.length-1]=it;else cur.items.push(it);$('#items').innerHTML=itemsHTML();markDirty();schedule();return}
  if(b.dataset.phdelp!==undefined){cur.pendingFiles.splice(+b.dataset.phdelp,1);markDirty();renderSvcEditor();return}
  if(b.dataset.phdel){if(!await ask('Bu fotoğraf rapordan kaldırılsın mı? Raporu kaydettiğinizde kalıcı olarak silinir.','Kaldır'))return;const id=b.dataset.phdel;cur.fileIds=(cur.fileIds||[]).filter(x=>x!==id);(cur.dropIds=cur.dropIds||[]).push(id);markDirty();renderSvcEditor();return}
  if(b.dataset.sigclr){cur.sig[b.dataset.sigclr]='';markDirty();renderSvcEditor();schedule()}});
document.addEventListener('change',e=>{if(cur&&cur.kind==='service'&&e.target.dataset&&/^svc\.(start|end)$/.test(e.target.dataset.f||'')){const r=e.target.closest('.g2');const o=r&&[...r.querySelectorAll('input[readonly]')][0];if(o)o.value=svcDur(cur.svc)||'—'}});
function bindSigPads(){for(const cv of $$('.sigpad')){const key=cv.dataset.sig,ro=ro_();const W=cv.clientWidth||300,H=cv.clientHeight||140,dpr=window.devicePixelRatio||1;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);x.lineWidth=2.2;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#14233C';
    const src=cur.sig&&cur.sig[key];if(src){const im=new Image();im.onload=()=>{const k=Math.min(W/im.width,H/im.height);x.drawImage(im,(W-im.width*k)/2,(H-im.height*k)/2,im.width*k,im.height*k)};im.src=src}
    if(ro)continue;let drawing=false,moved=false,last=null;const pt=ev=>{const r=cv.getBoundingClientRect();return[ev.clientX-r.left,ev.clientY-r.top]};
    cv.onpointerdown=ev=>{ev.preventDefault();cv.setPointerCapture(ev.pointerId);drawing=true;moved=false;last=pt(ev);x.beginPath();x.moveTo(...last)};
    cv.onpointermove=ev=>{if(!drawing)return;const p=pt(ev);x.lineTo(...p);x.stroke();x.beginPath();x.moveTo(...p);last=p;moved=true};
    cv.onpointerup=cv.onpointercancel=()=>{if(!drawing)return;drawing=false;if(!moved)return;cur.sig[key]=sigData(cv);markDirty();schedule()}}}
function sigData(cv){const W=cv.width,H=cv.height,d=cv.getContext('2d').getImageData(0,0,W,H).data;let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){if(d[(y*W+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<=x0||y1<=y0)return'';const pad=8,sx=Math.max(0,x0-pad),sy=Math.max(0,y0-pad),sw=Math.min(W,x1+pad)-sx,sh=Math.min(H,y1+pad)-sy,k=Math.min(1,500/sw);const o=document.createElement('canvas');o.width=Math.round(sw*k);o.height=Math.round(sh*k);o.getContext('2d').drawImage(cv,sx,sy,sw,sh,0,0,o.width,o.height);return o.toDataURL('image/png')}

/* yazdırılabilir rapor */
function svcHTML(p){const c=S.company,K=KIND.service,s=p.svc||{},b=p.buyer||{},g=p.sig||{},m=CUR[p.currency]||CUR.TRY,t=calc(p),items=(p.items||[]).filter(used),showP=!!p.showPrices,stampI=safeImg(S.stampImg);
  const th=(tr,en,cls,wd)=>`<th class="${cls||''}"${wd?` style="width:${wd}mm"`:''}>${tr}${S.bilingual?`<i>${en}</i>`:''}</th>`;
  const meta=[['Rapor No','Report No.',p.no],['Tarih','Date',dmy(p.date)],['Servis Türü','Service Type',s.type||'—'],['Durum','Status',K.st[p.status]||'—'],['Referans','Reference',p.ref||'—']];
  const box=(tr,en,v)=>String(v||'').trim()?`<div class="blk keep">${sec2(tr,en)}<div class="nts">${esc(v)}</div></div>`:'';
  const dev=[['Cihaz','Equipment',s.device],['Marka','Brand',s.brand],['Model','Model',s.model],['Seri No','Serial No.',s.serial]];
  const time=[['Başlangıç','Start',dtx(s.start)],['Bitiş','End',dtx(s.end)],['Süre','Duration',svcDur(s)||'—'],['Teknisyen','Technician',s.techs||'—'],['Yol','Travel',s.km?fq(num(s.km))+' km':'—']];
  const rows=items.map((it,i)=>`<tr><td class="c">${i+1}</td><td>${esc(it.code)}</td><td>${esc(it.desc).replace(/\n/g,'<br>')}</td><td class="r">${fq(num(it.qty))}</td><td class="c">${esc(it.unit)}</td>${showP?`<td class="r">${f2(num(it.price))}</td><td class="r b">${f2(lineAmt(it))}</td>`:''}</tr>`).join('');
  const parts=items.length?`<div class="blk">${sec2('KULLANILAN MALZEME VE İŞÇİLİK','PARTS &amp; LABOUR')}<table><thead><tr>${th('#','No','c',7)}${th('Kod','Code','',20)}${th('Açıklama','Description')}${th('Miktar','Qty','r',15)}${th('Birim','Unit','c',15)}${showP?th('Birim Fiyat','Unit Price','r',24)+th('Tutar ('+esc(m.lbl)+')','Amount','r',26):''}</tr></thead><tbody>${rows}</tbody></table>${showP?`<div class="sm keep"><div class="lf"></div><div class="rt tt"><div class="nt"><span>Ara Toplam${S.bilingual?'<i>Net Amount</i>':''}</span><strong>${f2(t.net)}</strong></div>${t.vr.map(v=>`<div><span>KDV %${fq(v.rate)}${S.bilingual?`<i>VAT ${fq(v.rate)}%</i>`:''}</span><strong>${f2(v.amt)}</strong></div>`).join('')}<div class="gt"><span>TOPLAM${S.bilingual?'<i>Total</i>':''}</span><strong>${f2(t.total)} ${esc(m.lbl)}</strong></div></div></div>`:''}</div>`:'';
  const res=s.result?`${esc(SVC_RESULT.find(x=>x[0]===s.result)?.[1]||'')}${S.bilingual&&SVC_RESULT_EN[s.result]?` <i style="color:#8A8A85;font-style:normal">/ ${SVC_RESULT_EN[s.result]}</i>`:''}`:'—';
  const sigBox=(tr,en,img,name,stamp)=>`<div>${sec2(tr,en)}<div class="bx svs">${stamp&&p.showStamp!==false&&stampI?`<img class="st" src="${stampI}" alt="">`:''}${img?`<img class="sg2i" src="${img}" alt="">`:''}</div><div class="svn">${esc(name||'')}</div></div>`;
  const photos=p.printPhotos!==false?[...(p.fileIds||[]).map(id=>FCACHE.get(id)).filter(Boolean),...(p.pendingFiles||[])].filter(f=>/^image\//.test(f.mime)):[];
  return ppOpen(K.title[0],K.title[1])+`<div class="meta">${meta.map(([a,bb,v])=>`<div>${L2(a,bb)}<strong>${esc(v)}</strong></div>`).join('')}</div>
<div class="pt keep"><div>${sec2('MÜŞTERİ','CUSTOMER')}${partyBlock(b)}${s.location?`<div class="ln"><b>${S.bilingual?'Servis yeri / Site':'Servis yeri'}:</b> ${esc(s.location)}</div>`:''}${s.contact||s.phone?`<div class="ln"><b>${S.bilingual?'Görüşülen / Contact':'Görüşülen'}:</b> ${esc([s.contact,s.phone].filter(Boolean).join(' · '))}</div>`:''}</div><div>${sec2('SERVİS VEREN','SERVICE PROVIDER')}${companyBlock(c)}</div></div>
<div class="blk keep">${sec2('CİHAZ VE SERVİS ZAMANI','EQUIPMENT &amp; TIME')}<div class="svg">${dev.map(([a,bb,v])=>`<div>${L2(a,bb)}<strong>${esc(v||'—')}</strong></div>`).join('')}${time.map(([a,bb,v])=>`<div>${L2(a,bb)}<strong>${v}</strong></div>`).join('')}<div>${L2('Garanti','Warranty')}<strong>${s.warranty==='yes'?(S.bilingual?'Evet / Yes':'Evet'):(S.bilingual?'Hayır / No':'Hayır')}</strong></div></div></div>
${box('BİLDİRİLEN ARIZA','REPORTED FAULT',s.complaint)}${box('TESPİT','DIAGNOSIS',s.diagnosis)}${box('YAPILAN İŞLEMLER','WORK PERFORMED',s.work)}${box('ÖNERİLER','RECOMMENDATIONS',s.advice)}
${parts}<div class="blk keep svr"><span>${S.bilingual?'Sonuç / Result':'Sonuç'}:</span> <strong>${res}</strong></div>
${String(p.notes||'').trim()?`<div class="blk keep">${sec2('AÇIKLAMALAR','NOTES')}<div class="nts">${esc(p.notes)}</div></div>`:''}
<div class="btm keep svsig">${sigBox('TEKNİSYEN','TECHNICIAN',g.t,g.tName,true)}${sigBox('MÜŞTERİ ONAYI','CUSTOMER APPROVAL',g.c,g.cName,false)}</div>
${photos.length?`<div class="blk">${sec2('FOTOĞRAFLAR','PHOTOS')}<div class="svph">${photos.map(f=>`<div><img src="data:${f.mime};base64,${f.b64}" alt=""></div>`).join('')}</div></div>`:''}`+ppClose(p.no)}

/* ===== Güncel Durum ===== */
function pageDash(){const qa=(ic,l,a,id,c)=>btn(`${ic}<span>${l}</span>`,a,id,'qa '+(c||''));const qb=[canEdit('sales')?qa(NI.sales,'Satış faturası','newDoc','sale','pri'):'',canEdit('sales')?qa(NI.quotes,'Teklif','newDoc','quote'):'',canEdit('cash')?qa(NI.receivables,'Tahsilat','txn','in'):'',canEdit('purchases')?qa(I.cam,'Harcama / fiş','quickExp'):canEdit('service')?qa(NI.services,'Servis raporu','newDoc','service'):''].join('');
  return{head:head(`${esc(S.company.name||'')} · ${dmy(today())}`+(missingRates()?' · <span class="late">Döviz kuru alınamadı; TL karşılıkları eksik olabilir (Şirket ayarları → Döviz kurları).</span>':''),qb),body:dashBody,after:drawDashChart}}
const missingRates=()=>{const used=new Set([...ACCS.map(a=>a.currency),...DOCS.map(d=>d.currency)]);return[...used].some(c=>c&&c!=='TRY'&&!rate(c))};
function openItems(side,kinds,cust){const T=D(),out=[];for(const cid in T.AGE){const c=conById(cid);if(!c)continue;if(cust===true&&!isCust(c))continue;if(cust===false&&!isSupp(c))continue;for(const e of T.AGE[cid])if(e.side===side&&kinds.includes(e.kind))out.push({...e,cid,cname:c.name})}return out}
function dashBody(){const T=D(),td=today(),in14=addDays(td,14),mk=monthKey(),m=sumMonths(mk,mk),y=String(new Date().getFullYear()),ys=sumMonths(y+'-01',y+'-12');
  let cash=0,bank=0;for(const a of ACCS){if(a.archived)continue;const v=(T.AB[a.id]||0)*rate(a.currency);if(a.type==='bank')bank+=v;else cash+=v}
  let ar=0,ap=0,nar=0,nap=0;for(const c of C){const b=balTRY(c.id);if(b>0.004){ar+=b;nar++}else if(b<-0.004){ap+=-b;nap++}}
  const rec=openItems('debit',['sale','opening','chq'],null),pay=openItems('credit',['purchase','expense','opening','chq'],null);
  const over=a=>a.filter(e=>(e.due||e.date)<td),soon=a=>a.filter(e=>(e.due||e.date)>=td&&(e.due||e.date)<=in14),sumT=a=>a.reduce((s,e)=>s+e.rem*rate(e.cur),0);
  const chq=CHQ.filter(q=>(q.dir==='in'&&q.status==='portfoy')||(q.dir==='out'&&q.status==='verildi')).filter(q=>q.dueDate<=addDays(td,30)).sort((a,b)=>(a.dueDate||'').localeCompare(b.dueDate||''));
  const crit=PRD.filter(p=>p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical));
  const canC=canView('cash'),canS=canView('sales')||canView('purchases');
  let h=S.fxAuto!==false?`<div class="fxdash">${fxLiveHTML()}</div>`:'';
  if(canC){const accs=ACCS.filter(a=>!a.archived).map(a=>({a,v:T.AB[a.id]||0,t:(T.AB[a.id]||0)*rate(a.currency)}));const mx=Math.max(1,...accs.map(x=>Math.abs(x.t)));const tot=cash+bank;
    h+=`<section class="hero" aria-label="Nakit durumu"><div class="hero-l"><span>Toplam nakit, kasa ve bankalar (TL karşılığı)</span><b class="${tot<0?'neg':''}">${money(tot)}</b><div class="hero-s"><span>Kasalar<em>${money(cash)}</em></span><span>Bankalar<em>${money(bank)}</em></span></div></div>
<div class="hero-r">${accs.length?accs.map(x=>`<button class="hacc" data-go="account" data-arg="${esc(x.a.id)}"><span class="hn"><b>${esc(x.a.name)}</b><small>${x.a.type==='bank'?'Banka':'Kasa'} · ${esc(x.a.currency)}</small></span><span class="hm" aria-hidden="true"><i class="${x.v<0?'ng':''}" style="width:${Math.max(2,Math.round(Math.abs(x.t)/mx*100))}%"></i></span><strong class="${x.v<0?'neg':''}">${money(x.v,x.a.currency)}</strong></button>`).join(''):'<p class="empty">Henüz kasa veya banka hesabı yok.</p>'}</div></section>`}
  if(canS)h+=`<h2 class="h2">Alacak ve borçlar</h2>`+kpis([['Toplam alacak',money(ar),`${nar} cariden`,'k-blue'],['Vadesi geçmiş alacak',money(sumT(over(rec))),`${over(rec).length} kalem`,over(rec).length?'warn':'k-blue'],['Toplam borç',money(ap),`${nap} cariye`,'k-orange'],['Vadesi geçmiş borç',money(sumT(over(pay))),`${over(pay).length} kalem`,over(pay).length?'warn':'k-orange']])+
    `<div class="g2c">${dueCard('Tahsil edilecekler',[...over(rec),...soon(rec)],'Vadesi geçen veya 14 gün içinde gelen alacak yok.')}${dueCard('Ödenecekler',[...over(pay),...soon(pay)],'Vadesi geçen veya 14 gün içinde gelen borç yok.')}</div>`;
  if(canView('reports')||canView('dash'))h+=`<h2 class="h2">Gelir, gider ve kârlılık</h2>`+kpis([['Bu ay gelir',money(m.inc),'','k-green'],['Bu ay gider',money(m.exp),'','k-red'],['Bu ay kâr',money(m.profit),'',m.profit<0?'warn':'acc'],[`${y} kârı`,money(ys.profit),`Gelir ${money(ys.inc)} · Gider ${money(ys.exp)}`,ys.profit<0?'warn':'']])+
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
  openForm({col:'contacts',title:isNew?'Yeni cari kart':'Cari kartı düzenle',fields:contactFields(),data:d,onSave:v=>{const ex=C.find(x=>x.id!==v.id&&(x.name||'').trim().toLocaleLowerCase('tr')===v.name.trim().toLocaleLowerCase('tr'));if(ex)return'Bu isimde bir cari zaten var.';const rec=stamp({...v,id:v.id||uid()});putDoc('contacts',rec);toast('Cari kart kaydedildi');if(isNew&&route!=='doc')go('contact',rec.id)},
    onDelete:!isNew&&isAdmin()?v=>{if(D().L[v.id]&&D().L[v.id].some(e=>e.kind!=='opening')){toast('Bu cariye bağlı hareketler var; önce onları silin veya kartı pasifleştirin.','err');return}delDoc('contacts',v.id);toast('Silindi');go(Q.contactBack||'customers')}:null})}
ACT.newContact=type=>openContactForm(null,type);ACT.editContact=id=>openContactForm(conById(id));
function pageContacts(type){const r=type==='customer'?'customers':'suppliers',ed=canEdit(type==='customer'?'sales':'purchases'),qk='cq_'+type;Q.contactBack=r;
  return{head:head(type==='customer'?'Müşteri cari kartları, iletişim ve vergi bilgileri, bakiyeleri. Bir müşteriye tıklayınca hesap ekstresi açılır.':'Mal veya hizmet aldığınız firmaların cari hesap kartları ve bakiyeleri.',ed?btn('+ Yeni '+(type==='customer'?'müşteri':'tedarikçi'),'newContact',type,'pri'):'',search(qk,'Ünvan, vergi no, telefon ara…')),
    body:()=>{const list=C.filter(c=>(type==='customer'?isCust(c):isSupp(c))&&qmatch(qk,c.name,c.taxNo,c.phone,c.city,c.contact)).sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr'));
      let tot=0;for(const c of list)tot+=balTRY(c.id);
      return kpis([[type==='customer'?'Müşteri sayısı':'Tedarikçi sayısı',String(list.length)],[type==='customer'?'Net alacak (TL karşılığı)':'Net borç (TL karşılığı)',money(Math.abs(tot)),tot>=0?'Alacak':'Borç']])+
        tbl([{l:'Ünvan',v:c=>`<b>${esc(c.name)}</b><small class="sub">${esc([c.city,c.contact].filter(Boolean).join(' · '))}</small>`},{l:'Vergi no',v:c=>esc(c.taxNo)||'—'},{l:'Telefon',v:c=>esc(c.phone)||'—'},{l:'Bakiye',c:'n',v:c=>balText(c.id)}],list,{act:'openContact',m:{t:0,a:3},empty:'Henüz kayıt yok.'})}}}
ACT.openContact=id=>go('contact',id);
function pageContact(){const c=conById(routeArg);if(!c)return{head:'<p class="empty">Cari bulunamadı.</p>',body:()=>''};const sale=canEdit('sales'),pur=canEdit('purchases'),cash=canEdit('cash');
  return{title:c.name,head:head(`${esc(CTYPE[c.type]||'')}${c.taxNo?' · VKN/TCKN '+esc(c.taxNo):''}${c.phone?' · '+esc(c.phone):''}`,[canEdit(isCust(c)?'sales':'purchases')?btn('Düzenle','editContact',c.id):'',isCust(c)&&sale?btn('+ Satış faturası','newDocFor','sale|'+c.id,'pri'):'',isCust(c)&&sale?btn('+ Teklif','newDocFor','quote|'+c.id):'',isSupp(c)&&pur?btn('+ Alış faturası','newDocFor','purchase|'+c.id,'pri'):'',cash&&isCust(c)?btn('+ Tahsilat','txnFor','in|'+c.id):'',cash&&isSupp(c)?btn('+ Ödeme','txnFor','out|'+c.id):'',canView('reports')?btn('Ekstre / mutabakat','stmtFor',c.id):''].join('')),
    body:()=>{const c2=conById(routeArg);if(!c2)return'';const T=D(),led=(T.L[c2.id]||[]).slice().reverse(),open=(T.AGE[c2.id]||[]).filter(e=>['sale','purchase','opening','expense'].includes(e.kind)).sort((a,b)=>(a.due||'').localeCompare(b.due||'')),td=today();
      const docs=DOCS.filter(d=>d.contactId===c2.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      return`<div class="g2c"><div class="card"><h3>Bakiye</h3><div class="bigbal">${balText(c2.id)}</div><p class="hint">“alacak”: bu cariden alacağınız var · “borç”: bu cariye borcunuz var.</p><div class="kv">${[['Yetkili',c2.contact],['E-posta',c2.email],['Adres',[c2.address,c2.city,c2.country].filter(Boolean).join(', ')],['Vergi dairesi',c2.taxOffice],['IBAN',c2.iban],['Vade',c2.payDays?c2.payDays+' gün':''],['Not',c2.notes]].filter(x=>x[1]).map(([a,b])=>`<span>${a}</span><b>${esc(b)}</b>`).join('')}</div></div>
<div class="card"><h3>Açık kalemler</h3>${open.length?`<table class="lt slim"><thead><tr><th>Belge</th><th>Vade</th><th class="n">Kalan</th></tr></thead><tbody>${open.map(e=>`<tr${e.docId?` class="clk" data-act="openDoc" data-id="${esc(e.docId)}"`:''}><td>${esc(e.desc)} ${esc(e.no)}</td><td class="${(e.due||e.date)<td?'late':''}">${dmy(e.due||e.date)}</td><td class="n">${money(e.rem,e.cur)} <small>${e.side==='debit'?'alacak':'borç'}</small></td></tr>`).join('')}</tbody></table>`:'<p class="empty">Açık kalem yok.</p>'}</div></div>
<h2 class="h2">Hesap hareketleri</h2>${tbl([{l:'Tarih',v:e=>dmy(e.date)},{l:'Açıklama',v:e=>`${esc(e.desc)}${e.no?' <b>'+esc(e.no)+'</b>':''}`},{l:'Borç',c:'n',v:e=>e.debit?money(e.debit,e.cur):''},{l:'Alacak',c:'n',v:e=>e.credit?money(e.credit,e.cur):''},{l:'Bakiye',c:'n',v:e=>`${money(Math.abs(e.bal),e.cur)} <small>${e.bal>0?'alacak':e.bal<0?'borç':''}</small>`}],led.map(e=>({...e,id:e.docId||''})),{m:{t:1,s:0,a:[2,3]},empty:'Henüz hareket yok.'})}
${docs.filter(d=>d.kind!=='sale'&&d.kind!=='purchase').length?`<h2 class="h2">Teklif, sipariş ve irsaliyeler</h2>`+tbl([{l:'Belge',v:d=>`${esc(KIND[d.kind].t)} <b>${esc(d.no)}</b>`},{l:'Tarih',v:d=>dmy(d.date)},{l:'Tutar',c:'n',v:d=>d.kind==='dispatch'?'—':money(calc(d).total,d.currency)},{l:'Durum',v:d=>stChip(d.status,KIND[d.kind].st)}],docs.filter(d=>d.kind!=='sale'&&d.kind!=='purchase'),{act:'openDoc'}):''}`}}}
ACT.newDocFor=v=>{const[kind,cid]=v.split('|'),c=conById(cid),d=blankDoc(kind);if(c){d.contactId=c.id;d.buyer={...blankParty(),...Object.fromEntries(PARTY.map(([k])=>[k,c[k]||'']))};if(c.currency&&kind!=='dispatch')d.currency=c.currency;if(kind==='sale')d.dueDate=addDays(d.date,num(c.payDays||S.payDays))}openEditor(d)};
ACT.txnFor=v=>{const[k,cid]=v.split('|');const c=conById(cid);openTxnForm(k,{contactId:cid,currency:(c&&c.currency)||'TRY'})};
ACT.stmtFor=id=>{Q.stContact=id;go('statement')};

/* ===== Kasa ve bankalar ===== */
const ATYPE={cash:'Kasa',bank:'Banka hesabı'};
function openAccountForm(a){const isNew=!a,d=a||{type:'cash',currency:'TRY',openingDate:today(),print:true,holder:S.company.name};
  openForm({col:'accounts',title:isNew?'Yeni kasa / banka hesabı':'Hesabı düzenle',fields:[{k:'type',l:'Hesap türü',t:'select',o:Object.entries(ATYPE),blank:false},{k:'name',l:'Hesap adı',req:1,ph:'ör. Merkez Kasa TL, Ziraat TL'},{k:'currency',l:'Para birimi',t:'currency'},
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
        tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Tür',v:t=>`${esc(TXK[t.kind]||t.kind)}${t.kind==='emppay'?' · '+esc(EMPPAY[t.payType]||''):''}`},{l:'Hesap',v:t=>esc(accName(t.accountId))+(t.kind==='transfer'?' → '+esc(accName(t.toAccountId)):'')},{l:'Cari / açıklama',v:t=>esc(t.contactId?conName(t.contactId):t.empName||t.category||'')+(t.desc?`<small class="sub">${esc(t.desc)}</small>`:'')},{l:'Tutar',c:'n',v:t=>{const out=['out','expense','emppay','transfer'].includes(t.kind);return`<span class="${out?'neg':'pos'}">${out?'−':'+'}${money(num(t.amount),t.currency)}</span>`}}],list,{act:'editTxn',m:{t:3,s:1,a:4},empty:'Henüz para hareketi yok.'})}}}
function pageAccount(){const a=accById(routeArg);if(!a)return{head:'<p class="empty">Hesap bulunamadı.</p>',body:()=>''};
  return{title:a.name,head:head(`${ATYPE[a.type]||''} · ${esc(a.currency)}${a.iban?' · IBAN '+esc(a.iban):''}`,[canEdit('cash')?btn('Düzenle','editAccount',a.id):'',canEdit('cash')?btn('+ Tahsilat','txnAcc','in|'+a.id,'pri'):'',canEdit('cash')?btn('+ Ödeme','txnAcc','out|'+a.id):'',btn(I.print+' Yazdır','printAccount',a.id,'ghost')].join('')),
    body:()=>{const T=D(),led=(T.AL[a.id]||[]).slice().reverse();return kpis([['Güncel bakiye',money(T.AB[a.id]||0,a.currency),'',(T.AB[a.id]||0)<0?'warn':'acc'],['Hareket sayısı',String(led.length)]])+
      tbl([{l:'Tarih',v:e=>dmy(e.date)},{l:'Açıklama',v:e=>esc(e.desc)},{l:'Giriş',c:'n',v:e=>e.amt>0?money(e.amt,a.currency):''},{l:'Çıkış',c:'n',v:e=>e.amt<0?money(-e.amt,a.currency):''},{l:'Bakiye',c:'n',v:e=>money(e.bal,a.currency)}],led.map(e=>({...e,id:e.ref||''})),{act:'editTxnOrChq',m:{t:1,s:0,a:[2,3]},empty:'Bu hesapta hareket yok.'})}}}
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
  openForm({col:'txns',title:(existing?'':'Yeni ')+TXK[kind].toLocaleLowerCase('tr').replace(/^./,x=>x.toLocaleUpperCase('tr')),fields:F,data:d,saveLabel:ed?'Kaydet':'Kapat',
    onChange:(v,k,set)=>{if(kind==='in'&&(k==='method'||k==='accountId')&&v.method==='pos'){const a=accById(v.accountId);if(a&&a.posRate&&!v.posRate)set('posRate',a.posRate)}if(kind==='in'&&(k==='amount'||k==='posRate'||k==='method')&&v.method==='pos')set('commission',num(v.posRate)?String(r2(num(v.amount)*num(v.posRate)/100)).replace('.',','):'')},
    onSave:v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';if(kind==='transfer'&&v.accountId===v.toAccountId)return'Çıkan ve giren hesap aynı olamaz.';
      const rec=stamp({...v,id:v.id||uid(),kind,currency:curOf(v)});if(kind!=='in'||v.method!=='pos'){delete rec.commission;delete rec.posRate}if(kind!=='transfer'){delete rec.toAccountId;delete rec.amountTo}delete rec.cinfo;putDoc('txns',rec);toast(TXK[kind]+' kaydedildi')},
    onDelete:existing&&ed?v=>{if(delDoc('txns',v.id))toast('Silindi')}:null})}

/* ===== Çek ve senetler ===== */
function openChqForm(q,dir){const isNew=!q,ed=canEdit('cash'),d=q||{dir:dir||'in',type:'cek',currency:'TRY',issueDate:today(),dueDate:addDays(today(),30),status:dir==='out'?'verildi':'portfoy'};
  openForm({col:'cheques',title:isNew?(d.dir==='in'?'Alınan çek / senet':'Verilen çek / senet'):`${d.dir==='in'?'Alınan':'Verilen'} ${d.type==='senet'?'senet':'çek'} — ${d.no||''}`,fields:[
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
        tbl([{l:'Tür',v:q=>`${q.dir==='in'?'Alınan':'Verilen'} ${q.type==='senet'?'senet':'çek'}<small class="sub">${esc(q.no||'')}</small>`},{l:'Cari',v:q=>esc(conName(q.contactId))},{l:'Banka',v:q=>esc(q.bank||'—')},{l:'Vade',v:q=>{const n=daysBetween(td,q.dueDate);return`<span class="${isOpen(q)&&n<0?'late':''}">${dmy(q.dueDate)}</span><small class="sub">${isOpen(q)?(n<0?-n+' gün geçti':n===0?'bugün':n+' gün kaldı'):''}</small>`}},{l:'Tutar',c:'n',v:q=>money(num(q.amount),q.currency)},{l:'Durum',v:q=>stChip(q.status,q.dir==='in'?CHQ_IN:CHQ_OUT,{portfoy:'sent',verildi:'sent',tahsil:'ok',odendi:'ok',ciro:'ok',karsiliksiz:'cancel',iade:''}[q.status])}],list,{act:'editChq',m:{t:1,s:0,a:4,b:5},empty:'Kayıtlı çek veya senet yok.'})}}}

/* ===== Harcama ve fişler ===== */
function openExpenseForm(t,x){x=x||{};const isNew=!t,ed=canEdit('purchases')||canEdit('cash');let d;
  if(t)d={...t,paid:t.accountId?'paid':'unpaid'};else if(x.scan)d=expenseFromScan(x.scan);else d={date:today(),category:S.expenseCats[0],vatRate:'20',paid:'paid',currency:'TRY'};
  if(!d.accountId&&d.paid==='paid'){const a=ACCS.find(a=>!a.archived&&a.type==='cash')||ACCS[0];d.accountId=a?a.id:''}
  let pend=x.scan&&x.scan.file?[x.scan.file]:[];pendView=pend;
  const top=()=>scanTop(x.scan,d,pend.length?pend:null)+(ed?`<div class="row" style="margin:-2px 0 10px">${pend.length||(d.fileIds||[]).length?'':`<button type="button" class="btn sm" id="xAtt">${I.cam} Fiş görseli ekle ve oku</button>`}</div>`:'');
  const title=isNew?(x.scan?`Fişten harcama${x.count>1?` (${x.idx+1}/${x.count})`:''}`:'Yeni harcama / fiş'):'Harcamayı düzenle';
  let saved=false;
  openForm({col:'txns',title,wide:!!(x.scan||(d.fileIds||[]).length),top:`<div id="xTop">${top()}</div>`,fields:[{k:'date',l:'Tarih',t:'date',req:1},{k:'category',l:'Gider türü',t:'select',o:()=>S.expenseCats.map(c=>[c,c]),blank:false},{k:'merchant',l:'Firma / satıcı',ph:'ör. OPET, Migros'},{k:'taxNo',l:'Satıcının vergi no',ph:'isteğe bağlı'},{k:'desc',l:'Açıklama',full:1,ph:'ör. Aralık ayı ofis kirası'},
    {k:'amount',l:'Tutar (KDV dahil)',t:'num',req:1},{k:'vatRate',l:'KDV oranı',t:'select',o:VATS.map(v=>[String(v),'%'+v]),blank:false},{k:'vatAmount',l:'KDV tutarı (indirilecek)',t:'num'},{k:'no',l:'Fiş / belge no'},
    {k:'paid',l:'Ödeme durumu',t:'select',o:[['paid','Ödendi (kasa / banka)'],['unpaid','Ödenmedi (tedarikçiye borç)']],blank:false},{k:'accountId',l:'Ödendiği hesap',t:'account',show:v=>v.paid==='paid'},{k:'contactId',l:'Tedarikçi',t:'contact',f:'supplier',show:v=>v.paid==='unpaid'},{k:'dueDate',l:'Son ödeme tarihi',t:'date',show:v=>v.paid==='unpaid'},{k:'currency',l:'Para birimi',t:'currency',show:v=>v.paid==='unpaid'}],data:d,saveLabel:ed?(x.count>1&&x.idx<x.count-1?'Kaydet, sonrakine geç':'Kaydet'):'Kapat',
    onChange:(v,k,set)=>{if(k==='amount'||k==='vatRate'){const r=num(v.vatRate),a=num(v.amount);set('vatAmount',a&&r?String(r2(a*r/(100+r))).replace('.',','):'0')}},
    onSave:async v=>{if(!ed)return;if(num(v.amount)<=0)return'Tutar sıfırdan büyük olmalı.';if(v.paid==='paid'&&!v.accountId)return'Ödendiği hesabı seçin.';if(v.paid==='unpaid'&&!v.contactId)return'Borçlu olduğunuz tedarikçiyi seçin.';
      const rec=stamp({...v,id:v.id||uid(),kind:'expense'});if(pend.length){rec.pendingFiles=pend;await flushPending(rec)}if(d.items&&!rec.items)rec.items=d.items;if(v.paid==='paid'){rec.currency=(accById(v.accountId)||{}).currency||'TRY';rec.contactId='';delete rec.dueDate}else rec.accountId='';delete rec.paid;putDoc('txns',rec);saved=true;toast('Harcama kaydedildi')},
    onClose:async()=>{pendView=null;if(!x.done)return;const left=x.count-x.idx-1;if(saved||!left)return x.done('next');x.done(await ask(`Bu fiş kaydedilmedi. Kalan ${left} fiş okunmaya devam edilsin mi?`,'Devam et')?'next':'stop')},
    onDelete:!isNew&&ed?v=>{if(delDoc('txns',v.id))toast('Silindi')}:null});
  const bindAtt=()=>{const b=$('#xAtt');if(b)b.onclick=()=>pick('#galFile',async fl=>{const f=fl[0];scanOv(true,'Fiş okunuyor',f.name,0);let r;try{r=await readReceiptFile(f,(tt,p)=>scanOv(true,null,tt,p))}catch(e){toast(e.message||String(e),'err');return}finally{scanOv(false)}
    pend=r.file?[r.file]:[];pendView=pend;const f2_=expenseFromScan(r);for(const k of['date','merchant','taxNo','no','amount','vatRate','vatAmount'])if(f2_[k]&&!String(($(`#modal [data-k="${k}"]`)||{}).value||'').trim()){const el=$(`#modal [data-k="${k}"]`);if(el){el.value=f2_[k];el.dispatchEvent(new Event('change',{bubbles:true}))}}
    d.items=f2_.items;x.scan=r;$('#xTop').innerHTML=top();bindAtt()})};bindAtt()}
ACT.newExpense=()=>openExpenseForm();ACT.quickExp=()=>matchMedia('(max-width:980px)').matches?ACT.scanReceipt():ACT.newExpense();
function expList(){return TX.filter(t=>t.kind==='expense'&&inPeriod(t.date,'ep')&&(!Q.ec||t.category===Q.ec)&&qmatch('eq',t.desc,t.category,t.no,t.merchant,conName(t.contactId))).sort((a,b)=>(b.date||'').localeCompare(a.date||''))}
function pageExpenses(){const ed=canEdit('purchases')||canEdit('cash');if(!Q.ep)Q.ep=monthKey()+'|'+monthKey();
  return{head:head('Kira, elektrik, yakıt, yemek gibi genel giderler ve fişler. Fişin fotoğrafını çekin ya da PDF’ini yükleyin; tarih, tutar ve KDV otomatik okunur.',(ed?`<button class="btn pri" data-act="scanReceipt">${I.cam} Fiş fotoğrafı çek</button><button class="btn" data-act="pickReceipts">${I.img} Fiş / PDF yükle</button>`+btn('+ Elle gir','newExpense'):'')+`<button class="btn" data-act="receiptsPdf">${I.pdf} Fişleri PDF indir</button>`,selFilter('ep',periodOpts(),'Tüm tarihler')+selFilter('ec',S.expenseCats.map(c=>[c,c]),'Tüm gider türleri')+search('eq','Firma, açıklama veya fiş no ara…'))+(ed?`<div class="drop" data-drop="rcp">${I.scan}<p>Fiş fotoğraflarını veya e-Arşiv PDF’lerini buraya sürükleyin. Birden fazla dosya seçebilirsiniz; her biri sırayla okunup onayınıza sunulur.</p></div>`:''),
    body:()=>{const list=expList();
      const by={};let tot=0,vat=0;for(const t of list){const f=rate(t.currency);by[t.category]=(by[t.category]||0)+num(t.amount)*f;tot+=num(t.amount)*f;vat+=num(t.vatAmount)*f}const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);const nf=list.filter(t=>(t.fileIds||[]).length).length;
      return kpis([['Toplam harcama',money(tot),`${list.length} kayıt · ${nf} fiş görseli`],['İndirilecek KDV',money(vat)],...top.map(([c,v])=>[c,money(v)])])+
        tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Firma / gider türü',v:t=>`<b>${esc(t.merchant||t.category)}</b>${(t.fileIds||[]).length?` <span class="clipi" title="Fiş görseli var">${I.clip}</span>`:''}<small class="sub">${esc(t.merchant?t.category+(t.desc?' · '+t.desc:''):t.desc||'')}</small>`},{l:'Ödeme',v:t=>t.accountId?esc(accName(t.accountId)):`<span class="late">Ödenmedi</span> · ${esc(conName(t.contactId))}`},{l:'KDV',c:'n',v:t=>money(num(t.vatAmount),t.currency)},{l:'Tutar',c:'n',v:t=>money(num(t.amount),t.currency)}],list,{act:'editTxn',m:{t:1,a:4},empty:'Bu dönemde harcama yok. Fiş fotoğrafı çekerek veya PDF yükleyerek başlayın.'})}}}

/* ===== Çalışanlar ===== */
function openEmployeeForm(e){const isNew=!e,ed=canEdit('staff');openForm({col:'employees',title:isNew?'Yeni çalışan':'Çalışanı düzenle',fields:[{k:'name',l:'Ad Soyad',req:1},{k:'position',l:'Görevi'},{k:'tckn',l:'T.C. kimlik no'},{k:'phone',l:'Telefon'},{k:'email',l:'E-posta'},{k:'iban',l:'IBAN'},{k:'startDate',l:'İşe giriş tarihi',t:'date'},{k:'salary',l:'Net maaş (TL)',t:'num'},{k:'active',l:'Çalışıyor',t:'check'},{k:'notes',l:'Notlar',t:'area',full:1,rows:2}],data:e||{active:true,startDate:today()},saveLabel:ed?'Kaydet':'Kapat',
  onSave:v=>{if(!ed)return;const rec=stamp({...v,id:v.id||uid()});putDoc('employees',rec);toast('Çalışan kaydedildi');refreshBody()},
  onDelete:!isNew&&isAdmin()?v=>{delDoc('employees',v.id);refreshBody()}:null})}
ACT.newEmployee=()=>openEmployeeForm();ACT.editEmployee=id=>openEmployeeForm(empById(id));
function openEmpTxnForm(kind,t){const isNew=!t||!t.id,ed=canEdit('staff');const d=t&&t.id?clone(t):{date:today(),payType:'maas',...(t||{})};if(kind==='emppay'&&!d.accountId){const a=ACCS.find(a=>!a.archived&&a.currency==='TRY');d.accountId=a?a.id:''}
  const F=kind==='salary'?[{k:'date',l:'Tahakkuk tarihi',t:'date',req:1},{k:'employeeId',l:'Çalışan',t:'employee',req:1},{k:'period',l:'Dönem',ph:'ör. Aralık 2026'},{k:'amount',l:'Net maaş tutarı',t:'num',req:1},{k:'desc',l:'Açıklama',full:1}]
   :[{k:'date',l:'Tarih',t:'date',req:1},{k:'employeeId',l:'Çalışan',t:'employee',req:1},{k:'payType',l:'Ödeme türü',t:'select',o:Object.entries(EMPPAY),blank:false},{k:'accountId',l:'Ödendiği hesap',t:'account',req:1},{k:'amount',l:'Tutar',t:'num',req:1},{k:'desc',l:'Açıklama',full:1,ph:'Masraf ödemesinde masrafın ne olduğunu yazın'}];
  openForm({col:'txns',title:kind==='salary'?'Maaş tahakkuku':'Personel ödemesi',fields:F,data:d,saveLabel:ed?'Kaydet':'Kapat',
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
        tbl([{l:'Çalışan',v:e=>`<b>${esc(e.name)}</b><small class="sub">${esc(e.position||'')}${e.active===false?' · ayrıldı':''}</small>`},{l:'Net maaş',c:'n',v:e=>num(e.salary)?money(num(e.salary)):'—'},{l:'Bakiye',c:'n',v:e=>{const b=T.EB[e.id]||0;return b>0?`<span class="neg">${money(b)} borç</span>`:b<0?`<span class="pos">${money(-b)} avans</span>`:'0,00'}}],list,{act:'editEmployee',m:{t:0,a:1},empty:'Henüz çalışan eklenmedi.'})+
        `<h2 class="h2">Son tahakkuk ve ödemeler</h2>`+tbl([{l:'Tarih',v:t=>dmy(t.date)},{l:'Çalışan',v:t=>esc(t.empName)},{l:'Tür',v:t=>t.kind==='salary'?'Maaş tahakkuku'+(t.period?' — '+esc(t.period):''):esc(EMPPAY[t.payType]||'')},{l:'Hesap',v:t=>t.accountId?esc(accName(t.accountId)):'—'},{l:'Tutar',c:'n',v:t=>money(num(t.amount),t.currency)}],pay,{act:'editTxn',empty:'Henüz kayıt yok.'})}}}

/* ===== Ürün ve hizmetler ===== */
function openProductForm(p){const isNew=!p,ed=canEdit('stock');const d=p||{kind:'product',unit:'Adet',currency:'TRY',vat:String(S.vat)};
  openForm({col:'products',title:isNew?'Yeni ürün / hizmet':'Ürün / hizmet kartı',wide:true,fields:[{k:'kind',l:'Tür',t:'select',o:[['product','Ürün (stok takipli)'],['service','Hizmet']],blank:false},{k:'code',l:'Kod'},{k:'name',l:'Ad',req:1,full:1},{k:'desc',l:'Belgelerde görünecek açıklama',t:'area',full:1,rows:2,ph:S.bilingual?'Türkçe / English':''},
    {k:'unit',l:'Birim',list:'unitList'},{k:'vat',l:'KDV oranı',t:'vat'},{k:'buyPrice',l:'Alış fiyatı',t:'num'},{k:'sellPrice',l:'Satış fiyatı',t:'num'},{k:'currency',l:'Fiyat para birimi',t:'currency'},{k:'barcode',l:'Barkod'},{k:'critical',l:'Kritik stok seviyesi',t:'num',show:v=>v.kind!=='service'},
    {k:'stockinfo',l:'',t:'info',full:1,show:v=>!!v.id&&v.kind!=='service',html:v=>{const q=D().SQ[v.id]||{};const ks=Object.keys(q);return ks.length?'Depo stokları: '+ks.map(w=>`<b>${esc(whName(w))}</b> ${fq(q[w])}`).join(' · '):'Henüz stok hareketi yok.'}}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onSave:v=>{if(!ed)return;if(v.code&&PRD.some(x=>x.id!==v.id&&x.code===v.code))return'Bu kod başka bir üründe kullanılıyor.';const rec=stamp({...v,id:v.id||uid()});delete rec.stockinfo;putDoc('products',rec);toast('Kaydedildi')},
    onDelete:!isNew&&isAdmin()?v=>{if(D().SL.some(m=>m.pid===v.id)){toast('Bu ürünün stok hareketleri var; silinemez.','err');return}delDoc('products',v.id)}:null})}
ACT.newProduct=()=>openProductForm();ACT.editProduct=id=>openProductForm(prdById(id));
function pageProducts(){const ed=canEdit('stock');
  return{head:head('Satılan ürünlerin ve verilen hizmetlerin alış-satış fiyatları, KDV oranları, barkodları ve stok durumları.',ed?btn('+ Ürün / hizmet','newProduct','','pri'):'',search('pq','Kod, ad veya barkod ara…')+selFilter('pk',[['product','Ürünler'],['service','Hizmetler'],['crit','Kritik stoktakiler']],'Tümü')),
    body:()=>{const list=PRD.filter(p=>qmatch('pq',p.code,p.name,p.barcode,p.desc)&&(!Q.pk||(Q.pk==='crit'?p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical):p.kind===Q.pk))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','tr'));
      return tbl([{l:'Ürün / hizmet',v:p=>`<b>${esc(p.name)}</b><small class="sub">${esc([p.code,p.barcode].filter(Boolean).join(' · '))}</small>`},{l:'Tür',v:p=>p.kind==='service'?'Hizmet':'Ürün'},{l:'Alış',c:'n',v:p=>p.buyPrice?money(num(p.buyPrice),p.currency):'—'},{l:'Satış',c:'n',v:p=>p.sellPrice?money(num(p.sellPrice),p.currency):'—'},{l:'KDV',c:'n',v:p=>'%'+fq(num(p.vat))},{l:'Stok',c:'n',v:p=>{if(p.kind==='service')return'—';const s=stockOf(p.id),cr=num(p.critical)>0&&s<=num(p.critical);return`<span class="${cr||s<0?'late':''}">${fq(s)} ${esc(p.unit||'')}</span>${cr?'<small class="sub late">kritik</small>':''}`}}],list,{act:'editProduct',m:{t:0,a:3},empty:'Henüz ürün veya hizmet kartı yok.'})}}}
/* ===== Stok hareketleri ===== */
function openStockForm(m,kind){const isNew=!m,ed=canEdit('stock');const d=m||{kind:kind||'in',date:today(),warehouseId:'main',qty:'1'};
  openForm({col:'stock',title:{in:'Stok girişi',out:'Stok çıkışı',transfer:'Depolar arası transfer'}[d.kind],fields:[{k:'date',l:'Tarih',t:'date',req:1},{k:'productId',l:'Ürün',t:'product',req:1},{k:'warehouseId',l:d.kind==='transfer'?'Çıkış deposu':'Depo',t:'warehouse',blank:false},{k:'toWarehouseId',l:'Giriş deposu',t:'warehouse',show:()=>d.kind==='transfer',req:d.kind==='transfer'},{k:'qty',l:'Miktar',t:'num',req:1},
    {k:'sinfo',l:'',t:'info',full:1,html:v=>v.productId?`Mevcut stok (${esc(whName(v.warehouseId||'main'))}): <b>${fq(stockOf(v.productId,v.warehouseId||'main'))}</b>`:''},{k:'desc',l:'Açıklama',full:1,ph:d.kind==='out'?'ör. Fire, numune, sayım farkı':'ör. Açılış stoğu, sayım fazlası'}],data:d,saveLabel:ed?'Kaydet':'Kapat',
    onSave:v=>{if(!ed)return;if(num(v.qty)<=0)return'Miktar sıfırdan büyük olmalı.';if(v.kind==='transfer'&&v.warehouseId===v.toWarehouseId)return'Çıkış ve giriş deposu aynı olamaz.';const rec=stamp({...v,id:v.id||uid(),kind:d.kind});delete rec.sinfo;putDoc('stock',rec);toast('Kaydedildi')},
    onDelete:!isNew&&ed?v=>delDoc('stock',v.id):null})}
ACT.stockIn=()=>openStockForm(null,'in');ACT.stockOut=()=>openStockForm(null,'out');ACT.transfer=()=>openStockForm(null,'transfer');
ACT.openMove=id=>{const m=STK.find(x=>x.id===id);if(m)return openStockForm(m);if(DOCS.find(d=>d.id===id))ACT.openDoc(id)};
function pageStockMoves(){const ed=canEdit('stock');
  return{head:head('Depoya giren ve çıkan ürünler. Faturalar ve irsaliyeler stok hareketini otomatik oluşturur; sayım farkı, fire, açılış stoğu gibi durumlar için elle giriş/çıkış yapın.',ed?btn('+ Stok girişi','stockIn','','pri')+btn('+ Stok çıkışı','stockOut'):'',selFilter('sp_',PRD.filter(p=>p.kind!=='service').map(p=>[p.id,p.name]),'Tüm ürünler')+selFilter('sw',whOpts(),'Tüm depolar')+selFilter('sper',periodOpts(),'Tüm tarihler')),
    body:()=>{const T=D(),list=T.SL.filter(m=>(!Q.sp_||m.pid===Q.sp_)&&(!Q.sw||m.wh===Q.sw)&&inPeriod(m.date,'sper'));const crit=PRD.filter(p=>p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical));
      return(crit.length?`<div class="alert">Kritik stok seviyesinde ${crit.length} ürün var: ${crit.slice(0,6).map(p=>`<b>${esc(p.name)}</b> (${fq(stockOf(p.id))})`).join(', ')}${crit.length>6?'…':''}</div>`:'')+
        tbl([{l:'Tarih',v:m=>dmy(m.date)},{l:'Ürün',v:m=>esc((prdById(m.pid)||{}).name||'—')},{l:'Depo',v:m=>esc(whName(m.wh))},{l:'Açıklama',v:m=>esc(m.desc)},{l:'Miktar',c:'n',v:m=>`<span class="${m.qty<0?'neg':'pos'}">${m.qty>0?'+':''}${fq(m.qty)} ${esc((prdById(m.pid)||{}).unit||'')}</span>`}],list.slice(0,500).map(m=>({...m,id:m.ref})),{act:'openMove',m:{t:1,s:3,a:4},empty:'Stok hareketi yok.'})}}}
/* ===== Depolar ===== */
function openWhForm(w){const isNew=!w,ed=canEdit('stock');openForm({col:'warehouses',title:isNew?'Yeni depo / şube':'Depoyu düzenle',fields:[{k:'name',l:'Depo / şube adı',req:1},{k:'address',l:'Adres',full:1}],data:w||{},saveLabel:ed?'Kaydet':'Kapat',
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
<section class="card"><h3>Döviz kurları <small>TL karşılıkları için</small></h3>${scheck('fxAuto','Kurları TCMB’den otomatik al (önerilen)')}<div id="fxLive">${fxLiveHTML()}</div><div class="g3" style="margin-top:10px" ${SD.fxAuto!==false?'hidden':''}>${sf('fx.USD','1 USD = ? TL',{num:1})}${sf('fx.EUR','1 EUR = ? TL',{num:1})}${sf('fx.GBP','1 GBP = ? TL',{num:1})}${sf('fx.date','Kur tarihi',{date:1})}</div><p class="hint">${SD.fxAuto!==false?'TCMB’nin günlük döviz satış kuru kullanılır; uygulama açıkken kendiliğinden yenilenir. İnternet yoksa en son alınan kur kullanılır.':'Elle girdiğiniz kurlar kullanılır.'} Belgede ayrıca kur girilmişse belgedeki kur geçerlidir.</p></section>
<section class="card"><h3>Teknik servis</h3><div class="g2">${sf('svcRate','Saatlik işçilik ücreti (TL, KDV hariç)',{num:1,ph:'ör. 1500'})}${sf('prefix.service','Servis raporu ön eki')}${sf('svcNote','Servis raporu varsayılan notu',{area:1,full:1,rows:2})}</div></section>
<section class="card"><h3>Belge numaraları ve varsayılanlar</h3><div class="g3">${sf('prefix.quote','Teklif ön eki')}${sf('prefix.order','Sipariş ön eki')}${sf('prefix.sale','Satış faturası ön eki')}${sf('prefix.dispatch','İrsaliye ön eki')}${sf('startNo','Bu yıl başlangıç sıra no',{num:1})}${sf('validDays','Teklif geçerliliği (gün)',{num:1})}${sf('payDays','Varsayılan vade (gün)',{num:1})}${sf('salaryDay','Maaş ödeme günü (ayın kaçı)',{num:1})}<label class="fld"><span>Varsayılan para birimi</span><select data-s="currency">${CURS.map(x=>`<option${x===s.currency?' selected':''}>${x}</option>`).join('')}</select></label><label class="fld"><span>Varsayılan KDV</span><select data-s="vat">${VATS.map(x=>`<option value="${x}"${num(s.vat)===x?' selected':''}>%${x}</option>`).join('')}</select></label></div></section>
<section class="card"><h3>Varsayılan ödeme ve teslimat koşulları</h3><div class="g2">${COND.map(([k,tr,en])=>sf('cond.'+k,`${tr} · ${en}`,{list:k==='delivery'?'incoList':'',full:k==='paymentTerm'})).join('')}${sf('notes','Teklif varsayılan notu',{area:1,full:1})}</div></section>
<section class="card"><h3>Proforma şartları ve koşulları</h3><div id="termRows">${(s.terms||[]).map((t,i)=>`<div class="trow" data-ti="${i}"><b>${i+1}.</b><label class="fld"><span>Türkçe</span><textarea data-tk="tr" rows="2">${esc(t.tr)}</textarea></label><label class="fld"><span>English</span><textarea data-tk="en" rows="2">${esc(t.en)}</textarea></label><button type="button" class="btn icon" data-act="delTerm" data-id="${i}" aria-label="Maddeyi sil">${I.del}</button></div>`).join('')}</div><button type="button" class="btn sm" data-act="addTerm" style="margin-top:10px">+ Madde ekle</button></section>
<section class="card"><h3>Gider türleri</h3><label class="fld"><span>Her satıra bir gider türü</span><textarea data-s="expenseCatsText" rows="5">${esc((s.expenseCats||[]).join('\n'))}</textarea></label></section></fieldset>
${isAdmin()?`<section class="card"><h3>Yedekleme ve veri güvenliği</h3><p class="hint" style="margin:0 0 12px">Otomatik yedek, dönem kilidi, silinenler kutusu ve işlem geçmişi “Veri güvenliği” bölümünde. Eski proforma uygulamasından aldığınız yedeği de oradan yükleyebilirsiniz.</p><div class="row"><button type="button" class="btn" data-go="safety">Veri güvenliğini aç</button><button type="button" class="btn ghost" data-act="expJson">Yedeği indir</button></div></section>`:''}`}
function tplPreview(){const o=S;S=withDefaults(clone(SD));const d=blankDoc('sale');d.no='SF-2026-0001';d.buyer.name='ÖRNEK MÜŞTERİ A.Ş.';d.items=[{...blankItem(),code:'MW-001',desc:'Örnek ürün',qty:'2',price:'1500'}];const h=docHTML(d);S=o;return`<div class="tplwrap"><div class="tplsc">${h}</div></div><p class="hint">Küçük önizleme — örnek veriyle. Ayarları kaydedince tüm belgelere uygulanır.</p>`}
const pgx=$('#page');
pgx.addEventListener('input',onSet);pgx.addEventListener('change',onSet);
function onSet(e){const t=e.target;if((route!=='company'&&route!=='edoc')||!SD||!t.closest('#pbody'))return;
  if(t.dataset.s){const v=t.type==='checkbox'?t.checked:t.value;if(t.dataset.s==='expenseCatsText'){SD.expenseCats=v.split('\n').map(x=>x.trim()).filter(Boolean)}else{const ks=t.dataset.s.split('.');let o=SD;for(const x of ks.slice(0,-1))o=o[x]=o[x]||{};o[ks[ks.length-1]]=v}}
  else if(t.dataset.tk){SD.terms[+t.closest('[data-ti]').dataset.ti][t.dataset.tk]=t.value}else return;sDirty=true;
  if(t.dataset.s==='fxAuto'){const g=t.closest('.card').querySelector('.g3');if(g)g.hidden=t.checked}
  if(['accent','bilingual','invoiceNote','showIdNo'].some(k=>t.dataset.s===k)||String(t.dataset.s||'').startsWith('company.')){const p=$('.tplprev');if(p)p.innerHTML=tplPreview()}}
ACT.setAccent=c=>{SD.accent=c;sDirty=true;const i=$('[data-s="accent"]');if(i)i.value=c;const p=$('.tplprev');if(p)p.innerHTML=tplPreview()};
ACT.addTerm=()=>{SD.terms.push({tr:'',en:''});sDirty=true;refreshBody()};ACT.delTerm=i=>{SD.terms.splice(+i,1);sDirty=true;refreshBody()};
ACT.upImg=k=>{const f=$('#imgFile');f.dataset.k=k;f.click()};ACT.delImg=k=>{SD[k]='';sDirty=true;refreshBody()};
$('#imgFile').addEventListener('change',async e=>{const f=e.target.files[0],k=e.target.dataset.k;e.target.value='';if(!f||!SD)return;
  try{const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    let w=im.naturalWidth,h=im.naturalHeight;const s=Math.min(1,900/w);w=Math.round(w*s);h=Math.round(h*s);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);let out=c.toDataURL('image/png');
    if(out.length>600000){const c2=document.createElement('canvas');c2.width=Math.round(w*.6);c2.height=Math.round(h*.6);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);out=c2.toDataURL('image/png')}
    SD[k]=out;sDirty=true;refreshBody();toast('Görsel eklendi; “Ayarları kaydet”e basmayı unutmayın.')}catch(er){toast('Görsel okunamadı.','err')}});
function saveSettings(){if(!SD||!canEdit('settings'))return;const n=withDefaults(clone(SD));n.startNo=Math.max(1,Math.floor(num(n.startNo))||1);n.validDays=num(n.validDays);n.payDays=num(n.payDays);n.vat=num(n.vat);n.stampImg=safeImg(n.stampImg);n.logoImg=safeImg(n.logoImg);n.accent=safeColor(n.accent);delete n.expenseCatsText;n.lockDate=S.lockDate||'';
  const old=S;S=n;invalidate();putSettings(old);sDirty=false;SD=clone(S);toast('Ayarlar kaydedildi');renderNav();if(route==='company')refreshBody();else if(route==='edoc')refreshBody()}
ACT.expJson=async()=>{try{const w=await saveFile(`MaxWell-Yedek-${today()}.json`,backupJSON(),'application/json');savedToast('Yedek',w)}catch(er){toast('Yedek alınamadı: '+(er.message||er),'err')}};
ACT.impJson=()=>$('#importFile').click();
$('#importFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(er){toast('Dosya okunamadı: geçerli bir yedek değil.','err');return}
  if(!d||d.app!=='maxwell-proforma'){toast('Bu dosya bir MaxWell yedeği değil.','err');return}
  const sets={accounts:d.accounts||[],contacts:d.contacts||[],products:d.products||[],warehouses:d.warehouses||[],docs:d.docs||[],txns:d.txns||[],cheques:d.cheques||[],stock:d.stock||[],employees:d.employees||[]};
  if(Array.isArray(d.customers))for(const c of d.customers)sets.contacts.push({...c,type:'customer',currency:'TRY'});
  if(Array.isArray(d.proformas))for(const p of d.proformas){const{buyerName,total,...rest}=p;sets.docs.push({...rest,kind:'quote',status:({draft:'draft',sent:'sent',ok:'ok',cancel:'cancel'})[p.status]||'draft'})}
  if(!d.version||d.version<3)sets.products=sets.products.map(p=>p.name?p:{...p,kind:'product',name:String(p.desc||p.code||'Ürün').split('\n')[0].slice(0,80),sellPrice:p.price,currency:p.currency||'TRY'});
  if(d.settings&&Array.isArray(d.settings.banks))for(const b of d.settings.banks)sets.accounts.push({id:b.id||uid(),type:'bank',name:(b.bank||'Banka')+' '+(b.currency||''),bankName:b.bank,branch:b.branch,holder:b.holder,currency:b.currency||'TRY',iban:b.iban,swift:b.swift,print:true,opening:'0'});
  const n=Object.values(sets).reduce((s,a)=>s+a.length,0);if(!await ask(`Yedekten toplam ${n} kayıt yüklenecek; şirket ayarları yedektekiyle değiştirilecek. Aynı kayıtların üzerine yazılır. Devam edilsin mi?`,'Geri yükle'))return;
  if(d.settings){const keep={stampImg:S.stampImg,logoImg:S.logoImg,lockDate:S.lockDate||''},old=S;S=withDefaults(d.settings);delete S.banks;if(!S.stampImg)S.stampImg=keep.stampImg;if(!S.logoImg)S.logoImg=keep.logoImg;S.lockDate=keep.lockDate;putSettings(old)}
  let skip=0,done=0;for(const col in sets)for(const r of sets[col]){if(!r||!r.id)continue;if(col==='employees'&&!canEdit('staff'))continue;if(lockHit(col,arrOf(col).find(x=>x.id===r.id),r)){skip++;continue}
    const ex=arrOf(col).find(x=>x.id===r.id);if(ex&&JSON.stringify(ex)===JSON.stringify(r))continue;putDoc(col,r,{act:'restore'});done++}
  auditNow('restore','settings',`Yedekten geri yükleme: ${done} kayıt${skip?`, kilitli dönemdeki ${skip} kayıt atlandı`:''}`);
  sDirty=false;SD=clone(S);toast(`Yedek yüklendi: ${done} kayıt${skip?` (kilitli dönemdeki ${skip} kayıt atlandı)`:''}`);refreshBody()});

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
const PRESETS={sales:{dash:'view',sales:'edit',service:'edit',stock:'view',cash:'view'},tech:{dash:'view',service:'edit',stock:'view',sales:'view'},acc:{dash:'view',sales:'edit',service:'view',purchases:'edit',staff:'none',cash:'edit',stock:'view',reports:'view'},stock:{stock:'edit',sales:'view'},view:{dash:'view',sales:'view',service:'view',purchases:'view',cash:'view',stock:'view',reports:'view'}};
function permGrid(p,dis){return`<table class="lt slim perm"><thead><tr><th>Bölüm</th><th>Göremez</th><th>Görür</th><th>Düzenler</th></tr></thead><tbody>${MODS.map(([m,l])=>`<tr><td>${l}</td>${['none','view','edit'].map(v=>`<td><input type="radio" name="pm_${m}" value="${v}" data-pm="${m}"${(p[m]||'none')===v?' checked':''}${dis?' disabled':''} aria-label="${l} ${v}"></td>`).join('')}</tr>`).join('')}</tbody></table>`}
function pageUsers(){return{head:head(`Uygulamaya giriş yapabilecek kişiler ve hangi bölümleri görebilecekleri. Şifreler ${EXP_DAYS} günde bir değiştirilmek zorundadır.`,btn('+ Yeni kullanıcı','uNew','','pri')),body:usersBody}}
function usersBody(){if(!isAdmin())return'';const list=US.slice().sort((a,b)=>(a.name||a.username||'').localeCompare(b.name||b.username||'','tr'));const sel=uSel&&uSel!=='new'?US.find(x=>x.uid===uSel):null;
  const form=uSel==='new'?`<h3>Yeni kullanıcı</h3><div class="g2"><label class="fld full"><span>Ad Soyad</span><input type="text" id="unName"></label><label class="fld"><span>Kullanıcı adı veya e-posta</span><input type="text" id="unUser" autocapitalize="none" spellcheck="false" placeholder="ör. ahmet"></label><label class="fld"><span>Rol</span><select id="unRole"><option value="user">Kullanıcı (yetkiye göre)</option><option value="admin">Yönetici (her şey)</option></select></label><label class="fld full"><span>Geçici şifre</span><input type="text" id="unPw" value="${genPw()}" spellcheck="false"></label></div><h3 style="margin-top:14px">Yetkiler <small>Hazır: ${Object.entries({sales:'Satış',tech:'Teknisyen',acc:'Muhasebe',stock:'Depo',view:'Yalnızca görüntüleme'}).map(([k,l])=>`<button type="button" class="lnk" data-act="preset" data-id="${k}">${l}</button>`).join(' · ')}</small></h3><div id="permBox">${permGrid(PRESETS.sales)}</div><div class="row" style="margin-top:12px"><button class="btn pri" data-act="uCreate">Kullanıcıyı oluştur</button><button class="btn ghost" data-act="uCancel">Vazgeç</button></div>${lastCred?`<div class="cred">Oluşturuldu. Kullanıcıya iletin:<br>Kullanıcı adı: <code>${esc(lastCred.u)}</code><br>Geçici şifre: <code>${esc(lastCred.p)}</code></div>`:''}`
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
    lastCred={u,p:pw};auditNow('user','users',`Yeni kullanıcı: ${name} (${u}) · ${role==='admin'?'Yönetici':'Kullanıcı'}`,[],nid);toast(`${name} oluşturuldu`);refreshBody()}catch(er){toast(fbErr(er),'err');unbusy(b)}};
ACT.uSave=()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;const role=$('#ueRole').value,active=$('#ueActive').checked,name=$('#ueName').value.trim()||sel.username,perms=readPerms();
  const admins=US.filter(x=>x.role==='admin'&&x.active!==false);if(sel.role==='admin'&&(role!=='admin'||!active)&&admins.length<=1){toast('En az bir aktif yönetici kalmalı.','err');return}
  if(sel.uid===meUid&&!active){toast('Kendi hesabınızı pasif yapamazsınız.','err');return}
  const ch=[];if((sel.name||'')!==name)ch.push({f:'Ad',a:sel.name||'',b:name});if((sel.role||'user')!==role)ch.push({f:'Rol',a:sel.role==='admin'?'Yönetici':'Kullanıcı',b:role==='admin'?'Yönetici':'Kullanıcı'});if((sel.active!==false)!==active)ch.push({f:'Durum',a:sel.active!==false?'Aktif':'Pasif',b:active?'Aktif':'Pasif'});
  for(const[mk,ml]of MODS){const a=(sel.perms||{})[mk]||'none',b=perms[mk]||'none';if(a!==b)ch.push({f:'Yetki: '+ml,a:{none:'Göremez',view:'Görür',edit:'Düzenler'}[a],b:{none:'Göremez',view:'Görür',edit:'Düzenler'}[b]})}
  fs.doc('users/'+sel.uid).update({name,role,active,perms}).then(()=>{if(ch.length)auditNow('user','users',`Kullanıcı: ${name}`,ch.slice(0,14),sel.uid);toast('Kullanıcı güncellendi')}).catch(er=>toast(fbErr(er),'err'))};
ACT.uForce=async()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;if(!await ask(`${sel.name||sel.username} bir sonraki girişinde (veya uygulamayı açtığında) şifresini değiştirmek zorunda kalacak. Devam edilsin mi?`,'Zorunlu kıl'))return;fs.doc('users/'+sel.uid).update({mustChange:true}).then(()=>toast('Şifre değişikliği zorunlu kılındı')).catch(er=>toast(fbErr(er),'err'))};
ACT.uReset=async()=>{const sel=US.find(x=>x.uid===uSel);if(!sel)return;try{await auth.sendPasswordResetEmail(sel.username);toast(`Sıfırlama bağlantısı ${sel.username} adresine gönderildi`)}catch(er){toast(fbErr(er),'err')}};

/* ===== Belge okuma: e-Fatura PDF / XML / HTML ve fiş metni ayrıştırıcıları (saf fonksiyonlar) ===== */
const SC={};
SC.trU=s=>String(s||'').toLocaleUpperCase('tr');
SC.norm=s=>SC.trU(s).replace(/\s+/g,' ').trim();
SC.digits=s=>String(s||'').replace(/\D/g,'');
// "1.234,56" / "1,234.56" / "1234,5" / "*12,90" → sayı
SC.amt=s=>{if(s==null)return NaN;let t=String(s).replace(/[^\d.,-]/g,'');if(!/\d/.test(t))return NaN;const neg=/^-/.test(t);t=t.replace(/-/g,'');
  const nc=(t.match(/,/g)||[]).length,nd=(t.match(/\./g)||[]).length;
  if(nc&&nd){const dc=t.lastIndexOf(',')>t.lastIndexOf('.')?',':'.';t=dc===','?t.replace(/\./g,'').replace(',','.'):t.replace(/,/g,'')}
  else if(nc){t=nc>1?t.replace(/,/g,''):t.replace(',','.')}
  else if(nd){t=nd>1||/\.\d{3}$/.test(t)?t.replace(/\./g,''):t}
  const v=parseFloat(t);return neg?-v:v};
SC.AMT_RE=/-?\d{1,3}(?:[.\s]\d{3})*,\d{2,4}|-?\d+,\d{2,4}|-?\d{1,3}(?:,\d{3})*\.\d{2}(?!\d)/g;
SC.amts=s=>(String(s||'').match(SC.AMT_RE)||[]).map(SC.amt).filter(v=>!isNaN(v));
SC.lastAmt=s=>{const a=SC.amts(s);return a.length?a[a.length-1]:NaN};
SC.date=s=>{const m=String(s||'').match(/\b(\d{1,2})\s?[-./]\s?(\d{1,2})\s?[-./]\s?(\d{4}|\d{2})\b/);if(!m)return'';let[,d,mo,y]=m;if(y.length===2)y='20'+y;d=+d;mo=+mo;if(d<1||d>31||mo<1||mo>12||+y<2000||+y>2100)return'';return`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`};
SC.UNIT={C62:'Adet',NIU:'Adet',ADET:'Adet',AD:'Adet',KGM:'Kg',KG:'Kg',KILOGRAM:'Kg',GRM:'Gr',GR:'Gr',MTR:'Metre',MT:'Metre',M:'Metre',METRE:'Metre',MTK:'m²',M2:'m²',MTQ:'m³',M3:'m³',LTR:'Litre',LT:'Litre',LITRE:'Litre',HUR:'Saat',SAAT:'Saat',DAY:'Gün',GÜN:'Gün',MON:'Ay',AY:'Ay',BX:'Kutu',KUTU:'Kutu',SET:'Set',PA:'Paket',PAKET:'Paket',PR:'Çift',ÇİFT:'Çift',KMT:'Km',KM:'Km',TNE:'Ton',TON:'Ton',D61:'Dakika',DAKİKA:'Dakika',ANN:'Yıl',YIL:'Yıl',PK:'Paket',RO:'Rulo',RULO:'Rulo',TOP:'Top'};
SC.unit=u=>{const k=SC.trU(u).replace(/[^A-ZÇĞİÖŞÜ0-9²³]/g,'');return SC.UNIT[k]||(k?u.trim():'Adet')};
SC.qty=s=>{const m=String(s||'').trim().match(/^(-?[\d.,]+)\s*(.*)$/);if(!m)return{q:NaN,u:''};let q=m[1];q=/,/.test(q)?SC.amt(q):/\.\d{3}$/.test(q)?+q.replace(/\./g,''):parseFloat(q);return{q,u:SC.unit(m[2]||'')}};
SC.pct=s=>{const m=String(s||'').match(/%?\s*(\d{1,2}(?:[.,]\d+)?)\s*%?/);return m?parseFloat(m[1].replace(',','.')):NaN};
SC.r2=v=>Math.round((v+Number.EPSILON)*100)/100;
SC.VR=[0,1,8,10,18,20];
// OCR'da % işareti "96", "9", "“" gibi okunabilir: geçerli KDV oranına indir
SC.vrate=s=>{const m=String(s||'').match(/(\d{1,4})/);if(!m)return NaN;const d=m[1];for(const cut of[0,1,2]){const r=d.slice(cut);if(r!==''&&SC.VR.includes(+r))return +r}return NaN};

/* --- pdf.js metin öğelerinden satırlar --- */
// items: [{s, x, y, w, h, p}] (y yukarıdan aşağı)
SC.lines=items=>{const it=items.filter(o=>o.s&&o.s.trim()).slice().sort((a,b)=>a.p-b.p||a.y-b.y||a.x-b.x);const L=[];
  for(const o of it){const tol=Math.max(2,(o.h||8)*.45);let ln=null;for(let i=L.length-1;i>=0&&i>=L.length-4;i--){const c=L[i];if(c.p===o.p&&Math.abs(c.y-o.y)<=tol){ln=c;break}}
    if(!ln){ln={p:o.p,y:o.y,h:o.h||8,it:[]};L.push(ln)}ln.it.push(o)}
  for(const ln of L){ln.it.sort((a,b)=>a.x-b.x);let t='',px=null;for(const o of ln.it){const cw=(o.w&&o.s.length?o.w/o.s.length:(o.h||8)*.5);if(px!==null){const g=o.x-px;t+=g>cw*2.5?'   ':g>cw*.25?' ':''}t+=o.s;px=o.x+(o.w||cw*o.s.length)}ln.t=t.replace(/\s+$/,'')}
  L.sort((a,b)=>a.p-b.p||a.y-b.y);return L};

/* --- e-Fatura / e-Arşiv: metinden başlık ve toplamlar --- */
SC.SUFFIX=/(?<![A-ZÇĞİÖŞÜ0-9])(LTD|L[İI]M[İI]TED|ŞT[İI]|A\.?\s?Ş|ANON[İI]M|T[İI]C|SAN|KOOP|PAZ|[İI]NŞ|ELEKTR[İI]K|OTOMOT[İI]V|OTOMASYON|GIDA|DIŞ|HOLD[İI]NG|ENERJ[İI]|TEKNOLOJ[İI]|PETROL)(?![A-ZÇĞİÖŞÜ0-9])/;
SC.SKIP=/^(E-?FATURA|E-?AR[ŞS][İI]V|FATURA|SAYIN|TEL|TELEFON|FAKS|FAX|WEB|E-?POSTA|E-?MAIL|MERS[İI]S|T[İI]CARET S[İI]C[İI]L|VERG[İI]|VKN|TCKN|ADRES|ÖZELLEŞT|SENARYO|ETTN|SAYFA|İRSALİYE|KAŞE|LOGO|GİB|HESAP|IBAN|BANKA|NO\b)/;
SC.headerFields=(lines,ourTax)=>{const T=lines.map(l=>l.t),full=T.join('\n'),U=SC.trU(full),r={};
  let m=full.match(/Fatura\s*No\s*[:：]?\s*([A-ZÇĞİÖŞÜ0-9]{3}\s?20\d{2}\s?\d{9})/i)||full.match(/\b([A-Z0-9]{3}20\d{2}\d{9})\b/);if(m)r.no=m[1].replace(/\s/g,'').toUpperCase();
  m=full.match(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i);if(m)r.ettn=m[0].toUpperCase();
  m=full.match(/(?:Fatura|Düzenleme|Düzenlenme|Belge)\s*Tarihi\s*[:：]?\s*(\d{1,2}\s?[-./]\s?\d{1,2}\s?[-./]\s?\d{4})/i);r.date=m?SC.date(m[1]):SC.date(full);
  m=U.match(/SENARYO\s*[:：]?\s*([A-ZÇĞİÖŞÜ]+)/);if(m)r.scenario=m[1];m=U.match(/FATURA\s*T[İI]P[İI]\s*[:：]?\s*([A-ZÇĞİÖŞÜ]+)/);if(m)r.type=m[1];
  r.eType=/E-?AR[ŞS][İI]V/.test(U)||/EARS[İI]V/.test(U)?'e-Arşiv':(r.ettn?'e-Fatura':'');
  // Satıcı / alıcı bölgesi: "SAYIN" satırına kadar satıcı
  let si=T.findIndex(t=>/^\s*SAYIN\b/i.test(SC.trU(t).trim())||/\bSAYIN\b/.test(SC.trU(t)));if(si<0)si=T.findIndex(t=>/ALICI|MÜŞTERİ BİLGİ|BUYER/i.test(t));
  const taxes=[];T.forEach((t,i)=>{const re=/(?:VKN\s*\/?\s*TCKN|TCKN\s*\/?\s*VKN|VKN|TCKN|V\.K\.N|T\.C\.?\s*K[İI]ML[İI]K\s*NO|VERG[İI]\s*(?:K[İI]ML[İI]K\s*)?(?:NO|NUMARASI))\s*[:：.]?\s*(\d[\d ]{9,12})/gi;let x;while((x=re.exec(t)))taxes.push({i,v:SC.digits(x[1]).slice(0,11)})});
  const our=SC.digits(ourTax);let sellerTax=null,buyerTax=null;
  if(our){sellerTax=taxes.find(x=>x.v!==our&&x.v.length>=10)||null;buyerTax=taxes.find(x=>x.v===our)||null}
  if(!sellerTax){sellerTax=taxes.find(x=>si<0||x.i<si)||taxes[0]||null;buyerTax=taxes.find(x=>x!==sellerTax&&(si<0||x.i>=si))||null}
  r.sellerTax=sellerTax?sellerTax.v:'';r.buyerTax=buyerTax?buyerTax.v:'';
  r.buyerIsUs=!!(our&&buyerTax&&buyerTax.v===our);r.sellerIsUs=!!(our&&taxes[0]&&taxes[0].v===our&&(si<0||taxes[0].i<si)&&!sellerTax);
  // satıcı bloğu: başlangıçtan SAYIN satırına (ya da satıcı VKN satırına) kadar, sayfanın sol yarısı
  const end=Math.max(sellerTax&&sellerTax.i>=0&&(si<0||sellerTax.i<si)?sellerTax.i+1:0,si>0?si:Math.min(T.length,14));
  const pg=lines[0]&&lines[0].p,blk=lines.slice(0,end).filter(l=>l.p===pg);const minX=Math.min(...blk.map(l=>l.it?l.it[0].x:0)),maxX=Math.max(...lines.filter(l=>l.p===pg).map(l=>l.it?l.it[l.it.length-1].x:0));
  const left=blk.filter(l=>!l.it||l.it[0].x<=minX+(maxX-minX)*.45);
  const cand=left.map(l=>l.t.replace(/\s{2,}.*$/,'').trim()).filter(t=>t.length>=3&&/[A-Za-zÇĞİÖŞÜçğıöşü]{3}/.test(t)&&!SC.SKIP.test(SC.trU(t))&&!/[:：]\s*\S/.test(t.slice(0,25)));
  const LEGAL=/(?<![A-ZÇĞİÖŞÜ])(LTD|L[İI]M[İI]TED|ŞT[İI]|Ş[İI]RKET|A\.?\s?Ş|ANON[İI]M|KOOP)(?![A-ZÇĞİÖŞÜ])/;
  let ni=cand.findIndex(t=>LEGAL.test(SC.trU(t)));if(ni<0)ni=cand.findIndex(t=>SC.SUFFIX.test(SC.trU(t)));if(ni<0)ni=0;
  let st=ni;while(st>0&&ni-st<2&&!LEGAL.test(SC.trU(cand[st-1]))&&SC.trU(cand[st-1])===cand[st-1]&&!/\d{3}|[:：]/.test(cand[st-1])&&cand[st-1].length<60)st--;
  let name=cand.slice(st,ni+1).join(' ');ni=Math.max(ni,st);
  r.sellerName=name.replace(/\s+/g,' ').trim();
  const addr=cand.slice(ni+1).filter(t=>!SC.SUFFIX.test(SC.trU(t))||/(MAH|CAD|SOK|SK\.|NO:|BULV|BLV|APT|OSB|SAN\.?\s*S[İI]T)/i.test(t)).slice(0,3);r.sellerAddress=addr.join(' ').replace(/\s+/g,' ').trim();
  const sz=T.slice(0,end>0?end:T.length).join('\n');
  m=sz.match(/Vergi\s*Dairesi\s*[:：]?\s*([A-Za-zÇĞİÖŞÜçğıöşü .]+?)(?:\s{2,}|\s*(?:VKN|TCKN|Vergi\s*No|$|\n))/i);if(m)r.sellerTaxOffice=m[1].trim().replace(/\s*V\.?D\.?$/i,'');
  m=sz.match(/Tel(?:efon)?\s*[:：]?\s*(\+?[\d ()\-]{7,20})/i);if(m)r.sellerPhone=m[1].trim();
  m=sz.match(/[\w.+-]+@[\w-]+\.[\w.]+/);if(m)r.sellerEmail=m[0];
  // toplamlar
  const tl=(re)=>{for(let i=T.length-1;i>=0;i--)if(re.test(T[i])){const v=SC.lastAmt(T[i]);if(!isNaN(v))return v;const n=T[i+1]&&SC.amts(T[i+1]);if(n&&n.length===1)return n[0]}return NaN};
  r.goods=tl(/Mal\s*Hizmet\s*Toplam\s*Tutar|Mal\s*\/?\s*Hizmet\s*Toplam|Ara\s*Toplam/i);
  r.discount=tl(/Toplam\s*[İI]skonto|[İI]skonto\s*Toplam/i);
  r.grand=tl(/Vergiler\s*Dahil\s*Toplam|Genel\s*Toplam|KDV\s*Dahil\s*Toplam/i);r.payable=tl(/Ödenecek\s*Tutar|Ödenecek\s*Toplam/i);
  r.vats=[];for(const t of T){const x=t.match(/Hesaplanan\s*(?:KDV|K\.D\.V|Katma\s*De[ğg]er\s*Vergisi)\s*(?:\(?\s*[%“"]?\s*(\d{1,4}(?:[.,]\d+)?)\s*%?\s*\)?)?/i);if(x){const a=SC.lastAmt(t.slice(x.index+x[0].length));if(!isNaN(a))r.vats.push({rate:x[1]?SC.vrate(x[1]):NaN,amt:a})}}
  r.vatTotal=r.vats.reduce((s,v)=>s+v.amt,0);if(!r.vats.length){const v=tl(/Toplam\s*KDV|KDV\s*Toplam|Hesaplanan\s*KDV/i);if(!isNaN(v))r.vatTotal=v}
  m=U.match(/\b(USD|EUR|GBP)\b/g);const cur=m&&m.length>=2?m.sort((a,b)=>m.filter(x=>x===b).length-m.filter(x=>x===a).length)[0]:'';r.currency=cur||'TRY';
  m=full.match(/D[öo]viz\s*Kuru\s*[:：]?\s*([\d.,]+)/i);if(m)r.fx=SC.amt(m[1]);
  m=U.match(/[İI]RSAL[İI]YE\s*NO\s*[:：]?\s*([A-Z0-9-]+)/);if(m)r.dispatchNo=m[1];
  return r};

/* --- kalem tablosu (sütun konumlarıyla) --- */
SC.COLS=[["no",/^(S[ıi]ra(\s*No)?|S\.?\s?No|No|#)$/i],['code',/Kod|Stok\s*No/i],['vatAmt',/KDV\s*Tutar/i],['vatRate',/KDV\s*(Oran|%)|^KDV$|^%\s*KDV/i],['discAmt',/[İI]skonto.*Tutar|[İI]nd[İI]r[İI]m.*Tutar/i],['discRate',/[İI]skonto.*Oran|[İI]nd[İI]r[İI]m.*Oran|^[İI]sk\.?\s*%?$/i],['discDesc',/Neden|A[çc][ıi]klama.*[İI]skonto/i],['other',/Di[ğg]er\s*Vergi|[ÖO]TV|Tevkifat/i],['price',/Birim\s*Fiyat/i],['qty',/Miktar|Adet$/i],['total',/Mal\s*Hizmet\s*Tutar|Tutar[ıi]?$|Toplam$|Tutar\s*\(|Net\s*Tutar/i],['name',/Mal\s*Hizmet|Mal\/Hizmet|[ÜU]r[üu]n|A[çc][ıi]klama|Malzeme|Cinsi|Hizmet\s*Ad|Tan[ıi]m/i]];
SC.STOP=/Mal\s*Hizmet\s*Toplam|Toplam\s*[İI]skonto|Vergiler\s*Dahil|Hesaplanan\s*KDV|Ödenecek\s*Tutar|Genel\s*Toplam|Ara\s*Toplam|Yaln[ıi]z\s*[:：]|^\s*Not\s*[:：]|^\s*Toplam\s/i;

/* pdf.js bitişik hücreleri tek öğe olarak verebilir: tahmini konumlarla böl */
SC.HSTART=/^(S[ıi]ra|S\.?No|Mal$|Malzeme|Mal\/|[ÜU]r[üu]n|A[çc][ıi]klama|Miktar|Birim|[İI]skonto|[İI]ndirim|KDV|Di[ğg]er|Kod|Stok|Tutar$|Toplam$)/i;
SC.CUR_W=/^(TL|TRY|USD|EUR|GBP|₺|\$|€)$/i;
SC.splitBy=(o,brk)=>{const tk=o.s.trim().split(/\s+/);if(tk.length<2)return[o];const len=o.s.length||1,parts=[];let cur=[tk[0]];
  for(let i=1;i<tk.length;i++){if(brk(tk[i],tk[i-1],tk,i)){parts.push(cur);cur=[]}cur.push(tk[i])}parts.push(cur);if(parts.length<2)return[o];
  let pos=o.s.indexOf(tk[0]);return parts.map(p=>{const str=p.join(' '),st=o.s.indexOf(p[0],pos),en=st+str.length;pos=en;return{...o,s:str,x:o.x+o.w*st/len,w:o.w*(en-st)/len}})};
SC.splitHdr=o=>SC.splitBy(o,(t,pv,tk,i)=>SC.HSTART.test(t)&&!(/^Mal$/i.test(pv))&&!(/^(Hizmet|Mal)$/i.test(t)&&/Mal|Malzeme/i.test(pv)));
SC.isNumTok=t=>/^[%*]?-?[\d.,]+%?$/.test(t);
SC.splitCell=o=>SC.splitBy(o,(t,pv,tk,i)=>/^[%*-]?\d/.test(t)&&(SC.CUR_W.test(pv)||SC.isNumTok(pv)&&!/^\d+$/.test(t)&&/[.,%]/.test(pv+t)||SC.isNumTok(pv)&&/[.,]/.test(pv)||(i>1&&SC.isNumTok(tk[i-2])&&SC.UNIT[SC.trU(pv).replace(/[^A-ZÇĞİÖŞÜ0-9]/g,'')])));
SC.rowsFrom=(PL,cols,bnd,hEnd,rows)=>{let last=rows.length?rows[rows.length-1]:null;
  for(const l of PL){if(l.y<=hEnd)continue;if(SC.STOP.test(l.t))return'stop';
    const cells={};for(const o of l.it.flatMap(SC.splitCell)){const cx=o.x+(o.w||0)/2;let ci=bnd.findIndex(b=>cx<b);if(ci<0)ci=cols.length-1;const k=cols[ci].key;cells[k]=(cells[k]?cells[k]+' ':'')+o.s.trim()}
    const q=cells.qty?SC.qty(cells.qty):{q:NaN},pr=SC.amt(cells.price),tot=SC.amt(cells.total);
    if(!isNaN(q.q)&&(!isNaN(pr)||!isNaN(tot))){last={code:(cells.code||'').trim(),name:(cells.name||'').trim(),qty:q.q,unit:q.u||'Adet',price:pr,discRate:SC.pct(cells.discRate),discAmt:SC.amt(cells.discAmt),vatRate:SC.pct(cells.vatRate),vatAmt:SC.amt(cells.vatAmt),total:tot};rows.push(last)}
    else if(last&&(cells.name||cells.code)&&Object.keys(cells).every(k=>k==='name'||k==='code'||k==='no')){last.name=(last.name+' '+(cells.name||'')).trim();if(cells.code&&!last.code)last.code=cells.code}}
  return'end'};
/* konum bilgisi olmayan (taranmış/OCR) satırlardan kalem çıkarma: "Ad ... 10 Adet 800,00 ... 8.000,00" */
SC.tableText=lines=>{const T=lines.map(l=>l.t||'');const hi=T.findIndex(t=>/Miktar/i.test(t)&&/(Fiyat|Tutar)/i.test(t));if(hi<0)return[];const out=[];let last=null;
  const VRE=/(?<![\d.,])(?:%|“|"|”|Ye|96|9)?\s?(\d{1,2})[.,]00(?!\s*(?:TL|TRY|₺|USD|EUR|\d))/g;
  for(let i=hi+1;i<T.length;i++){const t=T[i];if(SC.STOP.test(t))break;const am=SC.amts(t);const q=t.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(Adet|AD|Kg|KG|Metre|MT|M|Lt|LT|Saat|Paket|Kutu|Set|Takım|C62|NIU|KGM|MTR|HUR)\b/i);
    if(!q||am.length<1){if(last&&!am.length&&/[A-Za-zÇĞİÖŞÜçğıöşü]{3}/.test(t)&&t.length<60)last.name+=' '+t.trim();continue}
    const qty=SC.amt(q[1].includes(',')?q[1]:q[1]+',0');let name=t.slice(0,q.index).replace(/^\s*\d{1,3}[.)]?\s+/,'').replace(/^(?:[oO0°]{1,2}\s+)+/,'').trim();
    let vr=NaN;for(const m of t.slice(q.index).matchAll(VRE)){const v=+m[1];if(SC.VR.includes(v))vr=v}
    const after=SC.amts(t.slice(q.index+q[0].length)).filter(v=>v>0);let price=after.length?after[0]:am[0];const total=after.length>1?after[after.length-1]:NaN;let disc=NaN;
    if(!isNaN(total)&&qty>0&&price>0){const g=price*qty;if(Math.abs(g-total)>Math.max(.05,total*.01)){const k=1-total/g;if(k>0&&k<.6)disc=SC.r2(k*100);else price=SC.r2(total/qty)}}
    if(!name||!(qty>0))continue;last={code:'',name,qty,unit:SC.unit(q[2]),price,discRate:disc,discAmt:NaN,vatRate:vr,vatAmt:NaN,total};out.push(last)}
  return out};
SC.table=lines=>{const rows=[];const pages=[...new Set(lines.map(l=>l.p))];
  let prev=null;for(const p of pages){const PL=lines.filter(l=>l.p===p&&l.it&&l.it.length);const hi=PL.findIndex(l=>/Miktar/i.test(l.t)&&/(Birim\s*Fiyat|Fiyat|Tutar)/i.test(l.t));
    if(hi<0){if(prev){const r0=rows.length;SC.rowsFrom(PL,prev.cols,prev.bnd,-Infinity,rows);if(rows.length===r0)prev=null}continue}
    const hy=PL[hi].y,hh=PL[hi].h||8;const hItems=PL.filter(l=>Math.abs(l.y-hy)<=hh*1.6&&(l===PL[hi]||!/[:：]/.test(l.t)&&!/\d{3}/.test(l.t))).flatMap(l=>l.it.flatMap(SC.splitHdr).map(o=>({...o,y:l.y})));
    // başlık öğelerini x örtüşmesine göre birleştir (iki satıra kırılan başlıklar)
    const cl=[];for(const o of hItems.sort((a,b)=>a.x-b.x)){const x1=o.x,x2=o.x+(o.w||o.s.length*4);const c=cl.find(c=>x1<c.x2-1&&x2>c.x1+1);if(c){c.x1=Math.min(c.x1,x1);c.x2=Math.max(c.x2,x2);c.parts.push(o)}else cl.push({x1,x2,parts:[o]})}
    for(const c of cl){c.label=c.parts.sort((a,b)=>a.y-b.y||a.x-b.x).map(o=>o.s).join(' ').replace(/\s+/g,' ').trim();c.key=(SC.COLS.find(([,re])=>re.test(c.label))||['?'])[0]}
    let cols=cl.filter(c=>c.key!=='?').sort((a,b)=>a.x1-b.x1);if(!cols.some(c=>c.key==='qty'))continue;
    // aynı anahtarı taşıyan ikinci sütun: son "total" kalır
    const seen={};cols=cols.filter((c,i)=>{if(c.key==='total'){return!cols.slice(i+1).some(x=>x.key==='total')}if(seen[c.key])return false;seen[c.key]=1;return true});
    const bnd=cols.map((c,i)=>i<cols.length-1?(c.x2+cols[i+1].x1)/2:Infinity);
    const hEnd=Math.max(...hItems.map(o=>o.y))+1;prev={cols,bnd};if(SC.rowsFrom(PL,cols,bnd,hEnd,rows)==='stop')prev=null}
  if(!rows.length)rows.push(...SC.tableText(lines));
  return rows.map(SC.fixRow)};
SC.fixRow=r=>{const o={...r};if(isNaN(o.qty)||o.qty===0)o.qty=1;if(isNaN(o.discRate))o.discRate=0;
  if(isNaN(o.price)&&!isNaN(o.total))o.price=SC.r2((o.total+(isNaN(o.discAmt)?0:o.discAmt))/o.qty);
  if(!o.discRate&&!isNaN(o.discAmt)&&o.discAmt>0&&o.price)o.discRate=SC.r2(o.discAmt/(o.price*o.qty)*100);
  if(isNaN(o.vatRate)&&!isNaN(o.vatAmt)&&!isNaN(o.total)&&o.total)o.vatRate=Math.round(o.vatAmt/o.total*100);
  if(isNaN(o.vatRate))o.vatRate=NaN;o.name=(o.name||'').replace(/\s+/g,' ').trim();return o};

/* --- birleşik: PDF metninden alış faturası --- */
SC.invoiceFromLines=(lines,ourTax)=>{const h=SC.headerFields(lines,ourTax);let rows=SC.table(lines);const warn=[];
  const defRate=h.vats.length===1&&!isNaN(h.vats[0].rate)?h.vats[0].rate:NaN;
  rows=rows.map(r=>({...r,vatRate:isNaN(r.vatRate)?defRate:r.vatRate}));
  if(!rows.length){const net=!isNaN(h.goods)?h.goods-(isNaN(h.discount)?0:h.discount):(!isNaN(h.grand)&&h.vatTotal?h.grand-h.vatTotal:NaN);
    if(!isNaN(net)){if(h.vats.length>1)for(const v of h.vats)rows.push({code:'',name:`KDV %${v.rate} matrahı`,qty:1,unit:'Adet',price:SC.r2(v.amt/(v.rate/100)),discRate:0,vatRate:v.rate,total:SC.r2(v.amt/(v.rate/100))});
      else rows.push({code:'',name:'Fatura toplamı',qty:1,unit:'Adet',price:SC.r2(net),discRate:0,vatRate:isNaN(defRate)?(h.vatTotal&&net?Math.round(h.vatTotal/net*100):20):defRate,total:SC.r2(net)})}
    warn.push('Kalem tablosu okunamadı; fatura toplamı tek satır olarak yazıldı.')}
  rows.forEach(r=>{if(isNaN(r.vatRate))r.vatRate=20});
  const net=rows.reduce((s,r)=>s+r.qty*r.price*(1-(r.discRate||0)/100),0),vat=rows.reduce((s,r)=>s+r.qty*r.price*(1-(r.discRate||0)/100)*r.vatRate/100,0);
  const target=!isNaN(h.payable)?h.payable:h.grand;const ok=!isNaN(target)?Math.abs(net+vat-target)<=Math.max(0.05,target*0.0005):null;
  if(ok===false)warn.push(`Okunan kalemlerin toplamı (${SC.r2(net+vat)}) faturadaki toplamla (${target}) tutmuyor; kalemleri kontrol edin.`);
  if(!h.no)warn.push('Fatura numarası bulunamadı.');if(!h.sellerName)warn.push('Satıcı firma adı bulunamadı.');
  return{...h,items:rows,calcNet:SC.r2(net),calcVat:SC.r2(vat),calcTotal:SC.r2(net+vat),target,ok,warn}};

/* --- UBL-TR XML (e-Fatura) --- */
SC.ubl=xml=>{const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw new Error('XML okunamadı');
  const root=doc.documentElement;if(!/Invoice|DespatchAdvice/.test(root.localName))throw new Error('Bu XML bir e-Fatura değil');
  const kids=(el,n)=>el?[...el.children].filter(c=>c.localName===n):[];const k1=(el,...p)=>{let e=el;for(const n of p){e=kids(e,n)[0];if(!e)return null}return e};const tx=(el,...p)=>{const e=k1(el,...p);return e?e.textContent.trim():''};
  const party=(p)=>{if(!p)return{};const ids=kids(p,'PartyIdentification').map(x=>k1(x,'ID')).filter(Boolean);const tax=ids.find(i=>/VKN|TCKN/i.test(i.getAttribute('schemeID')||''));const ad=k1(p,'PostalAddress');
    const person=k1(p,'Person');const nm=tx(p,'PartyName','Name')||(person?[tx(person,'FirstName'),tx(person,'MiddleName'),tx(person,'FamilyName')].filter(Boolean).join(' '):'');
    return{name:nm,taxNo:tax?tax.textContent.trim():'',taxOffice:tx(p,'PartyTaxScheme','TaxScheme','Name'),address:ad?[tx(ad,'StreetName'),tx(ad,'BuildingName'),tx(ad,'BuildingNumber')&&('No:'+tx(ad,'BuildingNumber')),tx(ad,'Room')].filter(Boolean).join(' '):'',city:ad?[tx(ad,'CitySubdivisionName'),tx(ad,'CityName')].filter(Boolean).join(' / '):'',country:ad?tx(ad,'Country','Name'):'',phone:tx(p,'Contact','Telephone'),email:tx(p,'Contact','ElectronicMail')}};
  const r={no:tx(root,'ID'),ettn:tx(root,'UUID').toUpperCase(),date:tx(root,'IssueDate'),type:tx(root,'InvoiceTypeCode'),scenario:tx(root,'ProfileID'),currency:tx(root,'DocumentCurrencyCode')||'TRY',eType:/EARSIV/i.test(tx(root,'ProfileID'))?'e-Arşiv':'e-Fatura'};
  const fx=k1(root,'PricingExchangeRate');if(fx)r.fx=parseFloat(tx(fx,'CalculationRate'));
  const sp=party(k1(root,'AccountingSupplierParty','Party')),cp=party(k1(root,'AccountingCustomerParty','Party'));
  Object.assign(r,{sellerName:sp.name,sellerTax:sp.taxNo,sellerTaxOffice:sp.taxOffice,sellerAddress:sp.address,sellerCity:sp.city,sellerCountry:sp.country,sellerPhone:sp.phone,sellerEmail:sp.email,buyerTax:cp.taxNo,buyerName:cp.name});
  const lm=k1(root,'LegalMonetaryTotal');r.goods=parseFloat(tx(lm,'LineExtensionAmount'));r.grand=parseFloat(tx(lm,'TaxInclusiveAmount'));r.payable=parseFloat(tx(lm,'PayableAmount'));r.discount=parseFloat(tx(lm,'AllowanceTotalAmount'))||0;
  r.vats=kids(k1(root,'TaxTotal'),'TaxSubtotal').filter(s=>/^0015$/.test(tx(s,'TaxCategory','TaxScheme','TaxTypeCode'))||!tx(s,'TaxCategory','TaxScheme','TaxTypeCode')).map(s=>({rate:parseFloat(tx(s,'Percent')),amt:parseFloat(tx(s,'TaxAmount'))}));r.vatTotal=r.vats.reduce((a,v)=>a+v.amt,0);
  r.items=kids(root,'InvoiceLine').map(l=>{const q=k1(l,'InvoicedQuantity');const qty=q?parseFloat(q.textContent):1;const ac=kids(l,'AllowanceCharge').filter(a=>tx(a,'ChargeIndicator')==='false');
    const disc=ac.reduce((s,a)=>s+(parseFloat(tx(a,'Amount'))||0),0),mf=ac.length?parseFloat(tx(ac[0],'MultiplierFactorNumeric')):NaN;const price=parseFloat(tx(l,'Price','PriceAmount'));
    const vs=kids(k1(l,'TaxTotal'),'TaxSubtotal').find(s=>tx(s,'TaxCategory','TaxScheme','TaxTypeCode')==='0015'||!tx(s,'TaxCategory','TaxScheme','TaxTypeCode'));
    const item=k1(l,'Item');const desc=[tx(item,'Name'),tx(item,'Description')].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' — ');
    let discRate=!isNaN(mf)?SC.r2(mf*100):(disc&&price&&qty?SC.r2(disc/(price*qty)*100):0);
    return{code:tx(item,'SellersItemIdentification','ID')||tx(item,'BuyersItemIdentification','ID'),name:desc,qty,unit:SC.unit(q?q.getAttribute('unitCode')||'':''),price,discRate,vatRate:vs?parseFloat(tx(vs,'Percent')):20,total:parseFloat(tx(l,'LineExtensionAmount'))}});
  const net=r.items.reduce((s,x)=>s+x.qty*x.price*(1-x.discRate/100),0),vat=r.items.reduce((s,x)=>s+x.qty*x.price*(1-x.discRate/100)*x.vatRate/100,0);
  r.calcTotal=SC.r2(net+vat);r.target=!isNaN(r.payable)?r.payable:r.grand;r.ok=!isNaN(r.target)?Math.abs(r.calcTotal-r.target)<=Math.max(.05,r.target*.0005):null;r.warn=r.ok===false?[`Kalem toplamı (${r.calcTotal}) faturadaki toplamla (${r.target}) tutmuyor; satır yuvarlamalarını kontrol edin.`]:[];
  r.source='xml';return r};

/* --- HTML (GİB görüntüsü) → satırlar --- */
SC.htmlToLines=html=>{const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script,style').forEach(e=>e.remove());const out=[];let y=0;
  const tables=[...doc.querySelectorAll('table')];const itemT=tables.find(t=>{const h=(t.rows[0]&&t.rows[0].textContent)||'';return/Miktar/i.test(h)&&/Fiyat/i.test(h)});
  const walk=n=>{if(n===itemT)return;if(n.nodeType===3){const s=n.textContent.replace(/\s+/g,' ').trim();if(s)out.push(s);return}if(n.nodeType!==1)return;const blk=/^(DIV|P|TR|BR|TABLE|TBODY|H\d|LI|SECTION)$/.test(n.tagName);if(blk)out.push('\n');for(const c of n.childNodes)walk(c);if(n.tagName==='TD'||n.tagName==='TH')out.push('  ');if(blk)out.push('\n')};
  walk(doc.body||doc.documentElement);
  const lines=out.join(' ').split('\n').map(t=>t.replace(/[ \t]+/g,' ').replace(/ {2,}/g,'   ').trim()).filter(Boolean).map(t=>({p:1,y:y++,h:8,t,it:null}));
  let rows=[];if(itemT){const hdr=[...itemT.rows[0].cells].map(c=>c.textContent.replace(/\s+/g,' ').trim());const keys=hdr.map(h=>(SC.COLS.find(([,re])=>re.test(h))||['?'])[0]);const ti=keys.lastIndexOf('total');keys.forEach((k,i)=>{if(k==='total'&&i!==ti)keys[i]='?'});
    for(const tr of [...itemT.rows].slice(1)){const c={};[...tr.cells].forEach((td,i)=>{const k=keys[i];if(k&&k!=='?')c[k]=td.textContent.replace(/\s+/g,' ').trim()});const q=SC.qty(c.qty);if(isNaN(q.q))continue;
      rows.push(SC.fixRow({code:c.code||'',name:c.name||'',qty:q.q,unit:q.u,price:SC.amt(c.price),discRate:SC.pct(c.discRate),discAmt:SC.amt(c.discAmt),vatRate:SC.pct(c.vatRate),vatAmt:SC.amt(c.vatAmt),total:SC.amt(c.total)}))}}
  return{lines,rows}};
SC.invoiceFromHTML=(html,ourTax)=>{const{lines,rows}=SC.htmlToLines(html);const r=SC.invoiceFromLines(lines,ourTax);if(rows.length){const defRate=r.vats.length===1?r.vats[0].rate:20;r.items=rows.map(x=>({...x,vatRate:isNaN(x.vatRate)?defRate:x.vatRate}));
  const net=r.items.reduce((s,x)=>s+x.qty*x.price*(1-x.discRate/100),0),vat=r.items.reduce((s,x)=>s+x.qty*x.price*(1-x.discRate/100)*x.vatRate/100,0);r.calcTotal=SC.r2(net+vat);r.ok=!isNaN(r.target)?Math.abs(r.calcTotal-r.target)<=Math.max(.05,r.target*.0005):null;r.warn=r.warn.filter(w=>!/Kalem tablosu|tutmuyor/.test(w));if(r.ok===false)r.warn.push(`Okunan kalemlerin toplamı (${r.calcTotal}) faturadaki toplamla (${r.target}) tutmuyor.`)}r.source='html';return r};

/* --- Fiş (ÖKC) metni --- */
SC.ocrFix=t=>String(t||'').replace(/[‘’`´]/g,"'").replace(/(\d)\s*[,.]\s*(\d{2})(?![\d.,])/g,'$1,$2').replace(/(?<=\d)[oO](?=\d)/g,'0').replace(/(?<=[\d,])[lI|](?=\d)/g,'1');
SC.KW_TOTAL=/\b(TOPLAM|TOPLAN|TOP\.?LAM|GENEL\s*TOPLAM|TUTAR|ÖDENECEK)\b/;SC.KW_VAT=/(TOP\s*\.?\s*KDV|TOPKDV|KDV\s*TOP|KDV\s*TUTAR|TOPLAM\s*KDV|\bKDV\b)/;
SC.KW_SKIP=/(NAK[İI]T|KRED[İI]|KART|PARA\s*ÜST|PARAÜST|ÜSTÜ|EKU|Z\s*NO|ZNO|MF\s|SAAT|TAR[İI]H|F[İI]Ş\s*NO|ADET\s*X|ONAY|PROVİZYON|REF|TERM[İI]NAL|BATCH|İŞYERİ|ISYERI|BANKA|POS|MERS[İI]S|TEŞEKKÜR|TESEKKUR|İYİ GÜNLER|HOŞGELDİNİZ|VERG[İI]|V\.\s?D|VKN|TEL)/;
SC.receipt=raw=>{const text=SC.ocrFix(raw);const L=text.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),U=L.map(SC.trU),r={items:[],vats:[]};
  r.date=SC.date(raw)||SC.date(text);let m=text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)(?::[0-5]\d)?\b/);if(m)r.time=m[0];
  m=SC.trU(text).match(/F[İI][ŞS]\s*(?:NO|NUMARASI)\s*[:.]?\s*(\d{1,8})/);if(m)r.no=m[1];
  m=SC.trU(text).match(/\bZ\s*NO\s*[:.]?\s*(\d{1,6})/);if(m)r.zNo=m[1];
  m=SC.trU(text).match(/(?:V\.?\s?D\.?|VERG[İI]\s*DA[İI]RES[İI]|VKN|VERG[İI]\s*NO|TCKN)\s*[:.]?\s*([A-ZÇĞİÖŞÜ .]*?)\s*(\d{10,11})\b/)||SC.trU(text).match(/\b(\d{10})\b/);if(m)r.taxNo=SC.digits(m[m.length-1]);
  m=SC.trU(text).match(/([A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ .]{2,30}?)\s*V\.?\s?D\.?/);if(m)r.taxOffice=m[1].trim();
  // firma: ilk anlamlı satırlar
  const nameL=[];for(let i=0;i<Math.min(L.length,5);i++){const u=U[i];if(/\d{2}[./-]\d{2}[./-]\d{2,4}/.test(u)||SC.KW_TOTAL.test(u)||/F[İI]Ş/.test(u)||/(V\.?\s?D|VKN|TEL|MAH\.|CAD\.|SOK|NO:|\d{5,})/.test(u))break;if(nameL.length&&/(?<![A-ZÇĞİÖŞÜ])(YOLU|CAD|CADDE|MAH|MAHALLE|SOK|SOKAK|BULV|BLV|KM|NO|OSB|SİTESİ|PLAZA|AVM|İL[ÇC]E)(?![A-ZÇĞİÖŞÜ])|\//.test(u))break;if(/[A-ZÇĞİÖŞÜ]{3}/.test(u)&&!/^(HOŞ ?GELD|WELCOME|B[İI]LG[İI] F[İI]Ş|E-?ARŞ)/.test(u))nameL.push(L[i]);if(nameL.length===2||SC.SUFFIX.test(u))break}
  r.merchant=nameL.join(' ').replace(/[^\p{L}\p{N} .&'-]/gu,' ').replace(/\s+/g,' ').trim();
  // toplamlar
  let tot=NaN,vat=NaN;for(let i=0;i<U.length;i++){const u=U[i];const a=SC.amts(L[i]);if(!a.length)continue;const v=a[a.length-1];
    if(SC.KW_VAT.test(u)&&!/MATRAH/.test(u)){if(/TOP/.test(u)||isNaN(vat))vat=v;const rr=u.match(/%\s?(\d{1,2})/);if(rr)r.vats.push({rate:+rr[1],amt:v});continue}
    if(SC.KW_TOTAL.test(u)&&!/ARA\s*TOP/.test(u)){if(isNaN(tot)||/TOPLAM/.test(u)&&v>=tot)tot=v;continue}}
  const allAmts=L.flatMap(l=>SC.amts(l)).filter(v=>v>0&&v<1e7);if(isNaN(tot)&&allAmts.length)tot=Math.max(...allAmts);
  r.total=tot;r.vatTotal=vat;
  // kalemler: "%20 *12,50" ya da "... *12,50"
  for(let i=0;i<U.length;i++){const u=U[i];if(SC.KW_TOTAL.test(u)||SC.KW_VAT.test(u)||SC.KW_SKIP.test(u))continue;const a=SC.amts(L[i]);if(!a.length)continue;const amt=a[a.length-1];if(!(amt>0)||amt>tot+0.01)continue;
    const rm=u.match(/(?:%|\*|#|\bX)\s?(\d{1,2})\b(?!\s*[.,]\d)/)||u.match(/\b(0?1|0?8|10|18|20)\s*%/);let name=L[i].replace(SC.AMT_RE,'').replace(/[*+%]\s*\d{0,2}/g,' ').replace(/\b\d+\s*(?:AD|ADET|KG|X)\b.*$/i,'').replace(/\s+/g,' ').trim();
    if((name.length<2||!/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(name))&&i>0&&!SC.amts(L[i-1]).some(v=>v===amt)&&!SC.KW_SKIP.test(U[i-1])&&/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(L[i-1]))name=L[i-1].replace(/\b\d+\s*(?:AD|ADET|KG|LT)\b.*$/i,'').replace(SC.AMT_RE,'').trim();
    name=name.replace(/(\s+[^\s\p{L}\p{N}]+|\s+\p{L})+$/u,'').replace(/[#]\s*\d*$/,'').trim();
    if(name.length<2||!/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(name))continue;const rate=rm?+rm[1]:NaN;if(!isNaN(rate)&&![0,1,8,10,18,20].includes(rate))continue;
    if(isNaN(rate)&&!/[*]/.test(L[i]))continue;r.items.push({name,amt,rate})}
  const sumI=r.items.reduce((s,x)=>s+x.amt,0);if(r.items.length&&Math.abs(sumI-tot)>0.05){/* toplamı tutmayan satırları ayıkla */const ok=r.items.filter(x=>!isNaN(x.rate));if(ok.length&&Math.abs(ok.reduce((s,x)=>s+x.amt,0)-tot)<0.05)r.items=ok}
  if(isNaN(r.vatTotal)&&r.items.length&&r.items.every(x=>!isNaN(x.rate)))r.vatTotal=SC.r2(r.items.reduce((s,x)=>s+x.amt*x.rate/(100+x.rate),0));
  const rates=[...new Set(r.items.map(x=>x.rate).filter(x=>!isNaN(x)))];r.rate=rates.length?rates.map(x=>[x,r.items.filter(i=>i.rate===x).reduce((a,i)=>a+i.amt,0)]).sort((a,b)=>b[1]-a[1])[0][0]:(!isNaN(r.vatTotal)&&tot?[20,10,1,8,18,0].reduce((b,c)=>Math.abs(tot*c/(100+c)-r.vatTotal)<Math.abs(tot*b/(100+b)-r.vatTotal)?c:b,20):NaN);
  r.pay=/KRED[İI]\s*KART|K\.?\s*KART|BANKA\s*KART|\bPOS\b|KART\s*[İI]LE/.test(SC.trU(text))?'card':/NAK[İI]T/.test(SC.trU(text))?'cash':'';
  r.conf=(r.date?1:0)+(!isNaN(r.total)?1:0)+(r.merchant?1:0)+(!isNaN(r.vatTotal)?1:0);r.lines=L;return r};

/* --- gider türü tahmini --- */
SC.CATS=[['Yakıt',/OPET|SHELL|\bBP\b|PETROL|AKARYAKIT|\bTOTAL(ENERGIES)?\b|AYTEM[İI]Z|LUKO[İI]L|MOTOR[İI]N|BENZ[İI]N|KURŞUNSUZ|D[İI]ZEL|AKPET|\bTP\b|PETROL OF[İI]S|ALP[ET]|KADOOİL|SUNPET|M\s?OIL/],
  ['Yemek',/RESTORAN|RESTAURANT|LOKANTA|CAFE|KAFE|KAHVE|KEBAP|P[İI]DE|DÖNER|BURGER|P[İI]ZZA|YEMEK|BÜFE|S[İI]M[İI]T|FIRIN|PASTANE|STARBUCKS|ÇAY|BAKLAVA|KÖFTE|MANTI|DÜRÜM|TATLI/],
  ['Kırtasiye',/KIRTAS[İI]YE|TONER|K[AÂ]ĞIT|OF[İI]S MALZ|\bD&R\b|BÜRO/],['Kargo',/KARGO|YURT[İI]Ç[İI]|\bARAS\b|\bMNG\b|\bPTT\b|SÜRAT|\bUPS\b|\bDHL\b|HEPSİJET|TRENDYOL EXPRESS/],
  ['Elektrik',/ELEKTR[İI]K\s*(DAĞ|PERAK|ENERJ)|ENERJ[İI]SA|CK ENERJ|BEDAŞ|AYEDAŞ|EDAŞ|\bOEDAŞ/],['Su',/SU VE KANAL|[İI]SK[İI]|\bASK[İI]\b|SU [İI]DARES/],['Doğalgaz',/DOĞALGAZ|DOGALGAZ|[İI]GDAŞ|BAŞKENTGAZ|AKSA GAZ|ESGAZ/],
  ['İnternet / Telefon',/TURKCELL|VODAFONE|TÜRK TELEKOM|TURK TELEKOM|TTNET|SUPERONL|[İI]NTERNET|MİLLENİCOM|TÜRKNET/],['Bakım / Onarım',/SERV[İI]S|\bOTO\b|LAST[İI]K|YEDEK PARÇA|NALBUR|HIRDAVAT|YAPI MARKET|KOÇTAŞ|BAUHAUS|TAM[İI]R|ONARIM|BAKIM/],
  ['Vergi / Harç',/VERG[İI] DA[İI]RES|HARÇ|BELED[İI]YE|NOTER|SGK/],['Sigorta',/S[İI]GORTA/],['Banka masrafı',/BANKASI|BANK A\.Ş|HESAP İŞLETİM|EFT ÜCRET/]];
SC.guessCat=(text,cats)=>{const u=SC.trU(text);for(const[c,re]of SC.CATS)if(re.test(u)&&cats.includes(c))return c;return cats.includes('Diğer')?'Diğer':cats[0]};
if(typeof module!=='undefined')module.exports=SC;

/* ===== Simgeler ===== */
const SV=(d,sw)=>`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${sw||1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
Object.assign(I,{
  th_auto:SV('<circle cx="10" cy="10" r="6.5"/><path d="M10 3.5v13a6.5 6.5 0 0 0 0-13z" fill="currentColor" stroke="none"/>'),
  th_light:SV('<circle cx="10" cy="10" r="3.2"/><path d="M10 2.2v2M10 15.8v2M2.2 10h2M15.8 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4"/>'),
  th_dark:SV('<path d="M15.8 12.6A6.6 6.6 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4z"/>'),
  bell:SV('<path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.4 2H3.6z"/><path d="M8.3 17.3a1.9 1.9 0 0 0 3.4 0"/>'),
  cam:SV('<path d="M2.5 6.5h3.4l1.5-2h5.2l1.5 2h3.4v10h-15z"/><circle cx="10" cy="11" r="3"/>'),
  img:SV('<rect x="2.5" y="3.5" width="15" height="13" rx="1.5"/><circle cx="7" cy="8" r="1.4"/><path d="M2.5 14l4.5-4 3.5 3 2.5-2 4.5 4"/>'),
  scan:SV('<path d="M5 2.5h7l3 3v12H5z"/><path d="M12 2.5v3h3M10 15V9M7.6 11.4L10 9l2.4 2.4"/>'),
  clip:SV('<path d="M15 9.4l-5.6 5.6a3.5 3.5 0 0 1-5-5L10 4.4a2.3 2.3 0 0 1 3.3 3.3l-5.6 5.6a1.1 1.1 0 0 1-1.6-1.6L11.3 6.5"/>'),
  dl:SV('<path d="M10 3v10M6 9.5l4 4 4-4M3.5 16.5h13"/>'),
  pdf:SV('<path d="M5 2.5h7l3 3v12H5z"/><path d="M12 2.5v3h3M7.5 10.5h5M7.5 13.5h5"/>')});
const NI={
  dash:SV('<path d="M3 14a7 7 0 0 1 14 0"/><path d="M10 14l3.3-4.2"/><path d="M3 16.5h14"/>'),
  customers:SV('<circle cx="7.5" cy="7" r="2.8"/><path d="M2.5 16c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/><path d="M13 4.6a2.6 2.6 0 0 1 0 4.8M14.6 12.2c1.6.5 2.6 1.8 2.9 3.8"/>'),
  quotes:SV('<path d="M5 2.5h7l3 3v12H5z"/><path d="M12 2.5v3h3M7.5 9h5M7.5 12h5M7.5 15h3"/>'),
  orders:SV('<rect x="4.5" y="3.5" width="11" height="14" rx="1.5"/><path d="M7.5 3.5v-1h5v1M7.5 10.5l2 2 3.5-4"/>'),
  sales:SV('<path d="M5 2.5h10v15l-1.7-1.1-1.6 1.1-1.7-1.1-1.6 1.1-1.7-1.1L5 17.5z"/><path d="M7.5 7h5M7.5 10h5M7.5 13h3"/>'),
  services:SV('<path d="M12.6 3.2a4 4 0 0 0-4.9 5.2L3 13.1a1.6 1.6 0 0 0 2.3 2.3l4.7-4.7a4 4 0 0 0 5.2-4.9l-2.4 2.4-2.1-.4-.4-2.1z"/>'),
  receivables:SV('<circle cx="10" cy="10" r="7"/><path d="M10 6v8M7 11l3 3 3-3"/>'),
  suppliers:SV('<path d="M2.5 17V8.5l4.5 3v-3l4.5 3V4h3.5v13zM2.5 17h15"/>'),
  purchases:SV('<path d="M5 2.5h10v9H5z"/><path d="M7.5 5.5h5M7.5 8.5h3M2.5 12.5h4l1 2h5l1-2h4v5h-15z"/>'),
  expenses:SV('<path d="M3 6.5h13.5v10H3z"/><path d="M3 6.5l10-3v3M13 11.5h3.5"/>'),
  staff:SV('<rect x="3" y="4" width="14" height="12" rx="1.5"/><circle cx="8" cy="9" r="1.8"/><path d="M5.3 13.5c.5-1.4 1.5-2 2.7-2s2.2.6 2.7 2M12 8.5h3M12 11h3"/>'),
  accounts:SV('<path d="M2.5 7.5L10 3l7.5 4.5zM4.5 9v5.5M8.2 9v5.5M11.8 9v5.5M15.5 9v5.5M2.5 16.5h15"/>'),
  cheques:SV('<rect x="2.5" y="5" width="15" height="10" rx="1.2"/><path d="M5 12.5c1-1.5 2-1.5 3 0s2 1.5 3 0M12.5 8h3M5 8h4"/>'),
  products:SV('<path d="M10 2.5l7 3.5v8l-7 3.5-7-3.5V6z"/><path d="M3 6l7 3.5L17 6M10 9.5v8"/>'),
  stockmoves:SV('<path d="M6.5 16V4M3.5 7l3-3 3 3M13.5 4v12M10.5 13l3 3 3-3"/>'),
  warehouses:SV('<path d="M2.5 8L10 3.5 17.5 8v8.5h-15z"/><path d="M6 16.5v-5h8v5M6 14h8"/>'),
  dispatches:SV('<path d="M2.5 6h9v7.5h-9zM11.5 8.5h3l3 3v2h-6"/><circle cx="5.5" cy="15" r="1.5"/><circle cx="14.5" cy="15" r="1.5"/>'),
  vat:SV('<circle cx="6.5" cy="6.5" r="2"/><circle cx="13.5" cy="13.5" r="2"/><path d="M15 5L5 15"/>'),
  pnl:SV('<path d="M3 16.5h14M4 13l4-4 3 3 5-6"/><path d="M12.5 6H16v3.5"/>'),
  statement:SV('<path d="M3.5 4.5c2.5-1 4.5-1 6.5.5 2-1.5 4-1.5 6.5-.5v11c-2.5-1-4.5-1-6.5.5-2-1.5-4-1.5-6.5-.5z"/><path d="M10 5v11"/>'),
  company:SV('<path d="M4 17.5v-14h8v14M12 8.5h4v9M2.5 17.5h15M6.5 6.5h3M6.5 9.5h3M6.5 12.5h3"/>'),
  users:SV('<path d="M10 2.5l6 2.5v4.5c0 3.8-2.6 6.6-6 8-3.4-1.4-6-4.2-6-8V5z"/><path d="M7.5 10l1.8 1.8 3.4-3.6"/>'),
  edoc:SV('<path d="M5.5 15.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 14.8 7a4 4 0 0 1 .7 8.5"/><path d="M10 17v-6.5M7.5 13l2.5-2.5 2.5 2.5"/>'),
  appver:SV('<path d="M16 10a6 6 0 1 1-1.8-4.3"/><path d="M16 3.5v3.5h-3.5"/>')};

/* ===== Tema: Otomatik / Aydınlık / Karanlık (cihaz başına) ===== */
const THEMES=[['auto','Otomatik','Cihazın ayarını izler'],['light','Aydınlık',''],['dark','Karanlık','']];
const DSK=window.MWDesktop||null;
function themePref(){try{const v=localStorage.getItem('mw-theme');return THEMES.some(t=>t[0]===v)?v:'light'}catch(e){return'light'}}
function sysDark(){if(BR&&BR.isNight){try{return!!BR.isNight()}catch(e){}}return matchMedia('(prefers-color-scheme: dark)').matches}
function applyTheme(){const p=themePref(),r=document.documentElement,t=p==='auto'?(BR&&BR.isNight?(sysDark()?'dark':'light'):''):p;
  if(t)r.dataset.theme=t;else delete r.dataset.theme;const dark=t?t==='dark':sysDark();
  const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',dark?'#111111':'#F3F4F0');if(window.__ldApply)window.__ldApply(dark);
  if(DSK&&DSK.setTheme)try{DSK.setTheme(p)}catch(e){}if(BR&&BR.setDark)try{BR.setDark(dark)}catch(e){}
  const b=$('#thBtn');if(b){b.innerHTML=I['th_'+p];b.title='Tema: '+THEMES.find(x=>x[0]===p)[1]}renderThemePop()}
function renderThemePop(){const p=themePref(),el=$('#thPop');if(!el)return;el.innerHTML=`<div class="who"><b>Görünüm</b><small>Bu cihazda geçerli</small></div>`+THEMES.map(([k,l,s])=>`<button class="opt${k===p?' on':''}" data-theme-set="${k}">${I['th_'+k]}<span>${l}${s?`<small style="display:block;color:var(--mute);font-size:12px;font-weight:400">${s}</small>`:''}</span></button>`).join('')}
function setTheme(p){try{localStorage.setItem('mw-theme',p)}catch(e){}applyTheme();if(route==='dash'&&$('#dashFig'))rerenderSoon()}
window.__sysTheme=()=>applyTheme();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(themePref()==='auto')applyTheme()})}catch(e){}
applyTheme();
const popTog=(btn,pop)=>{$(btn).onclick=e=>{e.stopPropagation();const p=$(pop),o=p.hidden;$$('.tpop .pop,#umPop').forEach(x=>x.hidden=true);p.hidden=!o;$(btn).setAttribute('aria-expanded',String(o));if(o&&pop==='#nPop')renderBell(true)}};
popTog('#thBtn','#thPop');popTog('#nBtn','#nPop');
document.addEventListener('click',e=>{const t=e.target.closest('[data-theme-set]');if(t){setTheme(t.dataset.themeSet);$('#thPop').hidden=true;return}if(!e.target.closest('.tpop'))$$('.tpop .pop').forEach(x=>x.hidden=true)});

/* ===== Dosya ekleri (Firestore'da parça parça saklanır; ücretsiz planla çalışır) ===== */
const FCH=700000,FCACHE=new Map();
const u8ToB64=u8=>b64(u8);
const b64ToU8=s=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
async function storeFile(f){// f: {b64,name,mime,kind,w,h}
  const id=uid(),n=Math.max(1,Math.ceil(f.b64.length/FCH)),by=meUid;
  for(let i=0;i<n;i++)fs.collection('fileparts').doc(id+'_'+i).set({f:id,i,d:f.b64.slice(i*FCH,(i+1)*FCH),by}).catch(e=>toast('Ek kaydedilemedi: '+fbErr(e),'err'));
  fs.collection('files').doc(id).set({id,name:f.name||'belge',mime:f.mime||'application/octet-stream',size:Math.round(f.b64.length*.75),parts:n,kind:f.kind||'',w:f.w||0,h:f.h||0,by,createdAt:Date.now(),createdBy:(me&&me.name)||''}).catch(()=>{});
  FCACHE.set(id,{name:f.name,mime:f.mime,b64:f.b64,w:f.w,h:f.h});return id}
async function loadFile(id){if(FCACHE.has(id))return FCACHE.get(id);const m=await fs.collection('files').doc(id).get();if(!m.exists)throw new Error('Ek bulunamadı');const md=m.data();
  const parts=await Promise.all(Array.from({length:md.parts||1},(_,i)=>fs.collection('fileparts').doc(id+'_'+i).get()));if(parts.some(p=>!p.exists))throw new Error('Ekin bir parçası henüz yüklenmedi');
  const f={name:md.name,mime:md.mime,w:md.w,h:md.h,b64:parts.map(p=>p.data().d).join('')};FCACHE.set(id,f);return f}
function dropFiles(ids){for(const id of ids||[]){fs.collection('files').doc(id).get().then(m=>{const n=m.exists?(m.data().parts||1):1;for(let i=0;i<n;i++)fs.collection('fileparts').doc(id+'_'+i).delete().catch(()=>{});fs.collection('files').doc(id).delete().catch(()=>{})}).catch(()=>{});FCACHE.delete(id)}}
async function flushPending(o){if(!o||!o.pendingFiles||!o.pendingFiles.length)return;o.fileIds=o.fileIds||[];for(const f of o.pendingFiles)o.fileIds.push(await storeFile(f));delete o.pendingFiles}
const attachHTML=(ids,pend)=>{const a=(ids||[]).map((id,i)=>`<button type="button" data-act="viewFile" data-id="${esc(id)}">${I.clip} Ek ${i+1}</button>`).concat((pend||[]).map((f,i)=>`<button type="button" data-act="viewPending" data-id="${i}">${I.clip} ${esc(f.name||'Yeni ek')}</button>`));return a.length?`<div class="attach">${a.join('')}</div>`:''};
let pendView=null;
ACT.viewPending=i=>{const f=pendView&&pendView[+i];if(f)showFile(f)};
ACT.viewFile=async(id,b)=>{busy(b,'Açılıyor…');try{showFile(await loadFile(id))}catch(e){toast('Ek açılamadı: '+(e.message||e),'err')}finally{unbusy(b)}};
function showFile(f){if(/^image\//.test(f.mime)){const ret=MD.hidden?null:MD.innerHTML;if(ret){const w=document.createElement('div');w.id='imgPeek';w.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out';w.innerHTML=`<img src="data:${f.mime};base64,${f.b64}" style="max-width:100%;max-height:100%;border-radius:8px" alt="">`;w.onclick=()=>w.remove();document.body.appendChild(w);return}
    modal(`<div class="mh"><h3>${esc(f.name||'Görsel')}</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><div class="mb"><img class="imgv" src="data:${f.mime};base64,${f.b64}" alt=""></div><div class="mf"><span class="sp"></span><button class="btn" id="fDl">${I.dl} İndir</button></div>`,true);$('#fDl').onclick=()=>saveFile(safeName(f.name||'fis')+'.jpg',b64ToU8(f.b64),f.mime).catch(e=>toast(e.message,'err'));return}
  saveFile(f.name||'belge',b64ToU8(f.b64),f.mime).then(w=>w===SHARED?0:toast(BR?`Kaydedildi (${w})`:'İndirildi')).catch(e=>toast('Kaydedilemedi: '+e.message,'err'))}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#imgPeek'))$('#imgPeek').remove()});

/* ===== Okuma kütüphaneleri ===== */
let pdfP=null,ocrP=null;
function pdfLib(){if(pdfP)return pdfP;pdfP=loadScript(['lib/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js']).then(()=>{const local=!!document.querySelector('script[src="lib/pdf.min.js"]');window.pdfjsLib.GlobalWorkerOptions.workerSrc=local?'lib/pdf.worker.min.js':'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return window.pdfjsLib}).catch(()=>{pdfP=null;throw new Error('PDF okuyucu yüklenemedi (internet bağlantısını kontrol edin)')});return pdfP}
function ocrLib(){if(ocrP)return ocrP;ocrP=loadScript(['lib/tesseract.min.js','https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js']).then(()=>window.Tesseract).catch(()=>{ocrP=null;throw new Error('Yazı tanıma bileşeni yüklenemedi (internet bağlantısını kontrol edin)')});return ocrP}
let ocrW=null,ocrT=0,ocrCb=null;
async function ocrText(canvas,onP){const T=await ocrLib();ocrCb=onP;clearTimeout(ocrT);
  if(!ocrW){ocrW=await T.createWorker('tur',1,{logger:m=>{if(ocrCb&&m.status==='recognizing text')ocrCb(m.progress)}});await ocrW.setParameters({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'})}
  const{data}=await ocrW.recognize(canvas);ocrT=setTimeout(()=>{if(ocrW){ocrW.terminate();ocrW=null}},120000);return data.text||''}

/* ===== Görüntü hazırlama ===== */
const readBuf=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsArrayBuffer(f)});
const readText=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsText(f)});
async function loadBitmap(src){if(window.createImageBitmap){try{return await createImageBitmap(src,{imageOrientation:'from-image'})}catch(e){}}
  return await new Promise((ok,no)=>{const u=src instanceof Blob?URL.createObjectURL(src):src;const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Görsel açılamadı'));i.src=u})}
function canvasOf(bmp,maxSide){const w0=bmp.width,h0=bmp.height,k=Math.min(1,maxSide/Math.max(w0,h0));const c=document.createElement('canvas');c.width=Math.round(w0*k);c.height=Math.round(h0*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c}
function compressImg(bmp){const c=canvasOf(bmp,1600);const d=c.toDataURL('image/jpeg',.72);return{b64:d.slice(d.indexOf(',')+1),w:c.width,h:c.height,mime:'image/jpeg'}}
function ocrPrep(bmp){const long=Math.max(bmp.width,bmp.height),k=long>2200?2200/long:long<1100?1100/long:1;const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);const x=c.getContext('2d');x.drawImage(bmp,0,0,c.width,c.height);
  const im=x.getImageData(0,0,c.width,c.height),d=im.data,n=d.length/4,g=new Uint8ClampedArray(n),hist=new Uint32Array(256);for(let i=0;i<n;i++){const v=(d[i*4]*299+d[i*4+1]*587+d[i*4+2]*114)/1000|0;g[i]=v;hist[v]++}
  let lo=0,hi=255,acc=0;for(let i=0;i<256;i++){acc+=hist[i];if(acc>n*.01){lo=i;break}}acc=0;for(let i=255;i>=0;i--){acc+=hist[i];if(acc>n*.01){hi=i;break}}const sp=Math.max(1,hi-lo);
  for(let i=0;i<n;i++){const v=Math.max(0,Math.min(255,(g[i]-lo)*255/sp));d[i*4]=d[i*4+1]=d[i*4+2]=v}x.putImageData(im,0,0);return c}

/* ===== PDF metni ===== */
async function pdfOpen(buf){const L=await pdfLib();const go=()=>L.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise;
  try{return await go()}catch(e){const m=String(e&&(e.name||'')+' '+(e.message||''));
    if(/Password/i.test(m))throw new Error('Bu PDF şifreli; şifresiz bir kopyasını yükleyin');
    if(/worker/i.test(m)&&!/cdnjs/.test(L.GlobalWorkerOptions.workerSrc)){L.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return await go()}
    if(/Invalid PDF|InvalidPDF|structure/i.test(m))throw new Error('PDF dosyası bozuk ya da tam inmemiş');throw e}}
async function pdfItems(doc){const out=[];for(let p=1;p<=Math.min(doc.numPages,12);p++){const pg=await doc.getPage(p),vp=pg.getViewport({scale:1}),tc=await pg.getTextContent();
  for(const it of tc.items){if(!it.str)continue;const h=it.height||Math.abs(it.transform[3])||8;out.push({s:it.str,x:it.transform[4],y:vp.height-it.transform[5],w:it.width,h,p})}}return out}
async function pdfCanvas(doc,n,scale){const pg=await doc.getPage(n),vp=pg.getViewport({scale});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;return c}
const textLines=t=>String(t||'').split(/\r?\n/).map((s,i)=>({p:1,y:i*10,h:8,t:s.trim(),it:null})).filter(l=>l.t);

/* ===== İlerleme penceresi ===== */
function scanOv(on,t,p,pct){const o=$('#scanOv');if(!on){o.hidden=true;return}o.hidden=false;if(t!=null)$('#scanT').textContent=t;if(p!=null)$('#scanP').textContent=p;$('#scanI').style.width=Math.round((pct||0)*100)+'%'}
function pick(sel,cb){const i=$(sel);i.value='';i.onchange=()=>{const f=[...i.files];i.onchange=null;if(f.length)cb(f)};i.click()}
// sürükle-bırak: .drop alanları
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('.drop');if(d){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('.drop');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('.drop');if(!d)return;e.preventDefault();d.classList.remove('over');const f=[...(e.dataTransfer.files||[])];if(!f.length)return;if(d.dataset.drop==='inv')intakeInvoices(f);else if(d.dataset.drop==='rcp')intakeReceipts(f)});
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name),isXml=f=>/xml/i.test(f.type)||/\.xml$/i.test(f.name),isHtml=f=>/html/i.test(f.type)||/\.html?$/i.test(f.name),isImg=f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic)$/i.test(f.name);
const MAXF=5*1024*1024;

/* ===== Alış faturası: PDF / XML / HTML okuma ===== */
function safeParse(fn){try{return fn()}catch(e){console.error('Fatura çözümleme hatası',e);return{items:[],vats:[],warn:['Faturanın içeriği otomatik okunamadı ('+(e.message||e)+'). Dosya eklendi; bilgileri elle girin.'],ok:null,target:NaN,currency:'TRY'}}}
async function readInvoiceFile(f,step){const our=S.company.taxNo||'';let r,file=null;
  if(f.size>MAXF*2)throw new Error('Dosya çok büyük (en fazla 10 MB)');
  if(isXml(f)){const t=await readText(f);r=/<html/i.test(t.slice(0,600))?safeParse(()=>SC.invoiceFromHTML(t,our)):SC.ubl(t);if(f.size<=MAXF)file={b64:u8ToB64(new TextEncoder().encode(t)),name:f.name,mime:'application/xml',kind:'invoice'}}
  else if(isHtml(f)){const t=await readText(f);r=safeParse(()=>SC.invoiceFromHTML(t,our));if(f.size<=MAXF)file={b64:u8ToB64(new TextEncoder().encode(t)),name:f.name,mime:'text/html',kind:'invoice'}}
  else if(isPdf(f)){const buf=await readBuf(f);step&&step('PDF açılıyor…',.1);const doc=await pdfOpen(buf);const it=await pdfItems(doc);
    if(it.map(o=>o.s).join('').replace(/\s/g,'').length>60)r=safeParse(()=>SC.invoiceFromLines(SC.lines(it),our));
    else{let txt='';for(let p=1;p<=Math.min(doc.numPages,3);p++){step&&step(`Taranmış PDF, sayfa ${p} okunuyor…`,.2);txt+=await ocrText(ocrPrep(await pdfCanvas(doc,p,2.2)),x=>step&&step(null,.2+x*.7))+'\n'}r=safeParse(()=>SC.invoiceFromLines(textLines(txt),our));r.warn.unshift('Bu PDF taranmış bir görüntü; yazı tanıma ile okundu, tutarları kontrol edin.')}
    if(f.size<=MAXF)file={b64:u8ToB64(new Uint8Array(buf)),name:f.name,mime:'application/pdf',kind:'invoice'}}
  else if(isImg(f)){const bmp=await loadBitmap(f);const txt=await ocrText(ocrPrep(bmp),x=>step&&step(null,x));r=safeParse(()=>SC.invoiceFromLines(textLines(txt),our));r.warn.unshift('Fotoğraftan yazı tanıma ile okundu; tutarları kontrol edin.');const c=compressImg(bmp);file={...c,name:f.name.replace(/\.\w+$/,'')+'.jpg',kind:'invoice'}}
  else throw new Error('Desteklenmeyen dosya türü: '+f.name);
  if(!file&&f.size>MAXF)r.warn.push('Dosya 5 MB’tan büyük olduğu için eklenmedi; bilgiler okundu.');
  if(S.company.taxNo&&r.sellerTax&&SC.digits(r.sellerTax)===SC.digits(S.company.taxNo))r.warn.unshift('Bu faturada satıcı sizsiniz; alış faturası değil, kestiğiniz bir satış faturası olabilir.');
  r.file=file;r.fileName=f.name;return r}
const fmtN=v=>isNaN(v)||v==null?'':String(r2(v)).replace('.',',');
function supplierFor(r){const tx=SC.digits(r.sellerTax);return(tx&&C.find(c=>SC.digits(c.taxNo)===tx))||C.find(c=>r.sellerName&&(c.name||'').trim().toLocaleLowerCase('tr')===r.sellerName.trim().toLocaleLowerCase('tr'))||null}
function prodFor(it){const n=(it.name||'').trim().toLocaleLowerCase('tr'),cd=(it.code||'').trim().toLocaleLowerCase('tr');if(!n&&!cd)return null;
  return PRD.find(p=>cd&&(p.code||'').trim().toLocaleLowerCase('tr')===cd)||PRD.find(p=>(p.name||'').trim().toLocaleLowerCase('tr')===n)||null}
function dupOf(r){return DOCS.find(d=>d.kind==='purchase'&&((r.ettn&&(d.ettn||'').toUpperCase()===r.ettn)||(r.no&&d.no===r.no&&(()=>{const c=supplierFor(r);return c&&d.contactId===c.id})())))}
function docFromScan(r){const d=blankDoc('purchase');d.no=r.no||'';if(r.date){d.date=r.date;d.dueDate=addDays(r.date,30)}d.currency=CURS.includes(r.currency)?r.currency:'TRY';if(r.fx&&d.currency!=='TRY')d.fx=fmtN(r.fx);d.ettn=r.ettn||'';
  const c=supplierFor(r);if(c){d.contactId=c.id;d.buyer={...blankParty(),...Object.fromEntries(PARTY.map(([k])=>[k,c[k]||''])) }}else d.buyer={...blankParty(),name:r.sellerName||'',taxNo:r.sellerTax||'',taxOffice:r.sellerTaxOffice||'',address:r.sellerAddress||'',city:r.sellerCity||'',country:r.sellerCountry||'',phone:r.sellerPhone||'',email:r.sellerEmail||''};
  let matched=0;d.items=(r.items||[]).map(x=>{const p=prodFor(x);if(p)matched++;return{productId:p?p.id:'',code:x.code||(p&&p.code)||'',desc:x.name||(p&&p.name)||'',qty:fmtN(x.qty),unit:x.unit||'Adet',price:fmtN(x.price),disc:x.discRate?fmtN(x.discRate):'',vat:String(isNaN(x.vatRate)?S.vat:x.vatRate)}});if(!d.items.length)d.items=[blankItem()];
  if(r.dispatchNo)d.ref='İrsaliye: '+r.dispatchNo;d.affectStock=matched>0;
  d.scanInfo={src:r.fileName,ok:r.ok,warn:r.warn||[],matched,total:r.target};if(r.file)d.pendingFiles=[r.file];return d}
async function intakeInvoices(files){if(!canEdit('purchases'))return toast('Alış faturası ekleme yetkiniz yok.','err');files=files.filter(f=>isPdf(f)||isXml(f)||isHtml(f)||isImg(f));if(!files.length)return toast('PDF, XML veya HTML fatura dosyası seçin.','err');
  const res=[];try{for(let i=0;i<files.length;i++){const f=files[i];scanOv(true,`Fatura okunuyor${files.length>1?` (${i+1}/${files.length})`:''}`,f.name,0);
      try{res.push(await readInvoiceFile(f,(t,p)=>scanOv(true,null,t,p)))}catch(e){console.error('Fatura okuma hatası',e);res.push({err:(e&&e.message)||String(e),fileName:f.name})}}}finally{scanOv(false)}
  if(res.length===1){const r=res[0];if(r.err)return toast(`${r.fileName}: ${r.err}`,'err');const dup=dupOf(r);
    if(dup&&!await ask(`Bu fatura zaten kayıtlı görünüyor (${dup.no||'numarasız'} · ${dup.buyerName||''}). Yine de yeni bir kayıt olarak açılsın mı?`,'Yeni kayıt aç'))return ACT.openDoc(dup.id);
    openEditor(docFromScan(r));return}
  batchReview(res)}
function batchReview(res){const rows=res.map((r,i)=>{if(r.err)return`<tr><td></td><td colspan="5"><b>${esc(r.fileName)}</b><small class="sub late">${esc(r.err)}</small></td></tr>`;const dup=dupOf(r);const ok=r.ok!==false&&r.sellerName&&r.no;
    return`<tr><td><input type="checkbox" data-bi="${i}" ${dup?'':'checked'} aria-label="Kaydet"></td><td><b>${esc(r.sellerName||'Satıcı okunamadı')}</b><small class="sub">${esc(r.fileName)}</small></td><td>${esc(r.no||'—')}</td><td>${dmy(r.date)||'—'}</td><td class="n">${isNaN(r.target)?'—':money(r.target,r.currency)}</td><td>${dup?'<span class="mut">Zaten kayıtlı</span>':ok?'<span class="ok">Tutarlı</span>':`<span class="late">Kontrol edin</span>`}<small class="sub">${(r.items||[]).length} kalem</small></td></tr>`}).join('');
  modal(`<div class="mh"><h3>${res.length} fatura okundu</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><div class="mb"><p class="hint" style="margin-top:0">İşaretli faturalar alış faturası olarak kaydedilir; tedarikçisi kayıtlı değilse cari kart açılır. Kayıttan sonra her birini açıp düzenleyebilirsiniz.</p><div class="tcard" style="max-height:52vh;overflow:auto"><table class="lt slim"><thead><tr><th></th><th>Satıcı</th><th>Fatura no</th><th>Tarih</th><th class="n">Toplam</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table></div></div><div class="mf"><span class="sp"></span><button class="btn" data-mclose>Vazgeç</button><button class="btn pri" id="bSave">Seçilenleri kaydet</button></div>`,true);
  $('#bSave').onclick=async()=>{const sel=$$('[data-bi]',MD).filter(x=>x.checked).map(x=>res[+x.dataset.bi]);if(!sel.length)return closeModal();const b=$('#bSave');busy(b,'Kaydediliyor…');let n=0;
    try{for(const r of sel){const d=docFromScan(r);await saveScanned(d);n++}}finally{unbusy(b)}closeModal();toast(`${n} alış faturası kaydedildi`);if(route!=='purchases')go('purchases')}}
async function saveScanned(d){if(!d.contactId&&String(d.buyer.name||'').trim()){const ex=C.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===d.buyer.name.trim().toLocaleLowerCase('tr'));if(ex)d.contactId=ex.id;else{const c=stamp({id:uid(),type:'supplier',...clone(d.buyer),currency:d.currency||'TRY',payDays:'',opening:'',iban:'',notes:''});putDoc('contacts',c);d.contactId=c.id}}
  await flushPending(d);const t=calc(d),rec=clone(d);delete rec.isNew;delete rec.autoNo;delete rec.scanInfo;if(rec.currency!=='TRY'&&!num(rec.fx)&&rate(rec.currency))rec.fx=String(rate(rec.currency)).replace('.',',');Object.assign(rec,{total:t.total,net:t.net,vatTotal:t.vat,buyerName:d.buyer.name||''});stamp(rec);putDoc('docs',rec);return rec}
function scanInfoHTML(d){const s=d.scanInfo;if(!s)return'';const w=s.warn||[];return`<div class="alert ${s.ok===false||w.length?'':'info'}" style="margin:0 0 12px"><b>${esc(s.src||'Belge')}</b> dosyasından okundu${s.ok===true?' · kalem toplamı faturayla tutuyor':''}${s.matched?` · ${s.matched} kalem ürün kartıyla eşleşti`:''}.${w.length?`<ul style="margin:6px 0 0;padding-left:18px">${w.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div style="margin-top:4px;color:var(--mute);font-size:13px">Kaydetmeden önce bilgileri kontrol edin.</div></div>`}
ACT.scanInvoice=()=>pick('#docFile',intakeInvoices);

/* ===== Fiş: fotoğraf / galeri / PDF ===== */
async function readReceiptFile(f,step){if(f.size>MAXF*2)throw new Error('Dosya çok büyük');
  if(isPdf(f)){const buf=await readBuf(f);const doc=await pdfOpen(buf);const it=await pdfItems(doc);let x;
    if(it.map(o=>o.s).join('').replace(/\s/g,'').length>60){const r=safeParse(()=>SC.invoiceFromLines(SC.lines(it),S.company.taxNo||''));const rate_=r.vats&&r.vats.length?r.vats.slice().sort((a,b)=>b.amt-a.amt)[0].rate:NaN;
      x={merchant:r.sellerName,taxNo:r.sellerTax,date:r.date,no:r.no,total:r.target,vatTotal:r.vatTotal,rate:rate_,items:(r.items||[]).map(i=>({name:i.name,amt:r2(i.qty*i.price*(1-(i.discRate||0)/100)*(1+(i.vatRate||0)/100)),rate:i.vatRate})),conf:4,lines:it.map(o=>o.s),pay:''}}
    else{const txt=await ocrText(ocrPrep(await pdfCanvas(doc,1,2.2)),p=>step&&step(null,p));x=SC.receipt(txt)}
    x.file=f.size<=MAXF?{b64:u8ToB64(new Uint8Array(buf)),name:f.name,mime:'application/pdf',kind:'receipt'}:null;return x}
  const bmp=await loadBitmap(f);step&&step('Yazılar tanınıyor…',.05);const txt=await ocrText(ocrPrep(bmp),p=>step&&step(null,.05+p*.9));const x=SC.receipt(txt);const c=compressImg(bmp);
  x.file={...c,name:(f.name||'fis').replace(/\.\w+$/,'')+'.jpg',kind:'receipt'};return x}
async function intakeReceipts(files){if(!(canEdit('purchases')||canEdit('cash')))return toast('Harcama ekleme yetkiniz yok.','err');files=files.filter(f=>isImg(f)||isPdf(f));if(!files.length)return toast('Fiş fotoğrafı veya PDF seçin.','err');
  for(let i=0;i<files.length;i++){const f=files[i];let x;scanOv(true,`Fiş okunuyor${files.length>1?` (${i+1}/${files.length})`:''}`,'Hazırlanıyor…',0);
    try{x=await readReceiptFile(f,(t,p)=>scanOv(true,null,t,p))}catch(e){scanOv(false);toast(`${f.name}: ${e.message||e}`,'err');continue}finally{scanOv(false)}
    const go_=await new Promise(res=>openExpenseForm(null,{scan:x,idx:i,count:files.length,done:res}));if(go_==='stop')break}}
function expenseFromScan(x){const cats=S.expenseCats;const pay=x.pay==='card'?(ACCS.find(a=>!a.archived&&a.type==='bank'&&a.currency==='TRY')):(ACCS.find(a=>!a.archived&&a.type==='cash'&&a.currency==='TRY'));
  const total=isNaN(x.total)?'':fmtN(x.total),rate_=isNaN(x.rate)?(S.vat??20):x.rate;const vat=!isNaN(x.vatTotal)?fmtN(x.vatTotal):(total?fmtN(num(total)*rate_/(100+rate_)):'');
  const first=(x.items||[]).slice(0,2).map(i=>i.name).join(', ');
  return{date:x.date||today(),category:SC.guessCat([x.merchant,...(x.lines||[])].join(' '),cats),merchant:x.merchant||'',taxNo:x.taxNo||'',desc:first,amount:total,vatRate:String([0,1,8,10,18,20].includes(rate_)?rate_:20),vatAmount:vat,no:x.no||'',paid:'paid',accountId:pay?pay.id:((ACCS.find(a=>!a.archived)||{}).id||''),currency:'TRY',items:(x.items||[]).map(i=>({name:i.name,amt:r2(i.amt),rate:isNaN(i.rate)?null:i.rate}))}}
function scanTop(x,t,pend){const img=pend&&pend[0];const prev=img?(/^image\//.test(img.mime)?`<img class="thumb" style="width:92px;height:auto;max-height:140px;object-fit:contain;cursor:zoom-in" src="data:${img.mime};base64,${img.b64}" alt="Fiş" data-act="viewPending" data-id="0">`:`<button type="button" class="btn sm" data-act="viewPending" data-id="0">${I.pdf} ${esc(img.name)}</button>`):'';
  const items=(t.items||[]);const conf=x?x.conf:4;
  return`<div class="row" style="align-items:flex-start;gap:14px;margin-bottom:10px">${prev}<div style="flex:1;min-width:0">${x?`<p class="hint" style="margin:0">Fişten okunan bilgiler aşağıya yazıldı${conf<3?' <span class="conf lo">eksik okundu</span>':''}. Tarih, tutar ve KDV’yi fişle karşılaştırıp kaydedin.</p>`:''}${items.length?`<div class="ritems"><table><tbody>${items.map(i=>`<tr><td>${esc(i.name)}</td><td class="n">${i.rate!=null?'%'+i.rate:''}</td><td class="n">${money(i.amt)}</td></tr>`).join('')}</tbody></table></div>`:''}${!pend&&t.fileIds?attachHTML(t.fileIds):''}</div></div>`}
ACT.scanReceipt=()=>pick('#camFile',intakeReceipts);
ACT.pickReceipts=()=>pick('#galFile',intakeReceipts);

/* ===== Fişlerin toplu PDF dökümü ===== */
async function makePagesPDF(pages,title,onP){await libs();const st=$('#pdfStage');const{jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true});st.classList.add('on');
  try{if(document.fonts)await document.fonts.ready;for(let i=0;i<pages.length;i++){onP&&onP(i,pages.length);st.innerHTML=pages[i];await Promise.all($$('img',st).map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));
      const cv=await window.html2canvas(st.firstElementChild,{scale:2,backgroundColor:'#ffffff',logging:false});if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',0,0,210,Math.min(297,cv.height/(cv.width/210)))}
    pdf.setProperties({title,author:S.company.name||'',creator:'MaxWell Ön Muhasebe'});return pdf.output('arraybuffer')}finally{st.classList.remove('on');st.innerHTML=''}}
const RP_CSS='<style>.rp{width:210mm;height:297mm;background:#fff;color:#1C1C1A;font:400 8.2pt/1.35 Inter,Arial,sans-serif;padding:11mm 12mm;box-sizing:border-box;display:flex;flex-direction:column}.rp h1{font:800 13pt Montserrat,Arial,sans-serif;margin:0}.rp .rh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.2mm solid #FEED00;padding-bottom:3mm;margin-bottom:4mm}.rp .rh small{color:#666;font-size:8pt}.rp table{width:100%;border-collapse:collapse}.rp th{text-align:left;font-size:7.4pt;color:#555;border-bottom:.3mm solid #999;padding:1.6mm 1.4mm}.rp td{border-bottom:.2mm solid #DDD;padding:1.5mm 1.4mm;vertical-align:top}.rp .n{text-align:right;white-space:nowrap}.rp tfoot td{font-weight:700;border-top:.4mm solid #333}.rp .g{display:grid;grid-template-columns:1fr 1fr;gap:6mm;flex:1;min-height:0}.rp .g>div{display:flex;flex-direction:column;min-height:0;border:.25mm solid #DDD;border-radius:2mm;padding:3mm}.rp .g img{flex:1;min-height:0;width:100%;object-fit:contain;object-position:top}.rp .cap{margin-bottom:2mm}.rp .cap b{font-size:9pt}.rp .ft{margin-top:3mm;color:#888;font-size:7pt;display:flex;justify-content:space-between}</style>';
async function receiptsPdfBuf(list,per,st){st=st||(()=>{});
  {const co=esc(S.company.name||''),tot=list.reduce((s,t)=>s+num(t.amount)*rate(t.currency),0),vat=list.reduce((s,t)=>s+num(t.vatAmount)*rate(t.currency),0);
    const head_=(t)=>`<div class="rh"><div><h1>${t}</h1><small>${co} · ${esc(per)}</small></div><small>Düzenlenme: ${dmy(today())}</small></div>`;
    const by={};for(const t of list)by[t.category]=(by[t.category]||0)+num(t.amount)*rate(t.currency);
    const rows=list.map((t,i)=>`<tr><td>${i+1}</td><td>${dmy(t.date)}</td><td><b>${esc(t.merchant||t.desc||t.category)}</b>${t.merchant&&t.desc?`<br><span style="color:#666">${esc(t.desc)}</span>`:''}</td><td>${esc(t.category)}</td><td>${esc(t.no||'')}</td><td class="n">${f2(num(t.vatAmount))}</td><td class="n">${money(num(t.amount),t.currency)}</td><td>${(t.fileIds||[]).length?'Var':''}</td></tr>`);
    const pages=[],PER=30;for(let i=0;i<Math.max(1,Math.ceil(rows.length/PER));i++){const last=i===Math.ceil(rows.length/PER)-1;
      pages.push(`${RP_CSS}<div class="rp">${head_(i?'Harcama ve fiş dökümü (devam)':'Harcama ve fiş dökümü')}<table><thead><tr><th>#</th><th>Tarih</th><th>Firma / açıklama</th><th>Gider türü</th><th>Fiş no</th><th class="n">KDV</th><th class="n">Tutar</th><th>Görsel</th></tr></thead><tbody>${rows.slice(i*PER,(i+1)*PER).join('')}</tbody>${last?`<tfoot><tr><td colspan="5">Toplam (${list.length} kayıt)</td><td class="n">${f2(vat)}</td><td class="n">${money(tot)}</td><td></td></tr></tfoot>`:''}</table>${last?`<div style="margin-top:5mm"><b>Gider türlerine göre</b><table style="width:60%;margin-top:1.5mm"><tbody>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<tr><td>${esc(c)}</td><td class="n">${money(v)}</td></tr>`).join('')}</tbody></table></div>`:''}<div style="flex:1"></div><div class="ft"><span>MaxWell Ön Muhasebe</span><span>Sayfa ${i+1}</span></div></div>`)}
    const withImg=list.filter(t=>(t.fileIds||[]).length);const imgs=[];let k=0;
    for(const t of withImg){for(const id of t.fileIds){k++;st(`Görseller yükleniyor ${k}…`);try{const f=await loadFile(id);let src='';
        if(/^image\//.test(f.mime))src=`data:${f.mime};base64,${f.b64}`;else if(/pdf/.test(f.mime)){const doc=await pdfOpen(b64ToU8(f.b64).buffer);src=(await pdfCanvas(doc,1,1.6)).toDataURL('image/jpeg',.8)}
        if(src)imgs.push({t,src})}catch(e){imgs.push({t,src:'',err:e.message})}}}
    for(let i=0;i<imgs.length;i+=2){const two=imgs.slice(i,i+2);pages.push(`${RP_CSS}<div class="rp">${head_('Fiş görselleri')}<div class="g">${two.map(({t,src,err})=>`<div><div class="cap"><b>${esc(t.merchant||t.category)}</b><br>${dmy(t.date)} · ${esc(t.category)}${t.no?' · Fiş no '+esc(t.no):''}<br>Tutar <b>${money(num(t.amount),t.currency)}</b> · KDV ${f2(num(t.vatAmount))}</div>${src?`<img src="${src}" alt="">`:`<p style="color:#B42B22">Görsel açılamadı: ${esc(err||'')}</p>`}</div>`).join('')}</div><div class="ft"><span>${co}</span><span>Sayfa ${pages.length+1}</span></div></div>`)}
    return await makePagesPDF(pages,'Harcama ve fiş dökümü '+per,(i,n)=>st(`PDF hazırlanıyor ${i+1}/${n}…`))}}
ACT.receiptsPdf=async(_,b)=>{const list=expList();if(!list.length)return toast('Seçili dönemde harcama yok.','err');busy(b,'Hazırlanıyor…');
  try{const per=periodLabel(Q.ep),buf=await receiptsPdfBuf(list,per,t=>{b.textContent=t});
    const w=await saveFile(safeName('Fisler '+per)+'.pdf',buf,'application/pdf');savedToast('PDF',w)}
  catch(e){toast('PDF oluşturulamadı: '+(e.message||e),'err')}finally{unbusy(b)}};
function periodLabel(v){if(!v)return'Tüm tarihler';const o=periodOpts().find(x=>x[0]===v);return o?o[1]:v}

/* ===== Sürüm ve güncelleme ===== */
const BUILD={version:'',repo:'',date:''};let UPD={latest:'',notes:'',state:'',pct:0,checked:0,err:''};
const vparts=v=>String(v||'').replace(/^v/i,'').split('.').map(x=>parseInt(x,10)||0);
const vcmp=(a,b)=>{const x=vparts(a),y=vparts(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)-(y[i]||0)}return 0};
const plat=()=>BR?'android':DSK?'desktop':'web';
function appVer(){return BUILD.version||(BR&&BR.version?String(BR.version()):'')||(DSK&&DSK.version)||''}
const relBase=()=>BUILD.repo?`https://github.com/${BUILD.repo}/releases/latest/download/`:'';
async function loadBuild(){try{const r=await fetch('build.json',{cache:'no-store'});if(r.ok)Object.assign(BUILD,await r.json())}catch(e){}renderNavFoot2()}
async function checkUpdate(force){if(!BUILD.repo||!navigator.onLine)return;if(!force&&Date.now()-UPD.checked<3*3600e3)return;UPD.checked=Date.now();
  try{const r=await fetch(`https://api.github.com/repos/${BUILD.repo}/releases/latest`,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();UPD.latest=String(j.tag_name||'').replace(/^v/i,'');UPD.notes=j.body||'';UPD.err=''}
  catch(e){UPD.err=/fetch|network/i.test(e.message||'')?'İnternet bağlantısı yok ya da GitHub’a ulaşılamadı':(e.message||String(e))}renderUpd();nRefreshSoon()}
const hasUpd=()=>UPD.latest&&appVer()&&vcmp(UPD.latest,appVer())>0;
function renderNavFoot2(){const f=$('#sfoot');if(f&&f.lastElementChild)f.lastElementChild.textContent='v'+(appVer()||'1.0')}
function renderUpd(){const bar=$('#updBar');if(!bar)return;const v=appVer(),min=S.minVersion||'';
  const blocked=appOn&&min&&v&&vcmp(v,min)<0;const blk=$('#updBlock');
  if(blocked){blk.hidden=false;blk.innerHTML=`<div><img src="img/mono.png" alt="MaxWell"><h2>Güncelleme gerekli</h2><p>Bu cihazdaki sürüm (${esc(v)}) artık kullanılamıyor. Yönetici en az ${esc(min)} sürümünü zorunlu yaptı. Güncelledikten sonra kaldığınız yerden devam edersiniz; verileriniz bulutta.</p>${updButton('Şimdi güncelle')}${isAdmin()?' <button class="btn sm" style="margin-left:8px;background:transparent;color:#fff;border-color:#4A4A47" data-act="unforceUpd">Zorunluluğu kaldır</button>':''}<p style="margin-top:14px;font-size:13px">${UPD.state==='progress'?`İndiriliyor: %${Math.round(UPD.pct)}`:UPD.state==='ready'?'İndirildi. Kurulum için program yeniden başlatılacak.':''}</p></div>`;return}
  blk.hidden=true;
  if(DSK&&UPD.state==='ready'){bar.innerHTML=`<div class="upd"><span><b>MaxWell Ön Muhasebe ${esc(UPD.dsVer||UPD.latest)}</b> indirildi. Kurmak için programı yeniden başlatın.</span><span class="sp"></span><button class="btn sm pri" data-act="doUpdate">Yeniden başlat ve kur</button></div>`;return}
  if(DSK&&UPD.state==='progress'){bar.innerHTML=`<div class="upd"><span>Yeni sürüm indiriliyor… %${Math.round(UPD.pct)}</span></div>`;return}
  if(hasUpd()&&!sessionStorage.getItem('mw-upd-x-'+UPD.latest)){bar.innerHTML=`<div class="upd"><span><b>Yeni sürüm ${esc(UPD.latest)}</b> yayında. Bu cihazda ${esc(v)} kullanılıyor.</span><span class="sp"></span>${updButton('Güncelle')}<button class="btn sm ghost" data-act="updLater">Sonra</button></div>`;return}
  bar.innerHTML=''}
function updButton(l){return`<button class="btn sm pri" data-act="doUpdate">${l}</button>`}
ACT.updLater=()=>{try{sessionStorage.setItem('mw-upd-x-'+UPD.latest,'1')}catch(e){}renderUpd()};
ACT.doUpdate=async()=>{const p=plat();
  if(p==='desktop'){if(UPD.state==='ready')return DSK.installUpdate();if(DSK.checkUpdate){DSK.checkUpdate();toast('Güncelleme indiriliyor; bitince haber verilecek.')}else if(relBase())openExt(relBase()+'MaxWell-OnMuhasebe-Kurulum.exe');return}
  if(p==='android'){if(!relBase())return toast('Güncelleme adresi bilinmiyor.','err');openExt(relBase()+'MaxWell-OnMuhasebe.apk');toast('APK indiriliyor. İnince dosyaya dokunup “Güncelle”yi seçin.');return}
  try{const rs=await navigator.serviceWorker?.getRegistrations?.();for(const r of rs||[])await r.update()}catch(e){}location.reload()};
function openExt(u){if(BR&&BR.openUrl){try{BR.openUrl(u);return}catch(e){}}const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
if(DSK&&DSK.onUpdate)DSK.onUpdate(s=>{UPD.state=s.state||'';UPD.pct=s.percent||0;if(s.version)UPD.dsVer=s.version;if(s.version&&!UPD.latest)UPD.latest=s.version;renderUpd();nRefreshSoon()});

/* ===== Bildirimler ===== */
const NCATS=[['pay','Ödemeler (alış faturası, harcama, açılış borcu)'],['rec','Tahsilatlar (müşteri vadeleri)'],['chq','Çek ve senet vadeleri'],['sal','Maaş günü'],['stock','Kritik stok'],['edoc','Mali mühür / e-imza ve kontör'],['upd','Yeni sürüm']];
const NDEF={on:true,lead:3,hour:9,cats:Object.fromEntries(NCATS.map(([k])=>[k,true]))};
function nset(){let o={};try{o=JSON.parse(localStorage.getItem('mw-notif')||'{}')||{}}catch(e){}return{...NDEF,...o,cats:{...NDEF.cats,...(o.cats||{})}}}
function nsave(o){try{localStorage.setItem('mw-notif',JSON.stringify(o))}catch(e){}nRefreshSoon(true)}
const nFired=()=>{try{return JSON.parse(localStorage.getItem('mw-nf')||'{}')}catch(e){return{}}};
function salaryDue(){const d=Math.min(28,Math.max(1,parseInt(S.salaryDay,10)||0));if(!d||!canView('staff'))return[];const act=EMP.filter(e=>e.active!==false&&num(e.salary)>0);if(!act.length)return[];
  const tot=act.reduce((s,e)=>s+num(e.salary),0),out=[],t=new Date();for(let m=0;m<2;m++){const x=new Date(t.getFullYear(),t.getMonth()+m,d);out.push({date:ymd(x),n:act.length,tot})}return out}
function critList(){return canView('stock')?PRD.filter(p=>p.kind!=='service'&&num(p.critical)>0&&stockOf(p.id)<=num(p.critical)):[]}
function nItems(){if(!appOn||!me)return[];const td=today(),ns=nset(),C_=ns.cats,lim=addDays(td,ns.lead),out=[];
  const pay=C_.pay&&(canView('purchases')||canView('cash'))?openItems('credit',['purchase','expense','opening'],null):[],rec=C_.rec&&(canView('sales')||canView('cash'))?openItems('debit',['sale','opening'],null):[];
  const sumT=a=>a.reduce((s,e)=>s+e.rem*rate(e.cur),0),dd=e=>e.due||e.date;
  const po=pay.filter(e=>dd(e)<td),ps=pay.filter(e=>dd(e)>=td&&dd(e)<=lim),ro=rec.filter(e=>dd(e)<td),rs=rec.filter(e=>dd(e)>=td&&dd(e)<=lim);
  if(po.length)out.push({id:'po',sev:'hot',t:`${po.length} ödemenin vadesi geçti`,b:`Toplam ${money(sumT(po))} · en eskisi ${dmy(po.map(dd).sort()[0])}`,go:'suppliers'});
  for(const e of ps.sort((a,b)=>dd(a).localeCompare(dd(b))).slice(0,6))out.push({id:'p'+e.cid+dd(e),sev:dd(e)===td?'hot':'warn',t:`${dd(e)===td?'Bugün':dmy(dd(e))} ödenecek: ${e.cname}`,b:`${money(e.rem,e.cur)} · ${e.no?e.desc+' '+e.no:e.desc}`,go:'contact',arg:e.cid});
  if(ro.length)out.push({id:'ro',sev:'warn',t:`${ro.length} alacağın vadesi geçti`,b:`Toplam ${money(sumT(ro))}`,go:'receivables'});
  for(const e of rs.sort((a,b)=>dd(a).localeCompare(dd(b))).slice(0,4))out.push({id:'r'+e.cid+dd(e),sev:'info',t:`${dd(e)===td?'Bugün':dmy(dd(e))} tahsil edilecek: ${e.cname}`,b:money(e.rem,e.cur),go:'contact',arg:e.cid});
  if(C_.chq&&canView('cash'))for(const q of CHQ.filter(q=>((q.dir==='in'&&q.status==='portfoy')||(q.dir==='out'&&q.status==='verildi'))&&q.dueDate&&q.dueDate<=lim))out.push({id:'q'+q.id,sev:q.dueDate<=td?'hot':'warn',t:`${q.dir==='out'?'Verilen':'Alınan'} ${q.type==='senet'?'senet':'çek'} vadesi ${q.dueDate<td?'geçti':q.dueDate===td?'bugün':dmy(q.dueDate)}`,b:`${conName(q.contactId)} · ${money(num(q.amount),q.currency)}`,go:'cheques'});
  if(C_.sal)for(const s of salaryDue())if(s.date>=td&&s.date<=lim)out.push({id:'sal'+s.date,sev:s.date===td?'hot':'warn',t:`${s.date===td?'Bugün':dmy(s.date)} maaş günü`,b:`${s.n} çalışan · ${money(s.tot)}`,go:'staff'});
  if(C_.stock){const cr=critList();if(cr.length)out.push({id:'stk',sev:'warn',t:`${cr.length} ürün kritik stok seviyesinde`,b:cr.slice(0,3).map(p=>p.name).join(', ')+(cr.length>3?' …':''),go:'products'})}
  if(C_.edoc&&canView('settings')&&S.edoc){const se=S.edoc.sealExpiry;if(se&&se<=addDays(td,30))out.push({id:'seal'+se,sev:se<=addDays(td,7)?'hot':'warn',t:se<td?'Mali mühür / e-imza süresi doldu':`Mali mühür / e-imza ${dmy(se)} tarihinde bitiyor`,b:'Entegratörünüzden yenileyin.',go:'edoc'});
    const cr=num(S.edoc.credits);if(S.edoc.credits!==''&&S.edoc.credits!=null&&cr<50)out.push({id:'cr',sev:'warn',t:`Kontör azaldı: ${cr}`,b:'Entegratörünüzden kontör yükleyin.',go:'edoc'})}
  if(C_.upd&&hasUpd())out.push({id:'upd'+UPD.latest,sev:'info',t:`Yeni sürüm ${UPD.latest} hazır`,b:'Güncellemek için dokunun.',act:'doUpdate'});
  return out}
function nSchedule(){const ns=nset(),C_=ns.cats;if(!ns.on||!appOn)return[];const td=today(),out=[],at=(ds)=>{const[y,m,d]=ds.split('-').map(Number);return new Date(y,m-1,d,ns.hour,0,0).getTime()},lim=addDays(td,40);
  const add=(id,ds,title,body,go,arg)=>{const t=at(ds);if(ds<=lim)out.push({id,at:t,title,body,route:go+(arg?':'+arg:'')})};const dd=e=>e.due||e.date;
  if(C_.pay){const pay=(canView('purchases')||canView('cash'))?openItems('credit',['purchase','expense','opening'],null):[];
    for(const e of pay){const d=dd(e);if(d<td)continue;const amt=money(e.rem,e.cur);if(ns.lead>0)add('pl'+e.cid+d,addDays(d,-ns.lead),`${ns.lead} gün sonra ödeme: ${e.cname}`,`${amt} · vade ${dmy(d)}`,'contact',e.cid);add('pd'+e.cid+d,d,`Bugün ödenecek: ${e.cname}`,amt,'contact',e.cid)}
    const po=pay.filter(e=>dd(e)<td);if(po.length)add('po'+td,addDays(td,1),`${po.length} ödemenin vadesi geçti`,'Ödenecekler listesini kontrol edin.','suppliers')}
  if(C_.rec&&(canView('sales')||canView('cash'))){for(const e of openItems('debit',['sale','opening'],null)){const d=dd(e);if(d<td)continue;add('rd'+e.cid+d,d,`Bugün tahsil edilecek: ${e.cname}`,money(e.rem,e.cur),'contact',e.cid)}}
  if(C_.chq&&canView('cash'))for(const q of CHQ.filter(q=>q.dueDate&&q.dueDate>=td&&((q.dir==='out'&&q.status==='verildi')||(q.dir==='in'&&q.status==='portfoy')))){const w=q.dir==='out'?'Verilen':'Alınan';if(ns.lead>0)add('ql'+q.id,addDays(q.dueDate,-ns.lead),`${w} çekin vadesi ${dmy(q.dueDate)}`,`${conName(q.contactId)} · ${money(num(q.amount),q.currency)}`,'cheques');add('qd'+q.id,q.dueDate,`${w} çekin vadesi bugün`,`${conName(q.contactId)} · ${money(num(q.amount),q.currency)}`,'cheques')}
  if(C_.sal)for(const s of salaryDue()){if(s.date<td)continue;if(ns.lead>0)add('sl'+s.date,addDays(s.date,-ns.lead),`${ns.lead} gün sonra maaş günü`,`${s.n} çalışan · ${money(s.tot)}`,'staff');add('sd'+s.date,s.date,'Bugün maaş günü',`${s.n} çalışan · ${money(s.tot)}`,'staff')}
  if(C_.stock){const cr=critList();if(cr.length)add('stk'+td,td,`${cr.length} ürün kritik stok seviyesinde`,cr.slice(0,3).map(p=>p.name).join(', '),'products')}
  if(C_.edoc&&canView('settings')&&S.edoc&&S.edoc.sealExpiry){const se=S.edoc.sealExpiry;for(const k of[30,7,1]){const d=addDays(se,-k);if(d>=td)add('se'+k+se,d,`Mali mühür / e-imza ${k} gün sonra bitiyor`,'Süresi dolmadan yenileyin.','edoc')}}
  const sod=new Date().setHours(0,0,0,0);return out.filter(e=>e.at>=sod).sort((a,b)=>a.at-b.at).slice(0,60)}
function renderBell(open){const it=nItems(),b=$('#nBtn');if(!b)return;const hot=it.filter(x=>x.sev==='hot').length;b.innerHTML=I.bell+(it.length?`<span class="bdg${hot?' hot':''}">${it.length>9?'9+':it.length}</span>`:'');b.title=it.length?`${it.length} bildirim`:'Bildirim yok';
  const p=$('#nPop');if(!p||(p.hidden&&!open))return;p.innerHTML=`<h4>Bildirimler<button data-act="nSettings">Ayarlar</button></h4>`+(nset().on&&notifPerm()==='default'?`<button class="ni info" data-act="nEnable"><i></i><span><b>Bu cihazda bildirimleri aç</b><small>Vadesi gelen ödemeler ve yeni sürümler için uyarı gösterilir.</small></span></button>`:'')+(it.length?it.map(x=>`<button class="ni ${x.sev}" ${x.act?`data-act="${x.act}"`:`data-go="${x.go}"${x.arg?` data-arg="${esc(x.arg)}"`:''}`}><i></i><span><b>${esc(x.t)}</b><small>${esc(x.b)}</small></span></button>`).join(''):'<p class="empty">Yaklaşan ödeme, tahsilat veya uyarı yok.</p>')}
document.addEventListener('click',e=>{if(e.target.closest('#nPop [data-go],#nPop [data-act]'))setTimeout(()=>{$('#nPop').hidden=true},0)});
let nT=0,lastSched='',schedAt=0;
function nRefreshSoon(force){clearTimeout(nT);nT=setTimeout(()=>nRefresh(force),force?50:1500)}
function nRefresh(force){if(!appOn)return;renderBell();const ev=nSchedule(),key=JSON.stringify(ev.map(e=>[e.id,e.at]));
  if(BR&&BR.schedule){if(force||key!==lastSched){lastSched=key;schedAt=Date.now();try{BR.schedule(JSON.stringify(nset().on?ev.filter(e=>e.at>Date.now()):[]))}catch(e){}}nTick();return}
  lastSched=key;nTick()}
async function nDeliver(e){const fired=nFired();fired[e.id]=Date.now();try{localStorage.setItem('mw-nf',JSON.stringify(Object.fromEntries(Object.entries(fired).filter(([,t])=>t>Date.now()-60*864e5))))}catch(x){}
  if(BR&&BR.notifyNow){try{BR.notifyNow(e.title,e.body,e.route)}catch(x){}return}
  if(DSK&&DSK.notify){DSK.notify(e.title,e.body,e.route);return}
  if('Notification'in window&&Notification.permission==='granted'){
    try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg&&reg.showNotification){await reg.showNotification(e.title,{body:e.body,icon:'icon-192.png',badge:'icon-192.png',tag:e.id,data:{route:e.route||''}});return}}catch(x){}
    try{const n=new Notification(e.title,{body:e.body,icon:'icon-192.png',tag:e.id});n.onclick=()=>{window.focus();openRoute(e.route);n.close()}}catch(x){}}}
function nTick(){if(!appOn||!nset().on)return;const fired=nFired(),now=Date.now(),sod=new Date().setHours(0,0,0,0);for(const e of nSchedule())if(e.at<=now&&e.at>=sod&&!fired[e.id]&&(!BR||e.at<=schedAt))nDeliver(e)}
setInterval(()=>{nTick();if(appOn)renderBell()},60000);
function openRoute(r){if(!r||!appOn)return;const[a,b]=String(r).split(':');if(ROUTES[a])go(a,b||undefined)}
window.__openRoute=r=>{if(appOn)openRoute(r);else window.__pendRoute=r};
if(DSK&&DSK.onRoute)DSK.onRoute(r=>window.__openRoute(r));
function notifPerm(){if(BR&&BR.notifyPermission){try{return String(BR.notifyPermission())}catch(e){return'default'}}if(DSK)return'granted';return'Notification'in window?Notification.permission:'unsupported'}
async function askNotifPerm(){if(BR&&BR.requestNotify){try{BR.requestNotify()}catch(e){}return}if(!DSK&&'Notification'in window&&Notification.permission==='default'){try{await Notification.requestPermission()}catch(e){}}}
ACT.nSettings=()=>{$('#nPop').hidden=true;const s=nset(),perm=notifPerm();
  openForm({title:'Bildirim ayarları',top:`<p class="hint" style="margin-top:0">Hangi konularda bildirim almak istediğinizi seçin. Bu ayarlar yalnızca bu cihazda geçerlidir; başka cihazlarda ayrıca seçilir.</p>${IOS&&!STANDALONE&&!BR?`<div class="alert info">iPhone’da bildirim için MaxWell’i önce ana ekrana ekleyin (Safari → ••• → Paylaş → Ana Ekrana Ekle) ve ana ekrandaki simgeden açın.</div>`:perm==='denied'?`<div class="alert">Bu cihazda bildirim izni kapalı. ${BR?'Telefon ayarları → Uygulamalar → MaxWell → Bildirimler bölümünden açın.':IOS?'iPhone Ayarlar → Bildirimler → MaxWell bölümünden açın.':'Tarayıcının site ayarlarından bildirimlere izin verin.'}</div>`:perm==='default'?`<div class="alert info">Bildirim gösterebilmek için izin gerekiyor. Kaydet’e bastığınızda izin istenecek.</div>`:''}${plat()==='web'?`<p class="hint">${IOS?'iPhone’da bildirimler uygulama açıkken ya da arka plandayken gelir; uygulama tamamen kapalıyken gelmez. Vadesi gelenler her açılışta zil simgesinde de görünür.':'Web sürümünde bildirimler yalnızca sayfa açıkken gelir.'}</p>`:''}`,
    fields:[{k:'on',l:'Bildirimleri göster',t:'check'},{k:'lead',l:'Kaç gün önceden haber verilsin',t:'select',o:[['0','Yalnızca vade günü'],['1','1 gün önce'],['2','2 gün önce'],['3','3 gün önce'],['5','5 gün önce'],['7','1 hafta önce']],blank:false},{k:'hour',l:'Bildirim saati',t:'select',o:[7,8,9,10,11,12,13,14,17].map(h=>[String(h),String(h).padStart(2,'0')+':00']),blank:false},
      {k:'_h',t:'info',full:1,html:()=>'<b style="display:block;margin-top:6px">Bildirim konuları</b>'},...NCATS.map(([k,l])=>({k:'c_'+k,l,t:'check',full:1,show:v=>!!v.on}))],
    data:{on:s.on,lead:String(s.lead),hour:String(s.hour),...Object.fromEntries(NCATS.map(([k])=>['c_'+k,s.cats[k]!==false]))},saveLabel:'Kaydet',
    onSave:async v=>{nsave({on:!!v.on,lead:+v.lead,hour:+v.hour,cats:Object.fromEntries(NCATS.map(([k])=>[k,!!v['c_'+k]]))});if(v.on)await askNotifPerm();renderBell();toast('Bildirim ayarları kaydedildi')}})};
window.__notifPerm=()=>{renderBell(true);nRefreshSoon(true)};
ACT.nEnable=async()=>{await askNotifPerm();renderBell(true)};
ACT.nTest=()=>{const e={id:'test'+Date.now(),title:'MaxWell Ön Muhasebe',body:'Bildirimler bu cihazda çalışıyor.',route:'dash'};if(BR&&BR.notifyNow){try{BR.notifyNow(e.title,e.body,e.route)}catch(x){}}else nDeliver(e)};

/* ===== Uygulama sürümü sayfası ===== */
ROUTES.appver={t:'Sürüm ve Bildirimler',g:'Ayarlar',perm:'settings',r:()=>pageAppVer()};
function pageAppVer(){return{head:head('Bu cihazdaki sürüm, yayındaki en son sürüm ve zorunlu güncelleme. Bildirim ayarları her cihazda ayrı yapılır.',btn('Güncellemeleri denetle','updCheck')+btn('Bildirim ayarları','nSettings')+btn('Deneme bildirimi','nTest')),body:()=>{const v=appVer(),min=S.minVersion||'',P=IOS&&plat()==='web'?(STANDALONE?'iPhone / iPad uygulaması':'iPhone / iPad, Safari'):{android:'Android uygulaması',desktop:'Windows programı',web:'Web sürümü'}[plat()];
  const links=BUILD.repo?`<div class="kv"><span>Windows</span><a href="${relBase()}MaxWell-OnMuhasebe-Kurulum.exe" target="_blank" rel="noopener">MaxWell-OnMuhasebe-Kurulum.exe</a><span>Android</span><a href="${relBase()}MaxWell-OnMuhasebe.apk" target="_blank" rel="noopener">MaxWell-OnMuhasebe.apk</a><span>Web</span><a href="https://${esc(BUILD.repo.split('/')[0])}.github.io/${esc(BUILD.repo.split('/')[1])}/" target="_blank" rel="noopener">${esc(BUILD.repo.split('/')[0])}.github.io/${esc(BUILD.repo.split('/')[1])}</a><span>iPhone / iPad</span><b style="font-weight:500">Web adresini Safari’de açın → ••• → Paylaş → Ana Ekrana Ekle</b></div>`:'<p class="hint">İndirme adresleri GitHub’da oluşturulan sürümlerde görünür.</p>';
  return kpis([['Bu cihaz',esc(v||'bilinmiyor'),P],['Yayındaki son sürüm',esc(UPD.latest||'—'),UPD.err?'Denetlenemedi: '+esc(UPD.err):UPD.checked?'Denetlendi':'',hasUpd()?'acc':''],['Zorunlu en düşük sürüm',esc(min||'Yok'),min?'Daha eski cihazlar açılmaz':'Tüm sürümler çalışır']])+
    `<div class="card"><h3>Herkesi güncellemeye zorla</h3><p class="hint" style="margin-top:0">Yeni sürüm yayınlandığında bütün cihazlarda uyarı çıkar. Zorunlu yaparsanız eski sürümü kullanan cihazlar güncellenmeden açılmaz. Windows programı güncellemeyi kendisi indirip kurar; telefonda yeni APK indirilip üzerine kurulur.</p>
    <div class="row">${isAdmin()&&UPD.latest?`<button class="btn pri" data-act="forceUpd">${esc(UPD.latest)} sürümünü zorunlu yap</button>`:''}${isAdmin()&&min?'<button class="btn" data-act="unforceUpd">Zorunluluğu kaldır</button>':''}${!isAdmin()?'<span class="hint">Yalnızca yönetici değiştirebilir.</span>':''}</div></div>
    <div class="card"><h3>İndirme adresleri</h3>${links}</div>${UPD.notes?`<div class="card"><h3>Sürüm notları</h3><p style="white-space:pre-wrap;margin:0">${esc(UPD.notes)}</p></div>`:''}`}}}
ACT.updCheck=async(_,b)=>{busy(b,'Denetleniyor…');if(DSK&&DSK.checkUpdate)DSK.checkUpdate();await checkUpdate(true);unbusy(b);rerender();toast(hasUpd()?`Yeni sürüm var: ${UPD.latest}`:UPD.err?'Denetlenemedi: '+UPD.err:'Bu cihaz güncel.')};
ACT.forceUpd=async()=>{if(!isAdmin()||!UPD.latest)return;if(!await ask(`${UPD.latest} sürümünden eski cihazlar güncellenmeden açılmayacak. Devam edilsin mi?`,'Zorunlu yap'))return;S.minVersion=UPD.latest;putSettings();invalidate();rerender();renderUpd();toast('Zorunlu güncelleme açıldı')};
ACT.unforceUpd=()=>{if(!isAdmin())return;S.minVersion='';putSettings();rerender();renderUpd();toast('Zorunlu güncelleme kaldırıldı')};

/* ===== Başlangıç bağlantıları ===== */
function extOnApp(){safeOnApp();loadBuild().then(()=>{renderUpd();checkUpdate();if(S.fxAuto!==false)fetchTcmb()});setInterval(()=>checkUpdate(),3*3600e3);nRefreshSoon(true);if(BR&&nset().on&&notifPerm()==='default')setTimeout(askNotifPerm,4000);if(window.__pendRoute){const r=window.__pendRoute;window.__pendRoute=null;setTimeout(()=>openRoute(r),300)}}

/* ===== TCMB döviz kurları (otomatik) ===== */
let FX={date:'',src:'',at:0,c:{}};window.__fx=null;
try{const j=JSON.parse(localStorage.getItem('mw-tcmb')||'null');if(j&&j.c&&Object.keys(j.c).length){FX=j;window.__fx=Object.fromEntries(Object.entries(j.c).map(([k,v])=>[k,v.sell]))}}catch(e){}
function parseTcmb(xml){const d=new DOMParser().parseFromString(String(xml||''),'application/xml');const root=d.getElementsByTagName('Tarih_Date')[0];if(!root)throw new Error('TCMB yanıtı okunamadı');const c={};
  for(const cu of d.getElementsByTagName('Currency')){const k=cu.getAttribute('Kod')||cu.getAttribute('CurrencyCode');const g=n=>{const e=cu.getElementsByTagName(n)[0];return e?parseFloat(e.textContent):NaN};const unit=g('Unit')||1,sell=g('ForexSelling'),buy=g('ForexBuying');
    if(k&&sell>0){const nm=cu.getElementsByTagName('Isim')[0];c[k]={sell:sell/unit,buy:(buy>0?buy:sell)/unit,name:nm?nm.textContent.trim():k}}}
  if(!c.USD)throw new Error('TCMB yanıtında kur yok');return{date:root.getAttribute('Tarih')||'',bulletin:root.getAttribute('Bulten_No')||'',c}}
function setFx(r,src){const prev=FX.c||{};FX={...r,src,at:Date.now(),prev:FX.date&&FX.date!==r.date?Object.fromEntries(Object.entries(prev).map(([k,v])=>[k,v.sell])):(FX.prev||{})};delete FX.err;
  window.__fx=Object.fromEntries(Object.entries(r.c).map(([k,v])=>[k,v.sell]));try{localStorage.setItem('mw-tcmb',JSON.stringify(FX))}catch(e){}
  if(typeof invalidate==='function')invalidate();if(appOn){rerenderSoon();const fl=$('#fxLive');if(fl)fl.innerHTML=fxLiveHTML()}}
let fxBusy=false;
async function fetchTcmb(force){if(fxBusy||(!force&&FX.at&&Date.now()-FX.at<30*60e3))return;fxBusy=true;let xml=null,src='';
  try{
    if(DSK&&DSK.tcmb){try{xml=await DSK.tcmb();src='TCMB'}catch(e){}}
    if(!xml&&BR&&BR.fetchTcmb){try{xml=await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('zaman aşımı')),20000);window.__tcmbCb=(x,err)=>{clearTimeout(t);x?ok(x):no(new Error(err||'hata'))};BR.fetchTcmb()});src='TCMB'}catch(e){}}
    if(!xml&&BUILD.repo){try{const r=await fetch(`https://raw.githubusercontent.com/${BUILD.repo}/kurlar/tcmb.xml`,{cache:'no-store'});if(r.ok){xml=await r.text();src='TCMB'}}catch(e){}}
    if(!xml){try{const r=await fetch('https://www.tcmb.gov.tr/kurlar/today.xml',{cache:'no-store'});if(r.ok){xml=await r.text();src='TCMB'}}catch(e){}}
    if(!xml){FX.err='TCMB’ye ulaşılamadı';return}
    try{setFx(parseTcmb(xml),src)}catch(e){FX.err=e.message}}
  finally{fxBusy=false;const fl=$('#fxLive');if(fl)fl.innerHTML=fxLiveHTML()}}
const FXSHOW=['USD','EUR','GBP'];
function fxChip(k){const v=FX.c&&FX.c[k];if(!v)return'';const p=FX.prev&&FX.prev[k],d=p?v.sell-p:0,arr=d>0.00005?'<em class="up" title="Önceki günden yüksek">▲</em>':d<-0.00005?'<em class="dn" title="Önceki günden düşük">▼</em>':'';
  return`<div class="fxc"><span class="fxk">${k}</span><b>${NF4.format(v.sell)}</b>${arr}<small>Alış ${NF4.format(v.buy)}</small></div>`}
function fxLiveHTML(){if(S.fxAuto===false)return'';const has=FX.c&&FX.c.USD;return`<div class="fxbar">${has?FXSHOW.map(fxChip).join(''):'<span class="mut">Kurlar henüz alınmadı.</span>'}<div class="fxm">${has?`TCMB · ${esc(FX.date)} · döviz satış`:''}${FX.err?` <span class="late">${esc(FX.err)}</span>`:''}<button type="button" class="lnk" data-act="fxRefresh">Şimdi güncelle</button></div></div>`}
ACT.fxRefresh=async(_,b)=>{busy(b,'Alınıyor…');await fetchTcmb(true);unbusy(b);toast(FX.err?'Kur alınamadı: '+FX.err:`TCMB kurları güncellendi (${FX.date})`,FX.err?'err':'')};
setInterval(()=>{if(appOn&&S.fxAuto!==false)fetchTcmb()},10*60e3);

/* ===== Veri güvenliği: işlem geçmişi, silinenler kutusu, dönem kilidi, yedekler ===== */
let auditOff=false,TRASH=null,AUD={rows:[],last:null,done:false,loading:false,err:''},BKI=null,BKMETA=null;
const COLT={docs:'Belgeler',txns:'Kasa, banka ve harcamalar',contacts:'Cari kartlar',products:'Ürün ve hizmetler',accounts:'Kasa ve banka hesapları',cheques:'Çek ve senetler',stock:'Stok hareketleri',warehouses:'Depolar',employees:'Çalışanlar',settings:'Ayarlar',users:'Kullanıcılar'};
const ACTT={create:'Ekledi',update:'Değiştirdi',delete:'Sildi',restore:'Geri aldı',lock:'Dönem kilidi',purge:'Kalıcı olarak sildi',user:'Kullanıcı'};
const TRASH_DAYS=30;

/* --- kayıt adı ve değişiklik özeti --- */
function recLabel(col,r){if(!r)return'';try{switch(col){
  case'docs':{const n=r.buyerName||(r.buyer&&r.buyer.name)||'';return`${(KIND[r.kind]||{t:'Belge'}).t} ${r.no||''}${n?' — '+n:''}`.replace(/\s+/g,' ').trim()}
  case'txns':{const who=r.contactId?conName(r.contactId):r.merchant||r.empName||r.category||'';return`${TXK[r.kind]||'Hareket'} ${money(num(r.amount),r.currency||'TRY')}${who?' — '+who:''}`}
  case'contacts':return'Cari: '+(r.name||'');
  case'products':return'Ürün / hizmet: '+(r.name||'');
  case'accounts':return'Hesap: '+(r.name||'');
  case'cheques':return`${r.type==='senet'?'Senet':'Çek'} ${r.no||''} ${money(num(r.amount),r.currency||'TRY')}${r.contactId?' — '+conName(r.contactId):''}`.replace(/\s+/g,' ');
  case'stock':return`Stok ${r.kind==='out'?'çıkışı':r.kind==='transfer'?'transferi':'girişi'} — ${(prdById(r.productId)||{}).name||''} ${fq(num(r.qty))}`;
  case'warehouses':return'Depo: '+(r.name||'');
  case'employees':return'Çalışan: '+(r.name||'');
  default:return r.name||r.id||''}}catch(e){return String(r.id||'')}}
const FL={date:'Tarih',dueDate:'Vade',no:'Numara',status:'Durum',amount:'Tutar',currency:'Para birimi',fx:'Kur',desc:'Açıklama',notes:'Not',category:'Gider türü',vatAmount:'KDV tutarı',vatRate:'KDV oranı',contactId:'Cari',accountId:'Hesap',toAccountId:'Karşı hesap',employeeId:'Çalışan',productId:'Ürün',warehouseId:'Depo',toWarehouseId:'Hedef depo',qty:'Miktar',name:'Ad / unvan',phone:'Telefon',email:'E-posta',address:'Adres',city:'İlçe / il',taxNo:'Vergi no',taxOffice:'Vergi dairesi',opening:'Açılış bakiyesi',openingDate:'Açılış tarihi',payDays:'Vade (gün)',iban:'IBAN',merchant:'Firma / satıcı',sellPrice:'Satış fiyatı',buyPrice:'Alış fiyatı',critical:'Kritik stok',unit:'Birim',code:'Kod',salary:'Maaş',ettn:'ETTN',eType:'Fatura türü',ref:'Referans',paid:'Ödeme durumu',payType:'Ödeme türü',period:'Dönem',issueDate:'Düzenleme tarihi',statusDate:'Durum tarihi',bank:'Banka',affectStock:'Stoğa etkisi',archived:'Arşiv',type:'Tür',kind:'Tür',commission:'Komisyon',amountTo:'Karşı tutar',endorsedTo:'Ciro edilen',validDays:'Geçerlilik',deliveryDate:'Teslim tarihi',dir:'Yön',fileIds:'Ekler',sig:'İmzalar',svc:'Servis bilgileri',cond:'Koşullar',bankIds:'Banka hesapları',method:'Ödeme yöntemi',position:'Görevi',tckn:'T.C. kimlik no',barcode:'Barkod',contact:'Yetkili',showStamp:'Kaşe',sourceNo:'Kaynak belge'};
const NODIFF=new Set(['updatedAt','updatedBy','createdAt','createdBy','total','net','vatTotal','buyerName','id','isNew','autoNo','scanInfo','pendingFiles','dropIds']);
function fmtV(k,v,r){if(v===undefined||v===null||v==='')return'—';if(typeof v==='boolean')return v?'Evet':'Hayır';
  if(/Id$/.test(k)||k==='endorsedTo'){return k==='contactId'||k==='endorsedTo'?conName(v):k==='accountId'||k==='toAccountId'?accName(v):k==='employeeId'?((empById(v)||{}).name||'—'):k==='productId'?((prdById(v)||{}).name||'—'):k==='warehouseId'||k==='toWarehouseId'?whName(v):String(v)}
  if(k==='status'&&r&&r.kind&&KIND[r.kind])return KIND[r.kind].st[v]||v;
  if(k==='kind'&&TXK[v])return TXK[v];
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(v)))return dmy(v);
  if(typeof v==='object')return'…';const s=String(v);if(s.startsWith('data:'))return'görsel';return s.length>60?s.slice(0,57)+'…':s}
function diffRec(col,a,b){if(!a||!b)return[];const out=[],add=(f,x,y)=>out.push({f:String(f),a:String(x).slice(0,80),b:String(y).slice(0,80)});
  if(col==='docs'){try{const ta=calc(a).total,tb=calc(b).total;if(Math.abs(ta-tb)>0.004)add('Toplam',money(ta,a.currency||'TRY'),money(tb,b.currency||'TRY'))}catch(e){}
    if(JSON.stringify(a.items||[])!==JSON.stringify(b.items||[])){const na=(a.items||[]).filter(used).length,nb=(b.items||[]).filter(used).length;add('Kalemler',na+' kalem',nb+' kalem'+(na===nb?' (değişti)':''))}
    const ba=a.buyer||{},bb=b.buyer||{};if((ba.name||'')!==(bb.name||''))add('Cari',ba.name||'—',bb.name||'—');else if(JSON.stringify(ba)!==JSON.stringify(bb))add('Cari bilgileri','','güncellendi')}
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(NODIFF.has(k)||(col==='docs'&&(k==='items'||k==='buyer')))continue;const x=a[k],y=b[k];
    if(JSON.stringify(x??'')===JSON.stringify(y??''))continue;
    if((x&&typeof x==='object')||(y&&typeof y==='object')){add(FL[k]||k,'','güncellendi');continue}
    add(FL[k]||k,fmtV(k,x,a),fmtV(k,y,b))}
  return out.slice(0,14)}
const SETL={company:'Şirket bilgileri',prefix:'Belge ön ekleri',fx:'Döviz kurları',fxAuto:'Otomatik kur',cond:'Varsayılan koşullar',terms:'Proforma şartları',stampImg:'Kaşe görseli',logoImg:'Logo',accent:'Vurgu rengi',bilingual:'İki dilli belge',expenseCats:'Gider türleri',edoc:'e-Dönüşüm',minVersion:'Zorunlu sürüm',vat:'Varsayılan KDV',currency:'Varsayılan para birimi',payDays:'Varsayılan vade',validDays:'Teklif geçerliliği',startNo:'Başlangıç numarası',notes:'Teklif notu',invoiceNote:'Fatura notu',salaryDay:'Maaş günü',svcRate:'Servis işçilik ücreti',svcNote:'Servis notu',babsLimit:'Ba-Bs sınırı',showStamp:'Kaşe gösterimi',showIdNo:'T.C. kimlik no gösterimi'};
function settingsDiff(a,b){const out=[];for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){if(k==='lockDate'||k==='expenseCatsText')continue;if(JSON.stringify(a[k]??'')!==JSON.stringify(b[k]??''))out.push({f:SETL[k]||k,a:'',b:'güncellendi'})}return out.slice(0,14)}

/* --- işlem geçmişi kaydı (değişiklikle aynı toplu yazımda) --- */
function auditAdd(b,act,col,rec,old,o){if(auditOff||!meUid||!fs)return;try{const r=rec||old||{};o=o||{};
  b.set(fs.collection('audit').doc(),{at:FV.serverTimestamp(),ms:Date.now(),uid:meUid,user:(me&&(me.name||me.username))||'',act,col,rid:String(r.id||''),label:String(o.label||recLabel(col,r)).slice(0,160),ch:o.ch||(act==='update'?diffRec(col,old,rec):[])})}catch(e){}}
function auditNow(act,col,label,ch,rid){if(auditOff||!fs)return;const b=fs.batch();auditAdd(b,act,col,{id:rid||''},null,{label,ch:ch||[]});b.commit().catch(()=>{})}

/* --- dönem kilidi --- */
const LOCKK={docs:r=>['sale','purchase','dispatch'].includes(r.kind),txns:()=>true,stock:()=>true};
const inLock=(col,r)=>{const L=S.lockDate;return!!(L&&r&&LOCKK[col]&&LOCKK[col](r)&&(r.date||'')<=L)};
const lockMsg=()=>`${dmy(S.lockDate)} ve öncesi kilitli bir dönem; bu kayıt eklenemez, değiştirilemez veya silinemez. Gerekirse yönetici Ayarlar → Veri güvenliği bölümünden kilidi açabilir.`;
function lockHit(col,old,neu){return inLock(col,old)||inLock(col,neu)?lockMsg():''}
const lastMonthEnd=()=>{const d=new Date();d.setDate(0);return ymd(d)};
async function setLock(v){const old=S.lockDate||'';try{const b=fs.batch();b.set(fs.doc('settings/company'),{lockDate:v},{merge:true});auditAdd(b,'lock','settings',{id:'company'},null,{label:`Dönem kilidi: ${old?dmy(old)+' ve öncesi':'yok'} → ${v?dmy(v)+' ve öncesi':'kaldırıldı'}`,ch:[]});await withTimeout(b.commit(),15000);S.lockDate=v;invalidate();toast(v?`${dmy(v)} ve öncesi kilitlendi`:'Dönem kilidi kaldırıldı');refreshBody()}catch(e){toast('Kilit kaydedilemedi: '+fbErr(e),'err')}}
ACT.lockSet=async()=>{const v=($('#lockIn')||{}).value;if(!v)return toast('Kilitlenecek son tarihi seçin.','err');if(v>today())return toast('Gelecek bir tarih kilitlenemez.','err');
  const n=DOCS.filter(d=>inLockAt('docs',d,v)).length+TX.filter(t=>inLockAt('txns',t,v)).length;
  if(!await ask(`${dmy(v)} ve öncesindeki ${n} kayıt (faturalar, irsaliyeler, kasa-banka hareketleri, harcamalar, stok hareketleri) kilitlenecek; artık eklenemez, değiştirilemez, silinemez. Devam edilsin mi?`,'Kilitle'))return;setLock(v)};
ACT.lockLast=async()=>{const v=lastMonthEnd();const i=$('#lockIn');if(i)i.value=v;ACT.lockSet()};
ACT.lockOff=async()=>{if(!await ask('Dönem kilidi kaldırılsın mı? Geçmiş kayıtlar yeniden değiştirilebilir hâle gelir.','Kilidi kaldır'))return;setLock('')};
const inLockAt=(col,r,L)=>!!(L&&r&&LOCKK[col]&&LOCKK[col](r)&&(r.date||'')<=L);

/* --- silinenler kutusu --- */
async function loadTrash(){try{const q=await fs.collection('trash').get();TRASH=q.docs.map(x=>({...x.data(),id:x.id})).sort((a,b)=>(b.ms||0)-(a.ms||0))}catch(e){TRASH=[];toast('Silinenler kutusu okunamadı: '+fbErr(e),'err')}if(route==='trash'||route==='safety')refreshBody()}
const trLeft=t=>Math.max(0,TRASH_DAYS-Math.floor((Date.now()-(t.ms||0))/DAY));
function pageTrash(){if(TRASH===null)loadTrash();return{head:head(`Silinen kayıtlar ${TRASH_DAYS} gün burada saklanır; bu sürede geri alınabilir. Süre dolunca ekleriyle birlikte kalıcı olarak silinir.`,btn('Yenile','trReload','','ghost')+(TRASH&&TRASH.length?btn('Kutuyu boşalt','trEmpty','','ghost danger'):''),search('tq','Kayıt veya silen kişi ara…')),body:trashBody}}
function trashBody(){if(TRASH===null)return'<div class="card"><p class="empty">Yükleniyor…</p></div>';const list=TRASH.filter(t=>qmatch('tq',t.label,t.by,COLT[t.col]));
  return tbl([{l:'Kayıt',v:t=>`<b>${esc(t.label||t.rid)}</b><small class="sub">${esc(COLT[t.col]||t.col)}</small>`},{l:'Silen',v:t=>`${esc(t.by||'—')}<small class="sub">${t.ms?new Date(t.ms).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'}):''}</small>`},{l:'Kalan süre',v:t=>`<span class="${trLeft(t)<=5?'late':''}">${trLeft(t)} gün</span>`},{l:'',c:'r',v:t=>`<span class="rowbtns">${btn('Geri al','trRestore',t.id,'sm pri')}${btn('Kalıcı sil','trPurge',t.id,'sm ghost danger')}</span>`}],list,{empty:TRASH.length?'Aramaya uyan kayıt yok.':'Silinenler kutusu boş.',m:{t:0,s:1,b:2,a:3}})}
ACT.trReload=()=>{TRASH=null;refreshBody();loadTrash()};
ACT.trRestore=async id=>{const t=(TRASH||[]).find(x=>x.id===id);if(!t||!t.data)return;const r=clone(t.data);
  if(t.col==='docs'&&r.no&&DOCS.some(x=>x.id!==r.id&&x.kind===r.kind&&x.no===r.no)&&!await ask(`${r.no} numarası başka bir belgede kullanılıyor. Yine de geri alınsın mı?`,'Geri al'))return;
  if(t.col==='employees'&&!canView('staff'))return toast('Çalışan kayıtlarını görme yetkiniz yok.','err');
  if(!putDoc(t.col,r,{act:'restore'}))return;fs.collection('trash').doc(id).delete().catch(()=>{});TRASH=TRASH.filter(x=>x.id!==id);toast('Geri alındı: '+(t.label||''));refreshBody()};
function purgeOne(t,quiet){if(t.data&&t.data.fileIds&&t.data.fileIds.length)dropFiles(t.data.fileIds);fs.collection('trash').doc(t.id).delete().catch(()=>{});if(!quiet)auditNow('purge',t.col,t.label||'',[],t.rid)}
ACT.trPurge=async id=>{const t=(TRASH||[]).find(x=>x.id===id);if(!t)return;if(!await ask(`“${t.label}” kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`,'Kalıcı sil'))return;purgeOne(t);TRASH=TRASH.filter(x=>x.id!==id);refreshBody()};
ACT.trEmpty=async()=>{if(!TRASH||!TRASH.length)return;if(!await ask(`Silinenler kutusundaki ${TRASH.length} kayıt kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`,'Kutuyu boşalt'))return;for(const t of TRASH)purgeOne(t,true);auditNow('purge','settings',`Silinenler kutusu boşaltıldı (${TRASH.length} kayıt)`);TRASH=[];go('trash')};
async function purgeTrash(){if(!isAdmin())return;try{const q=await fs.collection('trash').where('ms','<',Date.now()-TRASH_DAYS*DAY).get();for(const x of q.docs)purgeOne({...x.data(),id:x.id},true)}catch(e){}}

/* --- işlem geçmişi ekranı --- */
const AUD_PAGE=150;
async function loadAudit(more){if(AUD.loading||(more&&AUD.done))return;AUD.loading=true;AUD.err='';if(!more){AUD.rows=[];AUD.last=null;AUD.done=false}
  try{let q=fs.collection('audit').orderBy('at','desc');if(more&&AUD.last)q=q.startAfter(AUD.last);const r=await q.limit(AUD_PAGE).get();
    AUD.rows=AUD.rows.concat(r.docs.map(x=>({...x.data({serverTimestamps:'estimate'}),id:x.id})));AUD.last=r.docs[r.docs.length-1]||AUD.last;AUD.done=r.docs.length<AUD_PAGE}
  catch(e){AUD.err=fbErr(e)}AUD.loading=false;if(route==='audit')refreshBody()}
const audMs=a=>tsMs(a.at)||a.ms||0;
function pageAudit(){if(!AUD.rows.length&&!AUD.loading&&!AUD.err)loadAudit(false);const users=[...new Set(AUD.rows.map(a=>a.user).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
  return{head:head('Kimin, neyi, ne zaman eklediği, değiştirdiği veya sildiği. Kayıtlar değiştirilemez ve silinemez; yalnızca yöneticiler görür.',btn('Yenile','audReload','','ghost'),search('aq','Kayıt, kişi veya alan ara…')+selFilter('au',users.map(u=>[u,u]),'Tüm kişiler')+selFilter('ac',Object.entries(COLT),'Tüm bölümler')+selFilter('aa',[['create','Ekleme'],['update','Değişiklik'],['delete','Silme'],['restore','Geri alma'],['lock','Dönem kilidi'],['purge','Kalıcı silme'],['user','Kullanıcı işlemleri']],'Tüm işlemler')),body:auditBody}}
function audEntry(a,withOpen){const d=new Date(audMs(a)),t=`${pad(d.getHours())}:${pad(d.getMinutes())}`;const ini=(a.user||'?').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toLocaleUpperCase('tr');
  const open=withOpen&&['create','update','restore'].includes(a.act)&&a.rid&&canOpenRec(a.col,a.rid);
  return`<li class="au ${esc(a.act)}"><span class="av">${esc(ini)}</span><div><div class="aut"><b>${esc(a.user||'—')}</b><span class="ach ${esc(a.act)}">${esc(ACTT[a.act]||a.act)}</span><time>${t}</time></div><div class="aul">${open?`<button class="lnk" data-act="audOpen" data-id="${esc(a.col+'|'+a.rid)}">${esc(a.label||'')}</button>`:esc(a.label||'')}</div>${(a.ch||[]).length?`<ul class="chg">${a.ch.map(c=>`<li><span>${esc(c.f)}</span>${c.a?`<s>${esc(c.a)}</s> → `:''}<b>${esc(c.b)}</b></li>`).join('')}</ul>`:''}</div></li>`}
function audDay(ms){const d=new Date(ms);return`${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ${['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'][d.getDay()]}`}
function audGroups(list,withOpen){let h='',day='';for(const a of list){const k=audDay(audMs(a));if(k!==day){if(day)h+='</ul>';h+=`<h4 class="aud-d">${esc(k)}</h4><ul class="aud">`;day=k}h+=audEntry(a,withOpen)}return h+(day?'</ul>':'')}
function auditBody(){if(AUD.err)return`<div class="card"><p class="empty">İşlem geçmişi okunamadı: ${esc(AUD.err)}</p><p class="hint">Firestore güvenlik kuralları güncel değilse bu ekran açılmaz (Kurulum rehberi, 3. adım).</p></div>`;
  if(!AUD.rows.length)return`<div class="card"><p class="empty">${AUD.loading?'Yükleniyor…':'Henüz kayıtlı işlem yok. Bu sürümden itibaren yapılan her ekleme, değişiklik ve silme burada görünür.'}</p></div>`;
  const list=AUD.rows.filter(a=>(!Q.au||a.user===Q.au)&&(!Q.ac||a.col===Q.ac)&&(!Q.aa||a.act===Q.aa)&&qmatch('aq',a.label,a.user,(a.ch||[]).map(c=>c.f+' '+c.a+' '+c.b).join(' ')));
  return`<div class="card audc">${list.length?audGroups(list,true):'<p class="empty">Filtreye uyan işlem yok.</p>'}</div>${AUD.done?`<p class="hint">Toplam ${AUD.rows.length} işlem gösteriliyor.</p>`:`<div class="row" style="justify-content:center;margin:6px 0 18px"><button class="btn" data-act="audMore"${AUD.loading?' disabled':''}>${AUD.loading?'Yükleniyor…':'Daha eski işlemleri göster'}</button></div>`}`}
ACT.audReload=()=>{AUD={rows:[],last:null,done:false,loading:false,err:''};refreshBody();loadAudit(false)};
ACT.audMore=()=>{loadAudit(true);refreshBody()};
function canOpenRec(col,id){return col==='docs'?DOCS.some(d=>d.id===id):col==='contacts'?C.some(c=>c.id===id):col==='txns'?TX.some(t=>t.id===id):col==='accounts'?ACCS.some(a=>a.id===id):col==='cheques'?CHQ.some(q=>q.id===id):col==='products'?PRD.some(p=>p.id===id):col==='employees'?EMP.some(e=>e.id===id):false}
ACT.audOpen=v=>{const[col,id]=String(v).split('|');closeModal();if(!canOpenRec(col,id))return toast('Bu kayıt artık yok (silinmiş olabilir).','err');
  if(col==='docs')return ACT.openDoc(id);if(col==='contacts')return go('contact',id);if(col==='accounts')return go('account',id);if(col==='txns')return ACT.editTxn(id);
  if(col==='cheques'&&ACT.editChq)return ACT.editChq(id);if(col==='products'&&ACT.editProduct)return ACT.editProduct(id);if(col==='employees'&&ACT.editEmployee)return ACT.editEmployee(id)};
/* tek kaydın geçmişi */
ACT.recHist=async(id,b)=>{const nm=(b&&b.dataset.l)||'Kayıt';modal(`<div class="mh"><h3>Kayıt geçmişi</h3><button type="button" class="btn icon ghost" data-mclose aria-label="Kapat">${I.x}</button></div><div class="mb"><p class="hint" style="margin-top:0">${esc(nm)}</p><div id="rhBody"><p class="empty">Yükleniyor…</p></div></div><div class="mf"><span class="sp"></span><button class="btn" data-mclose>Kapat</button></div>`);
  try{const q=await fs.collection('audit').where('rid','==',id).get();const list=q.docs.map(x=>({...x.data({serverTimestamps:'estimate'}),id:x.id})).sort((a,b)=>audMs(b)-audMs(a));const el=$('#rhBody');if(el)el.innerHTML=list.length?audGroups(list,false):'<p class="empty">Bu kayıt için geçmiş yok. Geçmiş, bu sürümden sonra yapılan değişikliklerle oluşur.</p>'}
  catch(e){const el=$('#rhBody');if(el)el.innerHTML=`<p class="empty">Geçmiş okunamadı: ${esc(fbErr(e))}</p>`}};
const histBtn=(id,label,cls)=>isAdmin()&&id?`<button type="button" class="btn ${cls||'ghost'}" data-act="recHist" data-id="${esc(id)}" data-l="${esc(label||'')}">Geçmiş</button>`:'';

/* --- yedekler --- */
function backupJSON(){return JSON.stringify({app:'maxwell-proforma',version:4,exportedAt:new Date().toISOString(),by:(me&&me.name)||'',settings:S,accounts:ACCS,contacts:C,products:PRD,warehouses:WH,docs:DOCS,txns:TX,cheques:CHQ,stock:STK,employees:canView('staff')?EMP:[]},null,1)}
async function bkInfo(){if(!DSK||!DSK.bkInfo)return null;try{BKI=await DSK.bkInfo()}catch(e){BKI=null}return BKI}
async function backupFiles(){let q;try{q=await fs.collection('files').get()}catch(e){return 0}const ids=q.docs.map(x=>x.id);if(!ids.length)return 0;let miss=[];try{miss=await DSK.bkHas(ids)}catch(e){return 0}
  let n=0;for(const id of miss.slice(0,40)){const had=FCACHE.has(id);try{const f=await loadFile(id);await DSK.bkFile({id,name:f.name||'ek',b64:f.b64});n++}catch(e){}if(!had)FCACHE.delete(id)}return n}
let bkRunning=false;
async function autoBackup(force){if(bkRunning||!DSK||!DSK.bkSave||!isAdmin()||!appOn)return false;bkRunning=true;
  try{const info=await bkInfo();if(!info)return false;if(!force&&info.auto===false)return false;const day=today();
    if(!force&&(info.files||[]).some(f=>f.name===`MaxWell-Yedek-${day}.json`))return false;
    const json=backupJSON();BKI=await DSK.bkSave({date:day,json});
    fs.doc('meta/backup').set({at:FV.serverTimestamp(),ms:Date.now(),by:(me&&me.name)||'',device:'Windows',size:json.length},{merge:true}).catch(()=>{});
    const n=await backupFiles();BKI=await bkInfo();if(route==='safety')refreshBody();return{size:json.length,files:n}}
  catch(e){if(force)toast('Yedek alınamadı: '+(e.message||e),'err');return false}finally{bkRunning=false}}
ACT.bkNow=async(_,b)=>{busy(b,'Yedekleniyor…');const r=await autoBackup(true);unbusy(b);if(r)toast(`Yedek alındı (${f0(r.size/1024)} KB${r.files?`, ${r.files} yeni ek`:''})`)};
ACT.bkOpen=()=>{if(DSK&&DSK.bkOpen)DSK.bkOpen()};
ACT.bkChoose=async()=>{if(!DSK||!DSK.bkChoose)return;try{BKI=await DSK.bkChoose();refreshBody();toast('Yedek klasörü değiştirildi');autoBackup(true)}catch(e){}};
ACT.bkAuto=async(_,el)=>{if(!DSK||!DSK.bkAuto)return;await DSK.bkAuto(!!el.checked);await bkInfo();refreshBody()};
async function loadBkMeta(){try{const s=await fs.doc('meta/backup').get();BKMETA=s.exists?s.data({serverTimestamps:'estimate'}):{}}catch(e){BKMETA={}}if(route==='safety')refreshBody()}
function safeOnApp(){if(!isAdmin())return;setTimeout(purgeTrash,9000);if(DSK&&DSK.bkSave){setTimeout(()=>autoBackup(false),20000);setInterval(()=>autoBackup(false),3*3600e3)}}

/* --- Veri güvenliği sayfası --- */
function pageSafety(){if(DSK&&DSK.bkInfo&&!BKI)bkInfo().then(()=>{if(route==='safety')refreshBody()});if(!BKMETA)loadBkMeta();if(TRASH===null)loadTrash();
  return{head:head('Muhasebe verinizi korumak için dönem kilidi, otomatik yedek, silinenler kutusu ve işlem geçmişi.'),body:safetyBody}}
function safetyBody(){const L=S.lockDate||'',lm=lastMonthEnd(),size=n=>n>1048576?fq(r2(n/1048576))+' MB':f0(n/1024)+' KB';
  const lockCard=`<section class="card sfc"><div class="sfh"><span class="sfi ${L?'on':''}">${I.lock}</span><div><h3>Dönem kilidi</h3><p>${L?`<b>${dmy(L)}</b> ve öncesi kilitli.`:'Şu anda kilitli dönem yok.'}</p></div></div>
<p class="hint">KDV beyannamesini verdiğiniz ayı kilitleyin. Kilitli dönemdeki satış ve alış faturaları, irsaliyeler, kasa-banka hareketleri, harcamalar ve stok hareketleri eklenemez, değiştirilemez, silinemez. Kural sunucuda da uygulanır; eski sürüm uygulamalar da değiştiremez.</p>
<div class="row lockrow"><label class="fld"><span>Bu tarih dahil öncesini kilitle</span><input type="date" id="lockIn" value="${esc(L||lm)}" max="${today()}"></label>${btn('Kilitle','lockSet','','pri')}${L!==lm?btn(`${MONTHS[pd(lm).getMonth()]} sonuna kadar kilitle`,'lockLast'):''}${L?btn('Kilidi kaldır','lockOff','','ghost danger'):''}</div></section>`;
  let bk;if(DSK&&DSK.bkInfo){const i=BKI;bk=`<section class="card sfc"><div class="sfh"><span class="sfi ${i&&i.auto!==false?'on':''}">${I.dl}</span><div><h3>Otomatik yedek <small>bu bilgisayar</small></h3><p>${i&&i.files&&i.files.length?`Son yedek: <b>${new Date(i.files[0].mtime).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})}</b>`:'Henüz yedek alınmadı.'}</p></div></div>
<label class="chk"><input type="checkbox" data-act="bkAuto"${!i||i.auto!==false?' checked':''}> Her gün otomatik yedek al (program açıkken)</label>
<div class="kv"><span>Klasör</span><b class="path">${esc(i?i.dir:'…')}</b><span>Saklanan</span><b>${i?`${(i.files||[]).length} günlük yedek · ${i.att||0} ek dosya`:'…'}</b></div>
<div class="row">${btn('Şimdi yedekle','bkNow','','pri')}${btn('Klasörü aç','bkOpen')}${btn('Klasörü değiştir','bkChoose','','ghost')}</div>
${i&&(i.files||[]).length?`<ul class="mini bkl">${i.files.slice(0,5).map(f=>`<li><span>${esc(f.name)}</span><small>${size(f.size)}</small></li>`).join('')}</ul>`:''}
<p class="hint">Son 30 günün yedeği ve her ayın ilk yedeği 2 yıl saklanır. Fiş ve fatura ekleri de ayrı klasöre bir kez kopyalanır. Klasör olarak OneDrive veya Google Drive klasörünüzü seçerseniz yedekler buluta da gider.</p></section>`}
  else{const m=BKMETA||{},ms=tsMs(m.at)||m.ms||0,age=ms?Math.floor((Date.now()-ms)/DAY):null;
    bk=`<section class="card sfc"><div class="sfh"><span class="sfi ${age!==null&&age<=2?'on':''}">${I.dl}</span><div><h3>Yedekleme</h3><p>${ms?`Son otomatik yedek: <b>${new Date(ms).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'})}</b> (${esc(m.device||'Windows')})`:'Otomatik yedek henüz alınmadı.'}</p></div></div>
<p class="hint">Günlük otomatik yedek, Windows programı açıkken yönetici hesabıyla kendiliğinden alınır. ${age!==null&&age>3?`<span class="late">Son yedek ${age} gün önce.</span> Windows programını açmanız yeterli.`:''} Bu cihazdan elle de yedek alabilirsiniz.</p></section>`}
  const man=`<section class="card sfc"><div class="sfh"><span class="sfi">${I.pdf}</span><div><h3>Elle yedek</h3><p>Tüm kayıtlar tek bir dosyada (JSON).</p></div></div><div class="row">${btn('Yedeği indir','expJson','','pri')}${btn('Yedekten geri yükle','impJson','','ghost')}</div><p class="hint">Geri yüklemede yedekteki kayıtlar geri yazılır; yedekten sonra eklenen kayıtlar silinmez. Kilitli dönemdeki kayıtlar atlanır.</p></section>`;
  const tr=TRASH,trc=`<section class="card sfc clk" data-go="trash"><div class="sfh"><span class="sfi">${I.del}</span><div><h3>Silinenler kutusu</h3><p>${tr===null?'…':tr.length?`${tr.length} kayıt geri alınabilir`:'Boş'}</p></div><span class="chev">›</span></div><p class="hint">Silinen fatura, cari, harcama ve diğer kayıtlar ${TRASH_DAYS} gün burada saklanır.</p></section>`;
  const auc=`<section class="card sfc clk" data-go="audit"><div class="sfh"><span class="sfi">${I.hist}</span><div><h3>İşlem geçmişi</h3><p>Kim, neyi, ne zaman değiştirdi</p></div><span class="chev">›</span></div><p class="hint">Her kaydın düzenleme ekranındaki “Geçmiş” düğmesiyle tek kaydın geçmişini de görebilirsiniz.</p></section>`;
  return`<div class="sfg">${lockCard}${bk}${man}${trc}${auc}</div>`}

/* ===== Muhasebeci ay sonu paketi ve Ba-Bs ===== */
/* --- ZIP (UTF-8 adlar, mümkünse sıkıştırmalı) --- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function deflateRaw(u){if(typeof CompressionStream==='undefined')return null;try{const s=new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}catch(e){return null}}
async function zipBuild(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const dt=new Date(),T=(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>1),Dd=((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate();
  for(const f of files){const nm=enc.encode(f.name),raw=typeof f.data==='string'?enc.encode(f.data):new Uint8Array(f.data),crc=crc32(raw);let comp=f.store?null:await deflateRaw(raw),meth=8;if(!comp||comp.length>=raw.length){comp=raw;meth=0}
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,meth,true);h.setUint16(10,T,true);h.setUint16(12,Dd,true);h.setUint32(14,crc,true);h.setUint32(18,comp.length,true);h.setUint32(22,raw.length,true);h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,comp);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,meth,true);c.setUint16(12,T,true);c.setUint16(14,Dd,true);c.setUint32(16,crc,true);c.setUint32(20,comp.length,true);c.setUint32(24,raw.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+comp.length}
  const cs=cd.reduce((s,p)=>s+p.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return await new Blob([...parts,...cd,new Uint8Array(e.buffer)]).arrayBuffer()}

/* --- XLSX (biçimli, formüllü toplamlar) --- */
const xesc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const colL=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const xSerial=s=>{const d=pd(s);return d?Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(1899,11,30))/DAY):null};
/* biçimler: 0 normal, 1 başlık satırı, 2 para, 3 tarih, 4 toplam etiketi, 5 toplam para, 6 sayfa başlığı, 7 açıklama, 8 kur, 9 tam sayı, 10 toplam tam sayı, 11 kalın */
const XSTY=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy"/><numFmt numFmtId="166" formatCode="#,##0.0000"/></numFmts><fonts count="4"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><b/><sz val="14"/><name val="Arial"/></font><font><i/><sz val="9"/><color rgb="FF666666"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFEED00"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2F2EE"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF999999"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="1" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="1" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
const XT={s:0,m:2,d:3,r:8,i:9};
function xCell(ref,v,s){if(v===null||v===undefined||v==='')return s?`<c r="${ref}" s="${s}"/>`:'';
  if(typeof v==='object'&&v.f)return`<c r="${ref}" s="${s||0}"><f>${xesc(v.f)}</f>${v.v!==undefined?`<v>${v.v}</v>`:''}</c>`;
  if(typeof v==='number'&&isFinite(v))return`<c r="${ref}" s="${s||0}"><v>${v}</v></c>`;
  return`<c r="${ref}" s="${s||0}" t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`}
/* sheet: {name,title,sub,cols:[{l,w,t}],rows:[[...]],total:bool|[colIdx...],extra:[[...]] (tablo altına serbest satırlar)} */
function xSheet(sh){const H=4,out=[],n=sh.rows.length;let r=1;
  out.push(`<row r="1" ht="22" customHeight="1">${xCell('A1',sh.title,6)}</row>`);
  out.push(`<row r="2">${xCell('A2',sh.sub||'',7)}</row>`);r=H;
  if(sh.cols.length){out.push(`<row r="${H}" ht="28" customHeight="1">${sh.cols.map((c,i)=>xCell(colL(i)+H,c.l,1)).join('')}</row>`);
    sh.rows.forEach((row,j)=>{const rr=H+1+j;out.push(`<row r="${rr}">${row.map((v,i)=>{const t=sh.cols[i].t||'s';let x=v;if(t==='d'&&typeof v==='string'){const s=xSerial(v);x=s===null?v:s}return xCell(colL(i)+rr,x,XT[t]||0)}).join('')}</row>`)});r=H+n;
    if(sh.total&&n){const rr=H+n+1,tc=Array.isArray(sh.total)?sh.total:sh.cols.map((c,i)=>c.t==='m'||c.t==='i'?i:-1).filter(i=>i>=0);
      out.push(`<row r="${rr}">${sh.cols.map((c,i)=>{const ref=colL(i)+rr;if(i===0)return xCell(ref,'Toplam',4);if(tc.includes(i)){const sum=r2(sh.rows.reduce((s,row)=>s+(typeof row[i]==='number'?row[i]:0),0));return xCell(ref,{f:`SUM(${colL(i)}${H+1}:${colL(i)}${H+n})`,v:sum},c.t==='i'?10:5)}return xCell(ref,'',4)}).join('')}</row>`);r=rr}}
  for(const ex of sh.extra||[]){r+=ex.gap||1;out.push(`<row r="${r}">${ex.cells.map((v,i)=>xCell(colL(i)+r,v,(ex.s||[])[i]||0)).join('')}</row>`)}
  const cols=sh.cols.length?`<cols>${sh.cols.map((c,i)=>`<col min="${i+1}" max="${i+1}" width="${c.w||14}" customWidth="1"/>`).join('')}</cols>`:'<cols><col min="1" max="1" width="44" customWidth="1"/><col min="2" max="4" width="20" customWidth="1"/></cols>';
  const af=sh.cols.length&&n?`<autoFilter ref="A${H}:${colL(sh.cols.length-1)}${H+n}"/>`:'';
  return{xml:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"${sh.cols.length?'':' showGridLines="0"'}>${sh.cols.length?`<pane ySplit="${H}" topLeftCell="A${H+1}" activePane="bottomLeft" state="frozen"/>`:''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="13"/>${cols}<sheetData>${out.join('')}</sheetData>${af}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`,af:af?`A${H}:${colL(sh.cols.length-1)}${H+n}`:''}}
async function xlsxBuild(sheets){const names=[],used=new Set();for(const s of sheets){let n=String(s.name).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31).trim()||'Sayfa';let k=n,i=2;while(used.has(k.toLowerCase()))k=n.slice(0,28)+' '+i++;used.add(k.toLowerCase());names.push(k)}
  const built=sheets.map(xSheet),q=n=>`'${n.replace(/'/g,"''")}'`;
  const files=[{name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${built.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`},
    {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`},
    {name:'docProps/core.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xesc(sheets[0]&&sheets[0].title||'')}</dc:title><dc:creator>${xesc(S.company.name||'MaxWell')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/,'Z')}</dcterms:created></cp:coreProperties>`},
    {name:'xl/workbook.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${names.map((n,i)=>`<sheet name="${xesc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${built.some(b=>b.af)?`<definedNames>${built.map((b,i)=>b.af?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${xesc(q(names[i]))}!${b.af.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')}</definedName>`:'').join('')}</definedNames>`:''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`},
    {name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${built.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${built.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
    {name:'xl/styles.xml',data:XSTY},...built.map((b,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:b.xml}))];
  return zipBuild(files)}
const XLSX_MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/* --- dönem verisi --- */
const fxOf=d=>(d.currency||'TRY')==='TRY'?1:(num(d.fx)||rate(d.currency));
const monLabel=m=>{const[y,mm]=m.split('-');return`${MONTHS[+mm-1]} ${y}`};
const prevMonth=()=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);return monthKey(d)};
function monthOpts(){const out=[],d=new Date();d.setDate(1);for(let i=0;i<18;i++){out.push([monthKey(d),monLabel(monthKey(d))]);d.setMonth(d.getMonth()-1)}return out}
const eDocOf=d=>!!d.ettn||(d.kind==='sale'&&(!!d.eType||!!(S.edoc&&(S.edoc.eInvoice||S.edoc.eArchive))));
function partyOf(d){const c=conById(d.contactId)||{},b=d.buyer||{};return{name:b.name||c.name||'',tax:String(b.taxNo||c.taxNo||'').replace(/\s/g,''),office:b.taxOffice||c.taxOffice||'',country:b.country||c.country||'Türkiye'}}
function monthDocs(kind,m){return DOCS.filter(d=>d.kind===kind&&(d.date||'').slice(0,7)===m).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.no||'').localeCompare(b.no||''))}
function monthExp(m){return TX.filter(t=>t.kind==='expense'&&(t.date||'').slice(0,7)===m).sort((a,b)=>(a.date||'').localeCompare(b.date||''))}
function docRateRows(list){const rates=new Set();for(const d of list)if(docLive(d))for(const v of calc(d).vr)rates.add(v.rate);return[...rates].sort((a,b)=>b-a)}
function invSheet(kind,m){const list=monthDocs(kind,m),rates=docRateRows(list),sale=kind==='sale';
  const cols=[{l:'Tarih',t:'d',w:11},{l:'Fatura no',w:19},{l:'Tür',w:10},{l:'ETTN',w:20},{l:sale?'Müşteri':'Tedarikçi',w:34},{l:'VKN / TCKN',w:13},{l:'Vergi dairesi',w:14},{l:'Para birimi',w:8},{l:'Kur',t:'r',w:9}];
  for(const r of rates)cols.push({l:`Matrah %${r} (TL)`,t:'m',w:15},{l:`KDV %${r} (TL)`,t:'m',w:13});cols.push({l:'Toplam matrah (TL)',t:'m',w:15},{l:'Toplam KDV (TL)',t:'m',w:13},{l:'Genel toplam (TL)',t:'m',w:15},{l:'Durum',w:10});
  const rows=list.map(d=>{const p=partyOf(d),live=docLive(d),t=calc(d),f=fxOf(d),z=v=>live?r2(v*f):0;const vr={};for(const v of t.vr)vr[v.rate]=v;
    const row=[d.date,d.no||'',d.eType||(d.ettn?'e-Belge':'Kağıt'),d.ettn||'',p.name,p.tax,p.office,d.currency||'TRY',(d.currency||'TRY')==='TRY'?'':(f||'')];
    for(const r of rates)row.push(z(vr[r]?vr[r].base:0),z(vr[r]?vr[r].amt:0));row.push(z(t.net),z(t.vat),z(t.total),live?(sale?'Kesildi':'Kaydedildi'):'İptal');return row});
  return{name:sale?'Satış faturaları':'Alış faturaları',title:`${sale?'Satış':'Alış'} faturaları — ${monLabel(m)}`,sub:`${S.company.name||''} · ${list.length} belge · Tutarlar TL; döviz cinsinden faturalar belgedeki kurla çevrilmiştir.`,cols,rows,total:true}}
function expSheet(m){const list=monthExp(m);
  const cols=[{l:'Tarih',t:'d',w:11},{l:'Fiş / belge no',w:14},{l:'Firma / satıcı',w:30},{l:'VKN / TCKN',w:13},{l:'Gider türü',w:18},{l:'Açıklama',w:28},{l:'KDV oranı',w:8},{l:'Matrah (TL)',t:'m',w:13},{l:'KDV (TL)',t:'m',w:12},{l:'Toplam (TL)',t:'m',w:13},{l:'Ödeme',w:22},{l:'Görsel',w:8}];
  const rows=list.map(t=>{const f=rate(t.currency||'TRY'),a=r2(num(t.amount)*f),v=r2(num(t.vatAmount)*f);return[t.date,t.no||'',t.merchant||'',String(t.taxNo||'').replace(/\s/g,''),t.category||'',t.desc||'',t.vatRate!==undefined&&t.vatRate!==''?'%'+t.vatRate:'',r2(a-v),v,a,t.accountId?accName(t.accountId):'Ödenmedi — '+conName(t.contactId),(t.fileIds||[]).length?'Var':'Yok']});
  return{name:'Harcamalar ve fişler',title:`Harcamalar ve fişler — ${monLabel(m)}`,sub:`${S.company.name||''} · ${list.length} kayıt · Fiş görselleri pakette ayrı PDF olarak yer alır.`,cols,rows,total:true}}
function cashSheet(m){const rows=[];for(const t of TX){if((t.date||'').slice(0,7)!==m)continue;const a=num(t.amount),cur=t.currency||'TRY',inK=t.kind==='in'||t.kind==='income',outK=['out','expense','emppay'].includes(t.kind);
    if(t.kind==='salary'||(t.kind==='expense'&&!t.accountId))continue;
    const who=t.contactId?conName(t.contactId):t.kind==='transfer'?'→ '+accName(t.toAccountId):t.empName||t.merchant||t.category||'';
    rows.push([t.date,TXK[t.kind]+(t.kind==='emppay'?' — '+(EMPPAY[t.payType]||''):''),accName(t.accountId),who,t.desc||t.no||'',inK?a:'',outK||t.kind==='transfer'?a:'',cur]);
    if(t.kind==='transfer')rows.push([t.date,'Virman (giriş)',accName(t.toAccountId),'← '+accName(t.accountId),t.desc||'',num(t.amountTo)||a,'',(accById(t.toAccountId)||{}).currency||cur])}
  for(const q of CHQ){const d=q.statusDate||q.dueDate;if((d||'').slice(0,7)!==m)continue;const nm=q.type==='senet'?'Senet':'Çek';
    if(q.dir==='in'&&q.status==='tahsil')rows.push([d,nm+' tahsili',accName(q.accountId),conName(q.contactId),q.no||'',num(q.amount),'',q.currency||'TRY']);
    if(q.dir==='out'&&q.status==='odendi')rows.push([d,nm+' ödemesi',accName(q.accountId),conName(q.contactId),q.no||'','',num(q.amount),q.currency||'TRY'])}
  rows.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
  return{name:'Kasa ve banka',title:`Kasa ve banka hareketleri — ${monLabel(m)}`,sub:`${S.company.name||''} · Tutarlar hesabın kendi para birimindedir.`,cols:[{l:'Tarih',t:'d',w:11},{l:'İşlem',w:20},{l:'Hesap',w:22},{l:'Cari / karşı taraf',w:30},{l:'Açıklama',w:28},{l:'Giriş',t:'m',w:14},{l:'Çıkış',t:'m',w:14},{l:'Para birimi',w:8}],rows,total:false}}
function vatSum(m){const by=(list,side)=>{const o={};for(const d of list){if(!docLive(d))continue;const f=fxOf(d);for(const v of calc(d).vr){const x=o[v.rate]=o[v.rate]||{base:0,amt:0};x.base+=v.base*f;x.amt+=v.amt*f}}return o};
  const out=by(monthDocs('sale',m)),inn=by(monthDocs('purchase',m)),ex={};for(const t of monthExp(m)){const f=rate(t.currency||'TRY'),r=num(t.vatRate),v=num(t.vatAmount)*f,x=ex[r]=ex[r]||{base:0,amt:0};x.base+=num(t.amount)*f-v;x.amt+=v}
  const y=m.slice(0,4),vr=vatRows(y).find(r=>r.k===m)||{prev:0,pay:0,carry:0};const tot=o=>r2(Object.values(o).reduce((s,x)=>s+x.amt,0));
  return{out,inn,ex,outT:tot(out),inT:r2(tot(inn)+tot(ex)),prev:vr.prev,pay:vr.pay,carry:vr.carry}}
function vatSheet(m){const v=vatSum(m),ex=[],R=o=>Object.keys(o).map(Number).sort((a,b)=>b-a);
  const sec=(t,o)=>{ex.push({gap:2,cells:[t],s:[11]});ex.push({cells:['KDV oranı','Matrah (TL)','KDV (TL)'],s:[1,1,1]});for(const r of R(o))ex.push({cells:['%'+r,r2(o[r].base),r2(o[r].amt)],s:[0,2,2]});if(!R(o).length)ex.push({cells:['Kayıt yok'],s:[7]})};
  sec('Hesaplanan KDV — satış faturaları',v.out);sec('İndirilecek KDV — alış faturaları',v.inn);sec('İndirilecek KDV — harcamalar ve fişler',v.ex);
  ex.push({gap:2,cells:['Özet'],s:[11]});for(const[l,x]of[['Hesaplanan KDV',v.outT],['İndirilecek KDV',v.inT],['Önceki aydan devreden KDV',v.prev],['Ödenecek KDV',v.pay],['Sonraki aya devreden KDV',v.carry]])ex.push({cells:[l,r2(x)],s:[0,2]});
  ex.push({gap:2,cells:['Bilgi amaçlıdır; beyanname için muhasebecinizin kayıtları esastır.'],s:[7]});
  return{name:'KDV özeti',title:`KDV özeti — ${monLabel(m)}`,sub:S.company.name||'',cols:[],rows:[],extra:ex}}
function babsData(m){const lim=num(S.babsLimit)||5000,G={ba:{},bs:{}};
  const put=(side,p,amt,eb,ref)=>{const k=p.tax||('ad:'+String(p.name||'').trim().toLocaleUpperCase('tr'));const o=G[side][k]=G[side][k]||{name:p.name||'—',tax:p.tax||'',country:p.country||'Türkiye',n:0,amt:0,en:0,eamt:0,refs:[]};if(eb){o.en++;o.eamt+=amt}else{o.n++;o.amt+=amt;o.refs.push(ref)}};
  for(const d of DOCS){if(!docLive(d)||(d.kind!=='sale'&&d.kind!=='purchase')||(d.date||'').slice(0,7)!==m)continue;put(d.kind==='sale'?'bs':'ba',partyOf(d),r2(calc(d).net*fxOf(d)),eDocOf(d),d.no||dmy(d.date))}
  for(const t of monthExp(m)){const c=conById(t.contactId)||{},f=rate(t.currency||'TRY');put('ba',{name:t.merchant||c.name||t.category,tax:String(t.taxNo||c.taxNo||'').replace(/\s/g,''),country:c.country},r2((num(t.amount)-num(t.vatAmount))*f),false,t.no||dmy(t.date))}
  const fin=side=>Object.values(G[side]).map(o=>({...o,amt:r2(o.amt),eamt:r2(o.eamt),over:o.amt>=lim})).sort((a,b)=>b.amt-a.amt);return{lim,ba:fin('ba'),bs:fin('bs')}}
function babsSheet(m,side,B){const list=B[side].filter(x=>x.over);
  return{name:side==='ba'?'Form Ba':'Form Bs',title:`Form ${side==='ba'?'Ba — mal ve hizmet alımları':'Bs — mal ve hizmet satışları'} — ${monLabel(m)}`,sub:`Bildirim sınırı: ${f2(B.lim)} TL (KDV hariç). e-Fatura, e-Arşiv gibi elektronik belgeler dahil edilmemiştir.`,
    cols:[{l:'Sıra',t:'i',w:6},{l:'Unvan / ad soyad',w:40},{l:'Ülke',w:12},{l:'VKN / TCKN',w:14},{l:'Belge sayısı',t:'i',w:11},{l:'Tutar, KDV hariç (TL)',t:'m',w:18},{l:'Belgeler',w:40}],
    rows:list.map((x,i)=>[i+1,x.name,x.country||'Türkiye',x.tax||'VKN EKSİK',x.n,x.amt,x.refs.join(', ').slice(0,250)]),total:[4,5]}}
function summarySheet(m,B,warn){const S1=monthDocs('sale',m).filter(docLive),P1=monthDocs('purchase',m).filter(docLive),E1=monthExp(m),v=vatSum(m),sum=(l,k)=>r2(l.reduce((s,d)=>s+calc(d)[k]*fxOf(d),0));
  const ex=[{gap:1,cells:['Kalem','Adet','Matrah / tutar (TL)','KDV (TL)'],s:[1,1,1,1]},
    {cells:['Satış faturaları',S1.length,sum(S1,'net'),sum(S1,'vat')],s:[0,9,2,2]},
    {cells:['Alış faturaları',P1.length,sum(P1,'net'),sum(P1,'vat')],s:[0,9,2,2]},
    {cells:['Harcamalar ve fişler',E1.length,r2(E1.reduce((s,t)=>s+(num(t.amount)-num(t.vatAmount))*rate(t.currency||'TRY'),0)),r2(E1.reduce((s,t)=>s+num(t.vatAmount)*rate(t.currency||'TRY'),0))],s:[0,9,2,2]},
    {gap:2,cells:['KDV'],s:[11]},{cells:['Hesaplanan KDV','',v.outT],s:[0,0,2]},{cells:['İndirilecek KDV','',v.inT],s:[0,0,2]},{cells:['Önceki aydan devreden','',v.prev],s:[0,0,2]},{cells:[v.pay>0?'Ödenecek KDV':'Sonraki aya devreden KDV','',v.pay>0?v.pay:v.carry],s:[11,0,5]},
    {gap:2,cells:['Ba-Bs'],s:[11]},{cells:['Form Ba bildirilecek cari',B.ba.filter(x=>x.over).length,r2(B.ba.filter(x=>x.over).reduce((s,x)=>s+x.amt,0))],s:[0,9,2]},{cells:['Form Bs bildirilecek cari',B.bs.filter(x=>x.over).length,r2(B.bs.filter(x=>x.over).reduce((s,x)=>s+x.amt,0))],s:[0,9,2]}];
  if(warn.length){ex.push({gap:2,cells:['Kontrol edilmesi gerekenler'],s:[11]});for(const w of warn)ex.push({cells:['• '+w.t+(w.d?' — '+w.d:'')],s:[0]})}
  ex.push({gap:2,cells:[`Hazırlayan: ${(me&&me.name)||''} · ${dmy(today())} · MaxWell Ön Muhasebe`],s:[7]});
  const co=S.company;return{name:'Özet',title:`${co.name||''} — ${monLabel(m)} muhasebe paketi`,sub:`VKN ${co.taxNo||'—'} · ${co.taxOffice||''} V.D. · ${[co.address,co.city].filter(Boolean).join(', ')}`,cols:[],rows:[],extra:ex}}
function accChecks(m){const P=monthDocs('purchase',m).filter(docLive),S1=monthDocs('sale',m).filter(docLive),E=monthExp(m),B=babsData(m),out=[];const eAll=!!(S.edoc&&(S.edoc.eInvoice||S.edoc.eArchive));
  const np=P.filter(d=>!(d.fileIds||[]).length);out.push({ok:!np.length,t:np.length?`${np.length} alış faturasının aslı (PDF / XML) ekli değil`:'Alış faturalarının hepsinin aslı ekli',d:np.slice(0,6).map(d=>(d.no||'numarasız')+' · '+(d.buyer&&d.buyer.name||'')).join('; '),go:'purchases'});
  const ne=E.filter(t=>!(t.fileIds||[]).length);out.push({ok:!ne.length,t:ne.length?`${ne.length} harcamanın fiş görseli yok`:'Harcamaların hepsinin fiş görseli var',d:ne.slice(0,6).map(t=>dmy(t.date)+' '+(t.merchant||t.category)).join('; '),go:'expenses'});
  if(eAll){const ns=S1.filter(d=>!d.ettn);out.push({ok:!ns.length,t:ns.length?`${ns.length} satış faturasının ETTN’si girilmemiş`:'Satış faturalarının ETTN’leri girilmiş',d:ns.slice(0,6).map(d=>d.no).join(', '),go:'sales'})}
  const fx=[...S1,...P].filter(d=>(d.currency||'TRY')!=='TRY'&&!num(d.fx));out.push({ok:!fx.length,t:fx.length?`${fx.length} döviz cinsinden faturada kur yazılı değil (güncel kur kullanıldı)`:'Döviz cinsinden faturaların kurları belgede kayıtlı',d:fx.slice(0,6).map(d=>d.no).join(', ')});
  const nt=[...B.ba,...B.bs].filter(x=>x.over&&!x.tax);out.push({ok:!nt.length,t:nt.length?`Ba-Bs’ye giren ${nt.length} carinin vergi numarası eksik`:'Ba-Bs’ye giren carilerin vergi numaraları tam',d:nt.slice(0,6).map(x=>x.name).join('; '),go:'babs'});
  const end=ymd(new Date(+m.slice(0,4),+m.slice(5,7),0));out.push({ok:!!S.lockDate&&S.lockDate>=end,t:S.lockDate&&S.lockDate>=end?'Bu ay kilitli; kayıtlar değiştirilemez':'Bu ay henüz kilitli değil',d:S.lockDate&&S.lockDate>=end?'':'KDV beyannamesi verildikten sonra Veri güvenliği bölümünden kilitleyin.',go:isAdmin()?'safety':'',soft:true});
  return out}

/* --- Muhasebeci paketi sayfası --- */
const AOPT={xls:true,rcp:true,pur:true,sal:false};
function pageAccountant(){if(!Q.acm)Q.acm=prevMonth();
  return{head:head('Ay sonunda mali müşavirinize göndereceğiniz her şey tek dosyada: satış, alış ve harcama listeleri (Excel), KDV özeti, Ba-Bs, fişlerin resimli dökümü ve alış faturalarının asılları.',btn(I.dl+' Paketi indir','accZip','','pri'),`<select data-qf="acm" aria-label="Ay">${monthOpts().map(([k,l])=>`<option value="${k}"${Q.acm===k?' selected':''}>${l}</option>`).join('')}</select>`),body:accBody}}
function accBody(){const m=Q.acm,S1=monthDocs('sale',m).filter(docLive),P=monthDocs('purchase',m).filter(docLive),E=monthExp(m),v=vatSum(m),B=babsData(m),sm=(l,k)=>l.reduce((s,d)=>s+calc(d)[k]*fxOf(d),0);
  const ch=accChecks(m),bad=ch.filter(c=>!c.ok&&!c.soft).length;
  const tiles=`<div class="acg">
<div class="act"><span>Satış faturaları</span><b>${S1.length}</b><small>Matrah ${money(sm(S1,'net'))}<br>KDV ${money(sm(S1,'vat'))}</small></div>
<div class="act"><span>Alış faturaları</span><b>${P.length}</b><small>Matrah ${money(sm(P,'net'))}<br>KDV ${money(sm(P,'vat'))}</small></div>
<div class="act"><span>Harcama ve fişler</span><b>${E.length}</b><small>${E.filter(t=>(t.fileIds||[]).length).length} fiş görseli<br>KDV ${money(E.reduce((s,t)=>s+num(t.vatAmount)*rate(t.currency||'TRY'),0))}</small></div>
<div class="act hi"><span>${v.pay>0?'Ödenecek KDV':'Devreden KDV'}</span><b>${money(v.pay>0?v.pay:v.carry)}</b><small>Hesaplanan ${money(v.outT)}<br>İndirilecek ${money(v.inT)}</small></div>
<div class="act clk" data-go="babs"><span>Ba-Bs</span><b>${B.ba.filter(x=>x.over).length} / ${B.bs.filter(x=>x.over).length}</b><small>Ba / Bs bildirilecek cari<br>sınır ${f0(B.lim)} TL</small></div></div>`;
  const chk=`<section class="card"><h3>Kontrol listesi <small>${bad?`${bad} konu eksik`:'Gönderime hazır'}</small></h3><ul class="chkl">${ch.map(c=>`<li class="${c.ok?'ok':c.soft?'soft':'no'}"><i>${c.ok?'✓':c.soft?'•':'!'}</i><div><b>${esc(c.t)}</b>${c.d?`<small>${esc(c.d)}</small>`:''}</div>${!c.ok&&c.go?`<button class="btn sm ghost" data-go="${c.go}">Aç</button>`:''}</li>`).join('')}</ul></section>`;
  const opt=(k,l,s)=>`<label class="chk"><input type="checkbox" data-aopt="${k}"${AOPT[k]?' checked':''}> ${l}${s?` <small class="mut">${s}</small>`:''}</label>`;
  const pk=`<section class="card pkc"><h3>Paket içeriği</h3>${opt('xls','Excel listeleri','özet, satış, alış, harcama, KDV, Ba, Bs, kasa-banka')}${opt('rcp','Fişlerin resimli PDF dökümü',E.length?E.length+' kayıt':'bu ay harcama yok')}${opt('pur','Alış faturalarının asılları',P.filter(d=>(d.fileIds||[]).length).length+' ekli fatura')}${opt('sal','Satış faturalarının PDF’leri','yavaş; e-Fatura kullanıyorsanız gerekmez')}
<div class="row" style="margin-top:12px"><button class="btn dark" data-act="accZip">${I.dl} Paketi indir (ZIP)</button><button class="btn" data-act="accXls">Yalnızca Excel</button></div><p class="hint">Dosyayı e-postayla veya WhatsApp’tan mali müşavirinize gönderebilirsiniz.</p></section>`;
  return tiles+`<div class="g2c">${chk}${pk}</div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.aopt!==undefined)AOPT[t.dataset.aopt]=t.checked});
function accSheets(m){const B=babsData(m),warn=accChecks(m).filter(c=>!c.ok&&!c.soft);const sh=[summarySheet(m,B,warn),invSheet('sale',m),invSheet('purchase',m),expSheet(m),vatSheet(m),babsSheet(m,'ba',B),babsSheet(m,'bs',B)];if(canView('cash'))sh.push(cashSheet(m));return sh}
const accBase=m=>safeName(`${S.company.name||'MaxWell'} ${m} Muhasebe`);
ACT.accXls=async(_,b)=>{const m=Q.acm||prevMonth();busy(b,'Hazırlanıyor…');try{const buf=await xlsxBuild(accSheets(m));const w=await saveFile(accBase(m)+'.xlsx',buf,XLSX_MIME);savedToast('Excel',w)}catch(e){toast('Excel hazırlanamadı: '+(e.message||e),'err')}finally{unbusy(b)}};
ACT.accZip=async(_,b)=>{const m=Q.acm||prevMonth(),base=accBase(m),files=[],st=t=>{b.textContent=t};busy(b,'Hazırlanıyor…');
  try{if(AOPT.xls){st('Excel hazırlanıyor…');files.push({name:`${m} Muhasebe listeleri.xlsx`,data:await xlsxBuild(accSheets(m)),store:true})}
    const E=monthExp(m);if(AOPT.rcp&&E.length){files.push({name:`${m} Fişler ve harcamalar.pdf`,data:await receiptsPdfBuf(E,monLabel(m),st),store:true})}
    if(AOPT.pur){const P=monthDocs('purchase',m).filter(d=>docLive(d)&&(d.fileIds||[]).length);let k=0;for(const d of P){for(const id of d.fileIds){k++;st(`Alış faturaları ${k}…`);try{const f=await loadFile(id);const ext=(String(f.name||'').match(/\.(pdf|xml|html?|jpe?g|png|webp)$/i)||[,/pdf/.test(f.mime)?'pdf':/xml/.test(f.mime)?'xml':/png/.test(f.mime)?'png':'jpg'])[1].toLowerCase();
        files.push({name:`Alış faturaları/${d.date} ${safeName(partyOf(d).name).slice(0,40)} ${safeName(d.no||'')}${d.fileIds.length>1?' ('+(d.fileIds.indexOf(id)+1)+')':''}.${ext}`,data:b64ToU8(f.b64),store:/pdf|png|jpe?g|webp/.test(ext)})}catch(e){}}}}
    if(AOPT.sal){const L=monthDocs('sale',m).filter(docLive);let k=0;for(const d of L){k++;st(`Satış faturaları ${k}/${L.length}…`);try{files.push({name:`Satış faturaları/${safeName(d.no||d.id)} ${safeName(partyOf(d).name).slice(0,40)}.pdf`,data:await makePDF(docHTML(d),d.no||''),store:true})}catch(e){}}}
    const v=vatSum(m),B=babsData(m);files.push({name:'OKUBENI.txt',data:`${S.company.name||''} — ${monLabel(m)} muhasebe paketi\r\nHazırlayan: ${(me&&me.name)||''}, ${dmy(today())}\r\n\r\nSatış faturası: ${monthDocs('sale',m).filter(docLive).length}\r\nAlış faturası: ${monthDocs('purchase',m).filter(docLive).length}\r\nHarcama / fiş: ${E.length}\r\nHesaplanan KDV: ${f2(v.outT)} TL\r\nİndirilecek KDV: ${f2(v.inT)} TL\r\n${v.pay>0?'Ödenecek KDV: '+f2(v.pay):'Devreden KDV: '+f2(v.carry)} TL\r\nBa bildirilecek cari: ${B.ba.filter(x=>x.over).length}\r\nBs bildirilecek cari: ${B.bs.filter(x=>x.over).length}\r\n\r\nAyrıntılar Excel dosyasındadır. Bu paket MaxWell Ön Muhasebe ile hazırlanmıştır.\r\n`});
    st('Paketleniyor…');const zip=await zipBuild(files);const w=await saveFile(base+'.zip',zip,'application/zip');savedToast('Paket',w);auditNow('create','settings',`Muhasebeci paketi hazırlandı: ${monLabel(m)}`)}
  catch(e){toast('Paket hazırlanamadı: '+(e.message||e),'err')}finally{unbusy(b)}};

/* --- Ba-Bs sayfası --- */
function pageBabs(){if(!Q.bbm)Q.bbm=prevMonth();
  return{head:head('Bir firmayla ay içinde KDV hariç sınırı (varsayılan 5.000 TL) aşan alım (Ba) ve satışlarınız (Bs). e-Fatura, e-Arşiv gibi elektronik belgeler Temmuz 2021’den beri bildirime girmez.',btn(I.print+' Yazdır','babsPrint','','ghost')+btn(I.dl+' Excel','babsXls','','pri'),`<select data-qf="bbm" aria-label="Ay">${monthOpts().map(([k,l])=>`<option value="${k}"${Q.bbm===k?' selected':''}>${l}</option>`).join('')}</select>`),body:()=>babsBody(false)}}
function babsTable(list,pr){if(!list.length)return pr?'<p>Bildirilecek kayıt yok.</p>':'<p class="empty">Bildirilecek kayıt yok.</p>';
  if(pr)return`<table><thead><tr><th>#</th><th>Unvan</th><th>VKN / TCKN</th><th class="r">Belge</th><th class="r">Tutar (KDV hariç)</th></tr></thead><tbody>${list.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.name)}</td><td>${esc(x.tax||'—')}</td><td class="r">${x.n}</td><td class="r">${f2(x.amt)}</td></tr>`).join('')}</tbody></table>`;
  return tbl([{l:'Unvan',v:x=>`<b>${esc(x.name)}</b>${x.en?`<small class="sub">+${x.en} e-belge (${money(x.eamt)}) dahil değil</small>`:''}`},{l:'VKN / TCKN',v:x=>x.tax?esc(x.tax):'<span class="late">Eksik</span>'},{l:'Belge',c:'n',v:x=>String(x.n)},{l:'Tutar, KDV hariç',c:'n',v:x=>money(x.amt)}],list.map((x,i)=>({...x,id:String(i)})),{m:{t:0,a:3}})}
function babsBody(pr){const B=babsData(Q.bbm),ba=B.ba.filter(x=>x.over),bs=B.bs.filter(x=>x.over),under=s=>B[s].filter(x=>!x.over&&x.n),eb=s=>B[s].reduce((t,x)=>t+x.en,0);
  if(pr)return`<h3 style="margin:4mm 0 1mm">Form Ba — alımlar</h3>${babsTable(ba,1)}<h3 style="margin:6mm 0 1mm">Form Bs — satışlar</h3>${babsTable(bs,1)}`;
  const sec=(s,t,list)=>`<section class="card bbs"><h3>${t} <small>${list.length} cari · ${money(list.reduce((a,x)=>a+x.amt,0))}</small></h3>${babsTable(list)}${under(s).length?`<details class="tview"><summary>Sınırın altında kalan ${under(s).length} cari</summary><ul class="mini">${under(s).map(x=>`<li>${esc(x.name)} · ${x.n} belge · ${money(x.amt)}</li>`).join('')}</ul></details>`:''}${eb(s)?`<p class="hint">${eb(s)} elektronik belge bildirime dahil edilmedi.</p>`:''}</section>`;
  const lim=canEdit('settings')?`<div class="row bbl"><label class="fld"><span>Bildirim sınırı (TL, KDV hariç)</span><input type="text" inputmode="decimal" id="bbLim" value="${esc(f2(B.lim))}"></label><button class="btn sm" data-act="babsLim">Kaydet</button></div>`:'';
  return kpis([['Form Ba — bildirilecek',String(ba.length)+' cari',money(ba.reduce((a,x)=>a+x.amt,0)),'k-orange'],['Form Bs — bildirilecek',String(bs.length)+' cari',money(bs.reduce((a,x)=>a+x.amt,0)),'k-blue'],['Vergi numarası eksik',String([...ba,...bs].filter(x=>!x.tax).length),'',[...ba,...bs].some(x=>!x.tax)?'warn':'']])+
    `<div class="g2c">${sec('ba','Form Ba — mal ve hizmet alımları',ba)}${sec('bs','Form Bs — mal ve hizmet satışları',bs)}</div>${lim}<p class="hint">Ba-Bs formları yalnızca bilanço esasına göre defter tutanlar için zorunludur ve muhasebeciniz tarafından verilir; bu liste kontrol içindir. Kağıt fatura, yazar kasa fişi, gider pusulası ve e-dekont olmayan kira ödemeleri dahildir. Satış faturalarında e-Fatura / e-Arşiv seçiliyse ya da ETTN girilmişse belge elektronik sayılır.</p>`}
ACT.babsLim=()=>{const v=num(($('#bbLim')||{}).value);if(v<=0)return toast('Geçerli bir tutar yazın.','err');const old=clone(S);S.babsLimit=String(v);if(SD)SD.babsLimit=S.babsLimit;putSettings(old);toast('Bildirim sınırı kaydedildi');refreshBody()};
ACT.babsXls=async(_,b)=>{const m=Q.bbm,B=babsData(m);busy(b,'Hazırlanıyor…');try{const buf=await xlsxBuild([babsSheet(m,'ba',B),babsSheet(m,'bs',B)]);const w=await saveFile(safeName(`Ba-Bs ${m}`)+'.xlsx',buf,XLSX_MIME);savedToast('Excel',w)}catch(e){toast('Excel hazırlanamadı: '+(e.message||e),'err')}finally{unbusy(b)}};
ACT.babsPrint=()=>printHTML(reportHTML('BA-BS KONTROL LİSTESİ','FORM BA / BS',[['Dönem',monLabel(Q.bbm)],['Sınır',f2(num(S.babsLimit)||5000)+' TL'],['Tarih',dmy(today())]],babsBody(true)),'Ba-Bs');

Object.assign(I,{lock:SV('<rect x="4.5" y="9" width="11" height="8" rx="1.6"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>'),hist:SV('<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6"/><path d="M3.5 3.5v3h3M10 6.5V10l2.5 1.6"/>')});
Object.assign(NI,{accountant:SV('<path d="M4 3.5h8.5l3.5 3.5v9.5H4z"/><path d="M12.5 3.5V7H16"/><path d="M7 10.5h6M7 13.5h4"/><path d="M2.5 6v12h10"/>'),babs:SV('<rect x="3" y="3.5" width="14" height="13" rx="1.5"/><path d="M3 8h14M8 8v8.5"/><path d="M10.5 11.5h4M10.5 14h3"/>'),
  safety:SV('<path d="M10 2.5l6 2.5v4.5c0 3.8-2.6 6.6-6 8-3.4-1.4-6-4.2-6-8V5z"/><rect x="7.3" y="9" width="5.4" height="4.2" rx=".8"/><path d="M8.4 9V7.8a1.6 1.6 0 0 1 3.2 0V9"/>'),audit:SV('<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6"/><path d="M3.5 3.5v3h3M10 6.5V10l2.5 1.6"/>'),trash:SV('<path d="M3.5 5.5h13M8 5.5V3.5h4v2M5.5 5.5l.7 11h7.6l.7-11"/><path d="M8.3 9v5M11.7 9v5"/>')});
ACT.themeSheet=()=>{$('#umPop').hidden=true;sheet('Görünüm',THEMES.map(([k,l])=>({l:(k===themePref()?'✓  ':'')+l,f:()=>{setTheme(k);renderUserBits()}})))};
/* ===== Mobil arayüz: alt gezinme, hızlı işlem düğmesi, geri düğmesi, işlem sayfası ===== */
Object.assign(I,{plus:SV('<path d="M10 4.5v11M4.5 10h11"/>',2),grid:SV('<rect x="3" y="3" width="5.5" height="5.5" rx="1.4"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.4"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.4"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.4"/>'),
  back:SV('<path d="M12.5 4l-6 6 6 6"/>',2),more:SV('<circle cx="4.6" cy="10" r="1.2" fill="currentColor"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/><circle cx="15.4" cy="10" r="1.2" fill="currentColor"/>')});
const BN=[['dash','Özet'],['sales','Satış'],['services','Servis'],['expenses','Gider'],['accounts','Kasa'],['quotes','Teklif'],['customers','Cariler'],['products','Stok'],['vat','Raporlar']];
function bnKey(){if(route==='doc'&&cur)return KIND[cur.kind].route;if(route==='contact')return Q.contactBack||'customers';if(route==='account')return'accounts';return route}
function renderBnav(){const el=$('#bnav');if(!el||!appOn)return;const items=BN.filter(([k])=>ROUTES[k]&&canView(ROUTES[k].perm)).slice(0,4),k=bnKey(),hit=items.some(([x])=>x===k);
  el.innerHTML=items.map(([x,l])=>`<button type="button" data-bn="${x}" class="${x===k?'on':''}"><span class="bi">${NI[x]||''}</span><span class="bl">${l}</span></button>`).join('')+`<button type="button" data-bn="menu" class="${hit?'':'on'}"><span class="bi">${I.grid}</span><span class="bl">Menü</span></button>`}
$('#bnav').addEventListener('click',e=>{const b=e.target.closest('[data-bn]');if(!b)return;const k=b.dataset.bn;if(k==='menu'){openSide();return}if(k===route){$('#page').scrollTo({top:0,behavior:'smooth'});return}go(k)});
const BACKR={doc:()=>cur?KIND[cur.kind].route:'dash',contact:()=>Q.contactBack||'customers',account:()=>'accounts'};
$('#tbBack').innerHTML=I.back;$('#tbBack').onclick=()=>{const f=BACKR[route];if(f)go(f())};
function mobChrome(){const app=$('#app');if(!app)return;app.dataset.r=route;app.classList.toggle('subr',!!BACKR[route]);renderBnav();iosDash();
  const fab=$('#fab');fab.hidden=true;fab.onclick=null;$$('.fabbed').forEach(x=>x.classList.remove('fabbed'));
  if(route==='dash'||route==='doc')return;const pb=$('.ph .pbtns .btn.pri');if(!pb)return;
  const txt=pb.textContent.trim(),plus=/^\+/.test(txt),ic=pb.querySelector('svg');fab.innerHTML=`${plus?I.plus:ic?ic.outerHTML:''}<span>${esc(txt.replace(/^\+\s*/,''))}</span>`;fab.hidden=false;fab.onclick=()=>pb.click();pb.classList.add('fabbed')}
/* belge düzenleyicinin mobil alt çubuğu */
function syncMBar(){const s=$('#mSave');if(!s)return;const b=$('#btnSave');s.hidden=!b;s.classList.toggle('dirty',!!dirty);const tb=$('#tbtns'),m=$('#mMore');if(m)m.hidden=!tb||![...tb.children].some(x=>x.id!=='btnSave')}
function moreSheet(){const tb=$('#tbtns');if(!tb)return;const items=[];
  for(const el of tb.children){if(el.id==='btnSave')continue;
    if(el.tagName==='SELECT'){for(const o of el.options)if(o.value)items.push({l:o.textContent,f:()=>{el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}))}});continue}
    items.push({l:(el.textContent||'').trim()||el.title||el.getAttribute('aria-label')||'',danger:el.classList.contains('danger'),f:()=>el.click()})}
  sheet(cur?`${KIND[cur.kind].t} ${cur.no||''}`:'İşlemler',items)}
function sheet(title,items){modal(`<div class="sh-h"><b>${esc(title)}</b></div><div class="sh-l">${items.map((x,i)=>`<button type="button" class="shi${x.danger?' danger':''}" data-shi="${i}">${esc(x.l)}</button>`).join('')}</div><div class="sh-f"><button type="button" class="btn" data-mclose>Vazgeç</button></div>`,'sheet');
  $$('[data-shi]',MD).forEach(b=>b.onclick=()=>{const it=items[+b.dataset.shi];closeModal();setTimeout(()=>it.f(),30)})}
document.addEventListener('click',e=>{if(e.target.closest('#mMore'))moreSheet();else if(e.target.closest('#mSave')){const b=$('#btnSave');if(b)b.click()}});

/* ===== iPhone / iPad: ana ekrana ekleme yardımı, bildirim tıklaması ===== */
Object.assign(I,{ishare:SV('<path d="M10 2.8v10M6.6 6.2 10 2.8l3.4 3.4"/><path d="M6.6 8.8H5v8.4h10V8.8h-1.6"/>')});
const IOSK='mw-ios-hint';
function iosHintOn(){if(!IOS||STANDALONE||BR||DSK)return false;try{return!localStorage.getItem(IOSK)}catch(e){return true}}
function iosHintHTML(){return`<div class="ioshint" role="note"><div class="ih-t"><span class="ih-ic"><img src="apple-touch-icon.png" alt=""></span><b>MaxWell’i iPhone’a uygulama olarak ekleyin</b><button type="button" class="btn icon ghost" data-act="iosHide" aria-label="Kapat">${I.x}</button></div>
<ol><li>Safari’de adres çubuğunun yanındaki <b>•••</b> düğmesine, sonra <b>Paylaş</b>’a dokunun <span class="ih-i">${I.ishare}</span><small>Eski iOS sürümlerinde Paylaş düğmesi doğrudan alttadır.</small></li><li>Aşağı kaydırıp <b>Ana Ekrana Ekle</b>’yi seçin; web uygulaması olarak açma seçeneği açık kalsın, <b>Ekle</b>’ye dokunun.</li><li>MaxWell’i ana ekrandaki simgeden açın ve bir kez giriş yapın.</li></ol>
<p>Ana ekrandan açınca tam ekran çalışır, girişiniz hatırlanır ve bildirimlere izin verebilirsiniz.</p></div>`}
function iosDash(){if(route==='dash'&&iosHintOn()&&!$('#page>.ioshint')){const pb=$('#pbody');if(pb)pb.insertAdjacentHTML('beforebegin',iosHintHTML())}}
ACT.iosHide=()=>{try{localStorage.setItem(IOSK,'1')}catch(e){}$$('.ioshint').forEach(x=>x.remove())};
document.documentElement.classList.toggle('ios',IOS);document.documentElement.classList.toggle('standalone',STANDALONE);
if('serviceWorker'in navigator&&!BR)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.route)window.__openRoute(e.data.route)});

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
