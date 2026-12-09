/* V07: coordinate front-panel controls and numerical pixel inspection. */
(function(){
  'use strict';
  const q=s=>document.querySelector(s),V=AstralVideo,D=AstralDisplay;
  const inputScreen=q('#input-screen'),outputScreen=q('#output-screen');
  let input,out,left,experiment=1, selectedOutput=null,selectedLeft=null;
  const originalTheory=q('#theory-copy').innerHTML;
  const names=['Original','Line discarding','Nearest-neighbour','Two-line interpolation','Area averaging','Three-line filter'];
  const keep=()=>Number(q('input[name=ratio]:checked').value);
  function phaseOptions(){
    const n=keep()+1,sel=q('#phase');sel.replaceChildren();
    for(let i=1;i<=n;i++){
      const opt=document.createElement('option');opt.value=i;
      opt.textContent=n===2?(i===1?'Discard odd rows (retain even)':'Discard even rows (retain odd)'):`Discard row ${i} of ${n}`;
      sel.appendChild(opt);
    }
    sel.value=n;
  }
  function coordinate(id,max){
    const el=q(id),n=Math.round(Number(el.value));
    return Math.max(1,Math.min(max,Number.isFinite(n)?n:1))-1;
  }
  function inspect(){
    const x=coordinate('#pixel-x',input.width),y=coordinate('#pixel-y',input.height);
    const j=selectedOutput!==null&&out.groups[selectedOutput]?.includes(y)?selectedOutput:out.groups.findIndex(g=>g.includes(y));
    q('#pixel-out-y').max=out.height;q('#pixel-out-y').value=j<0?'':j+1;
    D.samplingDetail(q('#sampling-detail'),out,j,y);
    const v=input.pixels[y*input.width+x];
    const start=Math.max(0,Math.min(input.height-24,y-12));
    q('#pixel-values').textContent=`Input (${x+1}, ${y+1}) = ${v}`+(j<0?' · Discarded':` · Output (${x+1}, ${j+1}) = ${out.pixels[j*out.width+x]}`);
    if(j<0) q('#pixel-contribution').textContent='This original row contributes to no output row.';
    else {
      const g=out.groups[j],vals=g.map(n=>input.pixels[n*input.width+x]);
      if(['linear','area','three'].includes(out.method)){const w=out.weights[j];q('#pixel-contribution').textContent=`Source rows ${g.map(n=>n+1).join(', ')}: `+vals.map((v,k)=>`${v} × ${w[k].toFixed(4)}`).join(' + ')+` → ${out.pixels[j*out.width+x]} (rounded; weights shown approximately).`; }
      else if(out.method==='nearest')q('#pixel-contribution').textContent=`Ideal source row ${(out.idealRows[j]+1).toFixed(4)} → nearest row ${g[0]+1}. Brightness ${vals[0]} copied unchanged.`;
      else q('#pixel-contribution').textContent=g.length===2?`Rows ${g[0]+1} and ${g[1]+1}: (${vals[0]} + ${vals[1]}) / 2 = ${(vals[0]+vals[1])/2}; rounded to ${out.pixels[j*out.width+x]}.`:'Original row copied without changing the brightness code.';
    }
    const scan=q('#display-mode').value==='scan';
    D.zoom(q('#zoom-input'),inputScreen,x,start,24,left===input?null:left,scan);
    D.zoom(q('#zoom-output'),outputScreen,x,start,24,out,scan);
    D.brightness(q('#brightness-plot'),input,out,x,y,start,24,q('#join-points').checked,left===input?null:left);
    q('#brightness-coord').textContent=`Column ${x+1} · Source row ${y+1}`;
    // Cursor coordinates are derived from the actual raster, including raw-mode margins.
    const mode=q('#display-mode').value;
    function cursor(id, frame, row, missing){
      const c=q(id), height=mode==='raw'?frame.height/input.height:1;
      c.style.setProperty('--cursor-x',100*(x+.5)/frame.width+'%');
      c.style.setProperty('--cursor-y',100*((1-height)/2+height*(row+.5)/frame.height)+'%');
      c.classList.toggle('missing-row',missing);
    }
    const lj=left===input?y:selectedLeft!==null&&left.groups[selectedLeft]?.includes(y)?selectedLeft:left.groups.findIndex(g=>g.includes(y));
    cursor('#input-cursor',left,lj<0?0:lj,lj<0);
    if(left!==input)q('#pixel-values').textContent+=lj<0?' · Left: no contribution':` · Left (${x+1}, ${lj+1}) = ${left.pixels[lj*left.width+x]}`;
    cursor('#output-cursor',out,j<0?0:j,j<0);
  }
  function displayGeometry(){
    const mode=q('#display-mode').value;
    D.geometry(inputScreen,left,input.height,mode);
    D.geometry(outputScreen,out,input.height,mode);
    q('#left-aspect').textContent=`${left.height} rows`;
    const card=q('#pattern').value==='card';
    q('#show-reference').disabled=!card;
    q('#reference-circle').toggleAttribute('hidden',!card||!q('#show-reference').checked);
    q('#output-aspect').textContent=mode==='raw'?`Raw · ${(out.width/out.height).toFixed(2)}:1`:'4:3';
    q('#geometry-note').textContent=mode==='raw'?`Equal pixel scale: picture height ${(100*out.height/input.height).toFixed(1)}% of original. Black margins are not stored rows.`:mode==='scan'?'Full 4:3 raster with a dark gap per row. Main screen may be too small to resolve gaps; use magnified view.':'Full 4:3 raster: fewer rows cover the same height. No extra picture information is created.';
    inspect();
  }
  function make(n){
    const N=Number(q('#target-rows').value);
    return n===0?input:n===1?(q('#average').checked?Experiment001.averagePairs(input):Experiment001.discardLines(input,keep(),Number(q('#phase').value))):n===2?Experiment002.nearest(input,N):n===3?Experiment003.linear(input,N):n===4?Experiment004.area(input,N):Experiment005.three(input,N,Number(q('#centre-weight').value));
  }
  function fpga(){
    const fps=Number(q('#fps').value),taps=out.groups.reduce((a,g)=>a+g.length,0),max=Math.max(...out.groups.map(g=>g.length));
    const samples=out.width*out.height*fps,read=out.width*taps*fps,distinct=new Set(out.groups.flat()).size;
    const mb=n=>(n/1e6).toFixed(3)+' MB/s';
    const weighted=['linear','area','three'].includes(out.method);
    const rows=[['Output pixel rate',mb(samples).replace('MB/s','Mpixel/s')],['Source rows per output',`${(taps/out.height).toFixed(2)} mean · ${max} max`],['Uncached source reads',mb(read)],['Distinct source rows / frame',String(distinct)],['Read once per used row',mb(out.width*distinct*fps)],['Illustrative tap buffer',`${max*out.width} bytes (${max} × ${out.width})`],['Generic arithmetic / pixel',weighted?`≤${max} weight products, ${max-1} adds`:out.method==='average'?'1 add + rounded shift':'Copy only']];
    q('#fpga-values').innerHTML=rows.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
    q('#fpga-notes').innerHTML=`<p><strong>${names[experiment]} · ${fps} frames/s</strong></p><p>8-bit monochrome, active pixels only. Read estimates count logical taps without reuse, or each distinct source row once with ideal reuse; neither is a measured bus rate. Buffer estimate is a simple tap window, not total memory.</p><p>Relative complexity: ${weighted?'weighted arithmetic and coefficient generation':out.method==='average'?'simple average':'row selection only'}. Constant weights may use shifts/adds. No writes, blanking, DDR overhead or FPGA synthesis included.</p>`;
  }
  function convert(){
    const k=keep(),phase=Number(q('#phase').value),avg=q('#average').checked;
    q('#ratios').disabled=avg;q('#phase').disabled=avg;
    q('#sampling-caption').textContent=experiment===1?'Full raster and local detail · Green = source positions · Click a monitor or use Pixel Inspector to move.':'Full raster and local detail · Green = actual source position; amber dashes = ideal (coincident for linear).';
    selectedOutput=null;selectedLeft=null;const N=Number(q('#target-rows').value);
    out=make(experiment);left=make(Number(q('#left-method').value));D.render(inputScreen,left);
    q('#left-aspect').title='Comparison uses shared target height, filter weights and last Experiment 001 discard settings.';
    q('#right-heading').textContent=`Output — ${names[experiment]}`;q('#zoom-left-label').textContent=names[Number(q('#left-method').value)];q('#zoom-right-label').textContent=names[experiment];
    q('#weights-control').hidden=experiment!==5&&q('#left-method').value!=='5';
    q('#resample-controls').hidden=experiment===1&&Number(q('#left-method').value)<2;
    if(experiment===1)q('#resample-note').textContent='Left comparison uses this target.';
    q('#brightness-explanation').textContent='Green dots: original codes. Amber squares: right conversion. Blue diamonds: left conversion (if selected). Positions refer to source rows.';
    q('#sampling-caption').textContent='Right monitor only · Green = sampling centre; amber dashes = ideal centre where available.';
    fpga();
    const err=out.height-378;
    D.render(outputScreen,out);
    q('#output-rows').textContent=out.height;
    q('#stored-size').textContent=`${out.width} × ${out.height}`;
    q('#row-error').textContent=(err>0?'+':'')+err+' rows';
    document.querySelectorAll('#ratios label').forEach(l=>l.classList.toggle('chosen',l.querySelector('input').checked&&!avg));
    D.mapping(q('#mapping'),out);D.sampling(q('#sampling'),out,input.height);
    let notes=[avg?'Average each adjacent pair with equal weights; round to an 8-bit brightness code.':`Discard position ${phase} in each group of ${k+1} rows; copy the others.`,`${input.height} input rows become ${out.height} output rows (${Math.abs(err)} ${err>=0?'above':'below'} our target).`,avg?'Fine alternating detail becomes a uniform intermediate brightness. Averaging reduces some aliasing, but is not a complete anti-alias filter.':'Changing discard phase may change apparent brightness or detail. Uneven sampling can cause aliasing.','378 is our illustrative active-picture target, not the complete 405-line raster.'];
    if(experiment!==1)notes=[`${input.height} → ${out.height} rows; horizontal width unchanged (${out.width}).`,experiment===2?'Copy the nearest original row to each equally spaced output pixel centre. No new brightness values are calculated.':'Calculate the weighted mean of the two rows surrounding each output pixel centre; round to nearest code.',experiment===2?'Exact output height does not eliminate aliasing. Inspect fine detail or a diagonal edge.':'Linear interpolation may soften edges and reduce some aliasing, but is not a full anti-alias filter.', '378 is an illustrative active-picture target; interlace and sync are not modelled.'];
    if(experiment===4)notes=[`${input.height} → ${out.height} rows; every source row contributes.`, 'Each output averages the overlap of its row footprint with the original rows.', 'Area averaging suppresses some aliasing; fine detail may soften.', '378 is an illustrative active-picture target.'];
    if(experiment===5)notes=[`${input.height} → ${out.height} rows.`, `Nearest-centred three-tap filter: 1 : ${q('#centre-weight').value} : 1.`, 'Change weights to compare smoothing and retained detail; edges repeat the nearest valid row.', 'Phase-quantised filter, not a full fractional three-tap interpolator.'];
    const list=q('#observations');list.replaceChildren();notes.forEach(n=>{const li=document.createElement('li');li.textContent=n;list.appendChild(li);});
    displayGeometry();
  }
  function newPicture(){input=V.testPicture(q('#pattern').value);D.render(inputScreen,input);convert();}
  q('#ratios').addEventListener('change',()=>{phaseOptions();convert();});
  q('#phase').addEventListener('change',convert);q('#average').addEventListener('change',convert);
  q('#pattern').addEventListener('change',newPicture);
  q('#display-mode').addEventListener('change',displayGeometry);
  q('#show-reference').addEventListener('change',displayGeometry);
  for(const [id,max] of [['#pixel-x',V.WIDTH],['#pixel-y',V.HEIGHT]]){
    q(id).addEventListener('input',()=>{if(id==='#pixel-y'){selectedOutput=null;selectedLeft=null;}inspect();});q(id).addEventListener('change',()=>{q(id).value=coordinate(id,max)+1;inspect();});
  }
  q('#pixel-out-y').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}});
  q('#pixel-out-y').addEventListener('change',()=>{if(!q('#pixel-out-y').value.trim()){selectedOutput=null;inspect();return;}const j=coordinate('#pixel-out-y',out.height);selectedOutput=j;selectedLeft=null;q('#pixel-y').value=out.groups[j][0]+1;inspect();});
  for(const [canvas,isOutput] of [[inputScreen,false],[outputScreen,true]]){
    canvas.addEventListener('click',e=>{
      const r=canvas.getBoundingClientRect();
      const x=Math.max(0,Math.min(canvas.width-1,Math.floor((e.clientX-r.left)/r.width*canvas.width)));
      const y=Math.max(0,Math.min(canvas.height-1,Math.floor((e.clientY-r.top)/r.height*canvas.height)));
      selectedOutput=isOutput?y:null;selectedLeft=!isOutput&&left!==input?y:null;q('#pixel-x').value=x+1;q('#pixel-y').value=(isOutput?out.groups[y][0]:left===input?y:left.groups[y][0])+1;inspect();
    });
  }
  q('#join-points').addEventListener('change',inspect);
  function chooseExperiment(n){
    experiment=n;
    const names=['','Standards Conversion by Line Discarding','Nearest-Neighbour Scaling','Two-Line Linear Interpolation','Area Averaging','Three-Line Weighted Filtering'];
    q('#experiment-number').textContent=`Experiment 00${n}`;q('#experiment-heading').textContent=names[n];
    document.querySelectorAll('[data-experiment]').forEach(b=>{const active=Number(b.dataset.experiment)===n;b.parentElement.classList.toggle('selected',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    q('#discard-controls').hidden=n!==1;q('#resample-controls').hidden=n===1;
    q('#resample-note').textContent=n===4?'Average source-row overlap.':n===5?'Filter around nearest source row.':n===2?'Select the closest original row. No arithmetic on pixel values.':'Blend adjacent original rows in proportion to distance.';
    q('#theory-title').textContent=`Experiment 00${n} — Theory and procedure`;
    q('#theory-copy').innerHTML=n===1?originalTheory:n===2?'<p><strong>Objective.</strong> Obtain the exact number of output rows by centre-aligned nearest-neighbour sampling. For zero-based output row j, source coordinate s = (j + ½) × H/N − ½; copy row floor(s + ½). H = input height; N = output height. Halfway ties select the larger index.</p><p><strong>Try it.</strong> Select 378 rows. Compare Experiment 001 (384 rows) with this result. Inspect a diagonal edge and fine detail. Set 288 rows and compare with each half-rate discard phase. The amber dashed sampling trace denotes the ideal positions; green shows actual positions.</p><p><strong>Limitations.</strong> No anti-alias filtering or horizontal resampling. Active-picture frame model only.</p>':'<p><strong>Objective.</strong> Interpolate vertically between two adjacent rows. For output j, s = (j + ½) × H/N − ½; a = floor(s), t = s − a. Output = round((1 − t) × A + t × B), where A and B are the codes from rows a and a+1. At an exact row, copy it.</p><p><strong>Try it.</strong> Set 288 rows and select Fine Horizontal Detail: the first band becomes mid-grey (128). Compare Experiment 002 at the same height. Set 378 rows, open Pixel Inspector, and click the output picture to see the actual contributing codes and weights.</p><p><strong>Limitations.</strong> Two-row interpolation is not a full downsampling anti-alias filter. Horizontal scaling and interlace remain outside this model.</p>';
    if(n===4)q('#theory-copy').innerHTML='<p><strong>Area averaging.</strong> Output j covers [jH/N, (j+1)H/N) in source row-edge coordinates. Weight each input row by its overlap divided by H/N. Sum the weighted codes and round once. All original rows contribute.</p><p><strong>Try it.</strong> Compare the frequency sweep at 288 and 378 rows against nearest-neighbour. Area averaging is a box filter, not an ideal low-pass filter.</p><p>Vertical frame model only; no interlace or CRT simulation.</p>';
    if(n===5)q('#theory-copy').innerHTML='<p><strong>Three-line experiment.</strong> Select the nearest source row c to the ideal output centre. Combine rows c−1, c, c+1 with weights 1, k, 1 divided by k+2. Clamp at edges. Round once.</p><p><strong>Try it.</strong> Compare k = 1, 2 and 6 on the newspaper or zone plate. Smaller k smooths more. At unchanged height this still filters the picture.</p><p>Fixed symmetric filter at integer centres; not fractional-position interpolation or ideal anti-aliasing.</p>';
    q('#brightness-explanation').textContent=n===1?'In discard mode, missing squares indicate discarded rows. Averaged samples sit between their source rows.':n===2?'Nearest-neighbour squares lie on copied original rows. Gaps show unused rows.':'Amber squares show the right output at its sampling centre. Blue diamonds (if selected) show the left conversion; green dots are always original codes.';
    q('#pixel-explanation').textContent=n===1?'If the source row has been discarded, no corresponding output sample exists. If averaged, the output is the rounded mean.':n===2?'The ideal source coordinate and the selected integer row are shown. Unused source rows have no output sample.':'Click the output monitor to inspect a specific output row. A source row may contribute to multiple outputs; input selection shows the first matching output.';
    convert();
  }
  document.querySelectorAll('[data-experiment]').forEach(b=>b.addEventListener('click',()=>chooseExperiment(Number(b.dataset.experiment))));
  q('#target-rows').addEventListener('change',convert);q('#left-method').addEventListener('change',convert);q('#centre-weight').addEventListener('change',convert);q('#fps').addEventListener('change',fpga);
  phaseOptions();newPicture();
})();
