/* Keep the document's native scrolling. Only settle at rest, and only near a section. */
(() => {
  'use strict';
  window.setupNavigation=(motion,showArea,point)=>{
    const $=s=>document.querySelector(s);
    const anchors=['lineup','site','schedule'].map(id=>$('#'+id));
    const links=[...document.querySelectorAll('.topbar a[href^="#"]')];
    const header=$('.topbar'),tickets=$('#tickets'),coord=$('.coordinates'),copy=$('.copy');
    const locate=$('.locator');
    const here=()=>window.scrollY;
    const position=el=>Math.round(el.getBoundingClientRect().top-header.getBoundingClientRect().bottom);
    const prefersNativeEnd='onscrollend' in document;
    let frame=0, idle=0, touching=false, pressed=false, previous=here(), travelled=false;
    let aiming=null, signal=false, flashTimer=0, hintTimer=0, lastID=null;
    let focusTarget=null;
    function flash(){
      signal=false;
      coord.classList.remove('highlight');
      void coord.offsetWidth;
      coord.classList.add('highlight');
      clearTimeout(flashTimer);
      flashTimer=setTimeout(()=>coord.classList.remove('highlight'),1560);
    }
    function paint(){
      const bar=header.getBoundingClientRect().bottom;
      const readLine=bar+Math.min(110,(innerHeight-bar)*.17);
      let active='';
      for(const el of anchors)if(el.getBoundingClientRect().top<=readLine)active=el.id;
      if(tickets.getBoundingClientRect().top<=readLine ||
        here()+innerHeight>=document.documentElement.scrollHeight-2)active='tickets';
      if(active!==lastID){
        for(const a of links){
          if(a.hash==='#'+active&&active)a.setAttribute('aria-current','location');
          else a.removeAttribute('aria-current');
        }
        lastID=active;
      }
      if(aiming&&Math.abs(position(aiming))<=1){
        aiming=null;
        if(signal)flash();
        if(focusTarget){focusTarget.focus({preventScroll:true});focusTarget=null}
      }
    }

    function cancel(){
      if(frame){cancelAnimationFrame(frame);frame=0;previous=here()}
      clearTimeout(idle);
      aiming=null;signal=false;focusTarget=null;
    }
    const passive={passive:true};
    addEventListener('wheel',cancel,passive);
    addEventListener('touchstart',()=>{touching=true;cancel()},passive);
    addEventListener('pointerdown',()=>{pressed=true;cancel()},passive);
    addEventListener('pointerup',releasePointer,passive);
    addEventListener('pointercancel',releasePointer,passive);
    addEventListener('touchend',releaseTouch,passive);
    addEventListener('touchcancel',releaseTouch,passive);
    addEventListener('keydown',e=>{
      if(['PageUp','PageDown','ArrowDown','ArrowUp','Home','End',' ','Tab','Escape'].includes(e.key))cancel();
    });
    let oldWidth=innerWidth;
    addEventListener('resize',()=>{if(innerWidth!==oldWidth){oldWidth=innerWidth;cancel()}},passive);
    motion.addEventListener('change',cancel);
    function releasePointer(){pressed=false;if(!prefersNativeEnd&&travelled)defer()}
    function releaseTouch(e){touching=!!e.touches.length;if(!prefersNativeEnd&&travelled)defer()}
    function defer(){clearTimeout(idle);idle=setTimeout(settle,175)}

    function settle(){
      clearTimeout(idle);
      if(frame||pressed||touching||!travelled)return;
      travelled=false;
      const at=here(), from=previous;
      previous=at;
      if(motion.matches||aiming||$('dialog[open]')||at<2||
        at+innerHeight>=document.documentElement.scrollHeight-2)return;
      const radius=Math.min(66,Math.max(36,innerHeight*.068));
      let delta=Infinity;
      for(const el of anchors){
        const d=position(el);
        if(Math.abs(d)<Math.abs(delta))delta=d;
      }
      // A small step away from an aligned heading must still leave the section.
      if(Math.abs(delta)>radius||Math.abs(delta)<1.5||Math.abs(at+delta-from)<Math.abs(delta)+1)return;
      const length=255+50*Math.abs(delta)/radius;
      const begin=performance.now();
      const tick=now=>{
        const t=Math.min(1,Math.max(0,(now-begin)/length));
        window.scrollTo({top:at+delta*(1-(1-t)**3),behavior:'instant'});
        if(t<1)frame=requestAnimationFrame(tick);
        else {frame=0;previous=here();travelled=false}
      };
      frame=requestAnimationFrame(tick);
    }
    addEventListener('scroll',()=>{
      if(frame)return;
      travelled=true;
      if(!prefersNativeEnd)defer();
    },passive);
    if(prefersNativeEnd)document.addEventListener('scrollend',settle,passive);

    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]');
      if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      cancel();
      const target=anchors.find(el=>a.hash==='#'+el.id);
      if(!target)return;
      aiming=target;
      if(a===locate||a.hasAttribute('data-map-link')){
        showArea();
        signal=true;
        focusTarget=coord;
      }
      // Native anchors and keyboard focus use the root scroll-padding exactly once.
      requestAnimationFrame(paint);
    });
    const report=ok=>{
      clearTimeout(hintTimer);
      copy.querySelector('span').textContent=ok?'Copied':'Select';
      $('#copy-state').textContent=ok?'Coordinates copied to clipboard.':'Coordinates selected. Use the copy command on your device.';
      hintTimer=setTimeout(()=>{copy.querySelector('span').textContent='Copy';$('#copy-state').textContent=''},2100);
    };
    copy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(point);report(true)}
      catch{
        const sel=getSelection(),range=document.createRange();
        range.selectNodeContents($('#point'));sel.removeAllRanges();sel.addRange(range);
        let ok=false;
        try{ok=document.execCommand('copy')}catch{}
        if(ok)sel.removeAllRanges();
        report(ok);
      }
    });
    return {paint};
  };
})();
