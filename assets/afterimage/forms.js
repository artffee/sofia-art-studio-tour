// The same set of photo tiles moves between six new surfaces. Each grid point
// lives in 3D. Neighbouring vertices determine the width, tilt and foreshortening.
const {PI, sin,cos,abs,min,max,round,floor,sqrt,hypot}=Math, TAU=2*PI;
const red='#ff3546', gold='#ffd39e',linen='#fff0d6';
const sat=n=>min(1,max(0,n));
function mesh(s,cols,rows,point,stamp){
 let prev=[];
 for(let j=0;j<=rows;j++){
  const row=[];
  for(let i=0;i<=cols;i++){
   const D=row[i]=s.vec(...point(i/cols,j/rows));
   if(!i||!j)continue;
   const A=prev[i-1],B=prev[i],C=row[i-1];
   const [tile,opacity,gap=.9,full=0]=stamp(i-1,j-1,(i-.5)/cols,(j-.5)/rows);
   const k=gap*.5;
   s.plane(tile,(A[0]+B[0]+C[0]+D[0])*.25,(A[1]+B[1]+C[1]+D[1])*.25,(A[2]+B[2]+C[2]+D[2])*.25,
    (B[0]+D[0]-A[0]-C[0])*k,(B[1]+D[1]-A[1]-C[1])*k,(B[2]+D[2]-A[2]-C[2])*k,
    (C[0]+D[0]-A[0]-B[0])*k,(C[1]+D[1]-A[1]-B[1])*k,(C[2]+D[2]-A[2]-B[2])*k,opacity,full)
  }
  prev=row
 }
}
function thread(s,num,point,color,alpha,weight,phase=-1){
 if(alpha<.006)return;
 let prev;
 const flash=phase<0?-1:(phase%1)*num;
 for(let j=0;j<=num;j++){
  const xy=s.at(s.vec(...point(j/num)));
  if(j)s.path(prev,xy,color,alpha,weight,0,j-1===floor(flash)?1:0,flash%1);
  prev=xy
 }
}
const piece=(s,k)=>s.points[(s.stride*k)%s.n];

// A 12-petal rosette inspired by the folded fabric around a Kuker headdress.
function bloom(s,t,yaw,pitch,zoom,roll,lines){
 const n=s.count;
 s.basis(yaw+.17*sin(t*.24),pitch+.21+.12*sin(t*.29),roll-.064*t,zoom*(1.025-.15*s.wide));
 let k=0;
 for(let layer=0;layer<3;layer++){
  const rows=[8,4,2][layer],a0=layer*PI/12+(layer-1)*.067*sin(t*.69);
  const reach=[.454,.321,.171][layer],start=[.129,.065,.022][layer];
  for(let j=0;j<12;j++){
   const a=j*TAU/12+a0,breathe=sin(t*.72+j*PI/3);
   const petal=(u,v)=>{
    const x=u*2-1;
    const r=start+(reach-start)*v;
    const width=[.068,.044,.024][layer]*(.08+.96*max(0,sin(v*PI))**.61);
    const bend=a+.26*v+.04*breathe*v;
    const dx=r*cos(bend)-x*width*sin(bend),dy=r*sin(bend)+x*width*cos(bend);
    const z=.023+layer*.082+(.078+.019*breathe)*sin(v*PI)+.061*abs(x)**2*sin(v*PI)
     +(.046*breathe-.094+.075*layer)*v*v+.03*sin(5*v-1.6*t+.5*j)*v;
    return [dx,dy,z]
   };
   mesh(s,n,rows,petal,(i,l,u,v)=>{
    const p=piece(s,k++);
    return [p,.41+.295*cos(2*PI*u)+.39*v+.16*p.h,.89+.073*p.k]
   });
   if(lines){
    thread(s,21,v=>petal(.5,v),layer===1?gold:red,lines*.94,.0024,t*.22+j*.14);
    for(const u of [-.04,1.04])thread(s,16,v=>petal(u,v),j%2?gold:red,lines*.64,.0011);
   }
  }
 }
 if(lines){
  for(let j=0;j<3;j++){
   const rad=[.396,.413,.493][j];
   thread(s,106,u=>[rad*cos(u*TAU),rad*sin(u*TAU),-.123+.056*sin(6*TAU*u+t*.51)],j===1?red:gold,lines*(j===1?.6:.28),.00085,t*.11+.27*j)
  }
  for(let j=0;j<24;j++){
   const a=j*TAU/24,r=.047+.01*cos(2.5*j+t*.66);
   thread(s,3,u=>[r*u*cos(a),r*u*sin(a),.204+u*.025],j%2?red:gold,lines*.94,.002, .79)
  }
 }
}

