// 72 seconds. Each captured ruby wakes eight masks on its own ring.
// All times use active seconds, independent of frame rate and background tabs.
(function(world){
 'use strict';
 const order=[[0,1,2],[2,1,0],[1,0,2]];
 const speed=[4.65,4.05,3.55], width=[27,23,20];
 const side=[1,1,1,-1,-1,-1,1,-1,1];
 const duration=72;
 const distance=v=>Math.abs(v-Math.round(v/24)*24);
 const phase=(v)=>v%24;
 const wrap=(v)=>((v%24)+24)%24;
 const goal=(n)=>width[Math.min(2,Math.floor(n/3))]/15;
 const active=(n)=>order[Math.floor(n/3)]?.[n%3]??-1;
 function create(){
   return {state:'idle',count:0,time:duration,miss:0,run:0,combo:0,streak:0,
       a:[-5,7,-9],locks:[0,0,0],from:0,snap:0,side:1,cool:0,
       wave:0,free:[true,true,true],pending:0,fail:0};
 }
 function start(g){
   Object.assign(g,create(),{state:'run'});
 }
 function locked(g){return g.snap>0||g.cool>0}
 function progress(g){
   return {r:active(g.count),limit:goal(g.count),hit:g.state==='run'&&!locked(g)&&distance(g.a[active(g.count)])<=goal(g.count)};
 }
 function ready(g){
   const r=active(g.count);
   g.side=side[g.count];g.fail=0;
   // Give a consistent reaction window after a capture, regardless of earlier timing.
   if(r<0)return;
   if(wrap(-g.a[r]*g.side)<5 || distance(g.a[r])<=goal(g.count))g.a[r]=-g.side*6;
   g.speed=24/speed[g.wave];
 }
 function strike(g){
   if(g.state!=='run'||locked(g))return null;
   const {r,hit}=progress(g);
   if(!hit){
    g.miss++;g.streak=0;g.time=Math.max(0,g.time-2);g.cool=.48;g.fail=.78;
    if(g.time<=0)g.state='lost';
    return {type:'miss',r};
   }
   g.locks[r]++;g.free[r]=false;g.streak++;g.combo=Math.max(g.combo,g.streak);
   g.from=g.a[r]-Math.round(g.a[r]/24)*24;
   g.a[r]=g.from;g.snap=.34;g.pending=r;g.fail=0;
   g.count++;
   if(g.count===9){
     g.a=[0,0,0];g.state='win';g.snap=0;
   }
   return {type:g.state==='win'?'win':'hit',r};
 }
 function tick(g,seconds){
   if(g.state!=='run'||seconds<=0)return null;
   let dt=Math.min(g.time,seconds);
   g.run+=dt;
   g.time=Math.max(0,g.time-dt);
   if(g.time<.000001){g.state='lost';g.time=0;return {type:'lost'}}
   let change=null;
   if(g.snap>0){
     const elapsed=Math.min(g.snap,dt);
     dt-=elapsed;g.snap-=elapsed;
     g.a[g.pending]=g.from*(g.snap/.34)**3;
     if(g.snap>0)return null;
     if(g.count%3===0){
       g.wave++;
       g.free=[true,true,true];
       g.a=g.wave===1?[8,-6,9]:[7,-9,5];
     }
     ready(g);
     change={type:'next',wave:g.count%3===0};
   }
   g.fail=Math.max(0,g.fail-dt);g.cool=Math.max(0,g.cool-dt);
   const r=active(g.count);
   g.a=g.a.map((v,i)=>!g.free[i]?0:phase(v+dt*(r===i?g.side*g.speed:(i%2?-.89:.66)*(1+g.wave*.18))));
   return change;
 }
 function begin(g){start(g);ready(g)}
 world.Ritual={create,begin,active,goal,progress,strike,tick,distance,order,side,speed,duration};
})(typeof window==='undefined'?module.exports:window);
