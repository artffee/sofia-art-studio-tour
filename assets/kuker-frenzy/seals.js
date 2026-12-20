/* 24 mask positions per band. Values count clockwise detents from north.
   Each row specifies the movement caused by one step of the chosen band. */
(function (world) {
  'use strict';
  const N=24, SIZE=N**3;
  const mod=n=>(n%N+N)%N;
  const move=(pos,matrix,ring,steps)=>pos.map((v,i)=>mod(v+matrix[ring][i]*steps));
  const encode=p=>(p[0]*N+p[1])*N+p[2];
  const decode=n=>[Math.floor(n/576),Math.floor(n/24)%24,n%24];
  const aligned=p=>p.reduce((t,v)=>t+(v===0),0);
  const levels=[
    {m:[[1,0,0],[0,1,0],[0,0,1]], start:[-4,6,-9]},
    {m:[[1,1,0],[0,1,0],[0,0,1]], start:[3,-2,7]},
    {m:[[1,0,0],[0,1,-1],[0,0,1]], start:[-5,6,9]},
    {m:[[1,0,0],[-1,1,0],[0,1,1]], start:[9,5,-3]},
    {m:[[1,0,-1],[0,1,0],[0,-1,1]], start:[-6,9,-2]},
    {m:[[1,-1,0],[0,1,1],[-1,0,1]], start:[21,15,6]},
    {m:[[1,1,0],[0,1,1],[1,0,1]], start:[5,9,-8]},
    {m:[[1,0,1],[-1,1,0],[0,-1,1]], start:[19,10,7]},
    {m:[[1,-1,1],[1,1,0],[0,1,1]], start:[15,11,8]}
  ].map(l=>({...l,start:l.start.map(mod)}));
  // Reverse breadth-first search provides the exact minimum for any reachable position.
  function solver(level) {
    const dist=new Int16Array(SIZE).fill(-1), queue=new Uint16Array(SIZE);
    dist[0]=0;
    for(let i=0,end=1;i<end;i++) {
      const current=queue[i], p=decode(current);
      for(let r=0;r<3;r++) for(let dir of [-1,1]) {
        const k=encode(move(p,level.m,r,dir));
        if(dist[k]!==-1)continue;
        queue[end++]=k; dist[k]=dist[current]+1;
      }
    }
    function distance(p){return dist[encode(p)]}
    // Prefer long continuous turns that line up a new stone without wasting steps.
    function hint(p){
      const depth=distance(p);
      if(depth<1) return null;
      let best=-Infinity, candidate=null;
      for(let r=0;r<3;r++) for(let dir of [-1,1]) {
        for(let n=1;n<=12;n++){
          const q=move(p,level.m,r,dir*n);
          if(distance(q)!==depth-n) break;
          const weight=aligned(q)*20+n+(q[r]===0?2:0)-(p[r]===0?4:0);
          if(weight>best){best=weight;candidate={ring:r,steps:dir*n}}
        }
      }
      return candidate;
    }
    return {hint,distance,par:distance(level.start)};
  }
  world.Seals={N,levels,aligned,mod,move,solver};
})(typeof window==='undefined'?module.exports:window);

