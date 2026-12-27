'use strict';
const $=id=>document.getElementById(id);
const tr={
 en:{navSofia:'Hidden Sofia',navMerch:'Merchandise',heroKicker:'A02X STUDIO / AUGMENTED ART',heroTitle:'Look beyond\nthe visible.',heroIntro:'Discover a hidden Sofia. Awaken the Kuker printed on your favorite piece.',openCamera:'Open camera',explore:'Explore experiences',heroCredit:'Art Gallery Captain Nemo · Sofia',cityKicker:'CITY DISCOVERY',cityIntro:'Three art stops. Three symbols. Choose a story or scan its printed tag on your visit.',passport:'Your city passport',guide:'Open NEMO Sofia guide',punto:'Punto treasure hunt',merchKicker:'WEAR THE STORY',merchTitle:'Living Merchandise',merchIntro:'A shirt, a tote, a print — each a key to another reality. Scan an A02X tag or preview the animation here.',tagTitle:'Make it physical.',tagText:'Scan a tag or choose a preview above.',showTags:'Show printable QR tags',tagTitle2:'Printable QR tags',tagNote:'Print black-on-white at 35 mm or larger. Keep the white border; these are pilot tags, not yet installed at the locations.',print:'Print tags',privacy:'Camera frames stay on your device. Passport progress is local to this browser. No registration required.',collection:'Studio collection',startCamera:'Start QR camera',preview:'Preview animation',collect:'Save city stamp',share:'Share',cameraNote:'QR-tracked 2D effects, not 3D surface mapping. Keep still while scanning. Camera is optional; no photos are saved or uploaded.',story:'Open story',scan:'Scan tag',previewMode:'DIGITAL PREVIEW',cameraMode:'QR CAMERA',tracked:'MARKER TRACKED',scanPrompt:'Point at any printed A02X AR QR tag. Keep the entire code visible.',previewPrompt:'Preview only — no physical tag or visit verified.',cameraFail:'Camera unavailable or permission denied. Use preview or scan the printed tag with your phone camera app.',loading:'Opening camera…',select:'Choose a story',cityType:'HIDDEN SOFIA',merchType:'LIVING MERCHANDISE',stamp:'Stamp saved',unfound:'Story stamp available',found:'Stamp collected',saved:'City stamp saved in this browser. This does not verify a visit.',stopCamera:'Stop camera',notOurCode:'This is not an A02X AR tag. Try one of the six pilot tags.',shared:'Link copied.',copyFail:'Copy this link:',trackingLost:'Find the printed tag again to restore the overlay.',scanned:'A02X marker detected. Move slowly; the effect follows the marker.',qrLabel:'Pilot tag',close:'Close',openItem:'View collection'},
 bg:{navSofia:'Скритата София',navMerch:'Мърчандайз',heroKicker:'A02X STUDIO / ДОБАВЕНА РЕАЛНОСТ',heroTitle:'Виж отвъд\nвидимото.',heroIntro:'Открий скритата София. Събуди кукера, отпечатан върху любимия ти предмет.',openCamera:'Отвори камера',explore:'Открий преживяванията',heroCredit:'Арт галерия Капитан Немо · София',cityKicker:'ГРАДСКО ОТКРИТИЕ',cityIntro:'Три арт спирки. Три символа. Избери история или сканирай отпечатан QR код при посещение.',passport:'Твоят градски паспорт',guide:'Отвори пътеводителя NEMO София',punto:'Лов на съкровища в Punto',merchKicker:'НОСИ ИСТОРИЯТА',merchTitle:'Жив мърчандайз',merchIntro:'Тениска, чанта, принт — всеки е ключ към друга реалност. Сканирай етикет A02X или разгледай анимацията тук.',tagTitle:'Пренеси го в реалността.',tagText:'Сканирайте етикет или изберете преглед по-горе.',showTags:'Покажи QR етикетите за печат',tagTitle2:'QR етикети за печат',tagNote:'Отпечатай черно на бяло, поне 35 мм. Запази бялата рамка. Това са тестови етикети, още не са поставени на местата.',print:'Отпечатай етикетите',privacy:'Кадрите от камерата остават на устройството. Напредъкът се пази в този браузър. Без регистрация.',collection:'Колекция на ателието',startCamera:'Включи QR камера',preview:'Виж анимация',collect:'Запази печат',share:'Сподели',cameraNote:'Двуизмерен ефект върху QR маркер, не 3D картографиране. Стой на място при сканиране. Камерата е по избор; кадри не се записват или качват.',story:'Отвори историята',scan:'Сканирай',previewMode:'ДИГИТАЛЕН ПРЕГЛЕД',cameraMode:'QR КАМЕРА',tracked:'МАРКЕРЪТ Е ОТКРИТ',scanPrompt:'Насочи камерата към отпечатан A02X AR код. Нека целият QR код се вижда.',previewPrompt:'Само преглед — не потвърждава физически етикет или посещение.',cameraFail:'Камерата е недостъпна или разрешението е отказано. Използвай преглед или сканирай етикета с камерата на телефона.',loading:'Отваряне на камерата…',select:'Избери история',cityType:'СКРИТАТА СОФИЯ',merchType:'ЖИВ МЪРЧАНДАЙЗ',stamp:'Печатът е запазен',unfound:'Печат за историята',found:'Събран печат',saved:'Печатът е запазен в този браузър. Това не потвърждава посещение.',stopCamera:'Спри камерата',notOurCode:'Това не е A02X AR етикет. Използвай един от шестте тестови етикета.',shared:'Връзката е копирана.',copyFail:'Копирай връзката:',trackingLost:'Насочи камерата отново към етикета, за да възстановиш ефекта.',scanned:'Открит A02X маркер. Движи бавно; ефектът следва маркера.',qrLabel:'Тестов етикет',close:'Затвори',openItem:'Виж колекцията'}
};
const items=[
 {id:'nemo',type:'city',name:['Captain Nemo','Капитан Немо'],sub:['The brass signal','Месинговият сигнал'],image:'/assets/photos/captain-nemo-staircase.webp',art:'/guardian.webp',story:['Behind the illuminated staircase, a silent guardian keeps watch. Find the symbol of the gallery and carry its signal into your passport.','Зад светещото стълбище безмълвен пазител бди над галерията. Открий символа и запази сигнала в паспорта си.']},
 {id:'studio',type:'city',name:['A02X Studio','A02X Studio'],sub:['The artist’s door','Вратата на художника'],image:'/assets/doors/door-ii.webp',art:'/assets/lost-kuker/plates/05s.webp',story:['A painter’s door opens onto another world. The lost Kuker follows a thread of light through unfinished realities.','Вратата на художника се отваря към друг свят. Изгубеният кукер следва нишка светлина през незавършени реалности.']},
 {id:'punto',type:'city',name:['Punto Art Bazaar','Punto Art Bazaar'],sub:['The mechanical cellist','Механичният виолончелист'],image:'/assets/photos/punto-cellist-shishman.webp',art:'/assets/photos/silver-rings.webp',story:['On Shishman Street, metal becomes music and objects carry stories. Discover the artist’s eye and follow the hidden treasures of Punto.','На улица „Шишман“ металът става музика, а предметите носят истории. Открий погледа на художника и скритите съкровища на Punto.']},
 {id:'red-bell',type:'merch',name:['Red Bell T-shirt','Тениска Червеният чан'],sub:['The bell awakens','Чанът се събужда'],image:'/assets/ar/red-bell.webp',art:'/guardian.webp',story:['The bell is a signal, not decoration. The Kuker wakes in a moving halo of gold. Wear the story and pass its signal on.','Чанът е сигнал, не украса. Кукерът се събужда в златен ореол. Носи историята и предай сигнала нататък.']},
 {id:'after-hours',type:'merch',name:['After Hours Tote','Чанта After Hours'],sub:['The night guardian','Нощният пазител'],image:'/assets/ar/kuker-after-hours-tote.webp',art:'/guardian.webp',story:['The guardian travels with you. A small ritual of courage for the streets after dark.','Пазителят пътува с теб. Малък ритуал за смелост по улиците след здрач.']},
 {id:'lost-kuker',type:'merch',name:['The Lost Kuker Print','Принт Изгубеният кукер'],sub:['A parallel reality','Паралелна реалност'],image:'/assets/lost-kuker/plates/05s.webp',art:'/assets/lost-kuker/plates/05s.webp',story:['A star on a thread. One of twelve original parallel realities comes alive through the moving frame.','Звезда на конец. Една от дванайсетте оригинални паралелни реалности оживява през движещата се рамка.']}
];
const params=new URLSearchParams(location.search);
let savedLang;try{savedLang=localStorage.getItem('ivosart-lang')}catch{}
let lang=params.get('lang')==='bg'?'bg':params.get('lang')==='en'?'en':['bg','en'].includes(savedLang)?savedLang:(navigator.language||'').toLowerCase().startsWith('bg')?'bg':'en';
let stamps=new Set();try{stamps=new Set(JSON.parse(localStorage.getItem('a02x-ar-stamps')||'[]').filter(id=>items.some(i=>i.type==='city'&&i.id===id)))}catch{}
const t=k=>tr[lang][k], str=a=>a[lang==='bg'?1:0];
const itemUrl=id=>'https://a02xstudio.com/ar?item='+encodeURIComponent(id)+'&lang='+lang;
let active=null, mode='preview', stream=null, timer=null, generation=0, lastSeen=0, currentTracked=null;
const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true});
const dialog=$('experience'), video=$('video'), overlay=$('overlay');
function render(){
 document.documentElement.lang=lang;
 try {localStorage.setItem('ivosart-lang',lang)}catch{}
 document.querySelector('.wordmark').href='/?lang='+lang;
 $('lang').setAttribute('aria-label',lang==='bg'?'Switch to English':'Превключи на български');
 document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t);if(e.dataset.t==='heroTitle')e.style.whiteSpace='pre-line'});
 $('lang').textContent=lang==='en'?'БГ':'EN';$('close').setAttribute('aria-label',t('close'));
 $('guideLink').href='https://nemo-quests-sofia.captainnemo007.chatgpt.site/sofia.html?lang='+lang;
 $('puntoLink').href='https://nemo-quests-sofia.captainnemo007.chatgpt.site/punto.html?lang='+lang;
 for(const type of ['city','merch']){
  const target=$(type==='city'?'cityCards':'merchCards');target.replaceChildren();
  items.filter(i=>i.type===type).forEach(i=>{
   const card=document.createElement('article');card.className='card';
   const image=document.createElement('img');image.src=i.image;image.alt=str(i.name);image.loading='lazy';
   const body=document.createElement('div');body.className='card-body';
   const status=document.createElement('p');status.className='tag-status';status.textContent=type==='city'?(stamps.has(i.id)?t('found'):t('unfound')):str(i.sub);
   const h=document.createElement('h3');h.textContent=str(i.name);
   const p=document.createElement('p');p.textContent=type==='city'?str(i.sub):str(i.story);
   const actions=document.createElement('div');actions.className='actions';
   const pre=document.createElement('button');pre.className='primary';pre.textContent=type==='city'?t('story'):t('preview');pre.onclick=()=>openItem(i);
   const scan=document.createElement('button');scan.className='outline';scan.textContent=t('scan');scan.onclick=()=>{openItem(i);startCamera()};
   actions.append(pre,scan);body.append(status,h,p,actions);card.append(image,body);target.append(card);
  });
 }
 $('score').textContent=stamps.size+' / 3';$('progress').value=stamps.size;
 const ex=$('tagExample');ex.replaceChildren();let exImg=document.createElement('img');exImg.src=window.A02X_MARKERS['red-bell'];exImg.alt='Red Bell AR QR';const lab=document.createElement('b');lab.textContent='A02X / RED BELL';ex.append(exImg,lab);
 $('tagGrid').replaceChildren();items.forEach(i=>{
  let el=document.createElement('article');el.className='print-tag';
  let badge=document.createElement('div');badge.className='label';badge.textContent='A02X AR / '+t('qrLabel');
  let im=document.createElement('img');im.src=window.A02X_MARKERS[i.id];im.alt='QR '+str(i.name);
  let title=document.createElement('h3');title.textContent=str(i.name);
  let a=document.createElement('a');a.href=itemUrl(i.id);a.textContent='a02xstudio.com/ar?item='+i.id;let p=document.createElement('p');p.append(a);el.append(badge,im,title,p);$('tagGrid').append(el);
 });
 if(dialog.open)updateModal();
}
function updateModal(){
 $('modalType').textContent=active?t(active.type==='city'?'cityType':'merchType'):'A02X AR';
 $('modalTitle').textContent=active?str(active.name):t('select');
 $('story').textContent=active?str(active.story):t('scanPrompt');
 $('collectBtn').hidden=!(active&&active.type==='city');$('collectBtn').disabled=!!(active&&stamps.has(active.id));$('collectBtn').textContent=active&&stamps.has(active.id)?t('stamp'):t('collect');
 $('shareBtn').hidden=!active;$('previewBtn').hidden=!active;
 $('cameraBtn').textContent=mode==='camera'?t('stopCamera'):t('startCamera');
 $('modeBadge').textContent=mode==='camera'?(currentTracked?t('tracked'):t('cameraMode')):t('previewMode');
}
function msg(k){$('message').textContent=t(k);}
function openItem(i){
 stopCamera();active=i;mode='preview';if(!dialog.open)dialog.showModal();document.body.style.overflow='hidden';showPreview();
}
function showPreview(){
 stopCamera();mode='preview';currentTracked=null;video.hidden=true;$('scanFrame').hidden=true;$('scene').hidden=false;
 $('scene').style.backgroundImage='url("'+(active?active.image:'/assets/photos/captain-nemo-staircase.webp')+'")';
 overlay.hidden=!active;overlay.style.left='50%';overlay.style.top='46%';overlay.style.width='170px';overlay.style.height='170px';
 if(active)$('overlayArt').src=active.art;updateModal();msg(active?'previewPrompt':'scanPrompt');
}
function stopCamera(){
 generation++;if(timer)clearTimeout(timer);timer=null;if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;video.srcObject=null;currentTracked=null;
}
async function startCamera(){
 stopCamera();const g=generation;mode='camera';video.hidden=false;$('scene').hidden=true;overlay.hidden=true;$('scanFrame').hidden=false;updateModal();msg('loading');
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera unsupported');
  const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  if(g!==generation||!dialog.open){media.getTracks().forEach(x=>x.stop());return}
  stream=media;video.srcObject=media;await video.play();if(g!==generation)return;
  msg('scanPrompt');lastSeen=0;scanLoop(g);
 }catch(e){if(g!==generation)return;showPreview();msg('cameraFail')}
}
function decodeTag(data){
 try{
  let u=new URL(data);
  if(u.protocol!=='https:'||u.hostname!=='a02xstudio.com'||!['/ar','/ar.html'].includes(u.pathname))return null;
  return items.find(i=>i.id===u.searchParams.get('item'))||null;
 }catch{return null}
}
function track(code,w,h){
 const stage=$('stage'), sw=stage.clientWidth, sh=stage.clientHeight;
 const scale=Math.max(sw/w,sh/h), ox=(sw-w*scale)/2,oy=(sh-h*scale)/2;
 const l=code.location;const points=[l.topLeftCorner,l.topRightCorner,l.bottomRightCorner,l.bottomLeftCorner];if(points.some(p=>!p))return;
 let center=points.reduce((a,p)=>({x:a.x+p.x/4,y:a.y+p.y/4}),{x:0,y:0});
 let length=(Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y)+Math.hypot(points[2].x-points[3].x,points[2].y-points[3].y))/2;
 let size=Math.max(65,Math.min(sw*.76,sh*.8,length*scale*1.6));overlay.style.left=(center.x*scale+ox)+'px';overlay.style.top=(center.y*scale+oy)+'px';overlay.style.width=size+'px';overlay.style.height=size+'px';overlay.hidden=false;
}
function scanLoop(g){
 if(g!==generation||!stream||!dialog.open)return;
 try{
  if(video.readyState>=2&&video.videoWidth&&typeof window.jsQR==='function'){
   const w=Math.min(640,video.videoWidth),h=Math.round(w*video.videoHeight/video.videoWidth);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.drawImage(video,0,0,w,h);const data=ctx.getImageData(0,0,w,h);
   const code=window.jsQR(data.data,w,h,{inversionAttempts:'dontInvert'});
   if(code){
    const found=decodeTag(code.data);
    if(found){
     if(currentTracked!==found.id){active=found;currentTracked=found.id;$('overlayArt').src=found.art;updateModal()}
     lastSeen=performance.now();track(code,w,h);$('scanFrame').hidden=true;msg('scanned');
    }else if(!currentTracked){msg('notOurCode')}
   }
   if(currentTracked&&performance.now()-lastSeen>850){currentTracked=null;overlay.hidden=true;$('scanFrame').hidden=false;updateModal();msg('trackingLost')}
  }
 }catch(e){console.warn('QR frame skipped',e)}
 timer=setTimeout(()=>scanLoop(g),120);
}
$('lang').onclick=()=>{lang=lang==='en'?'bg':'en';try{localStorage.setItem('ivosart-lang',lang)}catch{};history.replaceState(null,'',location.pathname+'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),lang})+location.hash);render();if(dialog.open)msg(mode==='camera'?'scanPrompt':'previewPrompt')};
document.querySelector('[data-camera]').onclick=()=>{openItem(null);startCamera()};
$('cameraBtn').onclick=()=>{if(mode==='camera')showPreview();else startCamera()};
$('previewBtn').onclick=showPreview;
$('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{stopCamera();document.body.style.overflow=''});
dialog.addEventListener('cancel',()=>{stopCamera();document.body.style.overflow=''});
$('collectBtn').onclick=()=>{if(!active||active.type!=='city')return;stamps.add(active.id);try{localStorage.setItem('a02x-ar-stamps',JSON.stringify([...stamps]))}catch{}render();msg('saved')};
$('shareBtn').onclick=async()=>{if(!active)return;const url=itemUrl(active.id);try{if(navigator.share){await navigator.share({title:str(active.name),url});return}await navigator.clipboard.writeText(url);msg('shared')}catch(e){if(e.name!=='AbortError')window.prompt(t('copyFail'),url)}};
$('showTags').onclick=()=>{$('tagSection').hidden=false;$('tagSection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
$('print').onclick=()=>window.print();
window.addEventListener('pagehide',stopCamera);
window.addEventListener('pageshow',event=>{
 if (!event.persisted) return;
 try {const saved=localStorage.getItem('ivosart-lang');if(['en','bg'].includes(saved)&&saved!==lang){lang=saved;render()}}catch{}
});
render();
const i=items.find(i=>i.id===params.get('item'));if(i)openItem(i);
