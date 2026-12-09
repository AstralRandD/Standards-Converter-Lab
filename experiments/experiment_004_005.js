/* Area coverage (004) and phase-quantised three-tap filter (005).
   Integer weights and half-up rounding; edge extension for the FIR. */
(function(root){
 'use strict';
 function filter(input,N,method,centreWeight=2){
  const {width:W,height:H,pixels}=input;
  if(!Number.isInteger(W)||W<1||!Number.isInteger(H)||H<1||!(pixels instanceof Uint8Array)||pixels.length!==W*H)throw new TypeError('Invalid monochrome frame');
  if(!Number.isInteger(N)||N<1||N>H)throw new RangeError('Invalid output height');
  if(![1,2,6].includes(centreWeight))throw new RangeError('Invalid centre weight');
  const output=new Uint8Array(W*N),groups=[],weights=[],sourceRows=[],idealRows=[];
  for(let j=0;j<N;j++){
   const s=(j+.5)*H/N-.5;idealRows.push(s);
   const taps=new Map();let den;
   if(method==='area'){
    const lo=j*H,hi=(j+1)*H;den=H;
    for(let r=Math.floor(lo/N);r<Math.ceil(hi/N);r++){
     const overlap=Math.min(hi,(r+1)*N)-Math.max(lo,r*N);
     if(overlap>0)taps.set(r,overlap);
    }
    sourceRows.push(s);
   }else{
    const c=Math.floor((2*j+1)*H/(2*N));den=centreWeight+2;
    for(const [delta,w] of [[-1,1],[0,centreWeight],[1,1]]){
     const r=Math.max(0,Math.min(H-1,c+delta));taps.set(r,(taps.get(r)||0)+w);
    }
    sourceRows.push(c);
   }
   const g=[...taps.keys()],nums=[...taps.values()];groups.push(g);weights.push(nums.map(w=>w/den));
   for(let x=0;x<W;x++){
    let sum=0;for(let k=0;k<g.length;k++)sum+=pixels[g[k]*W+x]*nums[k];
    output[j*W+x]=Math.floor((2*sum+den)/(2*den));
   }
  }
  return {width:W,height:N,pixels:output,groups,weights,sourceRows,idealRows,method};
 }
 root.Experiment004={area:(f,n)=>filter(f,n,'area')};
 root.Experiment005={three:(f,n,c=2)=>filter(f,n,'three',c)};
})(globalThis);
