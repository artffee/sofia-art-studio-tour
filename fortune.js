const deck=[
['Слънчевият','Днес ще огрееш нечий ден. Започни от своя.'],
['Чановете','Късметът ти дрънчи на вратата. Остави метлата и му отвори.'],
['Скитникът','Мини по друга улица. Там те чака история за разказване.'],
['Майсторът','Една стара идея днес си търси ръце. Твоите стават.'],
['Шегаджията','Очаква те сериозна среща с човек, който ще те разсмее.'],
['Пазителят','Едно спокойно „не“ ще ти освободи цял следобед.'],
['Смелият','Обади се пръв. От другата страна също репетират как да започнат.'],
['Златорогият','Чака те печалба от нещо, което правиш за удоволствие.'],
['Мечтателят','Нарисувай желанието си. Остави място за изненада.'],
['Ветроходецът','Вятърът се обръща в твоя полза. Разпъни платната.'],
['Лунният','Утре на кафе ще ти хрумне отговорът. Тази вечер спи спокойно.'],
['Танцьорът','Ще ти тръгне по вода. Само внимавай с хорото на мокро.']]
const byId=id=>document.getElementById(id)
const card=byId('card'), draw=byId('draw'), paper=byId('paper'), save=byId('save'), sound=byId('sound')
const c=card.getContext('2d')
const jokes=[
 ['Изгрях','по обяд.','И пак съм слънце!'],
 ['Пазя','тишина.','В другата стая.'],
 ['Хванах','пътя.','Сега той ме води.'],
 ['Хлопа ми','дъската.','В такт с чановете!'],
 ['Смехът е','заразен.','Кихнах от смях!'],
 ['Късметът','почука.','Аз му дадох ключ.'],
 ['Изгоних','злото.','Пише, че му липсвам.'],
 ['Виках','изобилието.','Дойде с родата!'],
 ['Сбъднах','мечтата си.','Боята още съхне.'],
 ['Вдигнах','платната.','Легенът ми отесня!'],
 ['Хванах','луната.','Сега кой ще ме свали?'],
 ['Стъпих','накриво.','Роди се ново хоро!']
]
const art=new Image()
const ink='#20160f', red='#c61c10'
function corner(n){
 c.fillStyle=n%2?red:ink
 c.font='bold 110px Georgia,serif'
 c.fillText(['A','K','Q'][Math.floor(n/4)],76,115)
 c.font='94px serif'
 c.fillText(['♣','♥','♠','♦'][n%4],76,204)
}
function lettering(text,x,y,size,width,color){
 c.fillStyle=color
 c.font='700 '+size+'px Caveat,serif'
 c.fillText(text,x,y,width)
}
function paint(n){
 const [first,accent,end]=jokes[n]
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
 const w=art.width/3, row=Math.floor(n/3)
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
 card.setAttribute('aria-label',deck[n][0]+'. '+jokes[n].join(' '))
}
let current=5, audio, enabled=true
art.src='./kuker-aces.webp'
Promise.all([art.decode(),document.fonts.load('700 82px Caveat').catch(()=>{})]).then(()=>{
 paint(current)
 draw.disabled=false
 draw.textContent='Изтегли късмет'
}).catch(()=>{
 draw.textContent='Опитай отново'
 draw.onclick=()=>location.reload()
 draw.disabled=false
})
sound.onclick=()=>{
 enabled=!enabled
 sound.textContent=enabled?'Звук включен':'Звук изключен'
 sound.setAttribute('aria-pressed',String(enabled))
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
draw.onclick=async()=>{
 draw.disabled=true
 save.hidden=paper.hidden=true
 if(enabled&&window.AudioContext){
  try{audio ||= new AudioContext();audio.resume()}catch{}
 }
 const target=(current+1+Math.floor(Math.random()*(deck.length-1)))%deck.length
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const steps=reduced?1:10
 for(let i=1;i<=steps;i++){
  const duration=85+i*i*2
  if(!reduced){
   const flap=document.createElement('canvas')
   flap.width=800
   flap.height=600
   flap.getContext('2d').drawImage(card,0,0)
   flap.style.cssText='position:absolute;top:7px;left:7px;width:calc(100% - 14px);transform-origin:bottom;z-index:1'
   card.parentElement.append(flap)
   const flip=flap.animate([{transform:'rotateX(0)'},{transform:'rotateX(-90deg)'}],duration/2)
   await flip.finished
   flap.remove()
  }
  paint(i===steps?target:(current+i)%deck.length)
  if(!reduced){
   tick(260+i*12)
   const bottom=document.createElement('canvas')
   bottom.width=800
   bottom.height=600
   bottom.getContext('2d').drawImage(card,0,-600)
   bottom.style.cssText='position:absolute;top:50%;left:7px;width:calc(100% - 14px);transform-origin:top'
   card.parentElement.append(bottom)
   await bottom.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(0)'}],duration/2).finished
   bottom.remove()
  }
 }
 current=target
 tick(880)
 paper.textContent=deck[current][1]
 paper.hidden=false
 if(!reduced)await paper.animate([{transform:'translateY(-100%)'},{transform:'translateY(0)'}],500).finished
 save.hidden=false
 recordAction("draw")
 draw.textContent='Изтегли отново'
 draw.disabled=false
 save.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})
}
save.onclick=()=>{
 const ticket=document.createElement('canvas')
 ticket.width=800
 ticket.height=1560
 const ctx=ticket.getContext('2d')
 ctx.fillStyle='#fff7e4'
 ctx.fillRect(0,0,800,1240)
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
 ctx.fillText('A02X STUDIO   ✦   КУКЕРСКИ КЪСМЕТ',400,1510)
 const link=document.createElement('a')
 link.download='Kuker-'+(current+1)+'.png'
 link.href=ticket.toDataURL()
 link.click()
 recordAction("download_requested")
}

