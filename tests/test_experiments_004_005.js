const assert=require('node:assert/strict');
require('../experiments/experiment_004_005.js');
const W=17,H=576,pixels=Uint8Array.from({length:W*H},(_,i)=>(i*29+Math.floor(i/W)*7)%256);
const f={width:W,height:H,pixels};
for(const N of [1,2,7,288,378,384,432,460,575,576]){
 const a=Experiment004.area(f,N),seen=new Set();
 for(let j=0;j<N;j++){
  // Independent overlap reference uses each source row, scaled integer edges.
  const g=[],w=[];
  for(let r=0;r<H;r++){const overlap=Math.max(0,Math.min((j+1)*H,(r+1)*N)-Math.max(j*H,r*N));if(overlap){g.push(r);w.push(overlap);seen.add(r);}}
  assert.deepEqual(a.groups[j],g);assert.ok(Math.abs(a.weights[j].reduce((x,y)=>x+y,0)-1)<1e-12);
  for(let x=0;x<W;x++)assert.equal(a.pixels[j*W+x],Math.round(w.reduce((sum,v,k)=>sum+v*pixels[g[k]*W+x],0)/H));
 }
 assert.equal(seen.size,H);
 for(const k of [1,2,6]){
  const b=Experiment005.three(f,N,k);
  for(let j=0;j<N;j++){
   const c=Math.floor((j+.5)*H/N),prev=Math.max(0,c-1),next=Math.min(H-1,c+1);
   assert.deepEqual(b.groups[j],[...new Set([prev,c,next])]);
   for(let x=0;x<W;x++)assert.equal(b.pixels[j*W+x],Math.round((pixels[prev*W+x]+k*pixels[c*W+x]+pixels[next*W+x])/(k+2)));
  }
 }
 console.log(`PASS ${H} -> ${N}: area overlap, all source rows covered, three weights, all pixels`);
}
for(const v of [0,1,128,255])for(const N of [1,378,576]){
 const constant={width:1,height:H,pixels:new Uint8Array(H).fill(v)};
 for(const out of [Experiment004.area(constant,N),...([1,2,6].map(k=>Experiment005.three(constant,N,k)))])assert.ok(out.pixels.every(p=>p===v));
}
assert.deepEqual([...Experiment004.area(f,H).pixels],[...pixels]);
const tiny={width:1,height:1,pixels:Uint8Array.of(177)};
assert.equal(Experiment005.three(tiny,1).pixels[0],177);
assert.throws(()=>Experiment004.area(f,577));assert.throws(()=>Experiment005.three(f,378,3));
console.log('PASS constant preservation, identity area, edge clamp, invalid options');
