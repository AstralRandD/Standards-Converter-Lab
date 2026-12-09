/* Display helpers: translate the monochrome byte store to Canvas RGBA.
   Graphs are calculated from the actual source row index table. */
(function(root){
  'use strict';
  function render(canvas,frame){
    canvas.width=frame.width;canvas.height=frame.height;
    const ctx=canvas.getContext('2d');const image=ctx.createImageData(frame.width,frame.height);
    for(let i=0;i<frame.pixels.length;i++){
      const v=frame.pixels[i],j=i*4;
      image.data[j]=image.data[j+1]=image.data[j+2]=v;image.data[j+3]=255;
    }
    ctx.putImageData(image,0,0);
  }
  function zoom(dest,source,x,inputStart,inputCount,output,scan=false){
    const ctx=dest.getContext('2d');ctx.imageSmoothingEnabled=false;
    const left=Math.max(0,Math.min(source.width-40,x-20));
    let y=inputStart,h=inputCount;
    if(output){
      const included=output.groups.map((g,j)=>g.some(n=>n>=inputStart&&n<inputStart+inputCount)?j:-1).filter(j=>j>=0);
      y=included[0];h=included.length;
    }
    ctx.clearRect(0,0,dest.width,dest.height);
    if(h>0){
      ctx.drawImage(source,left,y,40,h,0,0,dest.width,dest.height);
      if(scan){
        // Each actual source row gets its own dark gap; no fabricated rows.
        ctx.fillStyle='#080b0b';
        for(let i=0;i<h;i++){
          const bottom=Math.round((i+1)*dest.height/h);
          const top=Math.round((i+.72)*dest.height/h);
          ctx.fillRect(0,top,dest.width,bottom-top);
        }
      }
    }
  }
  // CSS geometry is independent of the underlying frame data. In raw mode
  // both monitors use the same horizontal and vertical pixel scale as input.
  function geometry(canvas,frame,inputHeight,mode){
    const raster=canvas.parentElement;
    canvas.style.height=(mode==='raw'?100*frame.height/inputHeight:100)+'%';
    raster.classList.toggle('scan',mode==='scan');
    raster.style.setProperty('--scan-step',(100/frame.height)+'%');
    raster.style.setProperty('--scan-light',(72/frame.height)+'%');
  }
  const ns='http://www.w3.org/2000/svg';
  function add(svg,tag,attrs,txt){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;svg.appendChild(e);return e;}
  function mapping(svg,out){
    svg.replaceChildren();const groups=out.groups.filter(g=>g[0]<12).slice(0,12);
    const averaged=['average','linear','area','three'].includes(out.method),used=groups.flat();
    const x=i=>78+i*43, colour=averaged?'#bc8a38':'#54843f';
    add(svg,'text',{x:5,y:22,fill:'#253039','font-size':13},'Input');
    add(svg,'text',{x:5,y:89,fill:'#253039','font-size':13},'Output');
    groups.forEach((g,j)=>g.filter(n=>n<12).forEach(n=>add(svg,'line',{x1:x(n)+15,y1:32,x2:x(j)+15,y2:72,stroke:colour,'stroke-width':1.5})));
    function box(i,y,n,fill){add(svg,'rect',{x:x(i),y,width:30,height:28,rx:2,fill,stroke:'#493e2a'});add(svg,'text',{x:x(i)+15,y:y+19,fill:'white','text-anchor':'middle','font-size':12},n);}
    for(let i=0;i<12;i++)box(i,4,i+1,used.includes(i)?colour:'#b63c30');
    groups.forEach((g,j)=>box(j,72,j+1,colour));
  }
  function sampling(svg,out,H){
    svg.replaceChildren();const N=out.height;const x=n=>54+336*n/N;const y=n=>170-144*n/H;
    add(svg,'rect',{width:420,height:205,rx:5,fill:'#172a36'});
    for(let i=0;i<=4;i++){
      const xx=x(N*i/4),yy=y(H*i/4);
      add(svg,'line',{x1:xx,x2:xx,y1:26,y2:170,stroke:'#52616a'});
      add(svg,'line',{x1:54,x2:390,y1:yy,y2:yy,stroke:'#52616a'});
      add(svg,'text',{x:xx,y:185,fill:'#e7d7b8','text-anchor':'middle','font-size':11},Math.round(N*i/4));
      add(svg,'text',{x:47,y:yy+4,fill:'#e7d7b8','text-anchor':'end','font-size':11},Math.round(H*i/4));
    }
    add(svg,'text',{x:220,y:200,fill:'#e7d7b8','text-anchor':'middle','font-size':11},'Output row');
    add(svg,'text',{x:13,y:100,transform:'rotate(-90 13 100)',fill:'#e7d7b8','text-anchor':'middle','font-size':11},'Input row');
    if(out.idealRows)add(svg,'polyline',{points:out.idealRows.map((n,j)=>`${x(j+1)},${y(n+1)}`).join(' '),stroke:'#ffc66b','stroke-width':2.5,'stroke-dasharray':'4 3',fill:'none'});
    add(svg,'polyline',{points:out.sourceRows.map((n,j)=>`${x(j+1)},${y(n+1)}`).join(' '),stroke:'#9dd96d','stroke-width':1.7,fill:'none'});
    for(let j=0;j<N;j+=Math.max(1,Math.floor(N/8)))add(svg,'circle',{cx:x(j+1),cy:y(out.sourceRows[j]+1),r:2.7,fill:'#c6ed98'});
  }
  // Local view resolves the row-address error that is invisible at full-raster scale.
  function samplingDetail(svg,out,selected,inputRow){
    svg.replaceChildren();
    const N=out.height;
    let focus=selected;
    if(focus<0)focus=out.sourceRows.reduce((best,n,j)=>Math.abs(n-inputRow)<Math.abs(out.sourceRows[best]-inputRow)?j:best,0);
    const start=Math.max(0,Math.min(N-8,focus-3)),end=Math.min(N-1,start+7);
    const lo=Math.floor(Math.min(out.sourceRows[start],out.idealRows?.[start]??out.sourceRows[start])),hi=Math.ceil(Math.max(out.sourceRows[end],out.idealRows?.[end]??out.sourceRows[end]));
    const x=j=>54+336*(j-start)/Math.max(1,end-start),y=n=>166-132*(n-lo)/Math.max(1,hi-lo);
    add(svg,'rect',{width:420,height:205,rx:5,fill:'#172a36'});
    add(svg,'text',{x:210,y:16,fill:'#e7d7b8','text-anchor':'middle','font-size':12},'LOCAL DETAIL — individual rows');
    for(let j=start;j<=end;j++){
      add(svg,'line',{x1:x(j),x2:x(j),y1:28,y2:166,stroke:'#52616a'});
      add(svg,'text',{x:x(j),y:183,fill:'#e7d7b8','text-anchor':'middle','font-size':11},j+1);
    }
    for(let n=lo;n<=hi;n++){
      add(svg,'line',{x1:54,x2:390,y1:y(n),y2:y(n),stroke:'#52616a'});
      if((n-lo)%Math.max(1,Math.ceil((hi-lo)/10))===0)add(svg,'text',{x:47,y:y(n)+4,fill:'#e7d7b8','text-anchor':'end','font-size':10},n+1);
    }
    const rows=Array.from({length:end-start+1},(_,i)=>start+i);
    if(out.idealRows)add(svg,'polyline',{points:rows.map(j=>`${x(j)},${y(out.idealRows[j])}`).join(' '),stroke:'#ffc66b','stroke-width':2.5,'stroke-dasharray':'4 3',fill:'none'});
    add(svg,'polyline',{points:rows.map(j=>`${x(j)},${y(out.sourceRows[j])}`).join(' '),stroke:'#9dd96d','stroke-width':1.5,fill:'none'});
    rows.forEach(j=>add(svg,'circle',{cx:x(j),cy:y(out.sourceRows[j]),r:j===focus?5:3,fill:'#9dd96d',stroke:j===focus?'#fff1d5':'none'}));
    add(svg,'text',{x:220,y:200,fill:'#e7d7b8','text-anchor':'middle','font-size':11},'Output row (1-based)');
    add(svg,'text',{x:12,y:100,transform:'rotate(-90 12 100)',fill:'#e7d7b8','text-anchor':'middle','font-size':11},'Source row');
  }
  function brightness(svg,input,out,column,selected,start,count,join=false,left=null){
    svg.replaceChildren();
    const x=n=>70+546*(n-start)/(count-1), y=v=>150-125*v/255;
    add(svg,'rect',{width:640,height:195,rx:5,fill:'#172a36'});
    for(const v of [0,64,128,192,255]){
      add(svg,'line',{x1:70,x2:616,y1:y(v),y2:y(v),stroke:'#52616a'});
      add(svg,'text',{x:63,y:y(v)+4,fill:'#e7d7b8','text-anchor':'end','font-size':11},v);
    }
    for(let n=start;n<start+count;n+=3)add(svg,'text',{x:x(n),y:165,fill:'#e7d7b8','text-anchor':'middle','font-size':11},n+1);
    add(svg,'text',{x:330,y:184,fill:'#e7d7b8','text-anchor':'middle','font-size':12},'Original picture row (1-based)');
    add(svg,'line',{x1:x(selected),x2:x(selected),y1:23,y2:150,stroke:'#ddd','stroke-dasharray':'3 3'});
    add(svg,'text',{x:16,y:88,transform:'rotate(-90 16 88)',fill:'#e7d7b8','text-anchor':'middle','font-size':12},'Pixel brightness (0–255)');
    if(join){
      const orig=Array.from({length:count},(_,i)=>`${x(start+i)},${y(input.pixels[(start+i)*input.width+column])}`);
      const converted=out.sourceRows.flatMap((n,j)=>n>=start&&n<=start+count-1?[`${x(n)},${y(out.pixels[j*out.width+column])}`]:[]);
      add(svg,'polyline',{points:orig.join(' '),fill:'none',stroke:'#a3de83','stroke-width':1});
      add(svg,'polyline',{points:converted.join(' '),fill:'none',stroke:'#ffc66b','stroke-width':1,'stroke-dasharray':'4 3'});
    }
    for(let n=start;n<start+count;n++){
      const v=input.pixels[n*input.width+column];
      add(svg,'circle',{cx:x(n),cy:y(v),r:4,fill:'#a3de83'});
    }
    if(left){
      const pts=left.sourceRows.flatMap((n,j)=>n>=start&&n<=start+count-1?[`${x(n)},${y(left.pixels[j*left.width+column])}`]:[]);
      if(join)add(svg,'polyline',{points:pts.join(' '),fill:'none',stroke:'#8ad9f5','stroke-width':1});
      left.sourceRows.forEach((n,j)=>{if(n>=start&&n<=start+count-1)add(svg,'path',{d:`M ${x(n)} ${y(left.pixels[j*left.width+column])-5} l 5 5 -5 5 -5 -5 z`,fill:'none',stroke:'#8ad9f5','stroke-width':1.5});});
    }
    out.sourceRows.forEach((n,j)=>{
      if(n<start||n>start+count-1)return;
      const v=out.pixels[j*out.width+column];
      add(svg,'rect',{x:x(n)-3.5,y:y(v)-3.5,width:7,height:7,fill:'none',stroke:'#ffc66b','stroke-width':2});
    });
  }
  root.AstralDisplay={render,geometry,zoom,mapping,sampling,samplingDetail,brightness};
})(globalThis);