// The cylindrical hanging rail presents the prints at their original proportions.
function carousel(s,t,yaw,pitch,zoom,roll,lines){
 const n=s.count,spacing=TAU/max(7,n);
 const R=1.19,F=s.focal/s.u,card=min(.678,.865*R*spacing);
 const height=.696+.326*(1-s.wide)*min(1,(s.h/s.w-1)*1.8);
 const fit=height*(1-R/F)/(card*1.5);
 s.basis(0,pitch*.2,roll,zoom*fit);
 const turn=t*.226;
 const theta=n===1?.06*sin(t*.4)+.43*sin(yaw):TAU/n*(turn-.136*sin(TAU*turn))+yaw*.73;
 for(let j=0;j<n;j++){
  const a=j*TAU/n+theta,x=R*sin(a),z=R*cos(a);
  const tex=s.tex[j].copies[0],ratio=tex.height/tex.width,w=card*min(1,1.5/ratio),h=w*ratio;
  const twist=-.48*sin(a),bob=.019*sin(2.13*j+t*.83);
  const anchor=(u,v)=>[x+w*(u-.5)*cos(twist),bob+(v-.5)*h,z+w*(u-.5)*sin(twist)];
  const light=.19+.81*sat((cos(a)+.21)/1.21)**.85;
  const U=s.vec(w/12*cos(twist)*1.01,0,w/12*sin(twist)*1.01),V=s.vec(0,h/14*1.01,0);
  for(const p of s.byPrint[j]){
   const u=(p.slot%12+.5)/12,v=(floor(p.slot/12)+.5)/14;
   const pos=s.vec(...anchor(u,v));
   s.plane(p,...pos,...U,...V,light,1)
  }
  if(lines){
   const outline=[[-.014,-.011],[1.014,-.011],[1.014,1.011],[-.014,1.011]];
   for(let i=0;i<4;i++){
    const A=outline[i],B=outline[(i+1)%4];
    thread(s,1,u=>anchor(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u),i===2?red:gold,lines*light,.0028)
   }
   for(let u of [.067,.933]){
    const [X,Y,Z]=anchor(u,0);
    const scale=R/hypot(X,Z);
    thread(s,1,v=>[X*(1+v*(scale-1)),Y+v*(-card*.91-Y),Z*(1+v*(scale-1))],red,lines*(.55+.45*light),.003,.92);
   }
  }
 }
 if(lines)for(let y of [-.91,-.935,.92,.962]){
  thread(s,112,u=>[R*sin(TAU*u),card*y,R*cos(TAU*u)],y===-.91||y===.92?red:gold,lines*.78,.0029,t*.083+(y+1)*.22)
 }
}

