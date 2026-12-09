// Run: node tests/test_experiment_001.js (optional developer tool).
const assert=require('node:assert/strict');
require('../experiments/experiment_001.js');
const f={width:8,height:576,pixels:new Uint8Array(8*576)};
for(let y=0;y<f.height;y++)for(let x=0;x<f.width;x++)f.pixels[y*f.width+x]=(y*13+x*17)%256;
for(const [keep,expected] of [[1,288],[2,384],[3,432],[4,461]]){
 const r=Experiment001.discardLines(f,keep);
 assert.equal(r.height,expected);assert.equal(r.pixels.length,8*expected);
 const expectedRows=Array.from({length:576},(_,i)=>i).filter(i=>i%(keep+1)!==keep);
 assert.deepEqual(r.sourceRows,expectedRows);
 for(let j=0;j<r.height;j++)assert.deepEqual(r.pixels.subarray(j*8,(j+1)*8),f.pixels.subarray(expectedRows[j]*8,(expectedRows[j]+1)*8));
 console.log(`PASS keep ${keep}, discard 1: ${r.height} rows, all source indices and bytes correct`);
}
assert.throws(()=>Experiment001.discardLines(f,0),RangeError);
assert.throws(()=>Experiment001.discardLines({...f,pixels:new Uint8Array(1)},2),TypeError);
console.log('PASS invalid inputs rejected');
for(let keep=1;keep<=4;keep++)for(let phase=1;phase<=keep+1;phase++){
 const r=Experiment001.discardLines(f,keep,phase);
 const expected=Array.from({length:f.height},(_,i)=>i).filter(i=>i%(keep+1)!==phase-1);
 assert.deepEqual(r.sourceRows,expected);
 assert.deepEqual(r.groups,expected.map(y=>[y]));
 for(let j=0;j<r.height;j++)assert.deepEqual(r.pixels.subarray(j*8,(j+1)*8),f.pixels.subarray(expected[j]*8,(expected[j]+1)*8));
}
console.log('PASS all 14 discard phases, source groups and pixel bytes');
const a=Experiment001.averagePairs(f);assert.equal(a.height,288);
for(let j=0;j<a.height;j++)for(let x=0;x<8;x++)assert.equal(a.pixels[j*8+x],Math.round((f.pixels[(j*2)*8+x]+f.pixels[(j*2+1)*8+x])/2));
assert.deepEqual(a.groups[0],[0,1]);assert.equal(a.sourceRows[0],.5);
const stripe={width:1,height:4,pixels:Uint8Array.of(25,230,25,230)};
assert.deepEqual([...Experiment001.discardLines(stripe,1,2).pixels],[25,25]);
assert.deepEqual([...Experiment001.discardLines(stripe,1,1).pixels],[230,230]);
assert.deepEqual([...Experiment001.averagePairs(stripe).pixels],[128,128]);
assert.deepEqual([...Experiment001.averagePairs({width:1,height:3,pixels:Uint8Array.of(0,255,77)}).pixels],[128,77]);
assert.throws(()=>Experiment001.discardLines(f,1,3),RangeError);
console.log('PASS pair averaging, rounding, incomplete pair and aliasing demonstration');
