(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {levels,aligned,mod,move,solver}=window.Seals;
let wild=false, frenzy;
const words={
 en:{
  name:'Guardians',seal:'Seal',help:'How to play',map:'Choose a seal',audioOn:'Turn sound on',audioOff:'Mute sound',change:'Български',lang:'БГ',steps:'Steps',par:'Par',undo:'Undo',hint:'Hint',apply:'Turn',reset:'Reset',close:'Close',resume:'Back to game',ok:'Play',next:'Next seal',again:'Play again',replay:'Replay',complete:'Seal broken',victory:'All 72 guardians awaken',best:'Best',perfect:'Perfect',open:'Open',locked:'Locked',turn:'Turn the rings to line up all three rubies under the gold marker.',intro:'Drag the rings to align the three rubies at the top.', one:'One in place. Bring the other two rubies to the top.',two:'Two in place. Line up the last ruby at the top.', more:'The rings are linked. Align all three rubies at the top.', linked:'Linked rings', goal:'Each new seal wakes eight guardians. Line up the three rubies under the gold marker. A ruby turns gold when it reaches the top.',controls:'Drag a ring around the center. For one step, tap its right half to go clockwise or its left half to go counterclockwise.', scoring:'Steps count the shortest distance between the start and end of each turn, one step per mask. Par is the fewest steps needed. Undo takes back your last turn.', keyboard:'Keyboard · Press 1, 2 or 3 for the outer, middle or inner ring. Use the left and right arrow keys to turn it.',pick:['Outer ring','Middle ring','Inner ring'], subject:['The outer ring','The middle ring','The inner ring'],object:['the outer ring','the middle ring','the inner ring'],cw:'clockwise',ccw:'counterclockwise',step:'step',stepsLower:'steps',same:'turns with',opp:'turns opposite',solo:'moves alone',fresh:'Play the seals in order. Select a completed seal to beat your best score.',doneMap:'All nine seals are open. Play any seal to improve your score.',cancel:'Cancel',startOver:'Start this seal again?',lose:'Your steps on this seal will be cleared. Completed seals and best scores stay saved.',switch:'Change seal?',overwrite:'Your current turns will be cleared. Your best scores will stay saved.',play:'Play seal',err:'The gold wheel did not load. Reload the page to try again.',ready:'72 Guardians puzzle',placed:'aligned',out:'of', position:'position',top:'at the top',restored:'Last move undone', saved:'Best',hit:'Now turn',hintTip:'Hint shows the next turn. Press Turn to make it, or move any ring yourself.',free:'All three rings move independently.',ringHelp:'Tap the center crystal to see which rings move together.'
 },
 bg:{
  name:'пазители',seal:'Печат',help:'Как се играе',map:'Избери печат',audioOn:'Включи звука',audioOff:'Изключи звука',change:'English',lang:'EN',steps:'Ходове',par:'Минимум',undo:'Назад',hint:'Жокер',apply:'Завърти',reset:'Отначало',close:'Затвори',resume:'Към играта',ok:'Играй',next:'Следващ печат',again:'Нова игра',replay:'Повтори',complete:'Печатът се отвори',victory:'Всичките 72 пазители се събудиха',best:'Рекорд',perfect:'Без грешка',open:'Играй',locked:'Заключен',turn:'Завърти кръговете и подреди трите рубина под златния знак.',intro:'Завърти кръговете и подреди трите рубина горе.',one:'Един е на мястото си. Подреди другите два горе.',two:'Два са на мястото си. Остава още един рубин.',more:'Кръговете са свързани. Подреди трите рубина горе.',linked:'Свързани кръгове',goal:'Всеки нов печат събужда осем пазители. Подреди рубините под златния знак горе. Когато рубинът е на мястото си, той става златен.',controls:'Завърти кръга с пръст. Докосни дясната му половина за един ход по часовника, а лявата за ход обратно.',scoring:'Броим ходовете по по-късата дъга на всяко завъртане. Една маска е един ход. „Назад“ отменя последното завъртане.',keyboard:'С клавиатура избери външен, среден или вътрешен кръг с 1, 2 или 3 и го завърти със стрелките наляво и надясно.',pick:['Външен кръг','Среден кръг','Вътрешен кръг'],subject:['Външният','Средният','Вътрешният'],object:['външния','средния','вътрешния'],cw:'по часовника',ccw:'обратно на часовника',step:'ход',stepsLower:'хода',same:'се върти заедно със',opp:'се върти обратно на',solo:'се върти самостоятелно',fresh:'Отваряй печатите поред. Можеш да повториш отворен печат, за да подобриш рекорда си.',doneMap:'Деветте печата са отворени. Опитай да подобриш рекорда си.',cancel:'Отказ',startOver:'Да започнеш отначало?',lose:'Ходовете за този печат ще се изчистят. Рекордите и отворените печати се запазват.',switch:'Друг печат?',overwrite:'Текущите ходове ще се изчистят. Рекордите се запазват.',play:'Играй',err:'Релефът не се зареди. Презареди страницата.',ready:'Пъзел 72 пазители',placed:'подредени',out:'от',position:'позиция',top:'горе',restored:'Последният ход е отменен',saved:'Рекорд',hit:'Завърти',hintTip:'„Жокер“ показва следващото движение. Натисни „Завърти“ или премести кръга сам.',free:'Трите кръга се въртят независимо.',ringHelp:'Докосни рубина в центъра, за да видиш кои кръгове се въртят заедно.'
 }
};
const TAU=Math.PI*2,TICK=TAU/24, F=180/Math.PI;
const slot='a02x-72-guardians-v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(slot))||{}}catch{return {}}};
const url=new URL(location.href);
const supported=value=>value==='en'||value==='bg';
let data=read(),studioLanguage;
try{studioLanguage=localStorage.getItem('ivosart-lang')}catch{}
let language=[url.searchParams.get('lang'),studioLanguage,data.language].find(supported)||'bg';
let t=words[language],sound=data.sound!==false;
const el={wheel:$('#wheel'),coin:$('#coin'),disks:$$('.disk'),hub:$('#hub'),status:$('.progress'),gems:$$('.progress i'),steps:$('#steps'),par:$('#par'),msg:$('#instruction'),dlg:$('#modal'),content:$('#content'),ok:$('#ok'),hint:$('#hint'),undo:$('#undo'),reset:$('#reset'),next:$('#next'),replay:$('#retry'),map:$('#seals'),lang:$('#lang'),help:$('#help'),sound:$('#sound'),fx:$('#fx'),edge:$('#edge')};
let best=levels.map((_,n)=>Number.isInteger(data.best?.[n])&&data.best[n]>0?data.best[n]:null);
const upto=()=>{const i=best.indexOf(null);return i<0?8:i};
let level=Number.isInteger(data.level)&&data.level>=0&&data.level<=upto()?data.level:0;
let spec=levels[level], scout=solver(spec),history=[],pos=spec.start.slice(),score=0;
if(Array.isArray(data.history)){
 for(const turn of data.history){
  if(!Array.isArray(turn)||turn.length!==2)break;
  const [r,n]=turn;
  if(!Number.isInteger(r)||r<0||r>2||!Number.isInteger(n)||!n||Math.abs(n)>12||aligned(pos)===3)break;
  pos=move(pos,spec.m,r,n);score+=Math.abs(n);history.push(turn);
 }
}
let ready=false,won=aligned(pos)===3;
if(won)best[level]=Math.min(best[level]||Infinity,score);
let angles=pos.slice(),shown=angles.slice(),prompt=null,gesture=null,focusRing=-1,hover=-1,moving=0,otherTimer=0,answer=null,justSwitched=false;
let animations=matchMedia('(prefers-reduced-motion: reduce)');
let lastClicks=0;
const save=()=>{try{localStorage.setItem(slot,JSON.stringify({level,best,history,language,sound}))}catch{}};
const chime=(()=>{
 let ctx,volume;
 function unlock(){
  if(!sound)return;
  try{
   if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();volume=ctx.createGain();volume.gain.value=.45;volume.connect(ctx.destination)}
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 }
 function bell(hz,amp=.16,delay=0,time=.8){
  if(!sound||!ctx||!volume)return;
  const start=ctx.currentTime+delay;
  [[1,1,1],[2.028,.45,.57],[2.79,.16,.37],[4.07,.108,.19],[5.41,.054,.15]].forEach(([mult,strength,decay])=>{
    let s=ctx.createOscillator(),g=ctx.createGain(),d=.02+time*decay;
    s.frequency.setValueAtTime(hz*mult*1.005,start);s.frequency.exponentialRampToValueAtTime(hz*mult,start+.05);
    g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(amp*strength,start+.005);
    g.gain.exponentialRampToValueAtTime(.0001,start+d);s.connect(g);g.connect(volume);
    s.start(start);s.stop(start+d+.015);s.onended=()=>{s.disconnect();g.disconnect()};
  });
 }
 function tick(r){const stamp=performance.now();if(stamp-lastClicks<32)return;lastClicks=stamp;bell([164,225,314][r],.09,0,.105)}
 function aware(r){bell([293.66,440,587.33][r],.22,0,1.3)}
 function chorus(){[146.83,220,293.66,440,587.33,880].forEach((x,i)=>bell(x,.18,i*.135,2.4-i*.13))}
 function mute(){if(volume)volume.gain.setTargetAtTime(sound?.45:0,ctx.currentTime,.01)}
 function drum(pitch,strength){
   if(!sound||!ctx||!volume)return;
   const at=ctx.currentTime, osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.frequency.setValueAtTime(pitch*2.35,at);osc.frequency.exponentialRampToValueAtTime(pitch,at+.08);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(strength,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+.29);
   osc.connect(gain);gain.connect(volume);osc.start(at);osc.stop(at+.31);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 return {unlock,tick,aware,chorus,mute,bell,drum};
})();
document.addEventListener('pointerdown',chime.unlock,{capture:true});
document.addEventListener('keydown',chime.unlock,{capture:true});
const ctx=el.fx.getContext('2d');
const radii=[.887,.607,.382],edges=[1,.676,.456,.271];
const at=(r,p)=>[r*Math.sin(TICK*p),-r*Math.cos(TICK*p)];
function scaled(canvas,size){
 canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');c.setTransform(size/2,0,0,size/2,size/2,size/2);return c;
}
function circle(c,r,color,width,dots=[]){
 c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dots);c.stroke();c.setLineDash([]);
}
function frame(){
 const c=scaled(el.edge,1600);
 c.lineCap='round';
 circle(c,.917,'#411907',.045);circle(c,.922,'#8a4923',.012);
 const band=c.createLinearGradient(-.36,-1,.27,1);
 [[0,'#ffdea3'],[.15,'#cb8234'],[.32,'#efbb7b'],[.56,'#90532c'],[.9,'#74401c'],[1,'#e2a35a']].forEach(([p,h])=>band.addColorStop(p,h));
 circle(c,.924,band,.005);circle(c,.933,'#2c1002',.005);
 circle(c,.913,'#210c01',.032);circle(c,.897,band,.004);circle(c,.889,'#230d03',.02);
 circle(c,.88,band,.004);circle(c,.865,'#1c0c06',.016);
 for(let i=0;i<192;i++){
  c.save();c.rotate(TAU*i/192);
  const a=i%8===0,b=i%4===0;
  c.lineWidth=a?.006:b?.004:.003;c.strokeStyle=a?'#ffe9a7':b?'#cc874a':'#ae7339';
  c.beginPath();c.moveTo(0,-.904);c.lineTo(0,a?-.921:b?-.918:-.911);c.stroke();
  if(a){
    c.fillStyle='#ffda87';c.beginPath();c.moveTo(0,-.891);c.lineTo(-.008,-.88);c.lineTo(0,-.869);c.lineTo(.008,-.88);c.closePath();c.fill();
  }
  c.restore();
 }
}
function bake(img){
 // An orthographic render from the relief is sampled in the exact radial
 // intervals of its three 24-seat turntables. The heart stays stationary.
 const frac=[1,.6704,.4484,.2672];
 [...el.disks,el.hub].forEach((e,i)=>{
   const box=e.querySelector('canvas'),len=Math.ceil(img.width*frac[i]);
   const c=scaled(box,len);
   c.beginPath();c.arc(0,0,1,0,TAU);c.clip();c.imageSmoothingQuality='high';
   c.drawImage(img,-1/frac[i],-1/frac[i],2/frac[i],2/frac[i]);
   if(i!==3){
    c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,frac[i+1]/frac[i]-.025,0,TAU);c.fill();
   }
 });
}
function highlight(c,r,opacity){
 c.save();c.globalAlpha=opacity;c.shadowBlur=16;c.shadowColor='#ffbf4a';
 circle(c,edges[r]-.009,'#ffd57d',.007);
 circle(c,edges[r+1]+.006,'#ffdc83',.006);c.restore();
}
function renderFx(){
 if(wild)return frenzy.draw();
 const c=ctx;c.clearRect(-1,-1,2,2);
 if(won){
  c.save();c.shadowBlur=18;c.shadowColor='#ff991e';for(let i=0;i<3;i++)circle(c,edges[i]-.009,'#ffdb85b0',.006);
  c.fillStyle='#ffedb2'; c.shadowColor='#ffd049';
  for(let i=0;i<3;i++){
    c.fillRect(-.006,-radii[i]+.083,.012,(i===2?.046:radii[i]-radii[i+1]-.166));
  }c.restore();return;
 }
 if(gesture?.r>=0)spec.m[gesture.r].forEach((v,i)=>{if(v)highlight(c,i,i===gesture.r?.93:.42)});
 else if(prompt)highlight(c,prompt.ring,.88);
 else if(focusRing>=0)highlight(c,focusRing,.8);
 else if(hover>=0)highlight(c,hover,.4);
 if(!prompt||gesture)return;
 const r=prompt.ring,len=prompt.steps,rad=radii[r],end=pos[r]+len,start=pos[r]+.093*Math.sign(len)/rad/TICK;
 c.save();
 const [x,y]=at(rad,end);
 c.beginPath();c.arc(0,0,rad,start*TICK-Math.PI/2,end*TICK-Math.PI/2,len<0);
 c.lineWidth=.024;c.strokeStyle='#330900';c.stroke();c.lineWidth=.013;c.strokeStyle='#ffeaa4';c.setLineDash([.027,.017]);c.stroke();c.setLineDash([]);
 c.translate(x,y);c.rotate(end*TICK);
 c.fillStyle='#46200d';c.strokeStyle='#fff0b0';c.lineWidth=.009;
 c.beginPath();c.arc(0,0,.055,0,TAU);c.fill();c.stroke();
 c.fillStyle='#ffbe39';c.beginPath();c.moveTo(-.037,0);c.lineTo(0,-.036);c.lineTo(.037,0);c.lineTo(0,.036);c.fill();
 c.restore();
}
function paint(values){
 shown=values.slice();
 el.disks.forEach((disk,i)=>{
  const deg=values[i]*15;disk.style.transform='rotate('+deg+'deg)';
  disk.querySelector('.setting').style.transform='translate(-50%,-50%) rotate('+(-deg)+'deg)';
  if(wild)return;
  const matched=Math.abs(Math.round(values[i]/24)*24-values[i])<.17;
  disk.classList.toggle('aligned',matched);
  el.gems[i].classList.toggle('on',matched);
 });
}
function stopAnim(){
 cancelAnimationFrame(moving);moving=0;
}
function animate(ms=260){
 stopAnim();
 if(animations.matches||ms<=0){paint(angles);renderFx();return}
 const start=performance.now(),from=shown.slice(),to=angles.slice();
 function run(now){
  const u=Math.min(1,Math.max(0,(now-start)/ms)),s=1-(1-u)**3;
  paint(from.map((v,i)=>v+(to[i]-v)*s));
  if(u<1)moving=requestAnimationFrame(run);
  else {moving=0;paint(angles);renderFx()}
 }
 moving=requestAnimationFrame(run);
}
// Lightweight embers, in a separate layer behind the puzzle and interface.
let ashes=[],bursts=[],ambientFrame=0,clock=0,dpr=1;
const dust=$('#embers'),sky=dust.getContext('2d');
function fit(){
 dpr=Math.min(window.devicePixelRatio||1,1.5);
 const w=innerWidth,h=innerHeight;dust.width=w*dpr;dust.height=h*dpr;sky.setTransform(dpr,0,0,dpr,0,0);
 ashes=Array.from({length:Math.min(96,Math.round(w*h/10000))},()=>({x:Math.random()*w,y:Math.random()*h,v:6+Math.random()*11,r:.45+Math.random()*1.08,o:Math.random()*6.28}));
 scaled(el.fx,Math.max(680,Math.min(1450,Math.ceil(el.coin.clientWidth*(devicePixelRatio||1.7))))); renderFx();
}
function drift(now){
 if(document.hidden||animations.matches){ambientFrame=0;return}
 ambientFrame=requestAnimationFrame(drift);
 if(now-clock<39)return;
 const dt=Math.min(.07,(now-clock)/1000);clock=now;const w=innerWidth,h=innerHeight;
 sky.clearRect(0,0,w,h);
 sky.fillStyle='#ffc364';sky.shadowBlur=5;sky.shadowColor='#ff6c23';
 for(const a of ashes){
  a.y-=a.v*dt;a.x+=Math.sin(a.o+now/1700)*dt*6;
  if(a.y<0){a.y=h;a.x=Math.random()*w}
  if(wild){sky.fillStyle=a.x<w*.5?'#84f6ff':'#ffb255';sky.shadowColor=a.x<w*.5?'#13bfd8':'#ff421c'}
  sky.globalAlpha=.35+.26*Math.sin(now/830+a.o);sky.beginPath();sky.arc(a.x,a.y,a.r,0,TAU);sky.fill();
 }
 for(const p of bursts){
   p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=120*dt;p.life-=dt;sky.globalAlpha=Math.min(.9,Math.max(0,p.life));
   sky.fillRect(p.x,p.y,p.r,p.r*1.55);
 }
 bursts=bursts.filter(p=>p.life>0);sky.globalAlpha=1;
}
function spark(){
 if(animations.matches)return;
 const b=el.coin.getBoundingClientRect();
 for(let i=0;i<118;i++){
  const a=Math.random()*TAU,s=20+Math.random()*145;
  bursts.push({x:b.left+b.width*(.5+.45*Math.sin(a)),y:b.top+b.height*(.5+.45*Math.cos(a)),r:Math.random()*2.2+1,dx:s*Math.sin(a),dy:s*Math.cos(a)-80,life:.65+Math.random()*1.25});
 }
}
function ambient(){cancelAnimationFrame(ambientFrame);sky.clearRect(0,0,innerWidth,innerHeight);ambientFrame=requestAnimationFrame(drift)}
window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',ambient);
animations.addEventListener?.('change',ambient);