// Red weft threads and a travelling wave across a silk-like sheet.
function wave(s,t,yaw,pitch,zoom,roll,lines){
 const tall=1-s.wide;
 s.basis(yaw+.088*sin(.21*t),pitch+.09*sin(.32*t),roll-.124-.79*tall,zoom*.926);
 const hx=.6+.19*min(2.4,s.w/s.h)*s.wide+.115*tall;
 const point=(u,v)=>{
  const x=(u-.5)*2,y=v-.5,a=x*4.9-t*.72+v*3.1,b=x*7.7+t*.37-v*4.8;
  const amp=(.165+.055*tall)*(.91+.14*cos(x*3+v*4.5));
  const z=y*1.23+.085*cos(a+.7);
  return [x*hx*(1-.18*y)+.032*sin(.5*t+v*6),amp*sin(a)+.068*cos(b)+y*.498+.056*cos(4.6*x-t*.32),z]
 };
 const cols=s.count>=8?56:s.count>=4?42:21,rows=s.n/cols;
 mesh(s,cols,rows,point,(i,j,u,v)=>{
  const p=piece(s,j*cols+i);
  return [p,.4+.53*v+.2*sin((u-.5)*9.8-t*.72+v*3.1)+.16*p.k,.855+.117*p.h]
 });
 if(lines){
  for(let i=-1;i<=10;i++)thread(s,72,u=>point(u,i/9),i%3===0?red:gold,lines*(i%3===0?.95:.44),i%3===0?.0018:.00085,t*.135+(i+1)*.169);
  for(let i=0;i<=14;i++)thread(s,26,v=>point(i/14,v),i%2?gold:red,lines*.42,.001)
 }
}

// Double helix. The two bands are linked by cross-threads at equal intervals.
function helix(s,t,yaw,pitch,zoom,roll,lines){
 const wide=s.wide,turn=t*.46-yaw;
 const axis=.637+wide*.045+(1-wide)*min(.132,max(0,s.h/s.w-1.6)*.205)+wide*.17*max(0,s.w/s.h-1.57);
 s.basis(.18*sin(.18*t)+yaw*.145,pitch*.54,roll-.18-1.105*wide,zoom);
 const shape=(u,v,k)=>{
  const a=TAU*1.93*v+turn+k*PI,r=.224+.024*sin(TAU*2*v-t*.61);
  const x=(u-.5)*.148;
  return [(r+x)*cos(a),axis*(v*2-1)+x*.6*sin(a+.7),(r+x)*sin(a)+.068*cos(u*PI)]
 };
 const cols=s.count>=6?7:4,rows=s.n/2/cols;
 for(let k=0;k<2;k++){
  mesh(s,cols,rows,(u,v)=>shape(u,v,k),(i,j,u,v)=>{
   const p=piece(s,k*s.n/2+j*cols+i);
   return [p,.66+.335*sin(1.93*TAU*v+turn+k*PI)+.132*p.j,.9+.055*p.k]
  });
  if(lines)for(const edge of [-.08,0,.98,1.14]){
    thread(s,146,v=>shape(edge,v,k),edge===0||edge===.98?red:gold,lines*.91,edge===0||edge===.98?.0023:.00092,t*.152+k*.431+edge+.1)
  }
 }
 if(lines)for(let i=1;i<48;i++){
  const a=shape(0,i/48,0),b=shape(0,i/48,1);
  thread(s,1,v=>v?a:b,i%3?gold:red,lines*(i%3?.55:.91),i%3?.0011:.002,(t*.15+.073*i)%1)
 }
}

