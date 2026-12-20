import {forms} from './forms.js?v=1';
// Afterimage · a CPU-projected kinetic sculpture. Coordinates are in camera space.
// Each small plane is projected with its own local tangent frame and depth.
const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,min,max,pow,hypot,floor,round}=Math;
export const clamp=(v,a=0,b=1)=>max(a,min(v,b));
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export const PER_WORK=168;
function shell(n,bands){
 let out=[],sum=0; const w=Array.from({length:bands},(_,i)=>sin(PI*(i+.5)/bands));
 const scale=n/w.reduce((a,b)=>a+b,0);
 for(let i=0;i<bands;i++){
   sum+=w[i]*scale;let count=round(sum)-out.length;
   for(let j=0;j<count;j++)out.push([PI*((i+.5)/bands-.5),TAU*(j+i*.072)/count,TAU*w[i]/count,PI/bands]);
 }
 return out;
}
function makeTexture(img,make){
 // Keep the entire work in the lightbox. Small mip levels keep the distant tiles crisp.
 const copies=[512,128,40].map(w=>{
   const h=round(w*img.height/img.width),c=make(w,h),p=c.getContext('2d',{willReadFrequently:true});
   p.imageSmoothingQuality='high';p.drawImage(img,0,0,w,h);return c;
 });
 let c=copies[1],rgb=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 let weight=0,R=0,G=0,B=0,ink=[];
 for(let y=.18;y<.82;y+=.024) for(let x=.18;x<.82;x+=.024){
  let i=(floor(y*c.height)*c.width+floor(x*c.width))*4,r=rgb[i],g=rgb[i+1],b=rgb[i+2];
  let d=max(r,g,b)-min(r,g,b),s=.03+(d/80)**2;
  if(d>60&&max(r,g,b)>110)ink.push([x,y]);
  R+=r*s;G+=g*s;B+=b*s;weight+=s;
 }
 const col=[R/weight,G/weight,B/weight].map(x=>round(x));
 return {copies,ink,col,color:'rgb('+col.join(',')+')'};
}
// Fixed arrangement for the opening view. Depth and the camera orbit carry it through 3D.
const landscape=[
 [-.321,-.155,.10,.118], [.227,-.316,-.24,.110], [.340,.076,.08,.137],[-.21,.287,.04,.100],
 [.07,.367,-.33,.072],[-.444,.140,-.30,.078],[.442,-.227,-.10,.058],[-.132,-.357,-.35,.087],
 [.256,.323,.29,.052],[-.365,.291,.27,.046],[.086,-.422,-.60,.045],[-.203,.049,-.64,.046],
 [.41,.384,-.79,.050],[-.01,-.02,-.75,.055]];
const portrait=[
 [-.315,-.415,.03,.127], [.23,-.496,-.08,.105],[.33,.362,.09,.124],[-.235,.473,-.12,.132],
 [.05,.594,-.35,.063],[-.461,.147,-.22,.080],[.441,-.201,.02,.081],[-.093,-.584,-.26,.075],
 [.434,.639,-.46,.049],[-.406,.635,.10,.042],[.03,-.378,-.70,.037],[-.393,-.068,-.61,.043],
 [.123,.413,-.77,.048],[-.05,.049,-.78,.09]];
