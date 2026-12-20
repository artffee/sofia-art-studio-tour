import {Sculpture,clamp} from './engine.js';
import {camera} from './camera.js';
const $=id=>document.getElementById(id);
const art=$('art'),ctx=art.getContext('2d',{alpha:false}),archive=$('archive'),detail=$('detail');
const modes=Array.from(document.querySelectorAll('[data-mode]'));
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const audio=$('score'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scene=null,source=null,originals=null,selected=0,mode=0,dest=0,blend=0,playing=!reduced.matches;
let yaw=0,pitch=0,zoom=1,goalY=0,goalP=0,goalZ=1,t=0,last=0,frame=0,lastPointer=null;
let noticeTimer,importToken=0,sequence=null,soundPref=null;
const zoomMax=3.35,zoomMin=.45;
const active=()=>archive.open||detail.open;
let saved;
try{saved=localStorage.getItem('ivosart-lang')}catch{}
let lang=[new URL(location.href).searchParams.get('lang'),saved].find(l=>l==='bg'||l==='en')||(/^bg/i.test(navigator.language)?'bg':'en');
const words={
 collection:['Collection','Колекция'],orbit:['Orbit','Орбита'],tunnel:['Tunnel','Тунел'],wall:['Wall','Стена'],
 drag:['Drag to rotate','Завърти с плъзгане'],tap:['Tap a tile','Докосни детайл'],
 upload:['Use my images','Мои снимки'],restore:['Restore The Lost Kuker','Върни „Изгубеният кукер“'],
 enter:['Enter the story','Влез в историята'],next:['Next','Напред'],prev:['Previous','Назад'],
 personal:['My collection','Моята колекция'],title:['The Lost Kuker','Изгубеният кукер'],
 pause:['Pause motion','Пауза'],play:['Resume motion','Продължи движението'],
 playTour:['Play tour','Обиколка'],stopTour:['End tour','Край'],mute:['Mute sound','Спри звука'],unmute:['Turn sound on','Пусни звука'],
 full:['Enter fullscreen','Цял екран'],exitFull:['Exit fullscreen','Изход от цял екран'],
 soundFail:['Tap the speaker to retry.','Докосни високоговорителя, за да опиташ пак.'],
 fullFail:['Fullscreen is unavailable in this window.','Този прозорец не поддържа цял екран.'],
 loading:['Assembling the prints…','Подреждаме картините…'],fail:['The prints could not load.','Картините не се заредиха.'],retry:['Try again','Опитай пак'],
 art:['Drag to rotate, pinch to zoom and tap a tile. Press Enter to open the collection.','Плъзни, за да завъртиш. Увеличи с два пръста. Докосни детайл или натисни Enter за колекцията.'],
 more:['Zoom in','Увеличи'],less:['Zoom out','Намали'],resetView:['Reset view','Начален изглед'],
 views:['Views','Изгледи'],options:['Gallery options','Настройки на галерията'],exitDetail:['Close artwork','Затвори картината'],exitIndex:['Close collection','Затвори колекцията'],
 home:['Return to A02X Studio','Към A02X Studio'],
 privacy:['Choose up to 14 images. They stay in this tab.','Избери до 14 снимки. Те остават само в този раздел.'],
 tooMany:['Choose up to 14 images at a time.','Избери до 14 снимки наведнъж.'],
 openError:['Use JPEG, PNG, WebP or AVIF in a standard portrait, landscape or square format.','Избери JPEG, PNG, WebP или AVIF в стандартен вертикален, хоризонтален или квадратен формат.'],
 untitled:['Untitled','Без заглавие'],
 personalNote:['Your images stay on this device. Reload the page to return to The Lost Kuker.','Снимките остават на това устройство. Презареди страницата, за да се върнеш при Изгубения кукер.'],
 note:['Each small sphere holds one print. The red threads connect those that share colors. Choose a print to enter its story.','Във всяка малка сфера има по една картина. Червените нишки свързват творбите със сходни цветове. Избери картина, за да влезеш в историята ѝ.']
};
const tr=key=>words[key][lang==='bg'?1:0];
const own=()=>source&&source!==originals;
const titleOf=v=>v.title||v[lang];
const series='/assets/lost-kuker/plates/';
const num=n=>String(n+1).padStart(2,'0');
function localize(){
 document.documentElement.lang=lang;
 $('language').textContent=lang==='bg'?'EN':'БГ';
 $('language').lang=lang==='bg'?'en':'bg';
 $('language').setAttribute('aria-label',lang==='bg'?'English':'Български');
 document.title='Afterimage · '+tr('title')+' · A02X Studio';
 $('home').href='/?lang='+lang+'#collection';
 $('privacy').textContent=tr('privacy');
 $('loading').textContent=tr('loading');
 for(const el of document.querySelectorAll('[data-i]'))el.textContent=tr(el.dataset.i);
 for(const id of ['art','options','collection','views','less','more','resetView','exitDetail','exitIndex','home']){
  $(id).setAttribute('aria-label',tr(id));if($(id).matches('button,a'))$(id).title=tr(id);
 }
 $('artist').textContent=tr(own()?'personal':'title');
 if(source)info();
 controls();soundState();fullState();hideHover()
}
$('language').onclick=()=>{
 lang=lang==='bg'?'en':'bg';
 try{localStorage.setItem('ivosart-lang',lang)}catch{}
 const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
 localize()
};
function info(){
 const n=source.length;
 $('artist').textContent=tr(own()?'personal':'title');
 $('restore').hidden=!own();
 $('workCount').textContent=n+(own()?(lang==='bg'?n===1?' снимка':' снимки':n===1?' image':' images'):(lang==='bg'?' картини':' prints'));
 $('tileCount').textContent=scene.n.toLocaleString(lang==='bg'?'bg-BG':'en-US')+(lang==='bg'?' детайла':' tiles');
 $('note').textContent=tr(own()?'personalNote':'note');
 const list=$('catalog');list.replaceChildren();
 source.forEach((v,i)=>{
   const b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');
   img.src=v.img.src;img.alt='';if(own())img.classList.add('personal');
   label.textContent=titleOf(v);b.append(img,label);
   b.onclick=()=>showWork(i);list.appendChild(b)
 })
}
function showWork(n){
 if(!source||n<0)return;
 stopTour();hideHover();if(archive.open)archive.close();setArtwork(n);
 if(!detail.open)detail.showModal()
}
function setArtwork(n){
 selected=(n+source.length)%source.length;
 const v=source[selected],idx=num(selected),img=$('original');
 img.src=v.img.src;img.alt=titleOf(v);
 $('workTitle').textContent=titleOf(v);$('medium').textContent=own()?tr('personal'):(lang==='bg'?v.tale:v.story);
 $('enter').hidden=!!own();
 if(!own()){
  $('enter').href='/lost-kuker?p='+idx+'&lang='+lang;
  load(series+idx+'.webp').then(full=>{if(v===source[selected])img.src=full.src}).catch(()=>{});
 }
 $('number').textContent=(selected+1)+' / '+source.length;
 $('browse').hidden=source.length<2;
}
function openIndex(){
 if(!scene)return;
 stopTour();hideHover();
 if(detail.open)detail.close();
 if(!archive.open)archive.showModal()
}
function choose(set){
 const fresh=new Sculpture(set.map(x=>x.img),make,set===originals?set.map(v=>v.p):[]);
 if(typeof createImageBitmap==='function'){
  for(const tex of fresh.tex){
    Promise.all(tex.copies.map(c=>createImageBitmap(c))).then(images=>{
     if(scene===fresh)tex.copies=images;else images.forEach(img=>img.close())
    }).catch(()=>{})
  }
 }
 if(scene)for(const tx of scene.tex)for(const c of tx.copies)c.close?.();
 source=set;scene=fresh;t=0;selected=0;info();
 yaw=pitch=0;zoom=1;mode=dest=0;blend=0;
 $('loading').hidden=true;$('stage').setAttribute('aria-busy','false');$('collection').disabled=false;
 reset()
}
async function load(src){
 const img=new Image();img.src=src;await img.decode();return img
}
async function main(){
 $('stage').setAttribute('aria-busy','true');$('collection').disabled=true;localize();resize();
 try{
  originals=await Promise.all(prints.map(async (p,i)=>({...p,img:await load(series+num(i)+'s.webp')})));
  choose(originals)
 }catch(err){
  console.error(err);
  $('loading').textContent=tr('fail');
  const retry=document.createElement('button');retry.textContent=tr('retry');retry.style.pointerEvents='auto';retry.onclick=main;$('loading').appendChild(retry)
 }
}
function message(s){
 clearTimeout(noticeTimer);$('notice').textContent=s;$('notice').style.display='block';
 noticeTimer=setTimeout(()=>$('notice').style.display='none',2150)
}
function button(id,title,icon){
 const el=$(id);el.title=title;el.setAttribute('aria-label',title);el.querySelector('use').setAttribute('href','#'+icon)
}
function controls(){
 button('motion',tr(playing?'pause':'play'),playing?'pause':'play');
 button('tour',tr(sequence?'stopTour':'playTour'),sequence?'stop':'play');
 $('tour').setAttribute('aria-pressed',String(!!sequence));
 $('tourText').textContent=tr(sequence?'stopTour':'playTour');
 $('more').disabled=!sequence&&goalZ>=zoomMax;$('less').disabled=!sequence&&goalZ<=zoomMin;
 if(!sequence)$('duration').textContent='0:22';
 markView(sequence?.view??dest);
}
function markView(n){
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
}
function soundState(){
 const on=!audio.paused&&!audio.ended;
 button('sound',tr(on?'mute':'unmute'),on?'loud':'silent');
 $('sound').setAttribute('aria-pressed',String(on))
}
function soundOn(){
 audio.play().catch(err=>{if(err.name!=='AbortError'){soundState();message(tr('soundFail'))}})
}
for(const event of ['play','pause','ended','error'])audio.addEventListener(event,soundState);
$('sound').onclick=()=>{
 soundPref=audio.paused||audio.ended;
 if(!soundPref){audio.pause();return}
 if(sequence){
  audio.currentTime=sequence.secs;
  if(!playing){playing=true;last=0;controls();refresh()}
 }
 soundOn()
};
function fullState(){
 $('full').hidden=!document.fullscreenEnabled;
 button('full',tr(document.fullscreenElement?'exitFull':'full'),document.fullscreenElement?'collapse':'expand')
}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{message(tr('fullFail'))}
};
document.addEventListener('fullscreenchange',()=>{fullState();resize()});
function stopTour(){
 if(!sequence)return;
 const old=sequence;sequence=null;playing=old.wasPlaying;
 if(old.pose){
  const pose=old.pose;
  mode=dest=old.view;blend=0;t=pose.t;
  goalY=yaw=pose.yaw;goalP=pitch=pose.pitch;goalZ=zoom=pose.zoom;
 }
 audio.loop=true;
 if(soundPref!==true){audio.pause();audio.currentTime=0}
 else if(audio.paused&&!document.hidden)soundOn();
 last=0;soundState();controls();refresh()
}
$('tour').onclick=()=>{
 if(!scene)return;
 if(sequence){stopTour();return}
 sequence={secs:0,wasPlaying:playing,view:1};
 playing=true;last=0;hideHover();hideHint();
 audio.loop=false;audio.currentTime=0;
 if(soundPref!==false)soundOn();
 controls();refresh()
};
function tourFrame(elapsed){
 const seq=sequence;
 if(playing){
  seq.secs+=elapsed;
  if(!audio.paused&&audio.readyState>=2&&audio.currentTime>0&&!audio.ended)seq.secs=audio.currentTime;
 }
 if(seq.secs>=22||audio.ended&&soundPref!==false){
  stopTour();mode=dest=2;blend=0;reset();showWork(0);return
 }
 const pose=seq.pose=camera(seq.secs);
 const view=pose.blend>.5?pose.other:pose.mode;
 if(view!==seq.view){seq.view=view;markView(view)}
 const seconds=Math.ceil(22-seq.secs);
 if(seq.remaining!==seconds){seq.remaining=seconds;$('duration').textContent='0:'+String(seconds).padStart(2,'0')}
 scene.draw(ctx,art.width,art.height,pose);
 if(lastPointer)hover(...lastPointer);
 if(playing)refresh()
}
function resize(){
 let {clientWidth:w,clientHeight:h}=art;
 const pixelRatio=Math.min(devicePixelRatio||1,2.4,Math.sqrt(2350000/(w*h)));
 art.width=Math.max(1,Math.round(w*pixelRatio));art.height=Math.max(1,Math.round(h*pixelRatio));
 refresh();
}
function reset(){
 goalZ=1;goalY=goalP=0;
 yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
 if(reduced.matches){zoom=1;yaw=pitch=0}
 controls();refresh()
}
function go(next){
 stopTour();
 if(dest===next&&dest!==mode)return;
 if(dest!==mode&&blend>.5)mode=dest;
 dest=next;blend=0;if(reduced.matches)mode=dest;
 reset();hideHint()
}
function hideHint(){$('hint').classList.add('hide')}
function pause(){
 playing=!playing;
 if(sequence){
  if(!playing)audio.pause();
  else if(soundPref!==false){audio.currentTime=sequence.secs;soundOn()}
 }
 last=0;controls();refresh()
}
function scale(value){stopTour();goalZ=clamp(value,zoomMin,zoomMax);if(reduced.matches)zoom=goalZ;controls();refresh();hideHint()}
function refresh(){if(!frame&&scene&&!active()&&!document.hidden)frame=requestAnimationFrame(loop)}
function loop(now){
 frame=0;if(!scene||active()||document.hidden)return;
 const delta=last?Math.max(0,(now-last)/1000):0;last=now;
 if(sequence){tourFrame(delta);return}
 const elapsed=Math.min(.35,delta);
 const dt=Math.min(.09,elapsed);
 if(playing)t+=dt;
 if(dest!==mode){
   blend+=elapsed/1.35;
   if(blend>=1){mode=dest;blend=0}
 }
 const f=reduced.matches?1:1-Math.exp(-dt*13);
 yaw+=(goalY-yaw)*f;pitch+=(goalP-pitch)*f;zoom+=(goalZ-zoom)*f;
 const moving=Math.abs(yaw-goalY)+Math.abs(pitch-goalP)+Math.abs(zoom-goalZ)>.0005;
 let fit=.965;
 const aspect=art.width/art.height;
 if(aspect<.78&&aspect>.56)fit=.94;
 if(aspect>=.78&&aspect<1.38)fit=.86;
 if(innerHeight<650&&aspect<.78)fit=.86;
 if(innerHeight<530&&aspect>1)fit=.915;
 {
  scene.draw(ctx,art.width,art.height,{mode,t,yaw,pitch,zoom:zoom*fit,other:dest,blend});

  if(lastPointer)hover(...lastPointer)
 }
 if(moving||playing||dest!==mode)frame=requestAnimationFrame(loop)
}
function hit(x,y){
 if(!scene)return -1;
 const rect=art.getBoundingClientRect();
 return scene.hit((x-rect.left)*art.width/rect.width,(y-rect.top)*art.height/rect.height)
}
function hideHover(){lastPointer=null;$('hover').style.display='none';art.style.cursor='grab'}
function hover(x,y){
 const item=hit(x,y),tt=$('hover');
 art.style.cursor=item<0?'grab':'pointer';
 if(item<0||!source){tt.style.display='none';return}
 if(tt.textContent!==titleOf(source[item]))tt.textContent=titleOf(source[item]);
 tt.style.display='block';tt.style.left=Math.max(4,Math.min(innerWidth-tt.offsetWidth-9,x+16))+'px';tt.style.top=Math.max(6,y-49)+'px'
}
const hands=new Map();
let moved=false,span=0,baseZoom,px0,py0;
function dist(){const [a,b]=Array.from(hands.values());return Math.hypot(a.x-b.x,a.y-b.y)}
art.onpointerdown=e=>{
 if(!scene||e.button!==0)return;
 hideHover();art.setPointerCapture(e.pointerId);hands.set(e.pointerId,{x:e.clientX,y:e.clientY});
 px0=e.clientX;py0=e.clientY;
 if(hands.size>1){stopTour();moved=true;span=Math.max(1,dist());baseZoom=goalZ}
 else moved=false;
};
art.onpointermove=e=>{
 const x=e.clientX,y=e.clientY;let p=hands.get(e.pointerId);
 if(!p){
  if(e.pointerType==='mouse'&&!hands.size){lastPointer=[x,y];hover(x,y)}
  return
 }
 const dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;
 if(hands.size>1){scale(baseZoom*dist()/span);return}
 if(!moved&&Math.hypot(x-px0,y-py0)<5)return;
 stopTour();moved=true;art.classList.add('moving');hideHint();
 const s=3.9/Math.min(art.clientWidth,art.clientHeight)/Math.sqrt(goalZ);
 goalY+=dx*s;goalP=clamp(goalP-dy*s,-1.34,1.34);
 if(!reduced.matches){yaw+=(goalY-yaw)*.33;pitch+=(goalP-pitch)*.33}
 refresh()
};
function release(e){
 if(!hands.has(e.pointerId))return;hands.delete(e.pointerId);
 if(!hands.size){art.classList.remove('moving');
  if(!moved&&e.type==='pointerup'){
   const i=hit(e.clientX,e.clientY);
   if(i>=0){hideHint();showWork(i)}else if($('hint').classList.contains('hide'))$('hint').classList.remove('hide')
  }
 }
}
art.onpointerup=art.onpointercancel=art.onlostpointercapture=release;
art.onpointerleave=hideHover;
art.addEventListener('wheel',e=>{e.preventDefault();scale(goalZ*Math.exp(-clamp(e.deltaY,-150,150)*.002))},{passive:false});
$('less').onclick=()=>scale(goalZ/1.23);$('more').onclick=()=>scale(goalZ*1.23);
$('resetView').onclick=()=>{stopTour();t=0;reset();$('hint').classList.remove('hide')};
$('motion').onclick=pause;
modes.forEach((b,i)=>b.onclick=()=>go(i));
$('collection').onclick=openIndex;$('exitIndex').onclick=()=>archive.close();$('exitDetail').onclick=()=>detail.close();
$('toIndex').onclick=openIndex;$('next').onclick=()=>setArtwork(selected+1);$('prev').onclick=()=>setArtwork(selected-1);
for(const dlg of [detail,archive])dlg.addEventListener('close',()=>{last=0;refresh()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!scene)return;
 if(active()){
  if(detail.open&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();setArtwork(selected+(e.key==='ArrowRight'?1:-1))}
  return
 }
 if(e.target.closest?.('button,a')&&(e.key==='Enter'||e.key===' '))return;
 if(e.key.startsWith('Arrow'))stopTour();
 switch(e.key){
  case 'Escape':if(!sequence)return;stopTour();break;
  case 'ArrowLeft':goalY-=.18;break;
  case 'ArrowRight':goalY+=.18;break;
  case 'ArrowUp':goalP=clamp(goalP+.18,-1.34,1.34);break;
  case 'ArrowDown':goalP=clamp(goalP-.18,-1.34,1.34);break;
  case ' ':pause();break;
  case '+':case '=':scale(goalZ*1.18);break;
  case '-':scale(goalZ/1.18);break;
  case '0':stopTour();reset();break;
  case '1':case '2':case '3':go(+e.key-1);break;
  case 'Enter':openIndex();break;
  default:return
 }
 e.preventDefault();hideHint();refresh()
});
archive.addEventListener('close',()=>{
 if($('upload').disabled){importToken++;$('privacy').textContent=tr('privacy');$('upload').disabled=false}
});
$('upload').onclick=()=>$('files').click();
$('restore').onclick=()=>{importToken++;$('upload').disabled=false;choose(originals);archive.close();$('privacy').textContent=tr('privacy')};
$('files').onchange=async e=>{
 const files=Array.from(e.target.files||[]);e.target.value='';
 if(!files.length)return;
 if(files.length>14){$('privacy').textContent=tr('tooMany');return}
 const token=++importToken;
 try{
  $('upload').disabled=true;
  const set=[];
  for(const file of files){
   $('privacy').textContent=(lang==='bg'?'Зареждане на снимка ':'Opening image ')+(set.length+1)+' / '+files.length+'…';
   if(!/^image\/(jpeg|png|webp|avif)$/i.test(file.type))throw new Error('Unsupported file');
   const url=URL.createObjectURL(file);
   try{
    const img=await load(url);
    const scale=Math.min(1,1700/Math.max(img.height,img.width));
    if(img.width/img.height<.19||img.width/img.height>5.25)throw new Error('Aspect ratio');
    const c=make(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)));
    const g=c.getContext('2d');g.fillStyle='#151515';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
    const v=await load(c.toDataURL('image/jpeg',.91));
    set.push({img:v,title:file.name.replace(/\.[^.]*$/,'')||tr('untitled')});
   }finally{URL.revokeObjectURL(url)}
   if(token!==importToken)return
  }
  choose(set);$('privacy').textContent=tr('privacy');archive.close();
 }catch(err){if(token===importToken)$('privacy').textContent=tr('openError')}
 finally{if(token===importToken)$('upload').disabled=false}
};
window.addEventListener('resize',resize);
let resumeSound=false;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){resumeSound=!audio.paused;audio.pause()}
 else if(resumeSound){resumeSound=false;soundOn()}
 last=0;refresh()
});
reduced.addEventListener('change',e=>{if(e.matches){stopTour();playing=false;blend=0;mode=dest;controls();refresh()}});
main();