// Separate the rows of a hollow cube, then bring them back into register.
function cube(s,t,yaw,pitch,zoom,roll,lines){
 s.basis(yaw+.65+t*.178,pitch-.366+.09*sin(t*.4),roll+.062*sin(.276*t),zoom*(1.14-.232*s.wide));
 const L=.243,n=s.count,split=(.5+.5*cos(.75*t))**2;
 const cols=n>=6?14:n>=3?7:4,rows=n*28/cols,tiers=rows>=8?4:2;
 for(let f=0;f<6;f++){
  const side=f<4;
  const face=(u,v)=>{
   const a=L*(2*u-1),b=L*(2*v-1);
   if(f===0)return [a,b,L];
   if(f===1)return [L,b,-a];
   if(f===2)return [-a,b,-L];
   if(f===3)return [-L,b,a];
   if(f===4)return [a,-L,b];
   return [a,L,-b]
  };
  let j0=0;
  for(let m=0;m<(side?tiers:1);m++){
   const j1=side?round((m+1)*rows/tiers):rows;
   if(j1===j0)continue;
   const band=side?m:f===4?0:tiers-1;
   const theta=(band-(tiers-1)*.5)*split*.31;
   const lift=(band-(tiers-1)*.5)*(.012+.048*split);
   const pnt=(u,v)=>{
    const [x,y,z]=face(u,(j0+v*(j1-j0))/rows);
    return [x*cos(theta)+z*sin(theta),y+lift,z*cos(theta)-x*sin(theta)]
   };
   const nx=pnt(1,0),ny=pnt(0,1),p0=pnt(0,0);
   const dx=s.vec(nx[0]-p0[0],nx[1]-p0[1],nx[2]-p0[2]);
   const dy=s.vec(ny[0]-p0[0],ny[1]-p0[1],ny[2]-p0[2]);
   const normal=(dx[0]*dy[1]-dx[1]*dy[0])/(hypot(...dx)*hypot(...dy));
   const br=normal>0?.66+.34*normal:.115;
   mesh(s,cols,j1-j0,pnt,(i,j,u,v)=>{
    const p=piece(s,f*n*28+(j+j0)*cols+i);
    return [p,br*(.83+.24*p.h),.895+.055*p.k]
   });
   if(lines){
    const c=lines*(normal>0?.94:.23);
    for(const edge of [0,1]){
     thread(s,1,u=>pnt(u,edge),edge?red:gold,c,edge?.0025:.0011,edge?t*.19+m*.137:-1);
     thread(s,1,v=>pnt(edge,v),edge?gold:red,c*.92,.0016)
    }
   }
   j0=j1
  }
 }
}

