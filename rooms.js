(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const all = (s, root=document) => Array.from(root.querySelectorAll(s));
  const add = (tag, parent, text) => {
    const n=document.createElement(tag);
    n.textContent=text;
    parent.append(n);
    return n;
  };
  const event=window.FESTIVAL;
  const [short,subtitle]=event.name.split('//').map(x=>x.trim());
  const date=new Date(event.date+'T12:00:00Z');
  const dateText=[date.getUTCFullYear(),date.toLocaleString('en-US',{month:'short',timeZone:'UTC'}).toUpperCase(),date.getUTCDate()].join(' ');
  const data={...event,...event.tickets,short,subtitle,date:dateText,code:event.designation.split(' ').slice(-2).join(' '),pair:event.latitude+' / '+event.longitude};
  const compact=matchMedia('(max-width:810px),(max-aspect-ratio:10/11)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const rooms=all('.room'),loft=$('#loft'),base=$('#block'),light=$('#light');
  const faces=new Map();
  const panels=$('#panels'),media=$('#media'),viewer=$('#viewer');
  let current='', lines=[], view='structure';
  document.title=event.name+' — '+data.date;
  all('[data-f]').forEach(el=>el.textContent=data[el.dataset.f]);
  all('time').forEach(el=>el.dateTime=event.date);
  const words=subtitle.split(' ');
  $('h1').setAttribute('aria-label',event.name);
  $('h1 span').textContent=words.shift();
  $('h1 span:last-child').textContent=words.join(' ');
  for(const band of event.lineup)add('li',$('.bands'),band);
  $('#summary').textContent=event.lineup.join('  /  ');
  for(const text of event.story)add('p',$('#story'),text);
  for(const item of [...event.schedule,{title:'Tickets',text:data.status},{title:'Admission',text:data.admission}]){
    const row=add('div',$('#schedule'),'');
    add('dt',row,item.title);add('dd',row,item.text);
  }
  if(data.salesUrl){$('#outlet').href=data.salesUrl;$('#outlet').hidden=false}

  // Use the same SVG geometry for the base and the brighter exposure.
  // A second set of recessed beams is only visible through the soft aperture.
  function internalFrame(svg,p) {
    const el=(name,params,parent=svg) => {
      const n=document.createElementNS('http://www.w3.org/2000/svg',name);
      for(const [k,v] of Object.entries(params))n.setAttribute(k,v);
      parent.append(n);return n;
    };
    const detail=el('g',{class:'inside-detail'});
    svg.prepend(detail);
    const {x,y,w,d,a,b,row,rows,step,floors}=p;
    // Project the illuminated concrete faces along the same axes as the text beams.
    const polygon=(points,strength)=>el('polygon',{points:points.map(pt=>pt.join(',')).join(' '),fill:'#e3e3d5','fill-opacity':strength},detail);
    const at=(u,v,z=0)=>[x-u+v,y-a*u-b*v+z];
    polygon([at(w,0),at(w,d),at(0,d),at(0,0)],.087);
    for(let i=0;i<floors;i++){
      const base=i*step, cap=base+rows*row;
      polygon([at(w,0,base),at(0,0,base),at(0,0,cap),at(w,0,cap)],.093);
      polygon([at(0,0,base),at(0,d*.87,base),at(0,d*.87,cap),at(0,0,cap)],.065);
      for(const [j,fraction] of p.front.entries()){
        if(i===1 && j===(compact.matches?1:2))continue;
        const u=w*fraction, end=base+step;
        polygon([at(u,0,cap),at(u,13,cap),at(u,13,end),at(u,0,end)],.155);
      }
    }
    const recess=compact.matches?27:43;
    const code=[data.latitude,data.longitude,data.venue,data.designation,short];
    for(let f=0;f<floors;f++){
      const Y=y+step*f+row*rows;
      // A thin lit underside follows each face, never the rectangular image boundary.
      for(const [dx,slope] of [[-w,a],[d*.87,-b]]){
        const q=dx<0?1:-1;
        const start=x+dx, end=x+q*recess*.08;
        const y1=Y+dx*slope, y2=Y+(end-x)*slope;
        const drop=(compact.matches?8:12);
        el('path',{d:'M'+start+' '+y1+' L'+end+' '+y2+' l'+(q*drop)+' '+drop+' L'+(start+q*drop)+' '+(y1+drop)+'Z',fill:'#c2cf9c','fill-opacity':'.11'},detail);
        const left=Math.min(start,end)+10,len=Math.abs(dx)*.86;
        const txt=el('text',{transform:'matrix(1 '+slope+' 0 1 '+left+' '+(Y+(left-x)*slope+row*.73)+')','font-size':row*.62,style:'fill:#abc27b',textLength:len,lengthAdjust:'spacingAndGlyphs'},detail);
        txt.textContent=(code[f%5]+' // '+code[(f+1)%5]+' // ').repeat(4).slice(0,Math.floor(len/(row*.39)));
      }
    }
  }
  function build(){
    lines=[];
    base.replaceChildren();
    const svg=window.makeStructure(base,data,compact.matches?'mobile':'desktop',item=>lines.push(item));
    const p=lines[0].p;
    const bright=svg.cloneNode(true);
    internalFrame(bright,p);light.replaceChildren(bright);
    // Face, level and endpoints along the facade. All dimensions follow the selected frame.
    const bays=compact.matches ? [[1,0,.274,.674],[-1,1,.16,.91],[1,2,.306,.936]]
      : [[1,0,.246,.536],[-1,1,.265,.783],[1,3,.512,.965]];
    rooms.forEach((button,i)=>{
      const [front,f,lo,hi]=bays[i];
      const slope=front===1?p.a:-p.b;
      const x=p.x+(front===1?-p.w*hi:p.d*lo);
      const width=(hi-lo)*(front===1?p.w:p.d);
      const inset=compact.matches?2:4;
      const y=p.y+f*p.step+p.rows*p.row+(x+width*.5-p.x)*slope+inset;
      const height=p.step-p.rows*p.row-2*inset;
      button.dataset.floor=f;
      Object.assign(button.style,{left:100*x/p.view[2]+'%',top:100*y/p.view[3]+'%',width:100*width/p.view[2]+'%',height:100*height/p.view[3]+'%'});
      button.style.setProperty('--angle',Math.atan(slope)+'rad');
      // A visual face only. The button remains the sole focus / pointer target.
      const face=add('span',light,button.textContent);
      face.className='room';
      face.dataset.room=button.dataset.room;
      face.style.cssText=button.style.cssText;
      faces.set(button,face);
    });
    markSelection();
  }
  function markSelection(){
    const room=rooms.find(b=>b.dataset.room===current),floor=room?+room.dataset.floor:-9;
    loft.classList.toggle('inspecting',!!room);
    for(const b of rooms){
      b.setAttribute('aria-pressed',String(b===room));
      faces.get(b).classList.toggle('chosen',b===room);
    }
    for(const n of lines)n.el.classList.toggle('current',n.floor===floor||(!n.post&&n.floor===floor+1));
  }

  // Illumination changes only the exposure of the frame and signs, never the open panel or hit areas.
  let frame=0, fading=0, position=[50,50], target=[50,50];
  function illuminate(x,y){
    light.style.setProperty('--x',x+'%');light.style.setProperty('--y',y+'%');
  }
  function follow(){
    frame=0;
    position=position.map((x,i)=>x+(target[i]-x)*.48);
    if(Math.hypot(position[0]-target[0],position[1]-target[1])>.12)frame=requestAnimationFrame(follow);
    else position=target.slice();
    illuminate(...position);
  }
  function off(){
    clearTimeout(fading);cancelAnimationFrame(frame);frame=0;
    loft.classList.remove('lit');
  }
  function beam(x,y,brief=false){
    if(reduce.matches)return;
    const r=loft.getBoundingClientRect();
    target=[(x-r.left)/r.width*100,(y-r.top)/r.height*100];
    clearTimeout(fading);
    if(brief||!loft.classList.contains('lit')){
      position=target.slice();illuminate(...position);
    }
    loft.classList.add('lit');
    if(!frame)frame=requestAnimationFrame(follow);
    if(brief)fading=setTimeout(off,760);
  }
  function onRoom(b,brief){
    const r=b.getBoundingClientRect();
    beam(r.left+r.width/2,r.top+r.height/2,brief);
  }
  loft.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')beam(e.clientX,e.clientY)});
  loft.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')off()});
  loft.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')beam(e.clientX,e.clientY,true)});
  loft.addEventListener('pointercancel',off);
  window.addEventListener('blur',off);
  // Keep the underlying exposure still when a dialog opens.
  for(const d of all('dialog'))d.addEventListener('beforetoggle',e=>{if(e.newState==='open')off()});
  reduce.addEventListener('change',off);
  for(const room of rooms){
    room.addEventListener('focus',()=>{if(room.matches(':focus-visible'))onRoom(room,false)});
    room.addEventListener('blur',()=>{if(!loft.matches(':hover'))off()});
    room.addEventListener('click',e=>{
      select(room.dataset.room,{origin:'room',keyboard:e.detail===0});
      if(e.pointerType==='touch'||matchMedia('(hover:none)').matches)onRoom(room,true);
    });
  }

  // Derive the fictional project point from the actual DMS coordinates in the supplied map.
  const {area,structure}=event.media;
  $('#concrete').alt=structure.alt;
  $('#seoul').alt=area.alt;
  const decimal=s=>{
    const m=s.trim().match(/^(\d+)°(\d+)′([\d.]+)″([NSEW])$/);
    return m?(+m[1]+m[2]/60+m[3]/3600)*(/[SW]/.test(m[4])?-1:1):NaN;
  };
  const {zoom,column,row,extent,viewBox:[vx,vy,vw,vh]}=area.projection;
  const lon=decimal(event.longitude),lat=decimal(event.latitude),n=2**zoom;
  const u=(extent*(n*(lon+180)/360-column)-vx)/vw;
  const v=(extent*(n*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2-row)-vy)/vh;
  if(u>=0&&u<=1&&v>=0&&v<=1){
    $('.marker').style.left=u*100+'%';$('.marker').style.top=v*100+'%';
  }else{$('.marker').hidden=true;area.caption='The project coordinates are outside this map.'}

  function switchView(next){
    view=next;
    const map=view==='area';
    all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    $('#concrete').hidden=map;$('.map').hidden=!map;
    $('#enlarge').setAttribute('aria-label',map?'Enlarge area map':'Enlarge structure photograph');
    const note=$('#caption');
    note.replaceChildren(event.media[view].caption+' ');
    const links=map?area.credits:[[structure.by+' / Unsplash',structure.source]];
    links.forEach(([text,url],i)=>{
      if(i)note.append(' · ');
      const a=add('a',note,text);
      a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    });
  }
  all('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
  $('#enlarge').onclick=()=>{
    // Move the actual media to preserve the projection, embedded assets and marker when enlarged.
    $('#large-media').append(media);
    $('.credit',viewer).replaceChildren(...Array.from($('#caption').childNodes,n=>n.cloneNode(true)));
    viewer.showModal();
  };
  viewer.addEventListener('close',()=>$('#enlarge').prepend(media));
  let resetCopy;
  $('#copy').onclick=async()=>{
    let ok=false;
    try{await navigator.clipboard.writeText(data.pair);ok=true}
    catch{
      const field=add('textarea',document.body,data.pair);
      field.style.cssText='position:fixed;top:0;opacity:0';field.select();
      try{ok=document.execCommand('copy')}catch{}
      field.remove();$('#copy').focus({preventScroll:true});
    }
    const label=$('#copy span');
    label.textContent=ok?'Copied':'Select text';
    if(!ok){
      const range=document.createRange();range.selectNodeContents($('.geocode>span'));
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    }
    clearTimeout(resetCopy);resetCopy=setTimeout(()=>label.textContent='Copy',2100);
  };

  // Native dialogs handle focus return, Escape and keyboard traversal.
  const directory=$('#directory'),tickets=$('#ticket-modal');
  $('#index').onclick=()=>directory.showModal();
  all('[data-tickets]').forEach(b=>b.onclick=()=>tickets.showModal());
  all('dialog').forEach(d=>d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }));

  function readRoute(){
    const id=location.hash.slice(1);
    return rooms.some(b=>b.dataset.room===id)?id:'';
  }
  let highlightTimer;
  function select(id,{origin='link',map=false,keyboard=false,save=true}={}){
    const prior=current;
    const open=$('dialog[open]');if(open)open.close();
    current=id;
    if(save&&id!==readRoute()){
      try{history.pushState(null,'',location.href.split('#')[0]+(id?'#'+id:''))}catch{}
    }
    document.body.classList.toggle('active',!!id);
    panels.hidden=!id;
    all('.panel').forEach(n=>n.hidden=n.id!==id);
    markSelection();
    if(id==='site'&&(map||prior!==id))switchView(map?'area':'structure');
    const panel=id?document.getElementById(id):null;
    if(panel&&(origin!=='room'||keyboard))$('h2',panel).focus({preventScroll:true});
    if(!id&&prior)rooms.find(b=>b.dataset.room===prior).focus({preventScroll:true});
    const top=el=>window.scrollY+el.getBoundingClientRect().top;
    const header=$('.mast').offsetHeight+$('.quick').offsetHeight*Number(compact.matches);
    let y=0;
    if(compact.matches&&id){
      // Keep the selected room in view when there is enough room to see the first part of its content.
      y=origin==='room'&&!keyboard?Math.max(top($('.structure'))-header,top(panels)-header-window.innerHeight*.405):top(panels)-header;
    }
    if(map)y=Math.max(y,top($('#enlarge'))+$('#enlarge').offsetHeight+120-window.innerHeight);
    window.scrollTo({top:Math.max(0,y),behavior:reduce.matches||origin==='initial'?'instant':'smooth'});
    clearTimeout(highlightTimer);$('#site').classList.remove('highlight');
    if(map)highlightTimer=setTimeout(()=>$('#site').classList.add('highlight'),reduce.matches?0:420);
  }
  all('[data-go]').forEach(b=>b.onclick=()=>select(b.dataset.go));
  all('[data-locate]').forEach(b=>b.onclick=()=>select('site',{map:true}));
  all('.panel .back,#home').forEach(b=>b.onclick=()=>select(''));
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('dialog[open]')&&current)select('');
  });
  addEventListener('popstate',()=>select(readRoute(),{save:false}));
  compact.addEventListener('change',()=>{off();build()});
  build();switchView('structure');
  select(readRoute(),{origin:'initial',save:false});
})();