export class Sculpture {
 constructor(images,make,anchors=[]){
  this.make=make;this.tex=images.map(img=>makeTexture(img,make));this.count=images.length;
  this.n=this.count*PER_WORK;this.seed=rng(7693);this.points=[];this.nodes=[];
  const r=this.seed,n=this.count;
  let coreN=54*n;
  this.coreN=coreN;
  this.big=shell(coreN,round(sqrt(coreN*PI/6.05)));this.small=shell(114,10);
  this.chords=[];
  for(let i=0;i<n;i++){
   const col=this.tex[i].col;
   const near=this.tex.map((a,j)=>[j,hypot(...a.col.map((v,k)=>v-col[k]))]).filter(p=>p[0]!==i).sort((a,b)=>a[1]-b[1]);
   for(let [j] of near.slice(0,3))if(!this.chords.some(([a,b])=>a===j&&b===i))this.chords.push([i,j]);
  }
  for(let i=0;i<this.n;i++){
   const work=i<coreN? (i*coprime(n)+floor(i/n)*3)%n:floor((i-coreN)/114);
   const tex=this.tex[work], detail=r(), q=(detail<.48?.845:detail<.77?.44:.235);
   let pos=anchors[work] && detail>.58 && detail<.86 ? anchors[work] : tex.ink.length?tex.ink[floor(r()*tex.ink.length)]:[.25+r()*.5,.25+r()*.5];
   const u=clamp((q>.8?.5:pos[0])-q/2,.006,1-q-.006), v=clamp((q>.8?.5:pos[1])-q/2,.006,1-q-.006);
   const tile={i,work,tex,u,v,q,j:r(),k:r(),h:r(),z:0,x:0,y:0,a:0,b:0,c:0,d:0,o:0,f:0};
   this.points.push(tile)
  }
  // Each image has exactly 168 pieces in the wall, including the pieces sent to the core.
  let lo=Array(n).fill(0);
  this.byPrint=Array.from({length:n},()=>[]);
  for(let i=0;i<this.n;i++){
   let p=this.points[i];
   p.slot=lo[p.work]++;this.byPrint[p.work].push(p);
  }
  this.dust=Array.from({length:1060},()=>[r(),r(),r(),r(),r()]);
  this.pick=[];this.lines=[];
 }
 resize(w,h){
  if(this.w===w&&this.h===h)return;
  this.w=w;this.h=h;this.ar=w/h;this.u=min(w,h);this.portrait=w<h;
  this.wide=clamp((this.ar-.7)/.63);this.focal=this.u*(2.15-this.wide*.28);
  this.ox=w*.5;this.oy=h*(.491-.008*this.wide);
  this.bg=null;
 }
 background(g,t){
  const w=this.w,h=this.h,u=this.u;
  if(!this.bg){
   const b=this.make(w,h),c=b.getContext('2d');
   c.fillStyle='#0a0c10';c.fillRect(0,0,w,h);
   const bkg=c.createRadialGradient(w*.52,h*.455,u*.045,w*.52,h*.455,u*.88);
   bkg.addColorStop(0,'#1e191a');bkg.addColorStop(.54,'#0f1014');bkg.addColorStop(1,'#0a0c10');
   c.fillStyle=bkg;c.fillRect(0,0,w,h);
   const r=rng(1415);c.fillStyle='#e7d8c6';
   for(let i=0;i<w*h/54;i++){c.globalAlpha=.008+r()*.047;c.fillRect(r()*w,r()*h,1+r(),1+r())}
   this.bg=b;
  }
  g.globalAlpha=1;g.drawImage(this.bg,0,0);
  for(const [x,y,a,l,s] of this.dust){
    const R=u*(.00035+.0013*s*s);
    g.fillStyle=l>.76?'#ff8b5a':'#ffe6c9';g.globalAlpha=(.048+.34*a*a)*(.75+.25*cos(l*93+.53*t));
    g.fillRect(x*w+u*.018*sin(t*.097+l*15),y*h+u*.024*cos(l*7+t*.075),R,R);
  }
  g.globalAlpha=1
 }
 basis(yaw,pitch,roll,zoom){
  this.c=cos(yaw);this.s=sin(yaw);this.cp=cos(pitch);this.sp=sin(pitch);
  this.cr=cos(roll);this.sr=sin(roll);this.zoom=zoom;
  this.S=this.u*zoom;this.F=this.focal/this.u;
 }
 vec(x,y,z){
  const X=x*this.c+z*this.s,Z=z*this.c-x*this.s,Y=y*this.cp-Z*this.sp;
  return [this.cr*X-this.sr*Y,this.cr*Y+this.sr*X,Z*this.cp+y*this.sp]
 }
 at(V){
  let m=this.S*this.F/max(.13,this.F-V[2]);
  return [this.ox+V[0]*m,this.oy+V[1]*m,m];
 }
 plane(p,x,y,z,ax,ay,az,bx,by,bz,o,wall=0){
  const k=1/max(.16,this.F-z),s=this.S*this.F*k;
  p.x=this.ox+x*s;p.y=this.oy+y*s;p.z=z;
  p.a=(ax+az*x*k)*s;p.b=(ay+az*y*k)*s;
  p.c=(bx+bz*x*k)*s;p.d=(by+bz*y*k)*s;
  p.o=clamp(o);p.f=wall;
 }
 path(a,b,style,alpha=.27,lw=.0007,curve=0,pulse=0,t=0){
  if(alpha<.001)return;
  const x=b[0]-a[0],y=b[1]-a[1],mx=(a[0]+b[0])*.5-y*curve,my=(a[1]+b[1])*.5+x*curve;
  this.lines.push([a[0],a[1],mx,my,b[0],b[1],style,alpha,lw,pulse,t]);
 }
 orbs(t,yaw,pitch,zoom,roll,lines){
  const {w,h,u,wide}=this;
  this.basis(yaw+.105*sin(.22*t),pitch+.047*sin(.35*t),roll,zoom);
  const cN=this.count, F=this.F, centers=[];
  const portraitFactor=clamp(h/w,1,1.94);
  for(let i=0;i<=cN;i++){
    let x,y,z,r;
    if(i===cN){x=0;y=0;z=.066;r=.316-.031*wide}
    else{
     const idx=(cN===2?i*2:i)%14,L=landscape[idx],P=portrait[idx];
     const lX=clamp(w/h,1.28,2.14);
     x=P[0]*(1-wide)+L[0]*lX*wide;y=P[1]*min(1,portraitFactor/1.76)*(1-wide)+L[1]*wide;
     z=P[2]*(1-wide)+L[2]*wide;r=P[3]*(1-wide)+L[3]*wide;
     x+=.021*sin(.38*t+5*i);y+=.018*cos(.29*t+4*i);z+=.057*sin(.25*t+7*i);
     if(i>=14){x=-x;y=-y;z-=.25;r*=.60}
    }
    const v=this.vec(x,y,z);
    centers.push({v,r,xy:this.at(v)});
  }
  this.nodes=centers;
  if(lines>0){
    // Prints with similar palettes are joined by red thread.
    for(let i=0;i<this.chords.length;i++){
     const [a,b]=this.chords[i],A=centers[a],B=centers[b];
     for(let j=0;j<3;j++){
       const q=sin(i*132+j*23),phase=(i*.397+t*.079+j*.191)%1;
       let aa=A.xy,bb=B.xy;
       const start=[aa[0]+A.r*aa[2]*.74*cos(i*27+j*.51),aa[1]+A.r*aa[2]*.74*sin(i*27+j*.51)];
       const end=[bb[0]+B.r*bb[2]*.79*cos(i*2-j*.42),bb[1]+B.r*bb[2]*.79*sin(i*2-j*.42)];
       this.path(start,end,j===0?'#ff3544':j===1?'#eac58b':'#eac898',lines*(j===0?.89:.28),j===0?.0017:.00072,.23*sin(i*3.23)+q*.045,j===0?.92:0,phase)
     }
    }
    const hub=centers[cN];
    for(let i=0;i<cN;i++){
     const A=centers[i],a=atan(A.xy[1]-hub.xy[1],A.xy[0]-hub.xy[0]);
     for(let j=0;j<5;j++){
      const b=a+sin(28*i+j*.64)*.98;
      const start=[hub.xy[0]+cos(b)*hub.r*hub.xy[2]*.96,hub.xy[1]+sin(b)*hub.r*hub.xy[2]*.96];
      const end=[A.xy[0]-cos(a+.55*j)*A.r*A.xy[2]*.94,A.xy[1]-sin(a+.55*j)*A.r*A.xy[2]*.94];
      this.path(start,end,j===1?'#ed2f40':'#ffae78',lines*(j===1?.91:.36),j===1?.00183:.00072,.31*sin(i+j*.19),j===1?.8:0,(t*.153+i*.103)%1)
     }
    }
    for(let i=0;i<5;i++){
      const tilt=i<3?-.43:.78,rad=.475+(i%3)*.0085,amp=i<3?.109:.176;
      const kx=cos(tilt),ky=sin(tilt);
      let prev=null;
      for(let j=0;j<=126;j++){
       const a=TAU*(j/126),x=rad*cos(a),y=amp*sin(a);
       const v=this.vec(x*kx-y*ky,y*kx+x*ky,rad*.83*sin(a)),q=this.at(v);
       if(prev)this.path(prev,q,i===0?'#fc3d46':'#f6cbb2',lines*(i===0?.74:.21),i===0?.00088:.00052,0);
       prev=q;
      }
    }
  }
  const C=this.points;
  for(let j=-1;j<cN;j++){
   const big=j===-1,o=centers[big?cN:j],B=big?this.big:this.small,base=big?0:this.coreN+j*114;
   const [cx,cy,cz]=o.v,r=o.r;
   const phase=big?t*.155+1.06:t*(.15+.04*(j%4))+1.68*j;
   const tilt=(big?.25+.132*sin(.225*t):-.31+.28*cos(j*4+t*.13)),tip=big?-.24:.2*sin(j+t*.23);
   const U=this.vec(cos(tip),sin(tip),0),V=this.vec(-sin(tip)*cos(tilt),cos(tip)*cos(tilt),sin(tilt)),
         Z=this.vec(sin(tip)*sin(tilt),-cos(tip)*sin(tilt),cos(tilt));
   const sat=big?1:clamp(.91+.3*cz,.58,.99);
   for(let i=0;i<B.length;i++){
    const [phi,az,ww,hh]=B[i],p=C[base+i],a=az+phase,cc=cos(phi),ss=sin(phi),sa=sin(a),ca=cos(a);
    const dx=U[0]*sa+Z[0]*ca,dy=U[1]*sa+Z[1]*ca,dz=U[2]*sa+Z[2]*ca;
    const nx=dx*cc+V[0]*ss,ny=dy*cc+V[1]*ss,nz=dz*cc+V[2]*ss;
    const loose=p.j>.943,dist=loose?1.09+.32*p.k+.065*sin(t*.78+p.h*14):1+.012*(p.k-.5);
    const R=r*dist,x=cx+R*nx,y=cy+R*ny,z=cz+R*nz;
    const view=nz-(nx*x+ny*y)/max(.2,F-z);
    let alpha=(view<0?(loose?.36:.081):(.56+.44*min(1,view*1.48)))*sat;
    alpha*=clamp(.95-.32*ny-.23*nx+.045*sin(i*.36),.35,1.16);
    const scale=loose?.5+.33*p.h:.87+.039*p.h;
    const A=r*ww*scale,H=r*hh*scale;
    const ax=(U[0]*ca-Z[0]*sa),ay=(U[1]*ca-Z[1]*sa),azt=(U[2]*ca-Z[2]*sa);
    this.plane(p,x,y,z,A*ax,A*ay,A*azt,H*(V[0]*cc-dx*ss),H*(V[1]*cc-dy*ss),H*(V[2]*cc-dz*ss),alpha);
   }
  }
 }

