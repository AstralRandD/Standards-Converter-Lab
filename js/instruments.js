/* Instrument navigation: independent of the picture algorithms.
   All analytical views remain in the DOM and are kept current by laboratory.js. */
(function(){
  'use strict';
  const tabs=[...document.querySelectorAll('.instrument-tabs button')];
  function select(tab,focus=false){
    for(const t of tabs){
      const active=t===tab;
      t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;
      document.getElementById(t.getAttribute('aria-controls')).hidden=!active;
    }
    const showCursor=['tab-brightness','tab-pixel','tab-magnifier'].includes(tab.id);
    document.querySelectorAll('.measurement-cursor').forEach(c=>c.hidden=!showCursor);
    if(focus)tab.focus();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',e=>{
      let n;
      if(e.key==='ArrowRight')n=(i+1)%tabs.length;
      else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;
      else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
      e.preventDefault();select(tabs[n],true);
    });
  });
  select(tabs[0]);
})();