function label(element,str){element.setAttribute('aria-label',str);element.title=str}
function audioLabel(){
 label(el.sound,sound?t.audioOff:t.audioOn);
 el.sound.querySelector('use').setAttribute('href',sound?'#i-sound':'#i-mute');
}
function selected(r){
 const n=pos[r],delta=n>12?24-n:n;
 return t.pick[r]+', '+(n===0?t.top:delta+' '+(n>12?t.cw:t.ccw));
}
function access(){
 const a=aligned(pos);
 el.wheel.setAttribute('aria-label',t.ready+'. '+a+' '+t.out+' 3 '+t.placed+'. '+(focusRing>=0?selected(focusRing):[0,1,2].map(selected).join('. ')));
}
function applyLanguage(){
 const home=$('.brand');
 home.href='/?lang='+language+'#play';
 home.title=language==='bg'?'Към игрите':'Back to games';
 home.setAttribute('aria-label','A02X Studio · '+home.title);
 t=words[language];document.documentElement.lang=language;document.title='72 '+t.name+' · A02X Studio';
 $$('[data-word]').forEach(x=>x.textContent=t[x.dataset.word]);
 el.lang.textContent=t.lang;el.lang.lang=language==='en'?'bg':'en';label(el.lang,t.change);
 label(el.help,t.help);label(el.map,t.map);label($('#close'),t.close);
 $('#keys').textContent=t.keyboard;
 audioLabel();$('#switchRush span').textContent=frenzy.z().mode;update();
}
function awaken(){
 const earned=best.filter(Boolean).length*8;
 el.disks.forEach((disk,r)=>{
  const old=disk.querySelector('.lit');
  if(old)old.remove();
  if(!won)return;
  const lit=document.createElement('span');lit.className='lit';
  // Pair the eyes with the sockets on each row of the sculpted masks.
  const radius=[74.25/90,51.25/60.34,33/40.36][r];
  for(let i=0;i<24;i++){
   if(((i%3)*3+r+Math.floor(i/3)*4)%9>=earned/8)continue;
   for(let sign of [-1,1]){
    const a=i*TICK+sign*.055;
    const eye=document.createElement('i');eye.className='eye';
    eye.style.cssText='left:'+(50+50*radius*Math.sin(a))+'%;top:'+(50-50*radius*Math.cos(a))+'%;width:2.08%;height:1.44%;transform:translate(-50%,-50%) rotate('+((a*F)-sign*18)+'deg);--when:'+(i*.034+r*.081+.07)+'s';
    lit.append(eye);
   }
  }
  disk.append(lit);
 });
}

