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
function polygon(color,...points){
 c.fillStyle=color
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath()
 c.fill()
}
function circle(x,y,r,color){
 c.fillStyle=color
 c.beginPath()
 c.arc(x,y,r,0,Math.PI*2)
 c.fill()
}
function paint(n){
 const ink=['#182827','#302039','#203144','#321e1a'][n%4]
 const gold='#efb653', white='#f9e8bc', red=['#dc4629','#60aba1','#ef7640'][n%3]
 c.fillStyle=ink
 c.fillRect(0,0,600,720)
 c.save()
 c.translate(300,0)
 c.strokeStyle=gold
 c.lineWidth=2
 c.strokeRect(-282,18,564,684)
 c.strokeRect(-273,27,546,666)
 circle(0,310,191,red)
 for(let side of [-1,1]){
  c.save()
  c.scale(side,1)
  for(let y=52;y<680;y+=28)polygon(gold,252,y,258,y+8,252,y+16,246,y+8)
  for(let i=0;i<10;i++){
   let x=25+i*18
   polygon(i%2?white:gold,x,335,x+62,274,x+12,570-i*13+22*Math.sin(n+i),x-15,427)
   polygon(ink,x,345,x+8,354,x+10,519-i*12)
  }
  const tip=115+38*(n%4)
  polygon(white,54,208,182,240,226,152,tip,54,169,148)
  for(let i=0;i<5;i++){
   c.strokeStyle=ink
   c.lineWidth=6
   c.beginPath()
   c.moveTo(132+i*14,154+i*6)
   c.lineTo(168+i*8,252-i*16)
   c.stroke()
  }
  polygon(ink,-1,154,199,230,151,408,0,482)
  polygon(red,20,233,200,195,147,291,48,302)
  circle(99,302,54,gold)
  circle(99,302,45,ink)
  circle(99,302,34,white)
  circle(94+n%5*4,300+n%3*5,19,ink)
  circle(101,292,6,white)
  polygon(red,54,378,164,335,117,408,17,456)
  for(let j=0;j<4;j++)polygon(white,j*29,414,j*29+23,409,j*29+14,437+10*((n+j)%3))
  circle(178,480,12,ink)
  polygon(gold,158,455,197,455,211,509,144,509)
  circle(178,516,8,gold)
  c.restore()
 }
 polygon(red,0,236,36,380,0,405,-36,380)
 polygon(gold,0,236,0,398,-28,375)
 c.save()
 c.translate(0,152)
 for(let j=0;j<12;j++){
  c.rotate(Math.PI/6)
  polygon(gold,-10,28,0,65+(n%3)*10,10,28)
 }
 circle(0,0,36,red)
 circle(0,0,22,white)
 circle(0,0,10,ink)
 c.restore()
 c.textAlign='center'
 c.fillStyle=gold
 c.font='26px Georgia'
 c.fillText('✦   '+['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n]+'   ✦',0,69)
 c.fillStyle=white
 c.font='bold 46px Georgia'
 c.fillText(deck[n][0],0,630,470)
 c.restore()
 card.setAttribute('aria-label',deck[n][0])
}
let current=0, audio, enabled=true
paint(current)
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
   flap.width=600
   flap.height=360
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
   bottom.width=600
   bottom.height=360
   bottom.getContext('2d').drawImage(card,0,-360)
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
 draw.textContent='Изтегли отново'
 draw.disabled=false
 save.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'})
}
save.onclick=()=>{
 const ticket=document.createElement('canvas')
 ticket.width=800
 ticket.height=1240
 const ctx=ticket.getContext('2d')
 ctx.fillStyle='#fff7e4'
 ctx.fillRect(0,0,800,1240)
 ctx.drawImage(card,100,60)
 ctx.fillStyle='#24231e'
 ctx.textAlign='center'
 ctx.font='38px Georgia'
 let line='',y=865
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
 ctx.fillText('A02X STUDIO   ✦   КУКЕРСКИ КЪСМЕТ',400,1170)
 const link=document.createElement('a')
 link.download='Kuker-'+(current+1)+'.png'
 link.href=ticket.toDataURL()
 link.click()
}
