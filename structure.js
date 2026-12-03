/* SITE 0 — an open frame made entirely from type.
   큰 화면과 작은 화면은 서로 다른 경간, 층수, 보 두께, 지붕 모듈을 씁니다.
   모든 지점은 앞쪽 모서리를 원점으로 한 두 축 위에 놓입니다. */
(() => {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const node = (parent,tag,attributes) => {
    const n=document.createElementNS(ns,tag);
    for (const [name,val] of Object.entries(attributes)) n.setAttribute(name,val);
    parent.append(n);
    return n;
  };
  const formats = {
    desktop:{view:[0,0,807,707],x:466,y:265,w:425,d:244,a:.273,b:.46,
      floors:4,step:96,row:11.6,rows:3,front:[.04,.26,.51,.76,.968],side:[.05,.38,.69,.96]},
    mobile:{view:[0,0,510,387],x:298,y:143,w:276,d:150,a:.222,b:.39,
      floors:3,step:67,row:10.6,rows:2,front:[.055,.36,.66,.96],side:[.045,.51,.94]}
  };
  const white='#f1f1eb', pale='#d1d1cb', gray='#a8a8a4', deep='#686865', lime='var(--lime)';
  function render(target,data,mode,record) {
    let floor=0, lane=0, roofID=0;
    const mobile=mode==='mobile';
    const p=formats[mobile?'mobile':'desktop'];
    const {x,y,w,d,a,b,floors,step,row,rows}=p;
    const levels=rows*row;
    const content=[data.venue,data.latitude,data.designation,data.longitude,data.short,data.name.split('//').pop().trim()];
    const strings=content.map((_,idx)=>[...content.slice(idx),...content.slice(0,idx)].join('  //  ')+'  //  ');
    const svg=node(target,'svg',{xmlns:ns,viewBox:(mode==='fragment'?[70,200,403,295]:p.view).join(' '),
      'aria-hidden':'true',focusable:'false',preserveAspectRatio:'xMidYMid meet',class:'type-frame'});
    // 길이에 맞게 단어를 고르고, 끝단에만 단어의 일부가 남도록 합니다.
    function letters(g,length,size,key,fill,attr={},verbatim) {
      if(length<4.8) return;
      const str=strings[Math.abs(key)%strings.length];
      const count=Math.max(1,Math.round(length/(size*.59)));
      const value=verbatim||str.repeat(Math.ceil(count/str.length)+1).slice(0,count).trim();
      if(!value) return;
      const el=node(g,'text',{'font-size':size,fill,textLength:length,lengthAdjust:'spacingAndGlyphs',...attr});
      el.textContent=value;
      return el;
    }
    const band=(g,left,base,len,slope,size,key,color,txt)=>{
      const el=letters(g,len,size,key,color,{transform:'matrix(1 '+slope+' 0 1 '+left+' '+base+')'},txt);
      if(record && el) record({el,left,base,len,slope,floor,lane,p,roofID,layer:g.getAttribute('data-layer')});
    };
    const shaft=(g,X,Y,H,n,offset,size,ink,slope=0)=>{
      for(let k=0;k<n;k++) {
        const left=X+k*size*.92,base=Y+H+(k*size*.92-size*.35)*slope;
        const el=letters(g,H,size,k+offset,k===0&&n>1?gray:ink,
          {transform:'translate('+left+' '+base+') rotate(-90)'});
        if(record && el) record({el,left,base,len:H,floor,lane:k,p,pillar:X,layer:g.getAttribute('data-layer'),post:true});
      }
    };
    const inside=node(svg,'g',{'data-layer':'interior'});
    // A second set of beams sits further back, visible only through the open bays.
    for(let f=0;f<floors;f++){
      floor=f;
      const fy=y+step*f+levels;
      const depth=mobile?25:42;
      const edge=x-depth,back=fy+step-levels-depth*b;
      const shade=f%2?'#666663':'#535351';
      band(inside,x-w+depth,back-(w-2*depth)*a,w-2*depth,a,row*.81,2+f,shade);
      band(inside,edge+1,back,d*.76,-b,row*.8,4+f,shade);
      for(const k of (mobile?[.35,.85]:[.18,.6,.87])){
        const pos=edge-k*(w-2*depth);
        shaft(inside,pos,fy+3-(edge-pos)*a,step-levels-depth*b-7,1,f+1,row*.74,deep);
      }
    }
    // Roof: outer frame, inset atrium and a smaller raised service volume.
    floor=-1;
    const roof=node(svg,'g',{'data-layer':'roof'});
    const pos=(u,v,z=0)=>[x-u+v,y-u*a-v*b+z];
    const roofA=(u,v,len,z,n,col,j)=>{
      roofID++;
      const [X,Y]=pos(u,v,z);
      for(let k=0;k<n;k++)band(roof,X,Y+k*row*.92,len,a,row,j+k,col);
    };
    const roofB=(u,v,len,z,n,col,j)=>{
      roofID++;
      const [X,Y]=pos(u,v,z);
      for(let k=0;k<n;k++)band(roof,X,Y+k*row*.92,len,-b,row,j+k,col);
    };
    const lift=mobile?9:16;
    roofA(w-3,d,w*.60,0,2,gray,3);
    roofA(w*.36,d,w*.3,0,2,pale,1);
    roofB(w,0,d-2,0,2,white,4);
    roofB(w*.18,d*.1,d*.75,0,1,gray,3);
    roofA(w*.83,d*.19,w*.62,0,1,gray,2);
    roofA(w*.39,d*.75,w*.18,0,1,gray,0);
    const topL=w*.78,topR=w*.42,v1=d*.36,v2=d*.66;
    roofA(topL,v1,topL-topR,-lift,2,white,0);
    roofB(topR,v1,v2-v1,-lift,2,pale,2);
    roofB(topL,v1,v2-v1,-lift,1,gray,4);
    roofA(topL,v2,topL-topR,-lift,1,white,1);
    if(!mobile){
      roofA(w*.67,d*.1,w*.46,0,1,pale,5);
      roofB(w*.9,d*.12,d*.71,0,1,deep,4);
      roofA(w*.7,d*.535,w*.18,-lift,1,lime,4);
    }
    // Outside columns wrap around the corner. A two-storey void interrupts the long facade.
    const posts=node(svg,'g',{'data-layer':'columns'});
    for(let f=0;f<floors;f++) {
      floor=f;
      const top=y+f*step+levels+1,open=step-levels-2;
      p.front.forEach((u,j)=>{
        if((!mobile&&j===2&&f===1)||(mobile&&j===1&&f===1)) return;
        const n=j===0?3:mobile?1:j%2?2:3;
        const X=x-u*w;
        shaft(posts,X,top-(x-X)*a+2,open-5,n,1+j+f,row*.9,j===0?white:pale,a);
      });
      p.side.slice(1).forEach((u,j)=>{
        if(j===p.side.length-2&&f<2) return;
        const X=x+d*u;
        shaft(posts,X,top-(X-x)*b+2,open-6,mobile?1:2,2+j+f,row*.86,gray,-b);
      });
    }
    const facade=node(svg,'g',{'data-layer':'slabs'});
    const loose=node(svg,'g',{'data-layer':'displaced',class:'displaced'});
    for(let f=0;f<=floors;f++){
      floor=f;
      const Y=y+f*step;
      const start=[0,.028,0,.065,.11][f];
      const length=[.90,.78,.94,.84,.72][f];
      for(let j=0;j<rows;j++){
        lane=j;
        const yy=Y+row*(.85+j);
        const left=x-w+w*start+(j===1&&f%2===1?12:0);
        const color=j===0||f===0?white:pale;
        const l=x-left-2;
        // The middle level stops at the atrium opening.
        if(f===2) {
          band(facade,left,yy-(x-left)*a,l*.34,a,row+.5,2+j,color);
          band(facade,x-l*.35,yy-l*.35*a,l*.35-2,a,row+.5,4+j,color);
        } else if((f===1&&j===0)||(f===floors-1&&j===rows-1)) {
          const piece=Math.min(row*10.4,l*.45);
          const first=f===1?0:l-piece;
          if(first>0)band(facade,left,yy-(x-left)*a,first-5,a,row+.4,3+j,color);
          band(facade,left+first,yy-(x-left-first)*a,piece,a,row+.6,f,lime,f===1?data.venue:data.designation);
          if(first===0)band(facade,left+piece+4,yy-(x-left-piece-4)*a,l-piece-4,a,row+.4,1+j,color);
        } else band(facade,left,yy-(x-left)*a,l,a,row+.5,2*f+j,color);
        const full=d*length-(j===1?row*.65:0);
        const split=full*(j===0?.7:.82);
        const sideColor=f===2&&j===0?lime:j===0?pale:gray;
        band(facade,x+1,yy,split,-b,row+.2,f+j+2,sideColor);
        const dX=j*1.8+f*1.5, len=full-split-dX;
        band(f===0?facade:loose,x+split+5+dX,yy-split*b+f*1.3,len,-b+.055*f,row,f+3+j,j===1?white:gray);
      }
    }
    // Loose pieces have their own fall path, independent of the main floors.
    floor=-2;
    const debris=mobile?[
      [449,92,45,-.22,0],[431,166,38,-.30,2],[468,179,31,.11,3],
      [444,239,52,-.18,1],[430,284,38,-.14,1],[413,318,45,.12,2]
    ]:[
      [694,155,63,-.27,4],[710,172,36,-.34,3],[751,205,34,.2,4],
      [666,270,83,-.19,0],[689,283,41,-.21,3],[749,301,44,.2,2],
      [718,359,65,-.24,2],[702,379,37,-.25,5],[748,429,25,.3,3],
      [692,477,70,.10,0],[675,489,52,.14,2],[745,521,29,.31,1],
      [656,575,61,-.15,3],[653,591,38,.13,5],[723,621,47,.34,3]
    ];
    debris.forEach(([X,Y,len,angle,k],i)=>band(loose,X,Y,len,angle,row*(i%3===0?1:.87),k,i===3||i===11?lime:i%2?gray:white));
    return svg;
  }
  window.makeStructure=render;
})();
