/* Experiments 002/003: centre-aligned vertical resampling.
   Zero-based indices; exact integer numerator/denominator for addressing
   and interpolation. No browser canvas interpolation is used. */
(function(root){
  'use strict';
  function resample(input,N,method){
    const {width,height:H,pixels}=input;
    if(!Number.isSafeInteger(width)||!Number.isSafeInteger(H)||width<1||H<1||!(pixels instanceof Uint8Array)||pixels.length!==width*H)throw new TypeError('Invalid monochrome frame');
    if(!Number.isInteger(N)||N<1||N>H)throw new RangeError('Target must be 1 to input height');
    if(!['nearest','linear'].includes(method))throw new RangeError('Unknown method');
    const output=new Uint8Array(width*N),groups=[],sourceRows=[],idealRows=[],weights=[];
    const den=2*N;
    for(let j=0;j<N;j++){
      const num=(2*j+1)*H-N, ideal=num/den;
      idealRows.push(ideal);
      if(method==='nearest'){
        const a=Math.floor((num+N)/den); // ties select larger row index
        groups.push([a]);weights.push([1]);sourceRows.push(a);
        output.set(pixels.subarray(a*width,(a+1)*width),j*width);
      }else{
        const a=Math.floor(num/den), rem=num-a*den,b=Math.min(H-1,a+1);
        groups.push(rem===0||a===b?[a]:[a,b]);weights.push(rem===0||a===b?[1]:[(den-rem)/den,rem/den]);sourceRows.push(ideal);
        for(let x=0;x<width;x++)output[j*width+x]=Math.floor((pixels[a*width+x]*(den-rem)+pixels[b*width+x]*rem+N)/den);
      }
    }
    return {width,height:N,pixels:output,groups,sourceRows,idealRows,weights,method};
  }
  root.Experiment002={nearest:(input,N)=>resample(input,N,'nearest')};
  root.Experiment003={linear:(input,N)=>resample(input,N,'linear')};
})(globalThis);
