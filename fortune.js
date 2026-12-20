const cards={
 bg:[
 ["Слънчевият","Днес ще огрееш нечий ден. Започни от своя.","Изгрях","по обяд.","И пак съм слънце!"],
 ["Чановете","Късметът ти дрънчи на вратата. Остави метлата и му отвори.","Пазя","тишина.","В другата стая."],
 ["Скитникът","Мини по друга улица. Там те чака история за разказване.","Хванах","пътя.","Сега той ме води."],
 ["Майсторът","Една стара идея днес си търси ръце. Твоите стават.","Хлопа ми","дъската.","В такт с чановете!"],
 ["Шегаджията","Очаква те сериозна среща с човек, който ще те разсмее.","Смехът е","заразен.","Кихнах от смях!"],
 ["Пазителят","Едно спокойно „не“ ще ти освободи цял следобед.","Късметът","почука.","Аз му дадох ключ."],
 ["Смелият","Обади се пръв. От другата страна също репетират как да започнат.","Изгоних","злото.","Пише, че му липсвам."],
 ["Златорогият","Чака те печалба от нещо, което правиш за удоволствие.","Виках","изобилието.","Дойде с родата!"],
 ["Мечтателят","Нарисувай желанието си. Остави място за изненада.","Сбъднах","мечтата си.","Боята още съхне."],
 ["Ветроходецът","Вятърът се обръща в твоя полза. Разпъни платната.","Вдигнах","платната.","Легенът ми отесня!"],
 ["Лунният","Утре на кафе ще ти хрумне отговорът. Тази вечер спи спокойно.","Хванах","луната.","Сега кой ще ме свали?"],
 ["Танцьорът","Ще ти тръгне по вода. Само внимавай с хорото на мокро.","Стъпих","накриво.","Роди се ново хоро!"],
 ['Сърцето','Една покана за разходка ще се превърне в дълъг разговор.','Пазя си','сърцето.','На видно място!'],
 ['Музикантът','Ще чуеш стара песен и ще си спомниш на кого да се обадиш.','Свиря','по слух.','Съседите също слушат.'],
 ['Кафеджията','Между две глътки кафе ще се роди идея за двама.','Гледам','на кафе.','Виждам втора чаша.'],
 ['Хлебарят','На масата ти ще има още един човек и двойно повече смях.','Омесих','късмета.','Втасва чудесно!'],
 ['Колоездачът','Едно малко отклонение ще те отведе до любимо ново място.','Гоня','вятъра.','На втора предавка!'],
 ['Градинарят','Нещо, което започна преди време, най-сетне ще даде цвят.','Полях','мечтите.','Пробиха тавана!'],
 ['Хвърчилото','Отпусни малко конеца. Идеята ти ще стигне по-високо.','Летя','нависоко.','Дръж ми конеца!'],
 ['Подаръкът','Изненадата идва от човек, когото мислиш, че познаваш добре.','Опаковах','радостта.','Мърда вътре!'],
 ['Котаракът','Днес някой ще ти покаже обич без нито една дума.','Взех си','котка.','Сега тя си има мен.'],
 ['Царят','Днес ти решаваш какво да правиш с един свободен час.','Станах','цар.','Кой мие чиниите?'],
 ['Дъждовният','Дъждът ще събере двама ви под един чадър.','Вали','късмет.','Обърнах чадъра!'],
 ['Звездоброецът','Пожелай си нещо на глас. Някой наблизо знае как да помогне.','Падна','звезда.','Хванах я!']
 ],
 en:[
 ['Sunshine','Brighten someone’s day today. Start with your own.','I rose','at noon.','Still shining!'],
 ['The Bells','Luck is rattling your door. Put down the broom and let it in.','I keep','quiet.','In the other room.'],
 ['The Wanderer','Try a different street today. A good story is waiting there.','I hit','the road.','It took the lead.'],
 ['The Maker','An old idea needs a pair of hands. Yours will do nicely.','A screw','came loose.','Right on the beat!'],
 ['The Joker','A very serious meeting will end in a fit of laughter.','Laughter','is catching.','I just sneezed!'],
 ['The Guardian','One gentle “no” will free up your whole afternoon.','Luck','knocked.','I gave it a key.'],
 ['The Brave One','Make the first call. They’re rehearsing their opening line too.','I chased','evil away.','It texts me daily.'],
 ['Golden Horns','Something you do for fun will earn you a little money.','I called','abundance.','It brought the family!'],
 ['The Dreamer','Draw your wish. Leave some room for a surprise.','My dream','came true.','The paint’s still wet.'],
 ['The Sailor','The wind is turning in your favor. Raise your sails.','I set','sail.','I outgrew the tub!'],
 ['The Moon','The answer will come over coffee tomorrow. Sleep well tonight.','I caught','the moon.','Who gets me down?'],
 ['The Dancer','Smooth sailing ahead. Watch your step on the dance floor.','One wrong','step.','A new dance was born!'],
 ['The Heart','An invitation for a short walk will turn into a long conversation.','I keep','my heart','in plain sight!'],
 ['The Fiddler','An old song will remind you who to call.','I play','by ear.','The neighbors listen.'],
 ['The Coffee Reader','Between two sips of coffee, an idea for two will take shape.','I read','the grounds.','I see a second cup.'],
 ['The Baker','One more guest at your table will bring twice the laughter.','I kneaded','my luck.','It’s rising nicely!'],
 ['The Cyclist','A small detour will take you to a new favorite place.','Chasing','the wind.','In second gear!'],
 ['The Gardener','Something you started a while ago is about to bloom.','I watered','my dreams.','They hit the ceiling!'],
 ['The Kite','Give your idea a little slack and watch it soar.','Flying','high.','Hold my string!'],
 ['The Gift','Someone you know inside out still has a surprise for you.','I wrapped','some joy.','It’s moving!'],
 ['The Cat','Someone will show you love today without saying a word.','I got','a cat.','Now it owns me.'],
 ['The King','You get a whole hour today to spend exactly as you please.','I’m the','king!','Who does the dishes?'],
 ['The Rainmaker','A shower will bring you closer under a shared umbrella.','It’s raining','luck.','Umbrella upside down!'],
 ['The Stargazer','Say your wish out loud. Someone nearby knows how to help.','A star','fell.','I caught it!']
 ]
}
const byId=id=>document.getElementById(id)
const card=byId('card'), draw=byId('draw'), paper=byId('paper'), save=byId('save'), sound=byId('sound')
const c=card.getContext('2d')
const sheets=['kuker-aces.webp','kuker-friends.webp'].map(file=>{
 const image=new Image()
 image.src='./'+file
 return image
})
const ink='#20160f', red='#c61c10'
function corner(n){
 c.fillStyle=n%2?red:ink
 c.font='bold 110px Georgia,serif'
 c.fillText(['A','K','Q','J','10','9'][Math.floor(n/4)],76,115)
 c.font='94px serif'
 c.fillText(['♣','♥','♠','♦'][n%4],76,204)
}
function lettering(text,x,y,size,width,color){
 c.fillStyle=color
 c.font='700 '+size+'px Caveat,serif'
 c.fillText(text,x,y,width)
}
function paint(n){
 const [name,fortune,first,accent,end]=deck[n]
 const art=sheets[Math.floor(n/12)]
 const tint=c.createRadialGradient(400,600,100,400,600,730)
 tint.addColorStop(0,'#fffaed')
 tint.addColorStop(1,'#f5dfbd')
 c.fillStyle=tint
 c.fillRect(0,0,800,1200)
 c.textAlign='center'
 corner(n)
 c.save()
 c.translate(800,1200)
 c.rotate(Math.PI)
 corner(n)
 c.restore()
 const w=art.width/3, row=Math.floor((n%12)/3)
 const edges=[0,360,720,1075,art.height]
 c.save()
 c.globalCompositeOperation='multiply'
 c.drawImage(art,n%3*w,edges[row],w,edges[row+1]-edges[row],22,224,756,756)
 c.restore()
 c.save()
 c.translate(444,104)
 c.rotate(-.05)
 lettering(first,0,0,99,590,ink)
 lettering(accent,0,95,108,595,red)
 c.beginPath()
 c.moveTo(-182,118)
 c.quadraticCurveTo(45,76,200,118)
 c.quadraticCurveTo(44,100,-182,123)
 c.fill()
 c.restore()
 lettering(end,355,1060,82,595,ink)
 c.font='26px monospace'
 c.fillText('a02xstudio.com',400,1162)
 card.setAttribute('aria-label',name+'. '+[first,accent,end].join(' '))
}
let current=5, audio, enabled=true, ready=false, failed=false
let lang=navigator.language.startsWith('bg')?'bg':'en'
let seen=[]
try{
 const preference=localStorage.getItem('ivosart-lang')
 if(preference==='bg'||preference==='en')lang=preference
 const saved=JSON.parse(localStorage.getItem('kuker-draws-v1'))
 if(Array.isArray(saved))seen=[...new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<cards.en.length))]
}catch{}
if(seen.length)current=seen[seen.length-1]
let deck=cards[lang]
const toggle=byId('lang')
const copy={
 who:'Who are the Kukeri?',
 story:'In Bulgaria, masked dancers called Kukeri wear heavy bells. Their steps set the bells ringing to chase away evil and welcome good health and a rich harvest.',
 studio:'At A02X Studio in Sofia, we gave them one more job — bringing you a little luck and a laugh.',
 visit:'Compare studio tours in Sofia · From €40'
}
const original=Object.fromEntries(Object.keys(copy).map(key=>[key,byId(key).textContent]))
function label(bg,en){return lang==='bg'?bg:en}
function updateSound(){
 sound.textContent=enabled?label('Звук включен','Sound on'):label('Без звук','Sound off')
 sound.setAttribute('aria-pressed',String(enabled))
}
const preview=byId('ticket-preview')
const ticketImage=byId('ticket-image')
function render(){
 deck=cards[lang]
 document.documentElement.lang=lang
 byId('visit').href='/?lang='+lang+'&utm_source=fortune&utm_medium=site#tickets'
 const title=label('Кукерски късмет','Kuker Fortune')
 document.querySelector('h1').textContent=title
 document.title=title+' · A02X Studio'
 toggle.textContent=label('EN','BG')
 toggle.setAttribute('aria-label',label('Switch to English','Превключи на български'))
 for(const key of Object.keys(copy))byId(key).textContent=label(original[key],copy[key])
 updateSound()
 save.textContent=label('Запази билетчето ↓','Save ticket ↓')
 if(!ready){
  draw.textContent=failed?label('Опитай отново','Try again'):label('Зареждане…','Loading…')
  return
 }
 paint(current)
 if(!paper.hidden){
  paper.textContent=deck[current][1]
  prepareTicket()
 }
 draw.textContent=paper.hidden?label('Изтегли късмет','Draw a fortune'):label('Изтегли отново','Draw again')
}
toggle.onclick=()=>{
 lang=label('en','bg')
 try{localStorage.setItem('ivosart-lang',lang)}catch{}
 render()
}
render()
Promise.all([...sheets.map(image=>image.decode()),document.fonts.load('700 82px Caveat').catch(()=>{})]).then(()=>{
 ready=true
 if(seen.length)paper.hidden=save.hidden=false
 render()
 draw.disabled=false
}).catch(()=>{
 failed=true
 render()
 draw.onclick=()=>location.reload()
 draw.disabled=false
})
sound.onclick=()=>{
 enabled=!enabled
 updateSound()
}
function nextCard(){
 if(seen.length===deck.length)seen=[]
 const remaining=deck.map((_,i)=>i).filter(i=>!seen.includes(i)&&i!==current)
 return remaining[Math.floor(Math.random()*remaining.length)]
}
function tick(freq){
 if(!audio||!enabled)return
 const wave=audio.createOscillator(),gain=audio.createGain()
 wave.frequency.value=freq
 gain.gain.value=.12
 gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.12)
 wave.connect(gain).connect(audio.destination)
 wave.start()
 wave.stop(audio.currentTime+.13)
}
function recordAction(action){
 fetch('/api/fortune-action', {
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({action}),
  keepalive:true
 }).catch(()=>{}) // A blocked request must never interrupt the draw or save.
}
async function playDrum(target){
 const steps=8
 const half=document.createElement('canvas')
 half.width=800
 half.height=600
 half.setAttribute('aria-hidden','true')
 async function flip(top,duration){
  const ctx=half.getContext('2d')
  ctx.drawImage(card,0,top?0:-600)
  half.style.cssText='position:absolute;left:7px;width:calc(100% - 14px);z-index:1'
  half.style.top=top?'7px':'50%'
  half.style.transformOrigin=top?'bottom':'top'
  card.parentElement.append(half)
  try{
   const angles=top?[0,-90]:[90,0]
   await half.animate(angles.map(angle=>({transform:'rotateX('+angle+'deg)'})),duration).finished
  }finally{
   half.remove()
  }
 }
 for(let i=1;i<=steps && !document.hidden;i++){
  const duration=42+i*i
  await flip(true,duration)
  paint(i===steps?target:(current+i)%deck.length)
  tick(260+i*12)
  await flip(false,duration)
 }
}
draw.onclick=async()=>{
 toggle.disabled=true
 draw.disabled=true
 preview.hidden=save.hidden=paper.hidden=true
 if(enabled&&window.AudioContext){
  try{audio ||= new AudioContext();audio.resume()}catch{}
 }
 const target=nextCard()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const frame=card.parentElement
 if(frame.getBoundingClientRect().top<0){
  frame.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'})
 }
 try{
  if(!reduced && typeof card.animate==='function'){
   try{await playDrum(target)}catch{
    // A canceled animation should still reveal the selected card.
   }
  }
  current=target
  paint(current)
  seen.push(current)
  try{localStorage.setItem('kuker-draws-v1',JSON.stringify(seen))}catch{}
  paper.textContent=deck[current][1]
  paper.hidden=false
  draw.textContent=label('Изтегли отново','Draw again')
  recordAction("draw")
  if(!reduced && paper.animate){
   paper.animate([{transform:'translateY(-100%)'},{transform:'translateY(0)'}],400)
  }
  prepareTicket()
  save.hidden=false
  save.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'})
  tick(880)
 }finally{
  toggle.disabled=false
  draw.disabled=false
 }
}
function prepareTicket(){
 const ticket=document.createElement('canvas')
 ticket.width=800
 ticket.height=1560
 const ctx=ticket.getContext('2d')
 ctx.fillStyle='#fff7e4'
 ctx.fillRect(0,0,800,1560)
 ctx.drawImage(card,0,0)
 ctx.fillStyle='#24231e'
 ctx.textAlign='center'
 ctx.font='700 42px Caveat,serif'
 let line='',y=1280
 for(const word of deck[current][1].split(' ')){
  if(ctx.measureText(line+word).width>672){
   ctx.fillText(line.trim(),400,y)
   line=''
   y+=55
  }
  line+=word+' '
 }
 ctx.fillText(line.trim(),400,y)
 ctx.font='bold 24px Arial'
 ctx.fillText('A02X STUDIO   ✦   '+label('КУКЕРСКИ КЪСМЕТ','KUKER FORTUNE'),400,1510)
 save.download='Kuker-'+(current+1)+'-'+lang+'.png'
 save.href=ticket.toDataURL('image/png')
 byId('hint').textContent=label('Ако изтеглянето не започне, задръж пръст върху билетчето, за да го запазиш.','If the download doesn’t start, press and hold the ticket to save it.')
 ticketImage.alt=deck[current].join(' ')
 if(!preview.hidden)ticketImage.src=save.href
}
save.onclick=()=>{
 recordAction('download_requested')
 ticketImage.src=save.href
 preview.hidden=false
 preview.scrollIntoView({block:'start',behavior:'auto'})
}
