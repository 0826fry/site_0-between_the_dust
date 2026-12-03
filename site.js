(() => {
  'use strict';
  const festival = window.FESTIVAL;
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const all = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  const add = (parent, tag, value, className) => {
    const el = document.createElement(tag);
    el.textContent = value;
    if (className) el.className = className;
    parent.append(el);
    return el;
  };
  const [short, ...rest] = festival.name.split(/\s*\/\/\s*/);
  const words = rest.join(' ').split(' ');
  const date = new Date(festival.date + 'T12:00:00Z');
  const month = date.toLocaleString('en-US', {month:'short', timeZone:'UTC'}).toUpperCase();
  const dateLabel = [date.getUTCFullYear(), month, date.getUTCDate()].join(' ');
  const data = { ...festival, ...festival.tickets, short, dateLabel, pair: festival.latitude+' / '+festival.longitude };
  document.title = festival.name + ' — ' + dateLabel;
  all('[data-key]').forEach(el => el.textContent = data[el.dataset.key]);
  all('time').forEach(el => el.dateTime = festival.date);
  const title = $('h1');
  title.setAttribute('aria-label', festival.name);
  const first = add(title, 'span', short, 'title-row');
  if (rest.length) {
    add(first, 'i', '//', 'slashes').setAttribute('aria-hidden','true');
    add(title,'span',words[0],'title-row');
    if (words.length>1) add(title,'span',words.slice(1).join(' '),'title-row');
  }
  for (const name of festival.lineup) add(add($('.artists'), 'li', ''), 'span', name);
  for (const text of festival.story) add($('#story'), 'p', text);
  for (const item of festival.schedule) {
    const row = add($('.details'), 'div', '');
    add(row,'h3',item.title);
    add(row,'p',item.text);
  }
  const {area,structure}=data.media;
  all('[data-media]').forEach(el => {
    const source = data.media[el.dataset.media];
    el.alt = source.alt;
    el.src = 'assets/photos/' + source.file;
  });
  const external=(parent,txt,href)=>{
    const link=add(parent,'a',txt);
    link.href=href;
    link.target='_blank';
    link.rel='noopener noreferrer';
  };
  all('.map-credit').forEach(el => {
    for(const [text,url] of area.credits) external(el,text,url);
  });
  for (const [key,txt,url] of [['Area map','OpenStreetMap',area.source],['Vector source','OpenFreeMap',area.tile],['Building',structure.by,structure.source]]) {
    const li = add($('#photographers'),'li','');
    add(li,'span',key);
    external(li,txt,url);
  }
  if (festival.tickets.salesUrl) {
    const link = $('#ticket-outlet');
    link.href = festival.tickets.salesUrl;
    link.hidden = false;
  }

  // The mobile frame has fewer structural bays and a separate roof configuration.
  const compact=matchMedia('(max-width:740px)');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const detail=$('#detail-drawing'), hero=$('#hero-drawing'), zoom=$('#zoom'), canvas=$('.canvas');
  const effects=window.festivalMotion(hero,title,motion);
  const draw=()=>{
    const mode=compact.matches?'mobile':'desktop';
    hero.replaceChildren();
    detail.replaceChildren();
    const members=[];
    window.makeStructure(hero,data,mode,item=>members.push(item));
    window.makeStructure(detail,data,mode);
    effects.setMembers(members);
  };
  draw();
  compact.addEventListener('change',draw);
  window.makeStructure($('.fragment'),data,'fragment');
  const zoomMode=on=>{
    canvas.classList.toggle('magnified',on);
    zoom.textContent=on?'Fit to screen':'Zoom in';
    zoom.setAttribute('aria-pressed',String(on));
    canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)*.5;
    canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)*.5;
  };
  zoom.addEventListener('click',()=>zoomMode(!canvas.classList.contains('magnified')));
  $('#drawing').addEventListener('close',()=>zoomMode(false));
  const navigation=window.setupNavigation(motion,()=>showMedia('area'),data.pair);
  let pending=false;
  function update() {
    pending=false;
    effects.paint();
    navigation.paint();
  }
  const refresh = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
  addEventListener('scroll',refresh,{passive:true});
  const reflow=()=>{effects.measure();refresh()};
  addEventListener('resize',reflow);
  addEventListener('pageshow',reflow);
  document.fonts.ready.then(reflow);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(reflow);
    all('main > section').forEach(section=>observer.observe(section));
  }
  motion.addEventListener('change',refresh);
  update();
  const toggle = $('.nav-toggle'), menu = $('nav');
  function menuState(open) {
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    menu.classList.toggle('open',open);
  }
  toggle.addEventListener('click',() => menuState(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) menuState(false);
  });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && menu.classList.contains('open')) { menuState(false); toggle.focus(); }
  });
  document.addEventListener('focusin',e => {
    if(!e.target.closest('.topbar')) menuState(false);
  });
  toggle.addEventListener('keydown',e => {
    if(e.key==='Tab' && !e.shiftKey && menu.classList.contains('open')) {
      e.preventDefault(); $('a',menu).focus();
    }
  });
  function showMedia(name) {
    all('[data-show]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.show===name)));
    all('.building img').forEach(img => img.hidden = img.dataset.media !== name);
    $('#caption').textContent=data.media[name].caption;
    $('.site-caption .map-credit').hidden=name!=='area';
    $('#photo-by').hidden=name!=='structure';
  }
  $('#photo-by').textContent='Photo by '+structure.by;
  $('#photo-by').href=structure.source;
  all('[data-show]').forEach(button => {
    button.textContent=data.media[button.dataset.show].label;
    button.addEventListener('click',()=>showMedia(button.dataset.show));
  });
  showMedia('area');
  all('[data-dialog]').forEach(button => button.addEventListener('click',() => {
    const panel = document.getElementById(button.dataset.dialog);
    panel.showModal();
  }));
  all('dialog').forEach(panel => panel.addEventListener('click', e => {
    if (e.target.closest('a[href^="#"]')) panel.close();
    if(e.target !== panel) return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) panel.close();
  }));
})();