function update(){
 if(wild)return frenzy.hud();
 const earned=best.filter(Boolean).length*8;
 if(won!==el.wheel.classList.contains("won")||(won&&!el.wheel.querySelector(".lit")))awaken();
 const a=aligned(pos);
 el.steps.textContent=score;
 el.par.textContent=scout.par;
 el.map.querySelector('span').textContent=t.seal+' '+(level+1)+' / 9';
 el.wheel.classList.toggle('won',won);
 el.wheel.setAttribute('aria-disabled',String(won));
 el.undo.disabled=won||!history.length;
 el.reset.disabled=won||!history.length;
 $('.tools').hidden=won;$('.reward').hidden=!won;
 el.next.querySelector('span').textContent=level===8?t.again:t.next;
 el.hint.querySelector('use').setAttribute('href',prompt?'#i-shine':'#i-light');
 el.hint.querySelector('span').textContent=prompt?t.apply:t.hint;
 if(won){
  const praise=earned+' / 72 '+(language==='bg'?'събудени':'awake');
  el.msg.innerHTML='<strong>'+(level===8?t.victory:score===scout.par?t.perfect:t.complete)+'</strong>'+(level===8?'':' · '+praise);
 }else if(prompt){
  const n=Math.abs(prompt.steps);
  el.msg.innerHTML='<span class="action">'+t.pick[prompt.ring]+'</span> · '+n+' '+(n===1?t.step:t.stepsLower)+' '+(prompt.steps>0?t.cw:t.ccw);
 }else if(justSwitched&&level>0) el.msg.textContent=t.more;
 else el.msg.textContent=a===2?t.two:a===1?t.one:level?t.more:t.intro;
 access();renderFx();
}
function clearTransient(){
 prompt=null;justSwitched=false;clearTimeout(otherTimer);
}
function advance(r,count,reverse=false,drag=false){
 if(won||!count||!ready||el.dlg.open)return;
 clearTransient();
 const step=count%24;
 const n=Math.abs(step)>12?step-Math.sign(step)*24:step;
 if(!n){paint(angles);update();return}
 const prior=pos.slice();
 angles=angles.map((a,i)=>a+n*spec.m[r][i]);
 pos=move(pos,spec.m,r,n);
 if(!reverse){history.push([r,n]);score+=Math.abs(n)}
 else {history.pop();score-=Math.abs(n)}
 won=aligned(pos)===3;
 if(won)best[level]=Math.min(best[level]||Infinity,score);
 if(drag)shown=shown.map((v,i)=>v-24*Math.round((v-angles[i])/24));
 const duration=drag?160:Math.min(490,122+Math.abs(n)*37);
 if(!drag)chime.tick(r);
 update();save();animate(duration);
 if(won){
  chime.chorus();
  otherTimer=setTimeout(spark,animations.matches?0:duration*.75);
  $('#announce').textContent=(level===8?t.victory:t.complete)+', '+score+' '+(score===1?t.step:t.stepsLower);
  if(!drag&&el.wheel.matches(':focus-visible'))el.next.focus({preventScroll:true});
 }else{
   pos.forEach((v,i)=>{if(!v&&prior[i])chime.aware(i)});
   $('#announce').textContent=(reverse?t.restored+' · ':'')+selected(r)+', '+score+' '+(score===1?t.step:t.stepsLower);
 }
}
function undo(){
 if(won||gesture||!history.length)return;
 const [r,n]=history[history.length-1];
 advance(r,-n,true);
}
function showHint(){
 if(!ready||won||gesture)return;
 if(prompt){
  const {ring,steps}=prompt;advance(ring,steps);
 }else{
  clearTransient();focusRing=-1;prompt=scout.hint(pos);chime.bell(440,.1,0,.4);update();
 }
}
function load(n){
 if(n<0||n>upto())return;
 stopAnim();cancelTurn();clearTransient();
 level=n;spec=levels[n];scout=solver(spec);
 won=false;hover=focusRing=-1;
 history=[];score=0;pos=spec.start.slice();
 angles=pos.map((v,i)=>v+24*Math.round((shown[i]-v)/24));
 justSwitched=true;update();animate(555);save();
 chime.bell(196,.14,0,.65);
 $('#announce').textContent=t.seal+' '+(level+1);
 if(level>0)otherTimer=setTimeout(()=>{if(!el.dlg.open&&justSwitched&&!gesture&&score===0){justSwitched=false;linkHelp()}},500);
}
function dialog(title,content,button,action){
 if(gesture)cancelTurn();
 el.content.replaceChildren();$('#modalHeading').textContent=title;
 if(typeof content==='string')el.content.innerHTML=content;else el.content.append(content);
 el.ok.textContent=button;answer=action;
 if(!el.dlg.open)el.dlg.showModal();
 el.content.scrollTop=0;el.dlg.scrollTop=0;
 el.ok.focus({preventScroll:true});
}
function accept(){
 const task=answer;answer=null;el.dlg.close();if(task)task();
}
function dismiss(){answer=null;el.dlg.close()}
function rule(r){
 const row=spec.m[r];
 const linked=row.map((v,i)=>{
  if(i===r||!v)return '';
  if(language==='bg')return t.subject[i].toLowerCase()+' се върти '+(v===1?'в същата посока':'в обратната посока');
  return t.object[i]+' turns '+(v===1?'the same way':'the opposite way');
 }).filter(Boolean);
 if(!linked.length)return '<strong>'+t.subject[r]+'</strong>'+(language==='bg'?' кръг ':' ')+t.solo+'.';
 const intro=language==='bg'?'Завърти <strong>'+t.object[r]+' кръг</strong>':'Turn <strong>'+t.object[r]+'</strong>';
 return intro+' — '+linked.join(language==='bg'?', а ':', and ')+'.';
}
function linkHelp(){
 let details=level?[0,1,2].map(i=>'<p>'+rule(i)+'</p>').join(''):'<p>'+t.free+'</p>';
 dialog(level?t.linked:t.help,'<p class="paneltext">'+t.turn+'</p>'+details+'<p class="keyboard">'+t.ringHelp+'</p>',t.ok);
}
function help(){
 dialog(t.help,'<p>'+t.goal+'</p><p>'+t.controls+'</p><p>'+t.scoring+'</p><p>'+t.hintTip+'</p>'+(level?'<p>'+t.ringHelp+'</p>':'')+'<p class="keyboard">'+t.keyboard+'</p>',t.resume);
}
function choose(){
 const box=document.createElement('div'),menu=document.createElement('div');
 menu.className='seal-list';box.append(menu);
 for(let i=0;i<levels.length;i++){
  const b=document.createElement('button');b.disabled=i>upto();if(i===level)b.className='current';
  const status=best[i]?t.best+' '+best[i]:b.disabled?t.locked:t.open;
  label(b,t.seal+' '+(i+1)+' · '+status);
  b.innerHTML='<b>'+(i+1)+'</b>'+(b.disabled?'<svg><use href="#i-lock"/></svg>':'<small>'+status+'</small>');
  b.addEventListener('click',()=>{
   if(i===level&&!won){dismiss();return}
   if(!won&&score)dialog(t.switch,'<p class="paneltext">'+t.overwrite+'</p>',t.play,()=>load(i));
   else {dismiss();load(i)}
  });
  menu.append(b);
 }
 const desc=document.createElement('p');desc.className='paneltext';desc.textContent=best.every(Boolean)?t.doneMap:t.fresh;
 box.append(desc);
 dialog(t.map,box,t.resume);
}
function reset(){
 if(!score||won||gesture)return;
 dialog(t.startOver,'<p class="paneltext">'+t.lose+'</p>',t.reset,()=>load(level));
}
function pick(ev){
 const b=el.coin.getBoundingClientRect();
 const x=2*(ev.clientX-b.left)/b.width-1,y=2*(ev.clientY-b.top)/b.height-1;
 const r=Math.hypot(x,y);
 return {x,y,r:r>1.085?-2:r>.676?0:r>.456?1:r>.265?2:-1,a:Math.atan2(y,x),d:r};
}
function down(e){
 if(wild){
  if(e.isPrimary&&e.button===0&&!el.dlg.open&&pick(e).d<.287){e.preventDefault();frenzy.tap()}
  return;
 }
 if(!ready||gesture||e.button!==0||won||el.dlg.open||!e.isPrimary)return;
 const p=pick(e);
 if(p.r===-2)return;
 e.preventDefault();
 el.wheel.focus({preventScroll:true});
 stopAnim();paint(angles);
 clearTransient();hover=focusRing=-1;
 gesture={id:e.pointerId,r:p.r,x:e.clientX,y:e.clientY,a:p.a,delta:0,turn:false,step:0,right:p.x>=0};
 el.wheel.setPointerCapture(e.pointerId);
 if(p.r>=0)el.wheel.classList.add('turn');
 update();
}
function track(e){
 if(wild)return;
 if(won||!ready)return;
 if(!gesture){
  if(e.pointerType==='mouse'&&focusRing===-1){
   const ring=pick(e).r;
   if(hover!==ring){hover=ring;renderFx();el.wheel.style.cursor=hover===-1?'help':hover===-2?'default':''}
  }return;
 }
 const g=gesture;
 if(e.pointerId!==g.id)return;
 if(g.r<0)return;
 const p=pick(e);
 if(p.d<.08){g.a=null;return}
 if(g.a===null){g.a=p.a;return}
 const diff=p.a-g.a;
 g.delta+=Math.atan2(Math.sin(diff),Math.cos(diff))/TICK;g.a=p.a;
 if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>5||Math.abs(g.delta)>.4)g.turn=true;
 if(g.turn){
   const step=Math.round(g.delta);
   if(step!==g.step){g.step=step;chime.tick(g.r)}
   paint(angles.map((a,i)=>a+spec.m[g.r][i]*g.delta));
 }
}
function release(){
 if(!gesture)return;
 const g=gesture;gesture=null;
 el.wheel.classList.remove('turn');el.wheel.style.cursor='';
 if(el.wheel.hasPointerCapture(g.id))el.wheel.releasePointerCapture(g.id);
}
function up(e){
 if(!gesture||gesture.id!==e.pointerId)return;
 track(e);
 const g=gesture;
 release();
 if(g.r<0){
  if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<10)linkHelp();
  return;
 }
 const n=g.turn?Math.round(g.delta):(g.right?1:-1);
 if(n)advance(g.r,n,false,g.turn);else{update();animate(130)}
}
function cancelTurn(e){
 if(!gesture||(e&&e.pointerId!==gesture.id))return;
 release();paint(angles);renderFx();
}
el.wheel.addEventListener('pointerdown',down);
el.wheel.addEventListener('pointermove',track);
el.wheel.addEventListener('pointerup',up);
el.wheel.addEventListener('pointercancel',cancelTurn);
el.wheel.addEventListener('lostpointercapture',cancelTurn);
el.wheel.addEventListener('pointerleave',()=>{hover=-1;if(!gesture){el.wheel.style.cursor='';renderFx()}});
el.wheel.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>cancelTurn());
el.wheel.addEventListener('focus',()=>{if(!gesture&&el.wheel.matches(':focus-visible')){focusRing=0;renderFx()}});
el.wheel.addEventListener('blur',()=>{focusRing=-1;renderFx()});
document.addEventListener('keydown',e=>{
 if(wild)return frenzy.keys(e);
 if(e.altKey||e.ctrlKey||e.metaKey||el.dlg.open||gesture||won||!ready)return;
 const k=e.key.toLowerCase();
 if(['1','2','3','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   e.preventDefault();
   el.wheel.focus({preventScroll:true});
   const i=Math.max(focusRing,0);
   if(k==='arrowleft'||k==='arrowright'){
     focusRing=i;advance(i,k==='arrowright'?1:-1);return;
   }
   focusRing=k==='arrowup'?(i+2)%3:k==='arrowdown'?(i+1)%3:Number(k)-1;
   prompt=null;$('#announce').textContent=selected(focusRing);update();
 }else if(k==='h'&&!e.repeat)showHint();
 else if(k==='z'&&!e.repeat)undo();
 else if(k==='escape'){prompt=null;update()}
});
el.undo.onclick=undo;el.hint.onclick=showHint;el.reset.onclick=reset;
el.sound.onclick=()=>{sound=!sound;chime.unlock();chime.mute();audioLabel();if(sound)chime.aware(1);save()};
el.lang.onclick=()=>{
 language=language==='en'?'bg':'en';
 applyLanguage();save();
 url.searchParams.set('lang',language);
 window.history.replaceState(window.history.state,'',url.href);
};
el.map.onclick=choose;el.help.onclick=()=>wild?frenzy.explain():help();
el.next.onclick=()=>load((level+1)%levels.length);el.replay.onclick=()=>load(level);
el.ok.onclick=accept;
$('#close').onclick=dismiss;
el.dlg.addEventListener('click',e=>{
 const b=el.dlg.getBoundingClientRect();
 if(e.target===el.dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dismiss();
});
// Fast play borrows the sculpted bands, never the saved positions or scores.
frenzy=(()=>{
 const E=window.Ritual;
 const ui={title:$('#rushTitle'),tag:$('#rushLabel'),left:$('#leave'),main:$('#hit'),right:$('#hold'),
  clock:$('#remain'),count:$('#count'),chain:$$('#chain i'),switch:$('#switchRush'),land:$('.skyscape'),pulse:$('.burstline')};
 const texts={
  bg:{
   title:'Кукерска лудост',story:'72 секунди · 9 удара',start:'Започни',stop:'Удари',pause:'Пауза',resume:'Продължи',
   again:'Отново',retry:'Още веднъж',menu:'Пъзел',leave:'Към пъзела',rules:'Правила',ruleTitle:'Хвани рубина',
   intro:'Удари кристала, когато рубинът мине под знака горе.',
   note:'Следи светлия рубин. Удари центъра под знака.',
   help:['Следи яркия рубин. Щом влезе в светещата дъга горе, натисни червения кристал или „Удари“.','С всеки точен удар събуждаш осем кукери. След три удара кръговете се ускоряват и сменят посоката.','Имаш 72 секунди. Пропускът струва 2 секунди. След деветия удар кукерите ще ти предскажат бъдещето.','На клавиатурата използвай интервал за удар и P за пауза.'],
   play:'Играй',time:'секунди',wak:'събудени',record:'Рекорд',wave:'Вълна',fail:'Пропуск! Губиш 2 секунди.',first:'Огненият кукер върти надясно.',second:'Леденият кукер върти наляво.',go:'Сега! Удари кристала!',good:'Точно в целта! +8 пазители',last:'Последен удар!',streak:'поредни удара',
   end:'Времето изтече',win:'72-мата са будни!',paused:'Времето спря.',oracle:'Поличба',reveal:'Твоята поличба',gotit:'Затвори',awake:'Събуди всички пазители за',best:'Най-добро време',secs:'сек.',lose:'Събуди',lose2:'от 72 пазители.',mode:'Кукерска лудост',mid:'Червен кристал',keys:'Натисни интервал, когато светлият рубин мине под златния знак. Натисни P за пауза.',quit:'Прекратяваш ли играта?',confirm:'Този опит ще приключи. Напредъкът в класическия пъзел се пази.',name:'72 пазители',rounds:['Огън','Лед','Сблъсък'],dismiss:'Към играта',ring:['Външен кръг','Среден кръг','Вътрешен кръг'],aim:'под знака',back:'Назад',finish:'Девет точни удара. Кукерите имат вест за теб.',startBtn:'Започни играта',pauseText:'Натисни „Продължи“, когато си готов.'
  },
  en:{
   title:'Kuker Frenzy',story:'72 seconds · 9 strikes',start:'Start',stop:'Strike',pause:'Pause',resume:'Resume',again:'Replay',retry:'Try again',menu:'Puzzle',leave:'Back to puzzle',rules:'Rules',ruleTitle:'Catch the ruby',
   intro:'Strike the center as the bright ruby crosses the top marker.',
   note:'Watch the bright ruby. Strike as it crosses the top.',
   help:['Watch the bright ruby. When it enters the glowing arc at the top, tap the center crystal or Strike.','Each hit wakes eight guardians. After three hits the rings speed up and change direction.','You have 72 seconds. Each miss costs two seconds. The ninth hit reveals your fortune.','Keyboard · Space to strike, P to pause.'],
   play:'Play',time:'seconds',wak:'awake',record:'Best',wave:'Wave',fail:'Miss! You lost 2 seconds.',first:'The fire guardian turns clockwise.',second:'The ice guardian turns counterclockwise.',go:'Now! Strike the crystal!',good:'Direct hit! +8 guardians',last:'One last strike!',streak:'hits in a row',
   end:'Time’s up',win:'All 72 are awake!',paused:'Time stands still.',oracle:'Fortune',reveal:'Your fortune',gotit:'Close',awake:'You woke all the guardians in',best:'Best time',secs:'sec',lose:'You woke',lose2:'of 72 guardians.',mode:'Kuker Frenzy',mid:'Center crystal',keys:'Press Space when the bright ruby crosses the gold marker. Press P to pause.',quit:'End this run?',confirm:'Your current run will end. Your classic puzzle progress will be kept.',name:'72 Guardians',rounds:['Fire','Ice','Collision'],dismiss:'Back to game',ring:['Outer ring','Middle ring','Inner ring'],aim:'on target',back:'Back',finish:'Nine strikes. The guardians have a message for you.',startBtn:'Start the game',pauseText:'Press Resume when you’re ready.'
  }
 };
 const fortunes=[
  ['Във вторник страхът ти ще се обади, че е болен. Използвай деня.','On Tuesday your fear will call in sick. Make good use of the day.'],
  ['Една затворена врата ще кихне. Така ще разбереш къде е тайният вход.','A closed door will sneeze. That’s how you’ll find the secret entrance.'],
  ['Ще ти върнат нещо, което не помниш, че си губил. Собствения ти глас.','Someone will return something you forgot you lost. Your own voice.'],
  ['Сянката ти ще поиска почивен ден. Отиди да танцуваш без нея.','Your shadow will ask for a day off. Go dancing without it.'],
  ['На дъното на следващото кафе те чака идея. Не я отмивай.','An idea waits at the bottom of your next coffee. Don’t rinse it away.'],
  ['Някой ще ти каже „Това е лудост“. Запиши си часа. Така започва историята.','Someone will say “That’s madness.” Write down the time. That’s where the story begins.'],
  ['Утре огледалото ще закъснее с една секунда. Усмихни се пръв.','Tomorrow your mirror will run one second late. Smile first.'],
  ['Ще срещнеш старото си аз на кръстопът. Остави го да пита за посоката.','You’ll meet your former self at a crossroads. Let them ask for directions.'],
  ['Тази нощ един кукер ще изгони лошия късмет. На сутринта смени ключалката.','Tonight a Kuker will chase bad luck out of your house. Change the locks in the morning.'],
  ['Ще загубиш десет минути и ще намериш цял следобед. Не го връщай.','You’ll lose ten minutes and find an entire afternoon. Keep it.'],
  ['Една грешка ще поиска да я сложиш в рамка. Послушай я.','A mistake will ask you to frame it. Say yes.'],
  ['Ще ти се падне последната дума. Подари я на тишината.','You’ll get the last word. Give it to silence.']
 ];
 let g=E.create(),raf=0,stamp=0,cache='',winTimer=0,feedback='',beat=0,drawState='';
 const stash='a02x-72-frenzy-v1';
 let record={};try{record=JSON.parse(localStorage.getItem(stash))||{}}catch{}
 if(!Number.isFinite(record.best)||record.best<=0||record.best>72)record.best=0;
 if(!Number.isInteger(record.poem)||!fortunes[record.poem])record.poem=-1;
 const keep=()=>{try{localStorage.setItem(stash,JSON.stringify(record))}catch{}};
 const z=()=>texts[language];
 function str(s){return s.toFixed(1).replace('.',language==='bg'?',':'.')}
 function button(b,ico,text){
  const u=b.querySelector('use'),s=b.querySelector('span');
  if(u.getAttribute('href')!=='#i-'+ico)u.setAttribute('href','#i-'+ico);
  if(s.textContent!==text)s.textContent=text;
 }
 function init(){
   const requested=new URL(location.href).searchParams.get('mode');
   wild=requested!=='classic';
   ui.switch.onclick=()=>enter(true);
   ui.main.onclick=tap;
   ui.left.onclick=()=>{
    if(g.state==='run'||g.state==='paused'){
     pause();dialog(z().quit,'<p class="paneltext">'+z().confirm+'</p>',z().leave,()=>enter(false));
    }else enter(false);
   };
   ui.right.onclick=()=>{if(g.state==='run')pause();else if(g.state==='win'||g.state==='idle'&&record.poem>=0)oracle();else explain()};
   document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
   window.addEventListener('blur',pause);

   applyMode();
 }
 function applyMode(){
  document.body.classList.toggle('wild',wild);
  ['#oldTitle','.seal-nav','.status'].forEach(sel=>$(sel).hidden=wild);
  ['#rushTitle','#rushLine','#rushHUD','#hotbuttons'].forEach(sel=>$(sel).hidden=!wild);
  if(wild){
   $('.tools').hidden=$('.reward').hidden=true;
   el.wheel.classList.remove('won','turn');
   el.disks.forEach(e=>e.querySelector('.lit')?.remove());
   el.wheel.setAttribute('aria-disabled','false');
   el.wheel.style.cursor='';
   render();
  }else{
   clearFx();paint(angles);if(won)awaken();
  }
 }
 function enter(next){
  drawState='';clearTimeout(winTimer);clearTransient();stopAnim();cancelTurn();
  cancelAnimationFrame(raf);raf=0;focusRing=hover=-1;
  g=E.create();cache='';feedback='';wild=next;
  applyMode();applyLanguage();fit();if(wild)render();
  chime.bell(wild?146.83:220,.14,0,.8);
 }
 function clearFx(){
   for(const name of ['running','blaze','frost','danger','target','victorious','defeat','halted'])document.body.classList.remove(name);
   el.disks.forEach(d=>{d.classList.remove('hot','asleep','caught');d.querySelector('.fireeyes')?.remove()});
   el.wheel.querySelectorAll('.blast').forEach(x=>x.remove());
   el.wheel.classList.remove('won');
 }
 function explain(){
   if(!wild)return;
   pause();
   const w=z();
   dialog(w.ruleTitle,w.help.map((v,i)=>'<p class="'+(i===3?'keyboard':'')+'">'+v+'</p>').join(''),g.state==='paused'?w.resume:g.state==='idle'?w.play:w.gotit,g.state==='idle'||g.state==='paused'?tap:null);
 }
 function oracle(){
   if(record.poem<0||!wild)return;
   const w=z(),line=fortunes[record.poem][language==='bg'?0:1];
   const meta=g.state==='win'?'<p class="paneltext">'+w.awake+' '+str(72-g.time)+' '+w.secs+'</p>':'';
   dialog(w.reveal,'<div class="fortune"><svg><use href="#i-sun"/></svg><blockquote>'+line+'</blockquote>'+meta+
   '<p class="paneltext">'+w.best+' · '+str(record.best)+' '+w.secs+'</p></div>',w.gotit);
 }
 function keyLabel(){
   const w=z();const labelState=(g.state==='idle'?w.startBtn:g.state==='run'?w.stop:g.state==='paused'?w.resume:w.again);
   el.wheel.setAttribute('aria-label',w.mid+' · '+labelState);
 }
 function hud(){
   const w=z(),s=g.state;
   ui.title.textContent=w.title;
   document.title=w.title+' · '+w.name+' · A02X Studio';
   $('#keys').textContent=w.keys;
   label(el.help,w.rules);
   button(ui.left,'map',w.menu);
   if(s==='idle'){
     button(ui.main,'play',w.start);button(ui.right,record.poem>=0?'shine':'how',record.poem>=0?w.oracle:w.rules);
   }else if(s==='run'){
     button(ui.main,'sun',w.stop);button(ui.right,'pause',w.pause);
   }else if(s==='paused'){
     button(ui.main,'play',w.resume);button(ui.right,'how',w.rules);
   }else{
     button(ui.main,'reset',w.again);button(ui.right,s==='win'?'shine':'how',s==='win'?w.oracle:w.rules);
   }
   ui.main.disabled=!ready;ui.right.disabled=!ready;
   keyLabel();cache='';brief();draw();
 }
 function brief(){
   const w=z(),s=g.state,r=E.active(g.count),p=E.progress(g);
   const id=[language,s,Math.ceil(g.time),g.count,p.hit,g.fail>0,g.snap>0].join(':');
   if(id===cache)return;
   cache=id;
   ui.clock.textContent=Math.ceil(g.time);
   ui.clock.setAttribute('aria-label',Math.ceil(g.time)+' '+w.time);
   ui.count.textContent=g.count*8;
   ui.chain.forEach((v,i)=>{v.classList.toggle('filled',i<g.count);v.classList.toggle('waiting',i===g.count&&s==='run')});
   let line=w.story,tip=w.intro;
   if(s==='run'){
     line=w.wave+' '+(g.wave+1)+' / 3 · '+w.rounds[g.wave];
     tip=g.snap>0?w.good:p.hit?w.go:g.fail>0?w.fail:w.ring[r]+' · '+(g.side>0?t.cw:t.ccw);
   }else if(s==='paused'){line=w.paused;tip=w.pauseText}
   else if(s==='lost'){line=w.end;tip=w.lose+' '+g.count*8+' '+w.lose2}
   else if(s==='win'){line=w.win;tip=w.finish}
   if(ui.tag.textContent!==line)ui.tag.textContent=line;
   if(el.msg.textContent!==tip)el.msg.textContent=tip;
   const target=s==='run'&&p.hit;
   const body=document.body.classList;
   body.toggle('target',target);body.toggle('danger',s==='run'&&g.time<=10);
   body.toggle('running',s==='run');
   body.toggle('frost',s==='run'&&g.side===-1);body.toggle('blaze',s==='run'&&g.side===1);
   body.toggle('halted',s==='paused');body.toggle('victorious',s==='win');body.toggle('defeat',s==='lost');
   if(s==='run'&&target&&feedback!=='arrived')chime.bell(880,.115,0,.26);
   feedback=target?'arrived':'';
 }
 function eyes(){
   for(let r=0;r<3;r++){
     const d=el.disks[r];let lit=d.querySelector('.fireeyes');
     if(lit&&Number(lit.dataset.hits)===g.locks[r])continue;
     if(lit)lit.remove();
     if(!g.locks[r])continue;
     lit=document.createElement('span');lit.className='fireeyes';lit.dataset.hits=String(g.locks[r]);
     const radius=[74.25/90,51.25/60.34,33/40.36][r];
     for(let i=0;i<24;i++){
       if(i%3>=g.locks[r])continue;
       for(const sign of [-1,1]){
         const a=i*TICK+sign*.055;
         const eye=document.createElement('i');eye.className='eye '+(i%3===1?'cold':'');
         eye.style.cssText='left:'+(50+50*radius*Math.sin(a))+'%;top:'+(50-50*radius*Math.cos(a))+'%;width:2.08%;height:1.55%;transform:translate(-50%,-50%) rotate('+((a*F)-sign*18)+'deg);--when:'+(i*.012)+'s';
         lit.append(eye);
       }
     }
     d.append(lit);
   }
 }
 function render(){
   const s=g.state,play=s==='run'||s==='paused'||s==='idle',r=g.snap?g.pending:E.active(g.count);
   paint(g.a);
   const mode=[s,r,g.count,g.snap>0].join('/');
   if(drawState!==mode){
   drawState=mode;
   el.disks.forEach((d,i)=>{
     d.classList.toggle('hot',play&&i===r);
     d.classList.toggle('asleep',play&&g.free[i]&&i!==r);
     d.classList.toggle('caught',!g.free[i]);
     d.classList.toggle('aligned',!g.free[i]);
   });
   }
   brief();draw();
 }
 function draw(){
  const c=ctx;c.clearRect(-1,-1,2,2);
  if(!wild||g.state==='lost')return;
  if(g.state==='win'){[0,1,2].forEach(i=>highlight(c,i,.95));return}
  const i=g.snap?g.pending:E.active(g.count),rad=radii[i],angle=E.goal(g.count)*TICK;
  const ink=g.state==='idle'?'#ffcd70':g.side===1?'#ff8134':'#63ecff';
  const theme=g.snap||E.progress(g).hit?'#fff5b9':ink;
  c.save();
  c.lineCap='round';
  circle(c,edges[i]-.01,theme,.006);
  const a=-Math.PI*.5,thick=i===0?.084:.071;
  c.beginPath();c.arc(0,0,rad+thick,a-angle,a+angle);c.arc(0,0,rad-thick,a+angle,a-angle,true);c.closePath();
  c.fillStyle=theme+'25';c.fill();
  c.lineWidth=.006;c.strokeStyle='#251200';c.stroke();
  c.strokeStyle=theme;c.lineWidth=.004;c.stroke();
  c.shadowColor=theme;c.shadowBlur=6;
  for(let sign of [-1,1]){
    c.save();c.rotate(sign*angle);c.strokeStyle=theme;c.lineWidth=.012;
    c.beginPath();c.moveTo(0,-rad-thick);c.lineTo(0,-rad+thick);c.stroke();c.restore();
  }
  c.shadowBlur=0;
  if(g.state!=='idle'){
   c.lineWidth=.014;c.beginPath();c.arc(0,0,.253,a,a+TAU*g.time/72);
   c.strokeStyle=g.time<=10?'#ff705b':theme;c.stroke();
  }
  c.restore();
 }
 function pulse(kind){
   const b=document.createElement('i');b.className='blast '+kind;el.wheel.append(b);
   setTimeout(()=>b.remove(),780);
 }
 function success(){
   const n=fortunes.length;
   record.poem=record.poem<0?Math.floor(Math.random()*n):(record.poem+1+Math.floor(Math.random()*(n-1)))%n;
   const elapsed=72-g.time;record.best=Math.min(record.best||Infinity,elapsed);
   keep();chime.chorus();spark();finish();
   winTimer=setTimeout(()=>{if(wild&&g.state==='win'&&!el.dlg.open)oracle()},1550);
 }
 function finish(){
   cancelAnimationFrame(raf);raf=0;stamp=0;hud();render();
   if(g.state==='lost'){chime.drum(49,.6);chime.bell(110,.2,.11,1.3)}
 }
 function process(now){
   if(g.state!=='run')return;
   const dt=Math.max(0,(now-stamp)/1000);stamp=now;
   const event=E.tick(g,dt);
   if(g.state==='lost')return finish();
   if(event?.type==='next'&&event.wave){chime.drum(65,.49);pulse('good');spark()}
   const b=Math.floor(g.run*(g.wave===0?1.7:g.wave===1?2:2.25));
   if(beat!==b){
    beat=b;chime.drum(b%4===0?72:97,b%4===0?.28:.12);
    if(b%4===2)chime.bell(220,.034,0,.33);
    if(g.time<=10&&b%2===0)chime.bell(523,.11,0,.25);
   }
 }
 function loop(now){
   if(!wild||g.state!=='run')return;
   process(Math.max(stamp,now));
   if(g.state!=='run')return;
   render();raf=requestAnimationFrame(loop);
 }
 function pause(){
   if(!wild||g.state!=='run')return;
   process(performance.now());
   if(g.state!=='run')return;
   g.state='paused';cancelAnimationFrame(raf);raf=0;hud();render();
 }
 function launch(){
   clearTimeout(winTimer);cancelAnimationFrame(raf);
   if(g.state==='paused')g.state='run';
   else {E.begin(g);eyes();beat=-1;chime.drum(80,.35);chime.bell(293.66,.16,0,.75)}
   stamp=performance.now();hud();render();raf=requestAnimationFrame(loop);
 }
 function tap(){
   if(!ready||!wild||el.dlg.open)return;
   if(g.state!=='run'){launch();return}
   // Judge the frame the player actually saw. A few milliseconds of input
   // delay should not turn an on-screen hit into a penalty.
   if(performance.now()-stamp>=g.time*1000){process(performance.now());return}
   const event=E.strike(g);if(!event)return;
   if(event.type==='miss'){
    pulse('bad');chime.drum(48,.52);chime.bell(93,.18,0,.49);
    if(g.state==='lost'){finish();return}
   }else{
    eyes();pulse('good');chime.aware(event.r);
    if(event.type==='win'){success();return}
    if(g.count%3===0)chime.chorus();
   }
   render();
 }
 function keys(e){
  if(e.ctrlKey||e.altKey||e.metaKey||el.dlg.open||!ready)return;
  if(e.repeat){if(e.code==='Space'||e.code==='Enter')e.preventDefault();return}
  if(e.code==='KeyP'||e.key==='Escape'){
   e.preventDefault();if(g.state==='run')pause();else if(g.state==='paused')launch();
  }else if(e.code==='Space'||e.key==='Enter'&&e.target===el.wheel){
   if(e.target.closest?.('button,a')&&e.target!==ui.main&&e.code==='Space'&&g.state!=='run')return;
   e.preventDefault();tap();
  }
 }
 return {init,tap,hud,render,draw,explain,keys,z};
})();


fit();frame();paint(angles);frenzy.init();applyLanguage();ambient();
const art=new Image();
art.onload=()=>{bake(art);ready=true;el.wheel.setAttribute('aria-busy','false');fit();update();if(wild)frenzy.render()};
art.onerror=()=>el.msg.textContent=t.err;
el.wheel.setAttribute('aria-busy','true');
art.src='/assets/kuker-frenzy/gold.webp';
})();
