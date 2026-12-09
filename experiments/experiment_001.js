/* Experiment 001: periodic row discard and adjacent-pair averaging.
   Independent of DOM and Canvas. Source indices are zero-based internally.
   Each output row has a group of one or two original rows. */
(function(root){
  'use strict';
  function validate(input){
    const {width,height,pixels}=input;
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||!(pixels instanceof Uint8Array)||pixels.length!==width*height) throw new TypeError('Invalid monochrome frame');
  }
  function discardLines(input,keep,discardPosition=keep+1){
    validate(input);
    if(!Number.isInteger(keep)||keep<1||keep>4) throw new RangeError('Keep must be 1–4');
    if(!Number.isInteger(discardPosition)||discardPosition<1||discardPosition>keep+1) throw new RangeError('Invalid discard position');
    const {width,height,pixels}=input,sourceRows=[];
    for(let y=0;y<height;y++) if(y%(keep+1)!==discardPosition-1) sourceRows.push(y);
    const output=new Uint8Array(width*sourceRows.length);
    sourceRows.forEach((y,j)=>output.set(pixels.subarray(y*width,(y+1)*width),j*width));
    return {width,height:sourceRows.length,pixels:output,sourceRows,groups:sourceRows.map(y=>[y]),method:'discard'};
  }
  function averagePairs(input){
    validate(input);
    const {width,height,pixels}=input, N=Math.ceil(height/2);
    const output=new Uint8Array(width*N), groups=[],sourceRows=[];
    for(let j=0;j<N;j++){
      const a=j*2,b=a+1<height?a+1:a;
      groups.push(a===b?[a]:[a,b]);sourceRows.push((a+b)/2);
      // Round the 8-bit result to nearest integer (half upwards).
      for(let x=0;x<width;x++) output[j*width+x]=Math.round((pixels[a*width+x]+pixels[b*width+x])/2);
    }
    return {width,height:N,pixels:output,sourceRows,groups,method:'average'};
  }
  root.Experiment001={discardLines,averagePairs};
})(globalThis);
