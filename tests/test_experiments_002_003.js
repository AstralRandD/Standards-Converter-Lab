// Independent numerical tests for nearest-neighbour and linear resampling.
const assert=require('node:assert/strict');
require('../experiments/experiment_002.js');
const W=8,H=576;
const input={width:W,height:H,pixels:Uint8Array.from({length:W*H},(_,i)=>(i*37+Math.floor(i/W)*11)%256)};
for(const N of [1,2,7,288,378,384,432,460,575,576]){
 const nn=Experiment002.nearest(input,N),li=Experiment003.linear(input,N);
 for(const r of [nn,li]){assert.equal(r.width,W);assert.equal(r.height,N);assert.equal(r.pixels.length,W*N);assert.equal(r.groups.length,N);}
 for(let j=0;j<N;j++){
  const s=(j+.5)*H/N-.5,a=Math.floor(s),b=Math.min(H-1,a+1),nearest=Math.floor((j+.5)*H/N);
  assert.deepEqual(nn.groups[j],[nearest]);assert.equal(nn.sourceRows[j],nearest);
  assert.ok(Math.abs(li.sourceRows[j]-s)<1e-10);
  assert.ok(Math.abs(li.weights[j].reduce((a,b)=>a+b,0)-1)<1e-12);
  assert.ok(li.groups[j].every(k=>k>=0&&k<H));
  for(let x=0;x<W;x++){
    assert.equal(nn.pixels[j*W+x],input.pixels[nearest*W+x]);
    // Independent floating-point reference; tolerance only for half-integer ties.
    const ref=input.pixels[a*W+x]*(1-(s-a))+input.pixels[b*W+x]*(s-a);
    assert.equal(li.pixels[j*W+x],Math.floor(ref+0.5+1e-10));
  }
 }
 console.log(`PASS ${H} -> ${N}: every pixel, address and weight checked`);
}
const stripe={width:1,height:4,pixels:Uint8Array.of(25,230,25,230)};
assert.deepEqual([...Experiment002.nearest(stripe,2).pixels],[230,230]);
assert.deepEqual([...Experiment003.linear(stripe,2).pixels],[128,128]);
const tiny={width:1,height:3,pixels:Uint8Array.of(0,100,200)};
assert.deepEqual([...Experiment003.linear(tiny,2).pixels],[25,175]);
assert.deepEqual([...Experiment002.nearest(tiny,2).pixels],[0,200]);
assert.deepEqual([...Experiment003.linear(tiny,3).pixels],[0,100,200]);
for(const fn of [Experiment002.nearest,Experiment003.linear]){
 for(const n of [0,577,1.5,NaN])assert.throws(()=>fn(input,n),RangeError);
 assert.throws(()=>fn({...input,pixels:new Uint8Array(1)},378),TypeError);
 const one={width:1,height:1,pixels:Uint8Array.of(127)};assert.deepEqual([...fn(one,1).pixels],[127]);
}
console.log('PASS ties, identity, tiny frames, half-rate aliasing and invalid inputs');
