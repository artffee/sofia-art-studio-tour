(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$('#model'), overlay=$('#threads'), ctx=overlay.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const palette=[
 {id:'onyx',en:'Onyx',bg:'Оникс',hex:'#444440'},
 {id:'bone',en:'Bone',bg:'Костено бяло',hex:'#c8c0ab'},
 {id:'clay',en:'Oxide',bg:'Теракота',hex:'#a34d39'},
 {id:'moss',en:'Moss',bg:'Мъх',hex:'#52665b'},
 {id:'ink',en:'Midnight',bg:'Нощно синьо',hex:'#333b53'}
];
const query=new URLSearchParams(location.search);
let lang=query.get('lang');if(!['en','bg'].includes(lang)){try{lang=localStorage.getItem('ivosart-lang')}catch{}}
lang=lang==='bg'?'bg':'en';
let color=palette.find(x=>x.id===query.get('color'))||palette[0],art=query.get('art')==='minimal'?'minimal':'mask';
let angle=.18,target=.18,tilt=-.035,spinning=false, dragging=false,lastX=0,lastY=0, start=performance.now(),progress=reduce?1:0, lastTime=0, dirty=true;
let gl,program,tex, parts=[], uniforms={}, mask=new Image(), textureCanvas=document.createElement('canvas'), textureCtx=textureCanvas.getContext('2d');
let statusUpdate='',available=false,autoOrbit=!reduce,orbitStarted=0,orbitAngle=.18;
const t=(en,bg)=>lang==='bg'?bg:en;
function currentStatus(){const msg=!available&&gl===null?t('Static preview','Статичен преглед'):progress<1?t('Weaving the garment…','Изтъкаваме дрехата…'):t('Ready to explore','Готов за разглеждане');if(msg!==statusUpdate){$('#status').textContent=msg;statusUpdate=msg}}
function updateUI(){
 document.documentElement.lang=lang;
 $('#colorName').textContent=color[lang];$('#lang').setAttribute('aria-label',t('Change language','Смени езика'));
 canvas.setAttribute('aria-label',t('3D hoodie. Drag or use arrow keys to rotate.','3D суитшърт. Плъзни или използвай стрелките за завъртане.'));
 $$('.swatch').forEach(el=>{let p=palette.find(x=>x.id===el.dataset.color);el.title=p[lang];el.setAttribute('aria-label',p[lang]);el.setAttribute('aria-pressed',String(color.id===p.id))});
 $$('.art').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.art===art)));
 const msg=t('Hello A02X Studio, I would like to ask about this hoodie concept.','Здравейте, A02X Studio, интересувам се от този модел суитшърт.');
 const design=art==='mask'?t('The Guardian','Пазителят'):t('Studio mark','Знакът на ателието');
 $('#inquiry').href='mailto:usivaylo@gmail.com?subject='+encodeURIComponent('A02X Wear Lab')+'&body='+encodeURIComponent(msg+'\n'+t('Color: ','Цвят: ')+color[lang]+'\n'+t('Artwork: ','Дизайн: ')+design+'\n'+shareURL());
 $('#shared').textContent='';statusUpdate='';currentStatus();dirty=true;
}
function shareURL(){let u=new URL('/wear',location.origin);u.searchParams.set('lang',lang);u.searchParams.set('color',color.id);u.searchParams.set('art',art);return u.href}
palette.forEach(p=>{let b=document.createElement('button');b.type='button';b.className='swatch';b.dataset.color=p.id;b.style.setProperty('--swatch',p.hex);b.innerHTML='<span aria-hidden="true"></span>';b.onclick=()=>{color=p;updateUI();makeTexture()};$('#colors').append(b)});
$$('.art').forEach(b=>b.onclick=()=>{art=b.dataset.art;updateUI();makeTexture()});
$('#lang').onclick=()=>{lang=lang==='bg'?'en':'bg';try{localStorage.setItem('ivosart-lang',lang)}catch{}updateUI()};
$('#share').onclick=async()=>{const url=shareURL();try{if(navigator.share){await navigator.share({title:'A02X Wear Lab',url});}else if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(url);$('#shared').textContent=t('Design link copied.','Линкът към дизайна е копиран.')}else{window.prompt(t('Copy this link','Копирай този линк'),url)}}catch(e){if(e.name!=='AbortError')window.prompt(t('Copy this link','Копирай този линк'),url)}};
function spin(on){autoOrbit=false;spinning=on;if(on){$('#front').setAttribute('aria-pressed','false');$('#back').setAttribute('aria-pressed','false')}$('#spin').setAttribute('aria-pressed',String(on));dirty=true}
function view(a){spin(false);$('#front').setAttribute('aria-pressed',String(a===0));$('#back').setAttribute('aria-pressed',String(a===Math.PI));const turn=Math.round((angle-a)/(Math.PI*2));target=a+turn*Math.PI*2;dirty=true}
$('#front').onclick=()=>view(0);$('#back').onclick=()=>view(Math.PI);$('#spin').onclick=()=>spin(!spinning);
$('#replay').onclick=()=>{start=performance.now();progress=reduce?1:0;spin(false);view(.14);autoOrbit=!reduce;orbitStarted=0;dirty=true;currentStatus()};
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(!available)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);dragging=true;lastX=e.clientX;lastY=e.clientY;spin(false);$('#front').setAttribute('aria-pressed','false');$('#back').setAttribute('aria-pressed','false');target=angle});
canvas.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==pointer)return;target=angle+=(e.clientX-lastX)*.013;lastX=e.clientX;lastY=e.clientY;dirty=true});
function release(){dragging=false;pointer=null}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();spin(false);target+=e.key==='ArrowLeft'?-.3:.3;dirty=true}});
updateUI();
function init(){
 gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false,premultipliedAlpha:false});
 if(!gl){fallback();return}
 const vertex=`attribute vec3 p;attribute vec3 n;attribute vec2 uv;uniform float turn,tilt,aspect,scale;varying vec3 N,P,V;varying vec2 U;void main(){float c=cos(turn),s=sin(turn);vec3 q=p;q.y-=.22;vec3 r=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);float k=cos(tilt),l=sin(tilt);r=vec3(r.x,k*r.y-l*r.z,l*r.y+k*r.z);vec3 a=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);N=vec3(a.x,k*a.y-l*a.z,l*a.y+k*a.z);P=p;V=r;U=uv;gl_Position=vec4(r.x/(scale*aspect),r.y/scale,-r.z/8.,1.);}`;
 const frag=`precision mediump float;uniform vec3 fabric;uniform float mat,cut,time;uniform sampler2D decal;varying vec3 N,P,V;varying vec2 U;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){if(P.y>cut+.025*sin(P.x*42.)+.022*sin(P.z*43.))discard;vec3 norm=normalize(N);if(norm.z<0.)norm=-norm;
 vec3 key=normalize(vec3(-.72,.88,1.));vec3 fill=normalize(vec3(.8,.12,1.));float lam=max(dot(norm,key),0.),rim=max(dot(norm,fill),0.);float sheen=pow(max(dot(norm,normalize(key+vec3(0.,0.,1.))),0.),14.);
 float grain=(h(floor(U*vec2(850.,980.)))-.5)*.035;float knit=sin(U.x*1300.)*sin(U.y*1700.)*.012+grain;
 vec3 col=fabric;float light=.48+lam*.69+rim*.17;
 if(mat==1.){col*=.81;light*=.97;knit+=sin(U.x*590.)*.028;}
 if(mat==2.){col*=.43;light*=.83;}
 if(mat==3.){col*=.83;}
 if(mat==4.){vec4 print=texture2D(decal,U);col=mix(col,print.rgb,print.a*.94);}
 if(mat==5.){col*=.54;knit=0.;}
 vec3 finalColor=col*light+vec3(sheen*.055+knit);float band=1.-smoothstep(.0,.075,cut-P.y);if(cut<1.78){float stitch=sin(U.x*1700.+time*14.)*.5+.5;finalColor=mix(finalColor,finalColor*1.35+vec3(.07,.04,.025),band*stitch*.85);}
 gl_FragColor=vec4(finalColor,1.);}`;
 function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 try{program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program)}catch(e){console.error(e);fallback();return}
 for(let key of ['turn','tilt','aspect','scale','fabric','mat','cut','time','decal'])uniforms[key]=gl.getUniformLocation(program,key);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(uniforms.decal,0);
 makeGeometry();textureCanvas.width=1024;textureCanvas.height=1024;mask.onload=()=>makeTexture();mask.src='/assets/lost-kuker/mask.svg';makeTexture();available=true;
 new ResizeObserver(()=>{resize();dirty=true}).observe(canvas);
 requestAnimationFrame(frame);
}
function fallback(){gl=null;$('#fallback').hidden=false;['front','back','spin','replay'].forEach(s=>$('#'+s).disabled=true);$('#status').textContent=t('Static preview','Статичен преглед')}
const mix=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=t=>t*t*(3-2*t);
function sample(points,t){let p=clamp(t,0,.999999)*(points.length-1),i=Math.floor(p),f=p-i;let a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];return b.map((_,k)=>.5*((2*b[k])+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f*f*f))}
function sub(a,b){return a.map((v,i)=>v-b[i])}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function norm(a){let l=Math.hypot(...a)||1;return a.map(x=>x/l)}
function surface(fn,nu,nv,mat,uvFn=(u,v)=>[u,v]){
 const arr=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let u=i/nu,v=j/nv,p=fn(u,v),n=norm(cross(sub(fn(clamp(u+.001,0,1),v),fn(clamp(u-.001,0,1),v)),sub(fn(u,clamp(v+.001,0,1)),fn(u,clamp(v-.001,0,1)))));arr.push(...p,...n,...uvFn(u,v))}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,b,c,b,d,c)}
 let vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);let ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);parts.push({vbo,ibo,count:idx.length,mat});
}
const TAU=Math.PI*2;
const torso=[[-1.03,.61,.285],[-.94,.64,.31],[-.72,.70,.34],[-.43,.68,.345],[-.10,.69,.34],[.24,.70,.33],[.52,.72,.31],[.73,.69,.275],[.84,.49,.24],[.91,.27,.20]];
function body(u,v){let a=(u-.25)*TAU,[y,w,d]=sample(torso,v),fold=.018*Math.sin(a*7+v*9)*Math.sin(Math.PI*v)+.016*Math.sin(a*13-v*20)*Math.pow(1-v,2);return [Math.sin(a)*(w+fold),y,Math.cos(a)*(d+fold)]}
function makeGeometry(){
 surface(body,112,64,4,(u,v)=>[u,(body(u,v)[1]+1.03)/1.94]);
 // Ribbed waistband, with drape at its upper edge.
 surface((u,v)=>{let a=u*TAU,w=.587+.023*v,d=.268+.017*v;return[Math.sin(a)*w,-1.15+.12*v,Math.cos(a)*d]},96,12,1);
 // Closed bottom and neck.
 surface((u,v)=>{let a=u*TAU;return [.587*v*Math.sin(a),-1.15,.269*v*Math.cos(a)]},72,8,2);
 surface((u,v)=>{let a=u*TAU;return [.274*v*Math.sin(a),.911,.21*v*Math.cos(a)]},64,8,2);
 // Dropped shoulders and naturally tapering hanging sleeves.
 for(const side of [-1,1]){
 const arm=[[.44,.55,-.015,.203,.19],[.65,.53,.0,.242,.235],[.82,.31,.018,.225,.21],[.93,.02,.035,.205,.19],[.98,-.30,.07,.180,.171],[.99,-.59,.10,.158,.146],[.99,-.75,.11,.142,.135]];
 function sleeve(u,v){let a=u*TAU,[x,y,z,rx,rz]=sample(arm,v);let prev=sample(arm,clamp(v-.01,0,1)),next=sample(arm,clamp(v+.01,0,1));let dx=next[0]-prev[0],dy=next[1]-prev[1],l=Math.hypot(dx,dy)||1;let fx=-dy/l,fy=dx/l;let rip=(.008*Math.sin(a*5+v*17)+.005*Math.sin(a*9-v*19))*(.2+.8*Math.sin(v*Math.PI));return[side*(x+fx*Math.cos(a)*(rx+rip)),y+fy*Math.cos(a)*(rx+rip),z+Math.sin(a)*(rz+rip)]}
 surface(sleeve,72,48,0);
 surface((u,v)=>{let a=u*TAU,r=mix(.14,.125,v);return[side*(.99+.005*v+Math.cos(a)*r),-.74-.16*v+.012*Math.cos(a),.11+Math.sin(a)*r*.93]},72,12,1);
 surface((u,v)=>{let a=u*TAU;return[side*(.995+Math.cos(a)*.125*v),-.90,.11+Math.sin(a)*.116*v]},64,8,2);
 }
 // Hollow hood, a double fabric shell with the opening directed forward.
 function hood(u,v,inner=false){let a=u*TAU,q=mix(.96,Math.PI-.004,v),rr=inner?.92:1,ruffle=1+.025*Math.sin(a*6+v*5);return [Math.cos(a)*Math.sin(q)*.435*rr*ruffle,1.236+Math.sin(a)*Math.sin(q)*.495*rr,-.095+Math.cos(q)*.465*rr]}
 surface((u,v)=>hood(u,v),96,48,0);surface((u,v)=>hood(u,v,true),96,48,2);
 surface((u,v)=>hood(u,0,v>.5).map((x,i)=>mix(hood(u,0)[i],hood(u,0,true)[i],v)),96,6,3);
 // hood folds onto shoulder rather than floating.
 surface((u,v)=>{let a=u*TAU;return[Math.sin(a)*mix(.30,.345,v),.83+.14*v,Math.cos(a)*mix(.24,.25,v)-.04]},68,10,3);
 // Front kangaroo pocket. Its curved face and stitched opening follow the torso.
 surface((u,v)=>{let w=mix(.415,.31,v),x=(u*2-1)*w,y=mix(-.83,-.31,v),z=.345*Math.sqrt(Math.max(.01,1-(x/.70)**2))+.026+.018*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);return[x,y,z]},48,24,0);
 // Pocket opening and seams, slim cylindrical piping.
 function line(path,r,mat=3){surface((u,v)=>{let a=u*TAU,p=path(v),a1=path(clamp(v-.002,0,1)),a2=path(clamp(v+.002,0,1)),axis=norm(sub(a2,a1)),b=norm(cross(axis,Math.abs(axis[2])>.9?[0,1,0]:[0,0,1])),c=cross(axis,b);return p.map((x,i)=>x+r*(b[i]*Math.cos(a)+c[i]*Math.sin(a)))},10,40,mat)}
 for(let s of [-1,1]){
 line(v=>{let x=s*mix(.416,.31,v);return[x,mix(-.83,-.31,v),.345*Math.sqrt(1-(x/.70)**2)+.033]},.011,3);
 line(v=>[s*(.12+.018*Math.sin(v*4)+.04*v),.88-v*.58,.283+.047*Math.sin(Math.PI*v)],.013,5);
 line(v=>[s*(.16+.012*v),.30-v*.08,.283],.016,3);
 }
 line(v=>{let x=(v-.5)*.83;return[x,-.83,.345*Math.sqrt(1-(x/.70)**2)+.031]},.009,3);
}
function makeTexture(){if(!gl||!tex)return;let c=textureCtx,w=1024,h=1024;c.clearRect(0,0,w,h);
 // Existing A02X Kuker mark. Prints are composed on the cloth's UV map.
 function label(txt,x,y,size,fill,font='Arial'){c.font='900 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;c.fillText(txt,x,y)}
 const dark=['onyx','ink','moss','clay'].includes(color.id);const ink=dark?'#efe6cb':'#252422',red='#bc351f';
 if(art==='mask'){
  // Small front emblem and large back print on ivory screen-print field.
  for(const [x,y,s] of [[256,412,148],[768,360,234]]){
   c.save();c.translate(x,y);c.scale(.65,1);c.translate(-x,-y);c.fillStyle='#efe4c8';c.beginPath();c.arc(x,y,s*.49,0,TAU);c.fill();
   if(mask.complete&&mask.naturalWidth)c.drawImage(mask,x-s*.39,y-s*.39,s*.78,s*.78);
   label('A02X',x,y+s*.61,s*.23,ink);label('SOFIA',x,y+s*.77,s*.085,ink);c.restore();
  }
 }else{
  label('A02X',256,405,95,ink);label('STUDIO',256,462,23,red);
  label('A02X',768,351,150,ink);label('ANCIENT SPIRIT',768,450,27,ink);label('MODERN REBELLION',768,485,26,red);
 }
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textureCanvas);dirty=true;
}
let aspect=1,scale=1.86,cssW=0,cssH=0;
function resize(){const box=canvas.getBoundingClientRect();cssW=box.width;cssH=box.height;let dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(cssW*dpr)),h=Math.max(1,Math.round(cssH*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=overlay.width=w;canvas.height=overlay.height=h;gl.viewport(0,0,w,h);ctx.setTransform(dpr,0,0,dpr,0,0)}aspect=w/h;scale=Math.max(cssW<500?2.02:1.75,1.43/aspect)}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
function project(x,y,z){let c=Math.cos(angle),s=Math.sin(angle);let rx=c*x+s*z,rz=-s*x+c*z,ry=Math.cos(tilt)*(y-.22)-Math.sin(tilt)*rz;return[(rx/(scale*aspect)*.5+.5)*cssW,(.5-ry/scale*.5)*cssH]}
function threadDraw(cut,tm){
 ctx.clearRect(0,0,cssW,cssH);if(progress>=1||reduce)return;
 const spread=cut>1?.40:cut>.8?.65:cut<-.85?1.06:1.04;
 let fade=Math.min(progress*10,1,(1-progress)*8);ctx.strokeStyle=color.hex;ctx.lineWidth=.8;ctx.globalAlpha=.67*fade;
 for(let i=0;i<38;i++){let rand=(n)=>{let q=Math.sin(n*12.9898)*43758.5453;return q-Math.floor(q)},a=i/38*TAU+tm*.13,x=Math.sin(a)*spread*(.77+.23*rand(i)),z=Math.cos(a)*.25,p=project(x,cut,z);ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let k=1;k<=15;k++){let tt=k/15,offset=(rand(i+11)-.5)*37*tt+Math.sin(tt*13+i*2+tm*7)*9*tt;ctx.lineTo(p[0]+offset,p[1]-tt*(13+rand(i+2)*33)+Math.sin(tt*8+i+tm*4)*5*tt)}ctx.stroke()}
 ctx.globalAlpha=1;
}
let attribP,attribN,attribUV;function draw(now){
 if(!cssW)resize();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 gl.uniform1f(uniforms.turn,angle);gl.uniform1f(uniforms.tilt,tilt);gl.uniform1f(uniforms.aspect,aspect);gl.uniform1f(uniforms.scale,scale);gl.uniform3fv(uniforms.fabric,rgb(color.hex));let cut=mix(-1.22,1.82,smooth(progress));gl.uniform1f(uniforms.cut,cut);gl.uniform1f(uniforms.time,now/1000);
 if(attribP===undefined){attribP=gl.getAttribLocation(program,'p');attribN=gl.getAttribLocation(program,'n');attribUV=gl.getAttribLocation(program,'uv');[attribP,attribN,attribUV].forEach(a=>gl.enableVertexAttribArray(a))}
 for(let part of parts){gl.bindBuffer(gl.ARRAY_BUFFER,part.vbo);gl.vertexAttribPointer(attribP,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(attribN,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(attribUV,2,gl.FLOAT,false,32,24);gl.uniform1f(uniforms.mat,part.mat);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.ibo);gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0)}
 threadDraw(cut,now/1000);
}
function frame(now){let dt=Math.min(.05,(now-lastTime)/1000||0);lastTime=now;let was=progress;progress=reduce?1:Math.min(1,(now-start)/3000);if(spinning){target+=dt*.85;dirty=true}else if(autoOrbit&&progress>=1){if(!orbitStarted){orbitStarted=now;orbitAngle=angle}let t=Math.min(1,(now-orbitStarted)/8500);target=orbitAngle+TAU*smooth(t);dirty=true;if(t>=1)autoOrbit=false}if(Math.abs(target-angle)>.001&&!dragging){angle=reduce?target:mix(angle,target,1-Math.exp(-dt*12));dirty=true}if(dirty||progress!==was){draw(now);dirty=false;currentStatus()}requestAnimationFrame(frame)}
init();
})();