// Carved face, curled ram horns, layered wool, brass rings and hanging bells.
// Each half uses exactly 84 strips per print, even for a single local photo.
function kuker(s,t,yaw,pitch,zoom,roll,lines){
 const n=s.count, tall=1-s.wide,Y=1+.265*tall*min(1,max(0,(s.h/s.w-1)*1.75));
 const nod=.018*sin(t*1.05);
 s.basis(yaw+.173*sin(t*.4),pitch+.038*sin(.51*t),roll+.018*cos(t*.59),zoom*(.903+.158*tall));
 let index=0;
 for(const side of [-1,1]){
  const xyz=([x,y,z])=>[x*side,y*Y+nod,z];
  const wire=(num,point,color=gold,a=.78,width=.0016,p=-1)=>{
   if(lines)thread(s,num,u=>xyz(point(u)),color,lines*a,width,p)
  };
  const band=(units,form,light,cols=n)=>{
   const rows=units*n/cols;
   mesh(s,cols,rows,(u,v)=>xyz(form(u,v)),(i,j,u,v)=>{
    const p=piece(s,index++);
    return [p,light(u,v,p),.884+.075*p.h]
   });
  };
  // Ribbed horns taper along a curved path.
  const horn=(u,v)=>{
   const a=PI*(1.025+1.196*v),w=(u-.5)*(.116*(1-v)**.81+.006);
   const r=.155+w;
   return [.251+r*cos(a),-.169+(.203+w)*sin(a),-.02+.09*sin(PI*v)+.06*sin(PI*u)*(1-v)-.031*v];
  };
  band(17,horn,(u,v,p)=>.42+.4*sin(PI*u)+.23*p.h+.105*cos(v*PI*32),n%2===0?n/2:n);
  for(const u of [-.04,.99,1.12])wire(61,v=>horn(u,v),u===.99?red:gold,.85,u===.99?.0024:.0012,t*.105+u+1);
  for(let i=1;i<17;i++)wire(6,u=>horn(u,i/17),i%4?gold:red,.65,.0012);
  // A convex wooden shield. Leave two sockets in shadow.
  const shield=(u,v)=>[u*(.183+.042*sin(v*PI)),-.194+v*.338+.038*u,.047+.049*sin(v*PI)-u**2*.095];
  band(16,shield,(u,v,p)=>{
   const [x,y]=shield(u,v);
   if(hypot(x-.104,y+.009)<.059)return .033;
   return .36+.29*p.h+.14*(1-u)
  });
  // Long individual locks of wool; lower in the middle, narrower at the tip.
  for(let f=0;f<10;f++){
   const j=f/9,wind=.009*sin(t*.94+f*2.7+side);
   const lock=(u,v)=>{
    const w=.026*(1-v**1.7)+.002;
    const x=.012+.194*j+.053*j*v+.022*sin(PI*v+j*3)*v+.014*v*v+wind*v;
    return [x+(u-.5)*w,.096-.045*j+v*(.294-.119*j+.018*cos(f*2.7)),.084-.085*j+.014*sin(PI*v+f*3)+.033*v-.074*v*v]
   };
   band(2,lock,(u,v,p)=>.34+.42*p.h+.148*sin(PI*v),2);
   wire(14,v=>lock(.1,v),f%3?gold:red,.56,f%3?.0011:.0019)
  }
  // The gold eye sockets are built from concentric rows with an open centre.
  const ring=(u,v)=>{
   const a=TAU*v,r=.034+.031*u;
   return [.104+r*cos(a),-.009+r*sin(a),.121+.024*sin(PI*u)-.015*u]
  };
  band(7,ring,(u,v,p)=>.8+.21*p.j+.17*sin(u*PI),n%4===0?n/4:1);
  for(const u of [-.11,-.04,.93,1.14])wire(42,v=>ring(u,v),u===1.14?red:linen,.95,u<0?.003:.0022,t*.235+u+1);
  wire(24,v=>[.105+.009*cos(TAU*v),-.008+.011*sin(TAU*v),.122],red,1,.005,t*.29);
  // Sweeping brows and two long ear flaps.
  const brow=(u,v)=>[.018+.213*v,-.065-.064*v-.016*sin(v*PI)-u*.043*(1-v*.65),.15-.085*v];
  band(5,brow,(u,v,p)=>.82+.22*p.j,n%3===0?n/3:1);
  for(const u of [0,1.1])wire(22,v=>brow(u,v),u?red:gold,.99,.0038);
  const ear=(u,v)=>[.189+.091*v+(u-.5)*.064*sin(v*PI),-.113+.222*v,-.044+.053*sin(PI*u)+.045*v];
  band(5,ear,(u,v,p)=>.48+.38*p.h,n%2===0?n/2:1);
  for(const u of [-.07,1.07])wire(18,v=>ear(u,v),gold,.68,.0016);
  // Raised nose and the red diamond at the brow.
  const nose=(u,v)=>[.035*u*(1-.59*v),-.079+.215*v,.144+.079*(1-u)+.06*v];
  band(4,nose,(u,v)=>.53+.44*(1-u),n%3===0?n/3:1);
  wire(8,v=>nose(1,v),red,1,.0032);
  const crest=(u,v)=>[u*.067*(1-abs(v*2-1)),-.257+.167*v,.138+.057*sin(v*PI)*(1-u)];
  band(5,crest,(u,v,p)=>.63+.31*p.j,n%2===0?n/2:1);
  for(const u of [.38,.88,1.04,1.21])wire(18,v=>crest(u,v),u===.38?linen:red,1,.004);
  // Brass bell and two loose cords.
  const sw=.013*sin(t*1.02+side*.41);
  const bell=(u,v)=>[.287+(u-.5)*(.045+.035*v)+sw*(1+v),.157+.084*v-.005*cos(TAU*u),.106+.022*sin(u*PI)-.015*v];
  band(5,bell,(u,v,p)=>.72+.24*p.j+.11*sin(PI*u));
  for(let j=0;j<2;j++)wire(18,v=>[.231+.056*v+sw*v+(.013-.026*j)*sin(PI*v),-.079+.236*v,.055+.047*v],j?red:gold,.94,j?.0026:.0015,t*.39);
  for(const v of [.04,.87,1.06])wire(15,u=>bell(u,v),v===.87?red:gold,.94,.0026);
  wire(8,v=>[.287+2*sw,.237+.021*v,.096],gold,.99,.004,.994);
  for(let j=0;j<3;j++)wire(56,v=>[(.373+j*.028)*sin(PI*v),(-.352-j*.029)*cos(PI*v)+.015,-.139],j===1?red:gold,j===1?.7:.36,.00094,t*.088+j*.23);
 }
}

export const forms=[kuker,carousel,bloom,cube,wave,helix];
