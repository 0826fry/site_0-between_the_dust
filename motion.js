/* 그룹마다 원래 SVG를 그대로 두고, 도면 좌표계에서 이동과 회전만 더합니다. */
(() => {
  'use strict';
  const clamp=n=>Math.max(0,Math.min(1,n));
  const smooth=t=>t*t*(3-2*t);
  const round=n=>Math.round(n*1000)/1000;
  // [begin, end, horizontal shift, vertical shift, degrees, final ink].
  // Distances are given in the 807 × 707 desktop drawing. No random values.
  const roof=[
    [.17,.69,-19,2,-4,.88], [.26,.76,46,36,9,.94],
    [.25,.72,-26,-4,-6,.84], [.28,.68,31,4,10,.7],
    [.33,.81,7,54,8,.72], [.29,.82,53,32,14,.87],
    [.105,.62,27,-14,5,1], [.14,.64,69,-2,11,.95],
    [.11,.60,27,-14,5,1], [.105,.62,27,-14,5,1],
    [.29,.76,-9,23,-6,.67], [.2,.68,-4,37,-9,.65],
    [.105,.62,27,-14,5,1]
  ];
  const front=[
    [.26,.72,-13,30,5.5,1], [.40,.84,27,18,-3,1],
    [.51,.90,-22,22,8,.96], [.64,.98,9,10,-1.5,.91],
    [.73,1,0,0,0,1]
  ];
  const side=[
    [.24,.69,48,31,9,1], [.35,.78,29,27,-9,.92],
    [.48,.92,52,22,7,1], [.63,.96,19,12,4,.96], [.78,1,0,0,0,1]
  ];

  function pieces(list){
    const buckets=new Map();
    let shard=0;
    for(const item of list){
      const {layer,floor:f,post,left,p,roofID,pillar}=item;
      const east=left>=p.x;
      const base=f===p.floors;
      const kind=layer==='roof'?'roof':f===-2?'shard':post?'pillar':layer;
      let key=kind+':'+f, plan, hinge;
      if(kind==='roof'){
        // The raised roof cap is one rigid unit. Other beams release later.
        const id=[7,9,10,13].includes(roofID)?7:roofID;
        key+=':'+id;plan=roof[id-1];
      }else if(kind==='shard'){
        const n=shard++;
        key+=':'+n;
        plan=[.22+.068*(n%6),.7+.04*(n%7),n%3===0?7:-5,28+(n%4)*11,(n%2?1:-1)*(9+n%4*5),.82];
      }else if(kind==='pillar'){
        key+=':'+layer+':'+pillar;
        const inner=layer==='interior';
        const near=Math.abs(pillar-p.x)<p.w*.095;
        const j=Math.round(pillar/p.w*8);
        // Keep the corner column and the final bay standing.
        if(near||f===p.floors-1&&j%2===0)continue;
        const begin=.31+f*.101+(j%3)*.032;
        plan=[begin,Math.min(1,begin+.375),(east?1:-1)*(9+j%4*4),f===0?14:9,
          (j%2?1:-1)*(f===0?23:12)+(east?8:0),inner?.51:.88];
        hinge='foot';
      }else if(layer==='interior'){
        key+=east?'E':'W';
        plan=[.35+f*.09,.83+f*.05,east?14:-12,14+f*4,east?4:-4,.58];
      }else if(layer==='displaced'){
        plan=[.25+f*.09,.7+f*.06,20,24-f*4,f%2===0?14:-11,.87];
      }else{
        if(base)continue;
        const broken=f===2&&!east&&left<p.x-p.w*.45;
        key+=east?'E':broken?'wing':'W';
        plan=broken?[.49,.91,-17,14,-10,1]:(east?side:front)[f];
      }
      if(!buckets.has(key))buckets.set(key,{plan,hinge,lines:[]});
      buckets.get(key).lines.push(item);
    }
    return [...buckets.values()].map(({plan,lines,hinge})=>{
      const [a,b,dx,dy,angle,ink]=plan, {p}=lines[0];
      const sx=p.view[2]/807, sy=p.view[3]/707;
      const C=lines.map(({left,base,post,len,slope})=>[left+(post?0:len/2),base+(post?0:slope*len/2)]);
      const cx=round(C.reduce((sum,c)=>sum+c[0],0)/C.length);
      const cy=round(hinge?C[0][1]:C.reduce((sum,c)=>sum+c[1],0)/C.length);
      const originals=lines.map(({el})=>[el,el.getAttribute('transform')]);
      let prev=0;
      return progress=>{
        const t=smooth(clamp((progress-a)/(b-a)));
        if(t===prev)return;
        prev=t;
        const shift='translate('+round(dx*sx*t)+' '+round(dy*sy*t)+') rotate('+round(angle*t)+' '+cx+' '+cy+') ';
        for(const [el,initial] of originals){
          el.setAttribute('transform',t?shift+initial:initial);
          if(t&&ink<1)el.setAttribute('opacity',round(1-(1-ink)*t));
          else el.removeAttribute('opacity');
        }
      };
    });
  }

  window.festivalMotion=(hero,title,motion)=>{
    const scene=hero.closest('.hero'),header=document.querySelector('.topbar');
    const stage=hero.closest('.intro-stage'),rail=document.querySelector('.location-rail');
    const labels=Array.from(document.querySelectorAll('#lineup-title,#site-title,#schedule-title'));
    let start=0,span=1,groups=[],last=-1;
    const measure=()=>{
      const height=scene.offsetHeight;
      scene.style.setProperty('--scene',height+'px');
      const hold=stage?stage.offsetHeight-height:Math.round(innerHeight*.29);
      start=Math.max(0,height+header.offsetHeight+(rail?.offsetHeight||0)-innerHeight);
      span=Math.max(1,hold+Math.min(hero.offsetHeight*.28,innerHeight*.155));
      last=-1;
    };
    const paint=()=>{
      const progress=motion.matches?0:clamp((window.scrollY-start)/span);
      if(last!==progress){groups.forEach(run=>run(progress));last=progress}
      for(const el of labels){
        const y=el.parentElement.getBoundingClientRect().top;
        // Only the first few pixels of entry. No motion at the reading line.
        const offset=motion.matches?0:round(9*smooth(clamp((y-innerHeight*.8)/(innerHeight*.17))));
        const next=offset?'translateY('+offset+'px)':'';
        if(el.style.transform!==next)el.style.transform=next;
      }
    };
    return {setMembers(items){groups=pieces(items);measure();paint()},measure,paint};
  };
})();
