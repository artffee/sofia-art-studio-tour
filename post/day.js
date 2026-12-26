const luckPools=[
 [
 ['♥','Любов','Love'],['☀','Радост','Joy'],['★','Слава','Fame'],['♫','Смях','Laughter'],['✿','Нежност','Tenderness'],['☮','Мир','Peace']
 ],
 [
 ['☘','Късмет','Luck'],['♦','Богатство','Wealth'],['⚓','Море','Sea trips'],['⚡','Енергия','Energy'],['✈','Почивка','Travel'],['∞','Здраве','Health']
 ],
 [
 ['×2','Черпиш!','Your treat!','Ти черпиш. Аз идвам с втори стомах!','Your treat! I’m bringing a spare stomach.'],
 ['♪','Хоро','Dance','Ти водиш хорото. Аз ще дрънкам в такт!','You lead the dance. I’ll jingle along!'],
 ['☕','Кафе','Coffee','От теб кафето, от мен клюките!','You bring the coffee. I’ll bring the gossip!'],
 ['☺','Селфи','Selfie','Хайде за селфи! Само да си среша рогата.','Selfie time! Let me comb my horns first.'],
 ['⅔','Торта','Cake','Две трети от тортата са за мен. На диета съм!','I’ll take just two thirds of the cake. I’m on a diet!'],
 ['☾','Дрямка','Nap','Подремни си. Ще пазя тишина… с чановете.','Take a nap. I’ll keep quiet… with my bells on.']
 ]
];
const luckBags=luckPools.map(()=>({left:[],last:-1}));
function drawFortunes(){
 return luckPools.map((pool,i)=>{
  const bag=luckBags[i];
  if(!bag.left.length)bag.left=pool.map((_,j)=>j);
  const choices=bag.left.filter(j=>j!==bag.last);
  bag.last=choices[Math.floor(Math.random()*choices.length)];
  bag.left.splice(bag.left.indexOf(bag.last),1);
  return pool[bag.last];
 });
}
let sound;
function clang(n=1){
 try{
 const AC=window.AudioContext||window.webkitAudioContext;
 sound??=new AC();sound.resume();
 for(let j=0;j<n;j++){
 const time=sound.currentTime+j*.24;
 for(const [ratio,amp] of [[1,.085],[1.48,.04],[2.12,.025],[3.32,.014]]){
 const o=sound.createOscillator(),v=sound.createGain();
 o.frequency.value=[531,405,659][j%3]*ratio;
 v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime(amp,time+.005);v.gain.exponentialRampToValueAtTime(.0001,time+.54);
 o.connect(v);v.connect(sound.destination);o.start(time);o.stop(time+.56)
 }
 }
 }catch{}
}
function dayCard(){
 const root=$('day'),kind=cards[id][0],paper=$('paper');
 paper.classList.add('day',kind);root.className='';root.hidden=false;$('stage').hidden=true;
 root.innerHTML='<div class="frame"><img draggable="false" alt="" src="post/'+kind+'.webp"></div>';
 const frame=root.firstChild;
 const add=(parent,tag,cls,label='')=>{let el=document.createElement(tag);el.className=cls;el.textContent=label;parent.append(el);return el};
 function finish(hand){
 if(opened)return;opened=true;$('letter').hidden=false;$('hint').hidden=true;
 let f=fields();
 if(hand){
 const [a,b,j]=hand,k=en?2:1;
 const wish=t(a[1]+' и '+b[1].toLowerCase()+' за теб!',a[2]+' and '+b[2].toLowerCase()+' for you!');
 add(root,'div','fortune',wish+' '+j[k+2]);
 if('Любовта и късметът са за теб. Почерпката е за нас! Честит имен ден!|Love and luck for you. Treats for us! Happy name day!'.split('|').includes(f.m)||cards[id][5].split('|').includes(f.m))f.m=txt(id,5);
 }
 $('body').textContent=f.m;$('sign').textContent=f.s?'— '+f.s:'';
 }
 if(id===13){
 const b=add(root,'button','appeal',t('ОБЖАЛВАЙ','APPEAL'));
 b.onclick=()=>{if(opened)return;root.className='hit';b.textContent=t('× 2 ЧЕРПЕНЕ','× 2 TREATS');b.disabled=true;add(frame,'div','verdict',t('ОТХВЪРЛЕНА!','DENIED!'));clang(2);finish()};
 frame.onclick=()=>b.click();frame.style.cursor='pointer';
 }else if(id===14){
 let left=3;const row=add(root,'div','fields');
 const hand=drawFortunes();
 hand.forEach(([symbol,bg,english],i)=>{
 const word=t(bg,english);
 const b=add(row,'button','');b.setAttribute('aria-label',t('Изтрий поле ','Scratch spot ')+(i+1));add(b,'strong','',symbol);add(b,'span','',word);
 const c=add(b,'canvas','');c.width=c.height=160;
 const ctx=c.getContext('2d',{willReadFrequently:true});const g=ctx.createLinearGradient(0,0,155,145);
 ['#77777a','#ecebed','#9e9da1','#fbfaf8','#89898a'].forEach((col,j)=>g.addColorStop(j/4,col));ctx.fillStyle=g;ctx.fillRect(0,0,160,160);
 for(let j=0;j<8000;j++){ctx.fillStyle=j%2?'#ffffff55':'#28243b33';ctx.fillRect(Math.random()*160,Math.random()*160,2,1.3)}
 ctx.fillStyle='#283751';ctx.font='italic bold 85px Georgia';ctx.textAlign='center';ctx.fillText('?',80,108);
 ctx.globalCompositeOperation='destination-out';ctx.lineWidth=57;ctx.lineCap='round';
 let prev,won=false;
 function win(){if(won)return;won=true;prev=null;c.hidden=true;b.classList.add('won');b.setAttribute('aria-label',word);clang(left===1?3:1);if(!--left)finish(hand)}
 function rub(e){if(won)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*160/r.width,y=(e.clientY-r.top)*160/r.height;
 ctx.beginPath();ctx.moveTo(...(prev||[x,y]));ctx.lineTo(x+.1,y);ctx.stroke();prev=[x,y];
 let a=ctx.getImageData(0,0,160,160).data,k=0;for(let j=3;j<a.length;j+=16)if(!a[j])k++;if(k>1500)win()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);rub(e)};c.onpointermove=e=>{if(prev)rub(e)};c.onlostpointercapture=()=>prev=null;
 b.onclick=win;
 })
 }else{
 const title=t('Дръпни панделката!','Pull the ribbon!');
 const bow=add(frame,'button','ribbon');bow.setAttribute('aria-label',title);
 bow.innerHTML='<svg viewBox="0 0 180 110"><path d="M92 55C10 -42 -26 99 92 55C179 -49 220 107 92 55Q59 69 70 106M92 55Q140 67 146 99" stroke="#ad251b" stroke-width="8" fill="none"/><circle cx="92" cy="55" r="11" fill="#c63724"/></svg>';
 ['wild','fluffy','moustache'].forEach((key,i)=>{let p=add(frame,'span','mini');p.style.cssText='--x:'+[-207,-109,6][i]+'%;--y:'+[-48,-64,-45][i]+'%;--a:'+[-11,7,10][i]+'deg;--lag:'+(.08+.17*i)+'s';let img=add(p,'img','');img.alt='';img.src='post/'+key+'.webp'});
 const pull=add(root,'button','pull',title);$('hint').hidden=true;
 function release(){if(opened)return;root.className='burst';clang(3);finish();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let j=0;j<24;j++){const bit=add(frame,'i','paperbit');bit.style.background=['#cc3926','#ffba2c','#196c70'][j%3];let x=Math.random()*80-52;bit.animate([{transform:'scale(0)'},{transform:'translate('+x+'cqw,-26cqw) rotate(280deg)'},{transform:'translate('+x+'cqw,42cqw) rotate(600deg)',opacity:0}],{duration:1150+Math.random()*550,fill:'both'}).onfinish=()=>bit.remove()}}
 for(let el of [bow,pull]){let start;el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(start!=null&&!opened)bow.style.setProperty('--drag',Math.max(-55,Math.min(55,e.clientX-start))+'px')};el.onpointerup=()=>{start=null;release()};el.onpointercancel=()=>{start=null;bow.style.removeProperty('--drag')};el.onclick=release}
 frame.onclick=release;
 }
}
