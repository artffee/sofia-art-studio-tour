/* A small, deterministic theatre of moving ink, sky and brass.
   Units are the 1024 x 1536 original paper. perspective() handles depth
   in paper widths. The textures themselves always remain unwarped. */
(function(host){
'use strict';
const {sin,cos,sqrt,exp,abs,PI,max,min,pow}=Math, tau=2*PI;
const cl=x=>min(1,max(0,x)),fract=x=>x-Math.floor(x);
const rand=n=>fract(sin(n*37.883+11.342)*13492.152094);
const points=Array.from({length:400},(_,i)=>Array.from({length:8},(_,k)=>rand(i*17+k)));
const gold='#ffc75d', white='#fff0cc', charcoal='#181c23',red='#bc301e';
function perspective(x,y,z,cam){
 const m=1/(1-z*.38);
 return [(x-512-cam[0]*z)*m+512,(y-768-cam[1]*z)*m+768,m];
}
function dot(c,x,y,r,s,a=1){
 c.globalAlpha=cl(a);c.fillStyle=s;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function glint(c,x,y,s,a,col='#ffcc78'){
 if(a<.008)return;
 c.save();c.globalAlpha=cl(a);c.globalCompositeOperation='screen';
 const g=c.createRadialGradient(x,y,0,x,y,s);
 g.addColorStop(0,col);g.addColorStop(.24,col+'9a');g.addColorStop(.6,col+'31');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s);c.restore();
}
function star(c,x,y,r,a){
 glint(c,x,y,r*3.1,.38*a);
 c.globalAlpha=cl(a); c.fillStyle='#ffedb9';c.beginPath();c.moveTo(x,y-r);
 for(let k=0;k<4;k++){
   let th=k*PI/2; c.quadraticCurveTo(x,y,x+r*cos(th),y+r*sin(th));
 } c.fill();dot(c,x,y,r*.16,'#fffdec',a)
}
function inkBird(c,x,y,s,phase,a,tilt){
 c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(tilt);c.scale(s,s);
 let h=10*sin(phase),p=4*cos(phase);
 c.fillStyle=charcoal;c.beginPath();c.moveTo(-2,1);c.lineTo(1,-2);c.quadraticCurveTo(8,-6+h*.5,19+3*cos(phase),h+p);
 c.quadraticCurveTo(11,h-1,2.4,2);c.lineTo(0,5.5);c.lineTo(-2.2,2);
 c.quadraticCurveTo(-10,h+1,-22-2*cos(phase),h-p);c.quadraticCurveTo(-9,h*.44-5,0,-1);c.fill();c.restore();
}
function birds(c,t,base,count,start,mult=1){
 for(let j=0;j<count;j++){
  const [a,b,d,f]=points[j+start],z=(.1+b)*mult,
  u=fract(t*(.046+.015*b)+a*.28+start*.037), x=1260-u*1440,
  y=base+(d-.5)*158+52*sin(5*u+f*2)+11*cos(t*1.3+b*4);
  inkBird(c,x,y,.43+z*.553,t*5.25+9*f,.48+.4*a,.19*sin(t*.4+d*tau)-.1)
 }
}
function spray(c,t,cam){
 for(let j=0;j<288;j++){
  let [a,b,d,e,f,g,h,z]=points[j],crest=j<164,cycle=crest?2.45:1.55,
  u=fract(t/cycle+a),s=u*cycle, x=crest?335+b*490:40+b*890, y=crest?110+b*b*270+40*cos(b*15):1340+104*sin(b*5),
  vx=crest?110+150*d:-194+370*f,vy=crest?-130-120*e:-140-210*e;
  let [X,Y,M]=perspective(x+vx*s,y+vy*s+(.5*(crest?375:589))*s*s,z*.8-.14,cam);
  const alpha=(.44+.55*e)*cl(6*u)*cl((1-u)*3); if(X<0||X>1030||Y>1540)continue;
  const r=(.9+g*g*5)*M;
  c.globalAlpha=alpha;c.fillStyle=crest&&Y>470&&h<.25?'#27485a':'#fff3d4';c.beginPath();
  c.ellipse(X,Y,r,r*(1.15+.44*h),Math.atan2(vy+375*s,vx)-PI/2,0,tau);c.fill();
  if(g>.89)dot(c,X-5,Y+9,r*.43,white,.71*alpha)
 }
 for(let j=0;j<4;j++)glint(c,690+j*85+38*sin(t+j),220+j*45,133,.2+.165*cos(t*2.7+j));
}
function dust(c,t,cam,o={}){
 const {n=95,velocity=1,col=white,drift=0,hot=false,shade=false,sz=1}=o;
 for(let j=0;j<n;j++){
  let [a,b,d,f,g,h,k,l]=points[j+8], z=h*1.15-.23,
  x=(fract(a+drift*t*(.6+h))*1.22-.11)*1024+sin(t*.72+22*f)*23,
  y=fract(b+t*(.9+d)*.033*velocity)*1616-40,
  [X,Y,M]=perspective(x,y,z,cam),r=(.55+g*g*3.5)*M*sz;
  if(X< -8||X>1032||Y< -8||Y>1544)continue;
  const alpha=(.65+.31*sin(t*(1+d)+f*14))*(.45+.53*l);
  if(hot&&k>.8)glint(c,X,Y,7*r,.36*alpha);
  if(shade)dot(c,X,Y+.8,r+1.15,'#272e37',alpha*.16)
  dot(c,X,Y,r,col,alpha);
 }
}
function key(c,t,cam){
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<5;j++){
   c.globalAlpha=.6;const a=755+74*sin(t*.5+j*.5);
   const v=c.createLinearGradient(a,0,a-620,1100);
   v.addColorStop(0,'#ffecb042');v.addColorStop(1,'#ffe7b300');
   c.fillStyle=v;c.beginPath();c.moveTo(a+25*j,85);c.lineTo(a+55+j*16,65);
   c.lineTo(280-j*70+81*sin(t*.31+j),1200);c.lineTo(-130-j*45,1330);c.fill();
 }c.restore();
 dust(c,t,cam,{n:136,col:'#ffe19b',velocity:.75,hot:true,drift:-.014});
 star(c,732+48*sin(t*1.85),360+61*cos(t*1.85),19+9*sin(t*2),.73);
}
function ribbon(c,t,cam,i){
 /* Carved gold leaf turning in the wind, with a sinusoidal
    rotation, intermittent specular reflections and a papery red back. */
 for(let j=0;j<(i===10?38:29);j++){
   const [a,b,d,f,g,h,k,l]=points[310+j],u=fract(b+t*(.06+d*.047)),
    z=h*.97-.28,theta=f*tau+t*(.51+l),fall=(i===11?1-u:u),
    [X,Y,M]=perspective((fract(a+t*(i===11?-.105:.021))-.05)*1140+42*sin(6*u+g*6),fall*1820-150,z,cam);
   const size=(5+k*k*22)*M*(i===3?.62:1);
   c.save();c.globalAlpha=(.46+.47*d)*cl(u*8)*cl((1-u)*10);c.translate(X,Y);
   c.rotate(theta+1.2*sin(4*u));c.scale(size,max(.065,abs(cos(.51*theta)))*size*.54);
   c.fillStyle=i===11?'#6c5842':sin(.51*theta)>0?(j%3===0?'#ab2b19':'#bc8234'):'#fff0c1';
   c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.39,-.99,.64,-.91,1,0);c.quadraticCurveTo(.27,1.58,-1,0);c.fill();
   c.strokeStyle='#62401c';c.lineWidth=.043;c.beginPath();c.moveTo(-1,0);c.lineTo(.86,0);c.stroke();c.restore();
 }
}
function planet(c,t){
 c.save();c.translate(627,667);c.rotate(-.255);
 for(let j=0;j<132;j++){
  let [a,b,d,e,f]=points[j],theta=t*(.35+.15*d)+tau*a,x=775*cos(theta),y=(80+33*b)*sin(theta);
  if(sin(theta)<-.05)continue;
  let size=1+3.1*f+2.6*sin(theta);
  if(j%16===0)star(c,x,y,10+11*d,.89);
  else dot(c,x,y,size,j%2?'#e7be74':'#ffeba0',.38+e*.6);
 }c.restore();
 for(let j=0;j<25;j++){
  let [a,b,d,f]=points[j],x=a*1024,y=b*1520;
  if(x>274&&y<598)continue;
  star(c,x,y,5+d*15,.15+.8*pow((1+sin(t*1.35+9*f))/2,4))
 }
 glint(c,752,1055,80,.22+.18*cos(t*1.85));
}
function night(c,t){
 for(let [x,y,r] of [[814,135,128],[233,68,54],[668,83,60],[573,181,64],[77,242,73],[611,675,43],[957,352,43],[991,92,42]]){
   let a=(1+sin(t*1.82+x/62))*.5;glint(c,x,y,r*1.8,.22+.51*a);star(c,x,y,r*(.31+.47*a),.66)
 }
 for(let j=0;j<158;j++){
  let [a,b,d,e,h]=points[j],u=fract(b+t*(.036+.035*a)),phi=tau*2.25*u,
   R=19+287*u, x=432+R*cos(phi),y=445+.75*R*sin(phi)-53*u;
  c.globalAlpha=.58*(.35+d*.65)*sin(PI*u);c.strokeStyle=e>.5?gold:white;c.lineWidth=1+2.45*h;c.lineCap='round';
  c.beginPath();c.ellipse(432,445-53*u,R,.75*R,0,phi,phi+(.04+.15*e)*(1-u*.58));c.stroke();
 }
}
function sea(c,t,cam){
 for(let j=0;j<104;j++){
   const [a,b,d,e,h,g]=points[j],u=fract(a+t*(.057+.058*d)),r=(1+g*g*10)*(1.25-d*.2),
   [X,Y,M]=perspective(b*1050+sin(t*.94+15*e)*30,1600-u*1740,d*.8,cam);
   const rr=r*M,alpha=(.41+.36*h)*cl(u*15)*cl((1-u)*9);
   c.globalAlpha=alpha;c.strokeStyle='#ffebba';c.lineWidth=rr*.1+.5;c.beginPath();c.arc(X,Y,rr,0,tau);c.stroke();
   dot(c,X-.37*rr,Y-.49*rr,rr*.26,'#fffbe4',alpha);
   if(g>.78)glint(c,X,Y,2*rr,alpha*.3,'#9bffe6')
 }
 let u=fract(t*.205);glint(c,495,212,470,.36+.17*sin(t*1.9),'#bcffda');
 for(let j=0;j<7;j++){
   const x=150+j*124;glint(c,x+38*cos(8*u+j),180+u*(530+59*j),95,.52*sin(PI*u),'#c4f9c2');
 }
}
function butterfly(c,t){
 const x=655+126*cos(t*.72)+69*sin(t*.35),y=798+112*sin(t*.85)+45*cos(t*.4);
 c.save();c.translate(x,y);c.rotate(.42*sin(t*1.2));c.scale(.62,.62);
 for(let k of [-1,1]){
  c.save();c.scale(k*(.62+.38*sin(14*t)),1);c.fillStyle='#22302c';c.globalAlpha=.94;
  c.beginPath();c.moveTo(0,1);c.bezierCurveTo(6,-18,56,-48,42,-19);c.bezierCurveTo(41,-4,30,-1,27,3);c.bezierCurveTo(39,23,19,33,1,8);c.fill();
  c.fillStyle='#f9d692';c.beginPath();c.moveTo(4,-2);c.lineTo(37,-23);c.lineTo(33,-9);c.lineTo(15,1);c.fill();
  dot(c,21,10,7,'#c73c1b',1);c.restore()
 } c.restore();
}
function fog(c,t){
 for(let j=0;j<9;j++){
  let [a,b,d]=points[j+110];c.save();c.translate(fract(a+t*.055)*1280-320,796+b*634+32*sin(j+t*.6));c.scale(1,.32);
  glint(c,0,0,490+d*120,.39,'#fff2e4');c.restore()
 }
}
function ring(c,age,x,y,cam){
 if(age<0||age>4.5)return;
 for(let j=0;j<3;j++){
   let u=(age-[0,.18,.4][j])/2.3;if(u<0||u>1)continue;
   c.save();c.globalAlpha=.82*(1-u)**2;c.lineWidth=4-j;c.strokeStyle=j===1?'#a9301c':'#ffe1a0';
   c.beginPath();c.arc(x,y,12+730*(1-(1-u)**1.39),0,tau);c.stroke();c.restore()
 }
 for(let j=0;j<88;j++){
  let [a,b,d,e,f,h]=points[j+69],u=age/(1.42+2.9*a);
  if(u>1)continue;
  let r=(.04+b*.96)*410*(1-exp(-u*4)),angle=d*tau+.45*u;
  const [X,Y,M]=perspective(x+r*cos(angle),y+r*sin(angle)+224*u*u-112*u,.55*u,cam);
  let alpha=cl(5*u)*cl(2.4*(1-u)),s=(2+e*5)*M;
  if(j%8===0)star(c,X,Y,s*3,alpha);
  else{c.save();c.translate(X,Y);c.rotate(angle+tValue(age,h));c.globalAlpha=alpha;
    c.fillStyle=j%4===0?red:f>.5?gold:white;c.fillRect(-s/2,-s,s*abs(cos(age*4+h)),s*2);c.restore()}
 }
 glint(c,x,y,131,.73*cl(1-age/1.55));star(c,x,y,45*cl(1-age/2),cl(1-age/2))
}
const tValue=(t,h)=>t*(1+h)*2.6;
function animate(c,i,t,age,print,cam=[0,0]){
 c.save();c.beginPath();c.rect(0,0,1024,1536);c.clip();
 switch(i){
  case 1:spray(c,t,cam);break;
  case 2:key(c,t,cam);break;
  case 3:dust(c,t,cam,{n:70,hot:true,col:'#ffe486'});ribbon(c,t,cam,i);glint(c,779,597,121,.15+.09*sin(t*2));break;
  case 4:planet(c,t);break;
  case 5:night(c,t);break;
  case 6:sea(c,t,cam);break;
  case 7:fog(c,t);birds(c,t,385,10,36,1.32);break;
  case 8:dust(c,t,cam,{n:79,velocity:-.52,col:gold,drift:.022,shade:true});butterfly(c,t);break;
  case 9:dust(c,t,cam,{n:79,velocity:-.4,col:'#fff9ad',hot:true});glint(c,661,1121,146,.49+.35*sin(t*2.4));birds(c,t,165,5,16);break;
  case 10:glint(c,762,182,302,.2+.195*sin(t*2.5));ribbon(c,t,cam,i);break;
  case 11:birds(c,t,1140,11,23,1.37);ribbon(c,t,cam,i);dust(c,t,cam,{n:80,velocity:-2,drift:-.11,col:white});break;
  case 12:dust(c,t,cam,{n:258,velocity:1.64,drift:-.024,col:'#fffef2',sz:1.55,shade:true});glint(c,832,1020,150,.54+.31*sin(t*2.6));break;
 }
 let x=print.a[0]*1024,y=print.a[1]*1536;
 let wave=pow(.5+.5*cos(t*1.89),4);glint(c,x,y,71,.16+wave*.36);
 star(c,x,y,5+wave*26,.41+wave*.45);
 ring(c,age,x,y,cam);c.restore()
}
host.KukerFX=animate;
})(typeof module!=='undefined'?module.exports:window);