 vortex(t,yaw,pitch,zoom,roll,lines){
  const k=this.wide,angle=(.44+.33*k)+.49*cos(.333*t);
  this.basis(yaw-angle,pitch-.13+.17*sin(.315*t),roll+(.35-.97*(1-k))+.16*sin(.26*t),zoom);
  const K=this.n, cols=this.count===1?14:this.count<=3?24:this.count<=6?28:this.count<=10?42:56,rows=K/cols;
  let prev=[];
  for(let i=0;i<rows;i++){
   const h=i/(rows-1),z=(h-.55)*(2.37+.18*k),
    a0=.45*t+.73*sin(.23*t+2*h)+.047*i,r=.15+h*.28+.058*cos(h*TAU+t*.39)+.062*h*h;
   let current=[],old;
   for(let j=0;j<=cols;j++){
    const a=TAU*(j/cols)+a0,sa=sin(a),ca=cos(a);
    const p0=this.vec(r*ca,r*sa,z);
    if(j<cols&&i*cols+j<K){
     let p=this.points[((i*cols+j)*this.stride)%K],w=TAU/cols*r*.81,
         height=min(.042,w*1.11),A=this.vec(-w*sa,w*ca,0),
         B=this.vec(.48*height*ca,.48*height*sa,height);
     const turn=.24+.55*pow(p.h,3);
     const fwd=this.vec(-height*ca*turn,-height*sa*turn,0);
     
     let d=p.h>.959?1.18+p.j*.29:1;
     const xyz=this.vec(r*ca*d,r*sa*d,z);
     this.plane(p,...xyz,...A,B[0]+fwd[0],B[1]+fwd[1],B[2]+fwd[2],.70+.30*xyz[2]+.16*p.j-.05*sa);
    }
    if(lines>0){
     let xy=this.at(p0);
     if(i%4===0&&old)this.path(old,xy,i%12===0?'#f0444a':'#ffe6d4',lines*(i%12===0?.84:.33),.00086);
     if(i&&j%4===0)this.path(prev[j],xy,j%8===0?'#ff4144':'#f3d9b8',lines*(j%8===0?.61:.24),.00078,0,j%8===0&&i===floor((t*8+j)%rows)?.9:0,(t*8+j)%1);
     old=xy;current.push(xy)
    }
   }
   prev=current;
  }
  for(let i=cols*rows;i<K;i++){
    let p=this.points[(i*this.stride)%K];p.o=0;p.z=0;
  }
 }
 wall(t,yaw,pitch,zoom,roll,lines,solo=0){
  let k=this.wide;
  this.basis(yaw+.105*sin(t*.4)*(1-solo),pitch+.047*cos(t*.27)*(1-solo),roll,zoom);
  const n=this.count;
  const cols=n===12?(this.ar>=1.43?6:this.ar>.86?4:3):min(n,max(1,round(sqrt(n*this.ar*1.18))));
  const rows=Math.ceil(n/cols), ratio=n===12?1.50:1.16;
  const sx=min(.946*this.w/this.u/cols,.724*this.h/this.u/(rows*ratio)),sy=sx*ratio;
  for(let p of this.points){
   let i=p.work,row=floor(i/cols),col=i%cols,last=min(n-row*cols,cols);
   let X=(col-(last-1)*.5)*sx,Y=(row-(rows-1)*.5)*sy+.016,
    xx=(p.slot%12+.5)/12-.5,yy=(floor(p.slot/12)+.5)/14-.5;
   let ratio=p.tex.copies[0].height/p.tex.copies[0].width;
   let width=min(sx*.938,sy*.938/ratio),height=width*ratio;
   let z=.034*cos(3*i+.59*t)+.003*sin(t*.76+9*xx+yy*6);
   let pull=solo;
   if(pull>0){
    if(i===0){X*=1-pull;Y*=1-pull;z*=1-pull;
      const endWidth=min(this.w/this.u*.705,this.h/this.u*.685/ratio);
      width=width*(1-pull)+pull*endWidth;height=height*(1-pull)+pull*endWidth*ratio;}
    else{X*=1+pull*2;Y*=1+pull*2;z-=pull}
   }
   let v=this.vec(X+xx*width,Y+yy*height,z), a=this.vec(width/12*(.931+.083*pull),0,0),b=this.vec(0,height/14*(.931+.083*pull),0);
   this.plane(p,...v,...a,...b,i===0?1:.96*(1-pull),1);
  }
  if(lines>0)for(let i=0;i<=rows;i++){
   let yy=(i-rows*.5)*sy+.016;
   let a=this.at(this.vec(-sx*cols*.54,yy,-.05)),b=this.at(this.vec(sx*cols*.54,yy,-.05));
   this.path(a,b,i===rows?'#fe4a54':'#fde5c9',lines*(1-solo)*.32,.00075,0,.66,(t*.082+i*.179)%1)
  }
 }
 pose(mode,t,yaw,pitch,zoom,roll,lines,solo){
  this.nodes=[];
  if(mode===0)this.orbs(t,yaw,pitch,zoom,roll,lines);
  else if(mode===1)this.vortex(t,yaw,pitch,zoom,roll,lines);
  else if(mode===2)this.wall(t,yaw,pitch,zoom,roll,lines,solo);
  else forms[mode-3](this,t,yaw,pitch,zoom,roll,lines);
 }
 // Reuse the image textures without overwriting the full-size view.
 previewCopy(){
  const p=Object.assign(Object.create(Sculpture.prototype),this);
  p.points=this.points.map(tile=>({...tile}));
  p.byPrint=this.byPrint.map(group=>group.map(tile=>p.points[tile.i]));
  p.lines=[];p.nodes=[];p.pick=[];p.w=p.h=0;p.bg=null;
  return p
 }
 // An interrupted transition starts from the actual positions on screen.
 snapshot(){
  return this.points.map(p=>[p.x,p.y,p.z,p.a,p.b,p.c,p.d,p.o,p.f])
 }
 draw(g,w,h,opts={}){
  const {t=0,mode=0,yaw=0,pitch=0,zoom=1,roll=0,other=-1,blend=0,solo=0}=opts;
  this.stride=this.stride||coprime(this.n);
  this.resize(w,h);this.lines.length=0;this.background(g,t);
  const frozen=opts.frozen&&other!==-1?opts.frozen:null;
  if(!frozen)this.pose(mode,t,yaw,pitch,zoom,roll,ease(1-blend*1.6),solo);
  if(other!==-1&&(blend>0||frozen)){
   const props=['x','y','z','a','b','c','d','o','f'];
   const temp=frozen||this.snapshot();
   this.pose(other,opts.otherTime??t,yaw,pitch,zoom,roll,ease((blend-.35)*1.6),solo);
   for(let p of this.points){
    const u=ease((blend-p.j*.235)/.765),wave=sin(u*PI),old=temp[p.i];
    for(let i=0;i<props.length;i++)p[props[i]]=p[props[i]]*u+old[i]*(1-u);
    p.x+=wave*(.5-p.k)*this.u*.33;
    p.y+=wave*(.5-p.h)*this.u*.33;
    p.o+=wave*.24*(1-p.o);
   }
  }
  const u=this.u;
  g.setTransform(1,0,0,1,0,0);
  for(const [x,y,mx,my,X,Y,style,o,lw,pt,pp] of this.lines){
   g.strokeStyle=style;g.lineWidth=max(.48,u*lw);g.globalAlpha=o;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,X,Y);g.stroke();
   if(pt>0){
    let a=1-pp,v=x*a*a+mx*2*a*pp+X*pp*pp,U=y*a*a+my*2*a*pp+Y*pp*pp,R=max(.8,u*.0022);
    g.fillStyle='#ffdec1';g.globalAlpha=pt*clamp(o*4);g.fillRect(v-R,U-R,R*2,R*2)
   }
  }
  g.globalAlpha=1;
  let L=this.points.slice().sort((a,b)=>a.z-b.z);
  this.pick=L;
  let id=0;
  // Dark centers conceal the far-side threads and give the luminous tiles a surface.
  const globes=(!frozen&&mode===0&&blend<.001)?this.nodes.slice().sort((a,b)=>a.v[2]-b.v[2]):[];
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
  for(let p of L){
   while(id<globes.length&&globes[id].v[2]<=p.z){
    let {xy:[cx,cy,m],r}=globes[id++];g.setTransform(1,0,0,1,0,0);
    g.globalAlpha=.95;g.fillStyle='#0c0b0c';g.beginPath();g.arc(cx,cy,m*r*.992,0,TAU);g.fill();
   }
   let {x,y,a,b,c,d,o,f}=p;
   if(o<.049)continue;
   const sz=max(abs(a)+abs(c),abs(b)+abs(d));
   if(x<-sz||x>w+sz||y<-sz||y>h+sz||abs(a*d-b*c)<.43)continue;
   const crop=p.q*(1-f);
   const img=p.tex.copies[(sz>120*crop||f>.09)?0:sz>30*crop?1:2];
   const sx=p.u*(1-f)+f*(p.slot%12)/12,sy=p.v*(1-f)+f*floor(p.slot/12)/14;
   const sw=crop+f/12,sh=crop+f/14;
   g.globalAlpha=o;g.setTransform(a,b,c,d,x,y);
   g.drawImage(img,sx*img.width,sy*img.height,sw*img.width,sh*img.height,-.5,-.5,1,1);
  }
  g.setTransform(1,0,0,1,0,0);
  if(!frozen&&mode===0&&blend===0){
   const hub=this.nodes[this.nodes.length-1],R=hub.r*hub.xy[2],cx=hub.xy[0],cy=hub.xy[1];
   const halo=g.createRadialGradient(cx-.42*R,cy-.41*R,0,cx-.42*R,cy-.41*R,.83*R);
   halo.addColorStop(0,'rgba(255,230,202,.13)');halo.addColorStop(.43,'rgba(255,178,132,.035)');halo.addColorStop(1,'rgba(250,142,107,0)');
   g.globalAlpha=1;g.fillStyle=halo;g.fillRect(cx-R*1.32,cy-R*1.32,2.4*R,2.4*R);
  }
  g.globalAlpha=1
 }
 hit(x,y){
  let distance=Infinity,id=-1;
  for(let i=this.pick.length-1;i>=0;i--){
    let p=this.pick[i],X=x-p.x,Y=y-p.y,k=p.a*p.d-p.b*p.c;
    if(p.o<.15||abs(k)<.6)continue;
    if(abs((X*p.d-Y*p.c)/k)<.55&&abs((p.a*Y-p.b*X)/k)<.55)return p.work;
    let d=X*X+Y*Y;
    if(d<distance&&d<(this.u*.025)**2){distance=d;id=p.work}
  }
  return id
 }
}
function atan(y,x){return Math.atan2(y,x)}
function coprime(n){
 function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
 let k=max(1,floor(n*.381966));while(gcd(k,n)!==1)k++;return k
}
