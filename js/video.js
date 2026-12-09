/* Common monochrome picture functions. One byte per pixel, row-major.
   Canvas is a display adapter, not the simulation's frame store. */
(function (root) {
  'use strict';
  const WIDTH = 768, HEIGHT = 576;
  function frame(width, height) {
    return {width, height, pixels: new Uint8Array(width * height)};
  }
  function testPicture(pattern) {
    const f = frame(WIDTH, HEIGHT);
    const encoded = root.AstralPeriodScenes && root.AstralPeriodScenes[pattern];
    if (encoded) {
      const bytes=atob(encoded);
      if(bytes.length!==f.pixels.length) throw new Error('Incorrect period picture size');
      for(let i=0;i<bytes.length;i++) f.pixels[i]=bytes.charCodeAt(i);
      return f;
    }
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        let v;
        if (pattern === 'sweep') {
          // 0 to 0.5 cycles/source row; instantaneous frequency rises linearly.
          v=Math.round(127.5+127.5*Math.cos(Math.PI*y*y/(2*(HEIGHT-1))));
        } else if (pattern === 'zone') {
          // Circular chirp: radial frequency reaches 0.5 cycles/pixel at farthest corner.
          const dx=x-(WIDTH-1)/2,dy=y-(HEIGHT-1)/2,R=Math.hypot((WIDTH-1)/2,(HEIGHT-1)/2);
          v=Math.round(127.5+127.5*Math.cos(Math.PI*(dx*dx+dy*dy)/(2*R)));
        } else if (pattern === 'diagonal') {
          v = x < WIDTH/2 + (y-HEIGHT/2)*0.65 ? 208 : 22;
        } else if (pattern === 'detail') {
          const period = 1 + Math.floor(x / 128);
          v = Math.floor(y / period) % 2 ? 230 : 25;
        } else {
          // Grid, circle, grey staircase and multiburst-like horizontal bars.
          const dx=x-WIDTH/2, dy=y-HEIGHT/2;
          const radius=Math.hypot(dx,dy);
          v=(x%48===0||y%48===0)?170:97;
          if (radius < 246) {
            v=165;
            if(y>=100 && y<190) v=Math.min(7,Math.max(0,Math.floor((x-138)/61.5)))*36;
            if(y>=190 && y<220) v=Math.floor(x/24)%2?235:20;
            if(y>=320 && y<465) {
              const n=1+Math.min(5,Math.max(0,Math.floor((x-138)/82)));
              v=Math.floor((y-320)/n)%2?235:20;
            }
            // Simple transmitting mast above the caption.
            if(y>=220 && y<300) {
              const half=(y-220)*0.30;
              if(Math.abs(Math.abs(dx)-half)<1.5 || (y%10<2 && Math.abs(dx)<half)) v=25;
            }
          }
          if(Math.abs(radius-246)<1.5) v=240;
          if(radius<246 && y>=285 && y<320) v=25;
        }
        f.pixels[y*WIDTH+x]=v;
      }
    }
    // Draw lettering as an overlay, then extract it into the monochrome store.
    // The pattern itself and all resampling are performed in the byte arrays.
    if(pattern==='card') {
      const c=document.createElement('canvas'); c.width=WIDTH;c.height=40;
      const ctx=c.getContext('2d');ctx.fillStyle='#191919';ctx.fillRect(0,0,WIDTH,40);
      ctx.fillStyle='#eeeeee';ctx.textAlign='center';ctx.font='bold 25px Arial';
      ctx.fillText('ASTRAL ENGINEERING', WIDTH/2, 28);
      const rgba=ctx.getImageData(0,0,WIDTH,40).data;
      for(let y=0;y<35;y++) for(let x=0;x<WIDTH;x++) {
        if(Math.hypot(x-WIDTH/2,y+285-HEIGHT/2)<246) f.pixels[(y+285)*WIDTH+x]=rgba[(y*WIDTH+x)*4];
      }
    }
    return f;
  }
  root.AstralVideo={WIDTH,HEIGHT,frame,testPicture};
})(globalThis);
