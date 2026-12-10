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
  const codeLabel=text=>text.trim().replaceAll(' ','_');
  const fullDate=[date.getUTCFullYear(),date.toLocaleString('en-US',{month:'long',timeZone:'UTC'}).toUpperCase(),String(date.getUTCDate()).padStart(2,'0')].join('_');
  const data={typeLabel:codeLabel(event.type),venueLabel:codeLabel(event.venue),siteLabel:codeLabel(event.designation),dateLabel:fullDate,...event,...event.tickets,short,subtitle,date:dateText,code:event.designation.split(' ').slice(-2).join(' '),pair:event.latitude+' // '+event.longitude};
  const compact=matchMedia('(max-width:640px),(max-width:760px) and (min-height:541px),(max-aspect-ratio:1/1)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const pins=all('.pin');
  const panels=$('#panels'),media=$('#media'),viewer=$('#viewer');

  document.title=event.name+' — '+data.date;
  all('[data-f]').forEach(el=>el.textContent=data[el.dataset.f]);
  all('time').forEach(el=>el.dateTime=event.date);
  const words=subtitle.split(' ');
  $('h1').setAttribute('aria-label',event.name);
  $('.second').textContent=words.shift();
  const last = words.pop();
  $('.third span:first-child').textContent=words.join(' ');
  $('.third span:last-child').textContent=last;
  const acts = $('.bands');
  const milestones = [
    [event.doors, 'DOORS'],
    [event.lastEntry, 'LAST ENTRY // NO RE-ENTRY'],
    [event.curfew, 'CURFEW // SITE CLOSES']
  ];
  function milestone([time, label]) {
    const item = add('li', acts, '');
    item.className = 'milestone';
    add('time', item, time).dateTime = event.date + 'T' + time;
    add('span', item, label);
  }
  function minutes(value) {
    const [h, m] = value.split(':').map(Number);
    return h * 60 + m;
  }
  // A band expands in place while its start and end times stay visible.
  function addBand(band) {
    const item = add('li', acts, '');
    const detail = add('details', item, '');
    const summary = add('summary', detail, '');
    add('span', summary, band.start + '–' + band.end).className = 'set-time';
    add('span', summary, band.name).className = 'band-name';
    add('i', summary, '').setAttribute('aria-hidden', 'true');
    const profile = add('div', detail, '');
    profile.className = 'profile';
    const photo = add('img', profile, '');
    photo.alt = band.name;
    photo.loading = 'lazy';
    photo.src = 'assets/artists/' + band.photo;
    const text = add('div', profile, '');
    const duration = minutes(band.end) - minutes(band.start);
    add('h3', text, band.genre.split(' / ').map(codeLabel).join(' / ') + ' // ' + duration + ' MIN');
    add('p', text, band.bio);
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      for (const sibling of all('details[open]', acts)) {
        if (sibling !== detail) sibling.open = false;
      }
      const head = $('#lineup .section-head').getBoundingClientRect().bottom;
      const top = summary.getBoundingClientRect().top;
      const bottom = panels.getBoundingClientRect().bottom;
      if (compact.matches || top < head || detail.getBoundingClientRect().bottom > bottom) {
        panels.scrollTop += top - head - 2;
      }
    });
  }
  const runningOrder = [...event.lineup, ...milestones].sort((a,b) =>
    (a.start || a[0]).localeCompare(b.start || b[0]));
  for (const item of runningOrder) {
    if (Array.isArray(item)) milestone(item);
    else addBand(item);
  }
  $('#summary').textContent = event.lineup.map(band => band.name).join(' // ');
  for (const text of event.story) add('p', $('#story'), text);
  for (const times of all('.times')) {
    for (const [time, name] of milestones) {
      const cell = add('div', times, '');
      add('time', cell, time).dateTime = event.date + 'T' + time;
      add('span', cell, name.split(' // ')[0].toLowerCase().replaceAll(' ', '_'));
    }
  }
  for (const [index, [title, rule]] of event.rules.entries()) {
    const row = add('div', $('#rules'), '');
    const text = rule.replaceAll('{lastEntry}', event.lastEntry);
    add('dt', row, 'R_' + String(index + 1).padStart(2,'0') + ' // ' + title);
    add('dd', row, text);
    if (index < 3) add('p', $('#admission'), text);
  }
  if (data.salesUrl && /^https?:\/\//i.test(data.salesUrl)) {
    $('#outlet').href=data.salesUrl;
    $('#outlet').hidden=false;
    all('[data-f="status"]').forEach(el=>el.textContent='Ticket sales are open.');
    $('[data-f="details"]').hidden=true;
  }

  // All positions are fractions of a flat map. The letters across the top and
  // numbers down the side form a local grid, separate from the venue GPS pair.
  const atlas=$('#atlas'),terrain=$('#terrain'),beam=$('#beam'),parcels=$('#parcels');
  let current='',view='structure',frame=0,restoreFocus,points=[],bounds,radius;
  const panelNav=$('#panel-nav');
  // Only the venue has a surveyed perimeter. Short breaks in the same
  // contours hold the two information markers without suggesting extra sites.
  const tag=[[-.5,-.5],[.5,-.5],[.5,.27],[.446,.5],[-.5,.5]];
  const lots=[
    {wide:[.574,.214],phone:[.709,.452],shape:tag},
    {wide:[.748,.505],phone:[.342,.646],shape:[[-.54,-.38],[.13,-.38],[.13,-.51],[.5,-.51],[.5,.18],[.37,.18],[.37,.47],[-.29,.47],[-.54,.166]]},
    {wide:[.557,.789],phone:[.635,.845],shape:tag}
  ];
  const make=(tag,attributes,parent)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    Object.entries(attributes).forEach(([k,v])=>el.setAttribute(k,v));
    parent.append(el);return el;
  };
  // CSS backgrounds are shared resources; the lit copy is masked only once.
  beam.replaceChildren(...Array.from(terrain.children,n=>n.cloneNode(true)));
  const records=pins.map((pin,i)=>{
    const group=make('g',{'data-lot':pin.dataset.zone},parcels);
    const lot=make('path',{class:'lot'},group);
    const tick=make('path',{class:'survey'},group);
    const open=()=>select(pin.dataset.zone,{trigger:pin});
    lot.addEventListener('click',open);
    pin.onclick=open;
    // Touch has no hover stage. Keyboard and reduced-motion interaction
    // illuminate only the targeted marker, with no travelling spotlight.
    const enter=e=>{
      if(e.pointerType!=='touch'&&(reduce.matches||compact.matches))aim(i);
    };
    const leave=()=>{if(reduce.matches||compact.matches)rest()};
    for(const part of [lot,pin]){
      part.addEventListener('pointerenter',enter);
      part.addEventListener('pointerleave',leave);
    }
    pin.onfocus=()=>{if(pin.matches(':focus-visible'))aim(i)};
    pin.onblur=rest;
    return {group,lot,tick};
  });
  const letters='ABCDEFGHIJKL';
  function layout(){
    bounds=atlas.getBoundingClientRect();
    const {width:W,height:H}=bounds,m=compact.matches;
    const cols=m?6:12,rows=m?10:7;
    const dx=W/cols,dy=H/rows;
    radius=m?W*.48:Math.min(440,Math.max(210,W*.24),H*.52);
    atlas.style.setProperty('--radius',radius+'px');
    const margins=$('.margins');margins.replaceChildren();
    for(let j=0;j<cols;j++){
      const label=add('span',margins,letters[j]);
      label.style.left=(j+.5)*dx+'px';
    }
    for(let j=0;j<rows;j++){
      const label=add('b',margins,String(j+1).padStart(2,'0'));
      label.style.top=(j+.5)*dy+'px';
    }
    atlas.style.setProperty('--dx',dx+'px');atlas.style.setProperty('--dy',dy+'px');
    // With the mobile sheet open, pan the same map up to keep the chosen area
    // in view. Move the row numbers with the terrain and keep column letters at the top.
    const selected=pins.findIndex(b=>b.dataset.zone===current);
    const pan=m&&selected>=0 ? Math.round(Math.max(-.61,.195-lots[selected].phone[1])*H):0;
    atlas.style.setProperty('--pan',pan+'px');
    const holes=[];
    points=lots.map(({wide,phone,shape},i)=>{
      const [u,v]=m?phone:wide, pin=pins[i];
      const x=Math.round(u*W),y=Math.round(v*H);
      const site=pin.dataset.zone==='site',pw=pin.offsetWidth,ph=pin.offsetHeight;
      const width=site ? Math.max(pw+(m?34:62),Math.min(dx*(m?3.16:2.52),m?250:410)) : pw+(m?21:36);
      const height=site ? Math.max(ph+(m?44:56),Math.min(dy*1.83,m?164:240)) : ph+(m?8:20);
      const outline=shape.map(([a,b])=>[Math.round(x+a*width),Math.round(y+b*height)]);
      const d='M'+outline.map(p=>p.join(' ')).join('L')+'Z';
      holes.push(d);
      const {lot,tick}=records[i];
      lot.setAttribute('d',d);
      const [tx,ty]=outline[0], [qx,qy]=outline[site?6:2];
      // Corner strokes indicate the cut edges. The smaller interruptions
      // carry two short register marks, never a second property boundary.
      const len=site?(m?14:22):8;
      tick.setAttribute('d',site?
        `M${tx} ${ty+len}v-${len}h${len} M${qx-len} ${qy}h${len}v-${len}`:
        `M${tx} ${ty+len}v-${len}h${len} M${qx} ${qy-len}v${len}l-${len} ${len}`);
      pin.style.left=x+'px';pin.style.top=y+'px';
      // The point sits at the centre of the X or +, not halfway along its label.
      const anchor=x-(pw-pin.firstElementChild.offsetWidth)/2;
      const iconY = y - ph/2 + pin.firstElementChild.offsetTop + pin.firstElementChild.offsetHeight/2;
      const col=Math.max(0,Math.min(cols-1,Math.floor(anchor/dx))), row=Math.floor(iconY/dy);
      const ref=letters[col]+' '+String(row+1).padStart(2,'0');
      if(i===selected){
        margins.children[col].classList.add('axis');
        margins.children[cols+row].classList.add('axis');
      }
      $('.ref',document.getElementById(pin.dataset.zone)).textContent=ref.replace(' ', '_');
      pin.setAttribute('aria-label',$('h2',document.getElementById(pin.dataset.zone)).textContent.toUpperCase().replaceAll('_',' ')+' · '+ref);
      return {x,y,anchor,hw:pw/2,hh:ph/2};
    });
    // North-up city plan. Line up the original venue point with the centre
    // of the survey symbol. Keep the cartographic aspect ratio at every size.
    if(u>0&&u<1&&v>0&&v<1){
      const cx=points[1].anchor;
      const cy=points[1].y;
      const sw=1.045*Math.max(cx/u,(W-cx)/(1-u),1.5*cy/v,1.5*(H-cy)/(1-v));
      atlas.style.setProperty('--plan-width',sw+'px');
      atlas.style.setProperty('--plan-x',(cx-u*sw)+'px');
      atlas.style.setProperty('--plan-y',(cy-v*sw/1.5)+'px');
    }
    // A handful of missing strips interrupt the otherwise continuous contours.
    const notches=m?[[.4,.305,.16,.015],[.07,.775,.18,.021],[.77,.543,.08,.022]]:
      [[.311,.604,.087,.025],[.345,.629,.053,.022],[.604,.41,.072,.023],[.86,.172,.036,.082],[.573,.905,.15,.013]];
    for(const [x,y,w,h] of notches)holes.push('M'+x*W+' '+y*H+'h'+w*W+'v'+h*H+'h-'+w*W+'Z');
    const mask='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><path fill="white" fill-rule="evenodd" d="M0 0H'+W+'V'+H+'H0Z'+holes.join('')+'"/></svg>';
    const url='url("data:image/svg+xml,'+encodeURIComponent(mask)+'")';
    atlas.style.setProperty('--cuts',url);
    rest();
  }
  function spot(x,y,live,focus=-1){
    atlas.style.setProperty('--px',x+'px');atlas.style.setProperty('--py',y+'px');
    atlas.classList.toggle('lit',live);
    points.forEach(({x:a,y:b,hw,hh},i)=>{
      // Measure from the nearest edge of the label. Fade within the bright
      // inner part of the very same radius used by the terrain mask.
      const d=Math.hypot(Math.max(0,Math.abs(x-a)-hw),Math.max(0,Math.abs(y-b)-hh));
      const t=Math.max(0,Math.min(1,(.77-d/radius)/.64));
      const amount=focus>=0?Number(focus===i):live?t*t*(3-2*t):0;
      const value=(amount*100).toFixed(1)+'%';
      for(const node of [pins[i],records[i].group]){
        if(node.style.getPropertyValue('--light')!==value)node.style.setProperty('--light',value);
      }
    });
  }
  function aim(i){
    cancelAnimationFrame(frame);
    if(points[i])spot(points[i].anchor,points[i].y,!reduce.matches,i);
  }
  function rest(){
    cancelAnimationFrame(frame);
    const i=pins.findIndex(b=>b.dataset.zone===current);
    if(i>=0)aim(i);
    else spot(bounds.width*(compact.matches ? .54 : .608),bounds.height*(compact.matches ? .49 : .42),false);
  }
  atlas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||reduce.matches||compact.matches)return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>spot(e.clientX-bounds.left,e.clientY-bounds.top,true));
  });
  atlas.addEventListener('pointerleave',rest);
  window.addEventListener('blur',rest);
  reduce.addEventListener('change',rest);
  new ResizeObserver(layout).observe(atlas);
  document.fonts.ready.then(layout);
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
    // Keep the most relevant text next to the media in either view.
    const story=$('#story'),coordinates=$('.geocode');
    if(map)coordinates.after(story);
    else story.after(coordinates);
    const note=$('#caption');
    note.replaceChildren(event.media[view].caption+' ');
    const links=map?area.credits:[[structure.by+' / Unsplash',structure.source]];
    links.forEach(([text,url],i)=>{
      if(i)note.append(' · ');
      const a=add('a',note,text);
      a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    });
  }
  all('[data-view]').forEach(b=>b.onclick=()=>{
    switchView(b.dataset.view);
    try{history.replaceState({area:view==='area'},'',location.href)}catch{}
  });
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
    const copyText = event.latitude + ', ' + event.longitude;
    try{await navigator.clipboard.writeText(copyText);ok=true}
    catch{
      const field=add('textarea',document.body,copyText);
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
    if (location.hash === '#schedule') return 'lineup';
    if (location.hash === '#tickets') return 'visit';
    if (location.hash === '#location') return 'site';
    return pins.find(b=>b.dataset.zone===location.hash.slice(1))?.dataset.zone||'';
  }
  function select(id,{map=false,trigger=null,save=true}={}){
    const prior=current,dialog=$('dialog[open]');
    if(id && (dialog || !prior || pins.includes(trigger)))restoreFocus=dialog?$('#index'):trigger;
    if (panelNav.contains(trigger) || (trigger && panels.contains(trigger))) restoreFocus=pins.find(b=>b.dataset.zone===id);
    if(dialog)dialog.close();
    current=id;
    if(save&&(id!==readRoute()||Boolean(history.state?.area)!==map)){
      try{history.pushState({area:map},'',location.href.split('#')[0]+(id?'#'+id:''))}catch{}
    }
    document.body.classList.toggle('active',!!id);
    panels.hidden=!id;
    all('.panel').forEach(n=>n.hidden=n.id!==id);
    pins.forEach((b,i)=>{
      const active=b.dataset.zone===id;
      b.setAttribute('aria-pressed',String(active));
      parcels.children[i].classList.toggle('chosen',active);
    });
    if(id){
      $('.section-head',document.getElementById(id)).append(panelNav);
      all('button',panelNav).forEach(b=>{
        if(b.dataset.go===id)b.setAttribute('aria-current','page');
        else b.removeAttribute('aria-current');
      });
    }
    if (id === 'site') switchView(map ? 'area' : 'structure');
    if (id === 'lineup') all('details[open]', acts).forEach(detail => detail.open = false);
    layout();
    if(id){
      panels.scrollTop=0;
      $('h2',document.getElementById(id)).focus({preventScroll:true});
    }else if(prior){
      (restoreFocus||pins.find(b=>b.dataset.zone===prior)).focus({preventScroll:true});
      restoreFocus=null;
    }
  }
  all('[data-go]').forEach(b=>b.onclick=()=>{
    select(b.dataset.go,{trigger:b});
    if (b.closest('#ticket-modal')) {
      const heading = $('.rules-heading');
      panels.scrollTop += heading.getBoundingClientRect().top - $('#visit .section-head').getBoundingClientRect().bottom - 10;
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  });
  all('[data-locate]').forEach(b=>b.onclick=()=>select('site',{map:true,trigger:b}));
  all('.panel .back,#home').forEach(b=>b.onclick=()=>select(''));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')&&current)select('')});
  addEventListener('popstate',()=>select(readRoute(),{map:!!history.state?.area,save:false}));
  compact.addEventListener('change',layout);
  switchView('structure');select(readRoute(),{map:!!history.state?.area,save:false});
  document.documentElement.classList.add('drawn');
})();
