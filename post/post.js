const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),hash=new URLSearchParams(location.hash.slice(1));
let en=params.get('lang')==='en',gift=hash.has('card'),id=Math.max(0,Math.min(15,Number(hash.get('card'))|0)),opened=false,drag=false,prev,base;
const t=(bg,eng)=>en?eng:bg;
const cards=[
['moustache','#fcd78e','Пратка с мустаци|Moustache mail','Имаш пратка!|Special delivery!','Отвори подаръка|Unwrap the gift','Поръча си късмет и ето ме.|You ordered good luck. Here I am.'],
['fluffy','#ffcfcb','Тайна любов|Secret crush','Между нас…|Between us…','Изтрий сърцето|Rub the heart','Ти си любимият ми човек. Само не казвай на другите кукери!|You’re my favourite human. Don’t tell the other Kukers!'],
['wild','#b5ddce','Кой тропа?|Knock knock','Кой тропа?|Who’s there?','Отвори вратата|Open the door','Изгоних лошото. Сега кой ще изгони мен?|I scared away the bad vibes. Now who’s going to scare me away?'],
['coffee','#efddb9','Преди кафето|Before coffee','Добро утро?|Good morning?','Вдигни чашата|Lift the cup','Преди кафето гоня и добрите хора. Стой наблизо.|Before coffee I scare off the good people too. Stay close.'],
['moustache','#c3ceff','Рожден ден|Birthday','Пожелай си нещо!|Make a wish!','Духни свещите с докосване|Tap to blow out the candles','Свещите ги преброих. Ще си мълча срещу две парчета торта.|I counted the candles. Two slices of cake will buy my silence.'],
['wild','#faaf91','Имен ден|Name day','Търся именик!|Is it your name day?','Разлюлей чана|Ring the bell','Да ти е живо и здраво името! Аз ще се погрижа да го чуе целият квартал.|May your name live long! I’ll make sure the whole neighbourhood hears it.'],
['coffee','#e4dac9','Извинявай|Peace offering','Мир?|Truce?','Отвори писмото|Open the letter','Извинявай. Репетирах го два часа пред огледалото. Искаш ли да го чуеш на кафе?|I’m sorry. I practised that for two hours in the mirror. Can I say it over coffee?'],
['fluffy','#ffde89','За късмет|Good luck','Късметът ти е тук.|Your luck is in.','Отвори подковата|Tap the horseshoe','Стискам ти палци. И двата рога. За всеки случай.|Fingers crossed for you. Horns too. Just in case.'],
['wild','#ccdca0','Без паника|Don’t panic','Спешен случай?|Emergency?','Натисни червения бутон|Push the red button','Спокойно. Аз вече се паникьосах и за двама ни.|Relax. I’ve already panicked enough for both of us.'],
['moustache','#ffc5ae','Покана|Party invite','Свободен ли е дансингът?|Room to dance?','Спукай балона|Pop the balloon','Ела на купона! Аз нося чановете. Ти предупреди съседите.|Come to the party! I’ll bring the bells. You warn the neighbours.'],
['coffee','#b9dbe7','Още пет минути|Five more minutes','Време е!|It’s time!','Спри будилника|Stop the alarm','Събудих се рано, за да ти кажа, че пак си лягам.|I woke up early to tell you I’m going back to bed.'],
['fluffy','#d8c8ed','Липсваш ми|Miss you','От другия край на света|From far away','Завърти Луната|Spin the moon','Липсваш ми чак до Луната. На връщане вземи банички.|I miss you to the moon and back. Bring pastries on the way home.']
];
const txt=(n,j)=>cards[n][j].split('|')[+en];
const icons=[
'<path fill="#178578" d="M37 99H203V212H37Z"/><path fill="#e84429" d="M106 100H134V211H106Z"/><g><path fill="#ef492b" d="M27 72H213V105H27Z"/><path stroke="#b4281a" fill="none" stroke-width="14" d="M120 79Q20 57 60 28Q93 7 120 79Q155 9 184 30Q207 65 120 79Z"/></g>',
'<path fill="#d52d36" d="M120 217C-88 65 73 -18 120 71C179 -20 317 83 120 217Z"/>',
'<path fill="#a24b2b" d="M32 218V104A88 88 0 0 1 208 104V218Z"/><path fill="#dc814f" d="M44 205V109Q44 37 112 31V205Z M128 31Q196 38 196 109V205H128Z"/><path d="M45 112H192M45 167H192" stroke="#83381e" stroke-width="7"/><circle cx="97" cy="138" r="8" fill="#ffe080"/><circle cx="143" cy="138" r="8" fill="#ffe080"/>',
'<path fill="none" stroke="#fff9eb" stroke-width="15" d="M162 101Q230 79 207 131Q194 153 161 151"/><path fill="#fffdf3" d="M32 88H180Q180 194 108 194Q31 193 32 88"/><ellipse cx="106" cy="88" rx="74" ry="19" fill="#643826"/><path stroke="#fffaf4" fill="none" stroke-width="6" d="M87 61Q60 45 90 19M124 59Q99 36 130 13M21 199H202"/><path fill="#db4222" d="M105 166Q48 112 105 130Q154 107 105 166"/>',
'<path stroke="#c23b20" stroke-width="12" d="M74 107V59M120 106V49M166 107V59"/><path fill="#ec9323" d="M74 56Q53 51 74 22Q95 51 74 56M120 46Q99 39 120 10Q142 39 120 46M166 56Q145 51 166 22Q187 51 166 56"/><rect x="30" y="95" width="180" height="103" rx="12" fill="#ea7665"/><path fill="#fff5da" d="M30 132V98Q120 61 210 98V135Q183 159 158 130Q119 165 83 130Q55 159 30 132M30 158H210V170H30Z"/>',
'<path stroke="#6c3a21" fill="none" stroke-width="16" d="M94 72V32H146V72"/><path fill="#eda831" d="M43 184L63 70Q121 42 177 70L197 184Z"/><ellipse fill="#653520" cx="120" cy="185" rx="77" ry="19"/><circle fill="#bf7319" cx="120" cy="194" r="19"/><path fill="#fff3c6" d="M120 82L143 111L120 141L97 111Z"/>',
'<path fill="#fcf5e5" d="M15 48H225V192H15Z"/><path fill="#dfbc8e" d="M15 48L120 145L225 48Z"/><path d="M15 192L91 120M225 192L149 120" stroke="#dbad8c" stroke-width="4"/><circle fill="#c83423" cx="120" cy="130" r="23"/>',
'<path d="M65 44C-31 248 273 248 175 44" fill="none" stroke="#255646" stroke-width="46"/><path d="M65 44C-31 248 273 248 175 44" fill="none" stroke="#ffcd75" stroke-width="10" stroke-dasharray="9 28"/>',
'<ellipse cx="120" cy="153" rx="103" ry="56" fill="#263732"/><rect x="36" y="68" width="168" height="98" rx="41" fill="#97241b"/><ellipse cx="120" cy="81" rx="84" ry="47" fill="#ea3820"/><path stroke="white" stroke-width="12" d="M120 52V87M120 97V108"/>',
'<path stroke="#462f21" fill="none" stroke-width="3" d="M122 164Q161 191 113 232"/><ellipse cx="120" cy="94" rx="73" ry="85" fill="#d53137"/><path fill="#d53137" d="M120 164L104 190H137Z"/><path d="M78 77Q78 57 98 44" fill="none" stroke="#ffb5a3" stroke-width="12"/>',
'<path d="M61 185L45 219M179 185L193 219" stroke="#352a25" stroke-width="12"/><path fill="#d5442b" d="M20 79Q-2 2 87 27Z M153 27Q241 2 220 79Z"/><circle cx="120" cy="126" r="87" fill="#ec992b"/><circle cx="120" cy="126" r="72" fill="#fff9e6"/><path d="M120 67V126L169 144" fill="none" stroke="#312623" stroke-width="10"/>',
'<path fill="#ffe28a" d="M173 30A99 99 0 1 0 215 160Q79 175 173 30Z"/><path fill="#89415c" d="M76 121Q89 136 101 121Q89 147 76 121M181 54L189 84L217 93L189 101L181 132L171 101L143 93L171 84Z"/>'
];
cards.push(['fluffy','#fffaf0','Магнитно привличане|Magnetic attraction','Какво ми направи?|What’s your secret?','Дръпни лентата наляво или докосни магнита|Pull the tab left or tap the magnet','Привличаш ме. И този път не са виновни чановете!|I’m drawn to you. And this time I can’t blame the bells!']);
icons.push('<path d="M194 59H105A61 61 0 0 0 44 120" stroke="#cc2232" fill="none" stroke-width="40"/><path d="M44 120A61 61 0 0 0 105 181H194" stroke="#172c54" fill="none" stroke-width="40"/><path stroke="#999" stroke-width="40" d="M181 59h24M181 181h24"/>');
cards.push(
['inspector','#faedd7','Кукерска глоба|Kuker fine','Кукерска глоба|Kuker fine','Нарушение: имен ден без почерпка.|Offence: celebrating a name day without treats.','Жалбата е отхвърлена! Черпиш двойно! Честит имен ден!|Appeal denied! Double the treats! Happy name day!'],
['lucky','#faedd7','Кукерски късмет|Lucky ticket','Кукерски късмет|Lucky ticket','Изтрий и трите полета!|Scratch all three spots!','Любовта и късметът са за теб. Почерпката е за нас! Честит имен ден!|Love and luck for you. Treats for us! Happy name day!'],
['express','#faedd7','Бърза поща|Express mail','Бърза поща|Express mail','Дръпни панделката!|Pull the ribbon!','Доставката е безплатна. Черпенето е задължително! Честит имен ден!|Delivery is free. Treats are compulsory! Happy name day!']);
const svg=n=>n>=13?'':'<svg aria-hidden="true" viewBox="0 0 240 240">'+icons[n]+'</svg>';
function labels(){
 document.documentElement.lang=en?'en':'bg';
 const strings={lang:t('EN','BG'),headline:t('Кукерска поща','Kuker Post'),intro:t('Избери картичка, напиши нещо свое и изпрати изненадата с линк.','Pick a card, add a personal note and send the surprise with a link.'),back:t('← Всички картички','← All cards'),who:t('За кого (по желание)','To (optional)'),what:t('Твоето послание','Your message'),by:t('Подпис (по желание)','From (optional)'),sample:t('Върни шегата','Restore joke'),preview:t('Преглед','Preview'),copy:t('Копирай линка','Copy link'),send:t('Сподели','Share'),again:t('Още веднъж','Open again'),make:t('Създай своя картичка ↗','Make your own card ↗'),notice:t('Всеки с линка може да прочете текста. Не включвай поверителна информация.','Anyone with the link can read the message. Keep sensitive details out.')};
 for(const [k,v] of Object.entries(strings))$(k).textContent=v;
 $('make').href='cards?lang='+(en?'en':'bg');
 if(!gift)$('grid').innerHTML=cards.map(([img,tint],n)=>'<button class="tile" data-n="'+n+'"><span class="print '+(n>=13?"special":"")+'" style="--t:'+tint+';--r:'+(n%2?7:-6)+'deg"><img alt="" src="post/'+img+'.webp"><small>№ '+String(n+1).padStart(2,'0')+'</small>'+svg(n)+'</span><b>'+txt(n,2)+'</b></button>').join('');
}
function fields(){return {r:$('recipient').value.trim(),m:$('note').value.trim()||txt(id,5),s:$('sender').value.trim()}}
function reset(){
 opened=drag=false;prev=null;
 $('paper').getAnimations({subtree:true}).forEach(a=>a.cancel());
 magnetX=null;$('paper').style.removeProperty('--shift');$('paper').className=id===12?'magnetic':'';$('paper').style.setProperty('--t',cards[id][1]);$('name').textContent=txt(id,2);$('hook').textContent=txt(id,3);
 $('actor').src='post/'+cards[id][0]+'.webp';$('cover').innerHTML=svg(id);$('cover').hidden=id===1;if(id===12)setupMagnet();
 $('letter').hidden=true;$('hint').hidden=false;$('hint').textContent=txt(id,4);$('stage').setAttribute('aria-label',txt(id,4));
 $('to').textContent=fields().r||'A02X  /  '+String(id+1).padStart(2,'0');
 $('body').textContent='';$('sign').textContent='';$('status').textContent='';$('fallback').hidden=true;$('count').textContent=$('note').value.length+' / 200';
 $('foil').hidden=id!==1;$('stage').hidden=id>=13;$('day').hidden=id<13;$('day').replaceChildren();if(id>=13){dayCard();return}
 if(id===1){const c=$('foil').getContext('2d',{willReadFrequently:true});c.globalCompositeOperation='source-over';c.clearRect(0,0,360,360);c.save();c.scale(1.5,1.5);c.fillStyle='#d32b37';c.fill(new Path2D('M120 217C-88 65 73 -18 120 71C179 -20 317 83 120 217Z'));c.restore();base=area(c);c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineWidth=66}
}
function select(n){
 id=n;$('gallery').hidden=true;$('desk').hidden=false;$('compose').hidden=gift;$('make').hidden=!gift;$('desk').classList.toggle('gift',gift);document.body.classList.toggle('received',gift);
 $('note').value=gift?(hash.get('m')||txt(id,5)).slice(0,200):txt(id,5);reset();scrollTo(0,0)
}
$('grid').onclick=e=>{let b=e.target.closest('button');if(b)select(+b.dataset.n)};
$('back').onclick=()=>{$('gallery').hidden=false;$('desk').hidden=true;document.querySelectorAll('.tile')[id].focus()};
$('lang').onclick=()=>{let auto=$('note').value===txt(id,5);en=!en;labels();if(auto&&!gift)$('note').value=txt(id,5);if(!$('desk').hidden)reset()};
$('sample').onclick=()=>{$('note').value=txt(id,5);reset()};
for(const k of ['recipient','note','sender'])$(k).oninput=reset;
$('preview').onclick=()=>{reset();$('view').scrollIntoView({block:'center'});(id>=13?$('day').querySelector('button'):$('stage')).focus({preventScroll:true})};
const moves=['translateY(-140%) rotate(-32deg)','scale(1.45)','rotateY(-106deg)','translateY(-110%) rotate(20deg)','translateY(120%)','rotate(-65deg) translateX(100%)','rotateX(130deg)','rotate(200deg) scale(.05)','scale(.1)','scale(1.6)','rotate(-320deg) scale(.3)','rotate(400deg) translateX(120%)'];
function reveal(){
 if(opened)return;opened=true;drag=false;let f=fields(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 $('paper').classList.remove('rub');$('paper').classList.add('open');$('foil').hidden=true;$('letter').hidden=false;$('hint').hidden=true;$('body').textContent=f.m;$('sign').textContent=f.s?'— '+f.s:'';$('stage').setAttribute('aria-label',t('Подскочи пак','Jump again'));
 if(id===12){$('stage').setAttribute('aria-label',txt(id,4));if(!reduced)$('letter').animate([{opacity:0},{opacity:1}],{delay:680,duration:450,fill:'backwards'});return}
 if(reduced)return;
 const lid=$('cover');lid.style.transformOrigin=['50% 50%','50% 50%','15% 50%','50% 50%','50% 50%','50% 20%','50% 78%'][id]||'50% 50%';
 lid.animate([{visibility:'visible',transform:'none',opacity:1},{visibility:'visible',transform:moves[id],opacity:0}],{duration:id===9?210:620,easing:'ease-in',fill:'none'});
 $('actor').animate([{opacity:0,transform:'translateY(40%) translateZ(-260px) rotate(-14deg)'},{opacity:1,transform:'translateZ(95px) rotate(9deg)'},{transform:'translateY(5%) rotate(-6deg)'},{transform:'none'}],{duration:950,delay:id===1?0:210,fill:'backwards',easing:'ease-out'});
 $('letter').animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:400,delay:480,fill:'backwards'});
}
$('stage').onclick=e=>{if(opened){if(id===12)return;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('actor').animate([{transform:'none'},{transform:'rotate(-14deg) translateY(-7%)'},{transform:'rotate(12deg)'},{transform:'none'}],580)}else if(id!==1||!e.detail)reveal()};
$('again').onclick=reset;
function area(c){let a=c.getImageData(0,0,360,360).data,n=0;for(let i=3;i<a.length;i+=28)if(a[i])n++;return n}
function scratch(e){if(!drag||opened)return;let r=$('foil').getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*360/r.height,c=$('foil').getContext('2d');c.beginPath();c.moveTo(...(prev||[x,y]));c.lineTo(x+.1,y);c.stroke();prev=[x,y];if(area(c)<base*.66)reveal()}
$('foil').onpointerdown=e=>{drag=true;prev=null;$('paper').classList.add('rub');$('foil').setPointerCapture(e.pointerId);scratch(e)};
$('foil').onpointermove=scratch;$('foil').onlostpointercapture=()=>drag=false;
function url(){return location.origin+location.pathname+'?lang='+(en?'en':'bg')+'#'+new URLSearchParams({card:id,...fields()})}
async function copy(){let link=url();$('fallback').hidden=false;$('fallback').value=link;try{await navigator.clipboard.writeText(link);$('status').textContent=t('Линкът е копиран.','Link copied.')}catch{$('fallback').hidden=false;$('fallback').value=link;$('fallback').select();$('status').textContent=t('Копирай маркирания линк.','Copy the selected link.')}}
$('copy').onclick=copy;$('send').onclick=async()=>{if(navigator.share)try{await navigator.share({title:$('headline').textContent,url:url()});return}catch(e){if(e.name==='AbortError')return}await copy()};
labels();if(gift){$('recipient').value=(hash.get('r')||'').slice(0,32);$('sender').value=(hash.get('s')||'').slice(0,32);select(id)}else $('desk').hidden=true;
window.addEventListener('hashchange',()=>location.reload())
if(!gift&&/^(1[0-6]|[1-9])$/.test(params.get('template')))select(+params.get('template')-1);

