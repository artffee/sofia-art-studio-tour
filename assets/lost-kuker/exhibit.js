(()=>{
'use strict';
const by=id=>document.getElementById(id);
const art=by('image'),sound=by('sound'),sheet=by('sheet'),inside=by('inside'),ctx=by('living').getContext('2d');
const copy={
 en:{home:'Back to A02X Studio',enquire:'Order by email',cost:'20 × 30 cm · €30 · Unframed, delivery extra',brand:'The Lost Kuker',about:'About',all:'All prints',ring:'Ring the bells',credit:'Inspired by',prev:'Previous',next:'Next',reality:'Reality',motion:'Play animation',pause:'Pause animation',expand:'Enlarge print',close:'Close',word:'Word',thread:'The red thread',hint:'Collect a word from each print.',guide:'Ring the bells in each print to find the last line of the story. Your words are saved in this browser.',go:'Find the next word',end:'Read the last line',finish:'The last line',return:'Return to the first print',noSound:'The sound could not play. Tap again to retry.',aboutTitle:'12 Parallel Realities',p1:'In Bulgarian villages, masked dancers called kukeri ring heavy bells to drive away evil. This one has lost his way home. He has a single red thread to follow.',p2:'Each of the twelve prints takes him inside a different work of art. Swipe across the image or select a print to travel with him. Ring the bells to uncover a word, then tap the red thread to see how the words fit together.',note:'A02X Studio · Original AI-assisted illustrations inspired by historical works. Select an artist’s name under a story to see its source. The bells and moving details were composed for this collection.',forgot:'Keep this tab open. Your browser has disabled saving.'},
 bg:{home:'Обратно в A02X Studio',enquire:'Поръчай по имейл',cost:'20 × 30 см · 30 € · Без рамка, доставка отделно',brand:'Изгубеният кукер',about:'За цикъла',all:'Всички творби',ring:'Звънни с хлопките',credit:'По мотиви от',prev:'Назад',next:'Напред',reality:'Реалност',motion:'Пусни анимацията',pause:'Спри анимацията',expand:'Увеличи творбата',close:'Затвори',word:'Дума',thread:'Червеният конец',hint:'Събери по една дума от всяка творба.',guide:'Звънни с хлопките във всяка творба, за да откриеш последното изречение. Думите се пазят в този браузър.',go:'Открий следващата дума',end:'Прочети последното изречение',finish:'Последното изречение',return:'Към първата творба',noSound:'Звукът не тръгна. Опитай пак.',aboutTitle:'12 паралелни реалности',p1:'Кукерите гонят злото със страшни маски и звън на хлопатари. Но един от тях е изгубил пътя към дома. Останал му е само червен конец.',p2:'Във всяка от дванайсетте творби кукерът попада в различен свят. Плъзни пръст по картината или избери творба, за да тръгнеш с него. Звънни с хлопките, за да откриеш дума. Докосни червения конец, за да видиш как се подреждат думите.',note:'A02X Studio · Оригинални илюстрации, създадени с помощта на изкуствен интелект по мотиви от исторически творби. Докосни името на художника под разказа, за да видиш източника. Звукът и анимацията са създадени за тази колекция.',forgot:'Браузърът не запазва думите. Остави този раздел отворен.'}
};
const descriptions=[
 ['A horned Kuker stands in a boat under a breaking wave.','Кукер с рога стои в лодка под надвиснала вълна.'],
 ['A huge brass key hangs above the traveller on a stone bridge.','Огромен месингов ключ виси над пътника на каменния мост.'],
 ['A masked figure cradles a white ermine holding the thread.','Маскиран кукер прегръща бял хермелин, захапал конеца.'],
 ['The Kuker walks along the rings of Saturn.','Кукерът върви по пръстените на Сатурн.'],
 ['A star hangs from a thread above a sleeping village.','Звезда виси на конец над заспало село.'],
 ['An enormous jellyfish floats above the bells.','Огромна медуза се носи над хлопатарите.'],
 ['On a rocky summit the traveller looks out over a sea of fog.','От скалист връх пътникът гледа към море от мъгла.'],
 ['The Kuker climbs a flowering vine beside a butterfly.','Кукерът се катери по цъфтящо стъбло до пеперуда.'],
 ['A tiny door leads inside a giant strawberry.','Малка врата води във вътрешността на великанска ягода.'],
 ['The Kuker dances on the back of an armoured rhinoceros.','Кукерът танцува върху гърба на брониран носорог.'],
 ['The traveller flies in a winged wooden machine.','Пътникът лети в крилата дървена машина.'],
 ['A red thread winds down the snow-covered path to the village.','Червен конец се вие по заснежената пътека към селото.']
];
let canSave=true;
function read(name){try{return localStorage.getItem('kuker12.'+name)}catch{canSave=false;return null}}
function save(name,value){try{localStorage.setItem('kuker12.'+name,value)}catch{canSave=false}}
const no=n=>('0'+n).slice(-2),nFromUrl=()=>{const v=Number(new URL(location.href).searchParams.get('p'));return Number.isInteger(v)&&v>0&&v<=12?v:1};
const sharedLanguage=()=>{try{return localStorage.getItem('ivosart-lang')}catch{return null}};
const preferredLanguage=()=>[new URL(location.href).searchParams.get('lang'),sharedLanguage(),read('language')].find(l=>l==='bg'||l==='en')||(/^bg/i.test(navigator.language)?'bg':'en');
let number=nFromUrl(),language=preferredLanguage();
if(!copy[language])language='en';
const t=k=>copy[language][k],wordAt=p=>p[language==='en'?'word':'key'];
const found=new Set(prints.map((p,i)=>read('found'+(i+1))==='1'?i+1:0).filter(Boolean));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,expanded=false,ageStart=-10,drawTime=0,last=0,frame=0,camera=[0,0],target=[0,0],soundError=false;
const disableAnimation=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0};
function draw(ms){
 frame=0;if(paused||document.hidden||sheet.open)return;
 if(!last||ms-last>=32){
  drawTime+=last?Math.min(.1,(ms-last)/1000):0;last=ms;
  camera=camera.map((x,i)=>x+.1*(target[i]-x));
  ctx.clearRect(0,0,1024,1536);
  window.KukerFX(ctx,number,drawTime,ageStart<0?-1:drawTime-ageStart,prints[number-1],camera);
 }
 frame=requestAnimationFrame(draw);
}
function resume(){if(!frame&&!paused&&!document.hidden&&!sheet.open)frame=requestAnimationFrame(draw)}
function describe(id,name,icon){
 by(id).setAttribute('aria-label',name);by(id).title=name;
 if(icon)by(id).querySelector('use').setAttribute('href','#'+icon);
}
function toolLabels(){
 describe('info',t('about'));describe('homeLink',t('home'));
 describe('motion',t(paused?'motion':'pause'),paused?'play':'pause');
 describe('expand',t(expanded?'close':'expand'),expanded?'close':'big');
 describe('wideRing',t('ring'));describe('dismiss',t('close'));describe('index',t('all'));
}
function setExpanded(on){expanded=on;document.body.classList.toggle('focus',on);by('wideRing').hidden=!on;toolLabels();by('expand').focus({preventScroll:true})}
by('expand').onclick=()=>setExpanded(!expanded);
function setPause(on){paused=on;toolLabels();if(on){disableAnimation();ctx.clearRect(0,0,1024,1536)}else resume()}
by('motion').onclick=()=>setPause(!paused);
reduced.addEventListener?.('change',ev=>setPause(ev.matches));
document.addEventListener('visibilitychange',()=>{if(document.hidden){disableAnimation();sound.pause()}else resume()});
const make=(tag,label)=>{const a=document.createElement(tag);if(label)a.textContent=label;return a};
function thumb(n,full){
 const b=make('button'),p=prints[n-1],img=make('img');img.src='/assets/lost-kuker/plates/'+no(n)+'s.webp';img.alt='';
 b.append(img);b.setAttribute('aria-label',no(n)+' · '+p[language]);b.title=b.getAttribute('aria-label');b.setAttribute('aria-current',n===number?'true':'false');
 if(full)b.append(make('span',p[language]));
 b.onclick=()=>{if(sheet.open)sheet.close();go(n)};return b;
}
const thumbs=prints.map((_,i)=>thumb(i+1,false));by('rail').append(...thumbs);
function centerRail(){
 const rail=by('rail'),current=thumbs[number-1];rail.scrollLeft+=current.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-current.clientWidth)/2;
}
function progress(){
 const message=by('message');message.replaceChildren();
 by('words').textContent=found.size+' / 12';describe('progress',t('thread')+' · '+found.size+' / 12');
 thumbs.forEach((b,i)=>b.classList.toggle('found',found.has(i+1)));
 if(found.has(number)){
  let b=make('button',found.size===12?t('end'):t('word')+' '+no(number)+' · '+wordAt(prints[number-1]));
  b.onclick=showThread;message.append(b);
 }else message.textContent=t('hint');
 if(soundError)message.append(make('div',t('noSound')));
}
function translate(){
 document.documentElement.lang=language;
 document.querySelectorAll('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));
 for(const l of ['en','bg'])by(l).setAttribute('aria-pressed',String(l===language));
 const p=prints[number-1];
 by('homeLink').href='/studio?lang='+language+'#lost-kuker';
 const subject=t('brand')+' '+no(number)+' · '+p[language];
 by('enquire').href='mailto:usivaylo@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(t('cost')+' · '+(language==='bg'?'Моля за доставка до: ':'Please quote delivery to: '));
 document.title=p[language]+' · '+t('brand')+' · A02X Studio';by('title').textContent=p[language];
 by('prose').textContent=language==='en'?p.story:p.tale;by('origin').href=p.url;
 by('origin').textContent=p.artist;by('origin').title=p.work;by('counter').textContent=t('reality')+' '+no(number)+' / 12';
 art.alt=descriptions[number-1][language==='en'?0:1];
 thumbs.forEach((b,i)=>{b.setAttribute('aria-label',no(i+1)+' · '+prints[i][language]);b.title=b.getAttribute('aria-label');b.setAttribute('aria-current',String(number===i+1))});
 progress();toolLabels();requestAnimationFrame(centerRail);
}
function paint(){
 disableAnimation();ageStart=-10;drawTime=0;soundError=false;ctx.clearRect(0,0,1024,1536);
 art.src='/assets/lost-kuker/plates/'+no(number)+'.webp';sound.pause();sound.src='/assets/lost-kuker/sound/'+no(number)+'.mp3';
 translate();resume();
}
function go(n,update=true){
 number=((n-1+12)%12)+1;
 const url=new URL(location.href);url.searchParams.set('p',no(number));if(update&&url.href!==location.href)history.pushState(null,'',url);
 paint();if(!expanded)window.scrollTo(0,0);
}
window.addEventListener('popstate',()=>{if(sheet.open)sheet.close();language=preferredLanguage();go(nFromUrl(),false)});
window.addEventListener('resize',centerRail);
for(const l of ['en','bg'])by(l).onclick=()=>{language=l;save('language',l);
 try{localStorage.setItem('ivosart-lang',l)}catch{}
 const current=new URL(location.href);current.searchParams.set('lang',l);history.replaceState(null,'',current);
 translate()};
by('prev').onclick=()=>go(number-1);by('next').onclick=()=>go(number+1);
function ring(){
 const playing=number;const complete=found.size===11&&!found.has(number);
 ageStart=drawTime;soundError=false;
 sound.currentTime=0;sound.play().catch(e=>{if(playing===number&&e.name!=='AbortError'){soundError=true;progress()}});
 found.add(number);save('found'+number,'1');progress();
 if(complete)setTimeout(()=>{if(!sheet.open&&playing===number)showThread()},1450);
}
by('wideRing').onclick=by('ring').onclick=ring;
let start;
by('plate').onpointerdown=e=>{if(e.isPrimary&&e.button===0){start=[e.clientX,e.clientY];by('plate').setPointerCapture(e.pointerId)}};
by('plate').onpointerup=e=>{
 if(!start||!e.isPrimary)return;
 const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
 if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.3)go(number+(x<0?1:-1));else if(Math.hypot(x,y)<10)ring();
};
by('plate').onpointermove=e=>{const r=art.getBoundingClientRect();target=[((e.clientX-r.left)/r.width-.5)*68,((e.clientY-r.top)/r.height-.5)*68]};
by('plate').onpointercancel=()=>{start=null;target=[0,0]};by('plate').onpointerleave=()=>{target=[0,0]};
document.addEventListener('keydown',e=>{
 if(sheet.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&expanded)setExpanded(false);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(number+(e.key==='ArrowRight'?1:-1))}
});
function openSheet(title,catalog=false){
 sheet.classList.toggle('catalog',catalog);inside.classList.toggle('gallery',catalog);
 by('modalName').textContent=title;inside.replaceChildren();disableAnimation();sheet.showModal();sheet.scrollTop=0;by('dismiss').focus({preventScroll:true});
}
sheet.addEventListener('close',resume);by('dismiss').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}};
by('index').onclick=()=>{openSheet(t('all'),true);prints.forEach((_,i)=>inside.append(thumb(i+1,true)))};
by('info').onclick=()=>{openSheet(t('aboutTitle'));inside.append(make('p',t('p1')),make('p',t('p2')),make('small',t('note')))};
function showThread(){
 const done=found.size===12;openSheet(t(done?'finish':'thread'));
 const line=make('div',prints.map((p,i)=>found.has(i+1)?wordAt(p):'…').join(' '));line.className='phrase';
 const next=make('button',t(done?'return':'go'));next.className='dark';
 next.onclick=()=>{sheet.close();go(done?1:prints.findIndex((_,i)=>!found.has(i+1))+1)};
 if(!done)inside.append(make('p',t('guide')));
 if(!canSave)inside.append(make('p',t('forgot')));
 inside.append(line,next);
}
by('progress').onclick=showThread;
window.addEventListener('storage',e=>{if(e.key?.startsWith('kuker12.found')&&e.newValue==='1'){const n=Number(e.key.slice('kuker12.found'.length));if(n>=1&&n<=12)found.add(n);progress()}});
document.querySelectorAll('button svg').forEach(el=>el.setAttribute('aria-hidden','true'));
paint();
})();
