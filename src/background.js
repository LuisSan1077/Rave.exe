/* RAVE.EXE · The 3D page background: day sky, night synthwave scene, scroll parallax and floating props. */
/* ---------------- 3D page background ---------------- */
const bgEl=$('#bgscene');
{const SV=(vb,inner)=>`<svg viewBox="${vb}" width="100%" height="100%">${inner}</svg>`,root=document.documentElement,night=()=>root.classList.contains('night');
 const WING='<path d="M0-4C-8-30-34-46-44-30-52-16-34 2-6 4ZM-4 4C-26 6-40 24-30 36-22 44-8 30-2 10Z" fill="url(#G)" stroke="S" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="-24" cy="-24" rx="7" ry="4" fill="#fff" opacity=".75" transform="rotate(-30 -24 -24)"/>';
 const bfly=(g,st)=>{const w=WING.replace('G',g).replace('S',st);return`<div class="bf"><div class="wl">${SV('-50 -50 50 100',w)}</div><div class="wr">${SV('0 -50 50 100',`<g transform="scale(-1 1)">${w}</g>`)}</div><b style="background:${st}"></b></div>`};
 const cube=c=>`<div class="cb3 ${c}">${'<i></i>'.repeat(6)}</div>`;
 const TRI='<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><polygon points="50,3 97,97 3,97" fill="rgba(255,60,220,.18)" stroke="#ff4fe0" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
 const LAND='<svg viewBox="0 0 200 100" preserveAspectRatio="none" width="100%" height="100%">'+[0,100].map(o=>`<g transform="translate(${o} 0)" fill="#6fd63c" stroke="#3d9c18" stroke-width="1"><path d="M10 30C20 18 34 22 40 30 46 40 36 52 26 50 16 58 4 44 10 30Z"/><path d="M52 58C62 50 76 54 80 64 82 76 68 82 60 76 50 72 46 64 52 58Z"/><path d="M62 14C72 8 90 12 92 22 90 30 78 30 70 26Z"/><path d="M20 76C28 70 38 74 36 84 30 90 20 88 20 76Z"/></g>`).join('')+'</svg>';
 const SPARK=c=>`<div class="twk">${SV('-50 -50 100 100',`<path d="M0-48 9-9 48 0 9 9 0 48-9 9-48 0-9-9Z" fill="${c}"/>`)}</div>`;
 const ART={
  bubble:'<div class="bub"><i></i></div>',nbub:'<div class="bub nb"><i></i></div>',
  butterfly:bfly('bfw','#0b3a5c'),nbfly:bfly('bfn','#3df0ff'),
  gcube:cube('glass'),wcube:cube('wire'),
  pyr:`<div class="py">${('<i>'+TRI+'</i>').repeat(4)}</div>`,
  gyro:'<div class="gyw"><b></b><div class="gy"><i></i><i></i><i></i></div></div>',ngyro:'<div class="gyw ng"><b></b><div class="gy"><i></i><i></i><i></i></div></div>',
  aglobe:`<div class="glb"><div class="land">${LAND}</div></div>`,
  leaf:`<div class="tumble">${SV('-50 -50 100 100','<path d="M-40 36C-44-10-10-44 42-42 40 8 8 42-40 36Z" fill="url(#lfg)" stroke="#1e6a0c" stroke-width="2.5"/><path d="M-34 30C-6 4 14-14 36-36" stroke="#eaffd0" stroke-width="3" fill="none" stroke-linecap="round"/>')}</div>`,
  drop:SV('-50 -50 100 100','<path d="M0-46C14-22 34-2 34 16 34 36 18 48 0 48-18 48-34 36-34 16-34-2-14-22 0-46Z" fill="url(#dg)" stroke="#ffffff" stroke-width="3"/><ellipse cx="-12" cy="12" rx="6" ry="12" fill="#fff" opacity=".85" transform="rotate(20 -12 12)"/>'),
  spark:SPARK('#fff'),nstar:SPARK('#ffd6f8'),cd:'<div class="cdisc"></div>'};
 const TD=['bubble','bubble','bubble','bubble','bubble','butterfly','butterfly','butterfly','gcube','aglobe','gyro','leaf','drop','spark','spark'];
 const TN=['nbub','nbub','nbub','nbub','wcube','wcube','pyr','pyr','ngyro','nbfly','nbfly','nstar','nstar','cd'];
 const BASE={bubble:[40,120],butterfly:[52,86],gcube:[60,96],aglobe:[70,116],gyro:[70,110],leaf:[44,70],drop:[34,56],spark:[20,36],nbub:[40,110],wcube:[60,96],pyr:[64,100],ngyro:[70,110],nbfly:[52,86],nstar:[20,36],cd:[50,80]};
 const avoid=()=>{const out=[],sy=scrollY;for(const e of [document.querySelector('header h1'),document.querySelector('.stage'),document.querySelector('.bigbub'),document.querySelector('.sunv'),...document.querySelectorAll('#mac3d .f,#monitor'),...document.querySelectorAll('.wins .win')]){if(!e)continue;const r=e.getBoundingClientRect();if(r.width)out.push({x:r.left-14,y:r.top+sy-14,w:r.width+28,h:r.height+28})}return out};
 const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
 let lastKey='';
 const populate=()=>{const props=$('#props'),vw=document.documentElement.clientWidth,dh=Math.max(document.documentElement.scrollHeight,innerHeight),key=vw+'x'+dh;if(key===lastKey)return;lastKey=key;
   props.style.height=dh+'px';const blocked=avoid(),placed=[],k=clamp(vw/1300,.5,1),TYPES=night()?TN:TD;
   let free=vw*dh;for(const b of blocked)free-=b.w*b.h;const target=clamp(Math.round(free/26000),8,60);let html='',tries=0;
   while(placed.length<target&&tries++<8000){const t=TYPES[Math.floor(Math.random()*TYPES.length)],[s0,s1]=BASE[t],d=+(0.4+Math.random()*.9).toFixed(2),sc=tries<2000?1:tries<5000?.7:.5;
     const s=Math.max(18,Math.round((s0+Math.random()*(s1-s0))*k*sc*(.55+.45*d)));
     const wx=10+Math.random()*24,wy=8+Math.random()*16,mx=wx+s*.12+8,my=wy+12+s*.14+8*d+6,cx=mx+s/2+Math.random()*(vw-2*mx-s),cy=my+s/2+Math.random()*(dh-2*my-s),box={x:cx-s/2-mx,y:cy-s/2-my,w:s+2*mx,h:s+2*my};
     if(box.x<0||box.x+box.w>vw||blocked.some(b=>hit(box,b))||placed.some(b=>hit(box,b)))continue;placed.push(box);
     const dur=(5+Math.random()*7).toFixed(1);
     html+=`<div class="obj" style="left:${cx}px;top:${cy}px;--s:${s}px;--d:${d};--wx:${wx.toFixed(0)}px;--wy:${wy.toFixed(0)}px;--wd:${(14+Math.random()*14).toFixed(1)}s;animation-delay:-${(Math.random()*20).toFixed(1)}s;--bl:${d<.65?((.65-d)*5).toFixed(1):0}px;--op:${d<.65?(.55+d*.6).toFixed(2):1};z-index:${Math.round(d*10)}"><div class="in" style="animation-duration:${dur}s;animation-delay:-${(Math.random()*dur).toFixed(2)}s"><div class="k">${ART[t]}</div></div></div>`}
   props.innerHTML=html};
 const refill=()=>{const p=$('#props');p.classList.add('fade');setTimeout(()=>{lastKey='';populate();p.classList.remove('fade')},550)};
 /* night scenery: stars, neon city, wireframe mountains, palms */
 {let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const sh=n=>Array.from({length:n},()=>`${(R()*100).toFixed(2)}vw ${(R()*60).toFixed(2)}vh 0 ${R()<.18?1:0}px rgba(255,${(200+R()*55)|0},255,${(.5+R()*.5).toFixed(2)})`).join(',');
  $('#starsA').style.boxShadow=sh(90);$('#starsB').style.boxShadow=sh(70);
  let c='',x=-20;while(x<1460){const bw=24+R()*46,bh=40+R()*150;c+=`<rect x="${x.toFixed(0)}" y="${(200-bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${(bh+2).toFixed(0)}"/>`;x+=bw+2+R()*10}
  $('#ncity').innerHTML=`<g fill="#1c0740">${c}</g><g fill="url(#nwin)">${c}</g><g fill="none" stroke="#ff4fe0" stroke-width="1.5" opacity=".75">${c}</g>`;
  const pts=[[-40,262]];let xx=-40;while(xx<1480){xx+=60+R()*90;const e=Math.abs(xx/1440-.5)*2;pts.push([xx,260-(34+e*190*(.55+R()*.45))]);xx+=40+R()*60;pts.push([xx,260-(12+e*90*R())])}pts.push([1500,262]);
  const d='M'+pts.map(p=>p[0].toFixed(0)+' '+p[1].toFixed(0)).join('L');let wire='';
  pts.forEach((p,i)=>{if(i%2)wire+=`M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${(p[0]-30).toFixed(0)} 262M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${(p[0]+36).toFixed(0)} 262M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${(p[0]+2).toFixed(0)} 262`});
  $('#nmnt').innerHTML=`<path d="${d}Z" fill="url(#nmg)"/><path d="${wire}" stroke="#3df0ff" stroke-width="1.2" opacity=".5"/><path d="${d}" fill="none" stroke="#ff4fe0" stroke-width="2.5"/>`;
  const palm=(x,h,lean)=>{const b=700,tx=x+lean,ty=b-h;let p=`<path d="M${x-10} ${b}C${x-6} ${b-h*.45} ${tx-14} ${ty+h*.35} ${tx-5} ${ty}L${tx+5} ${ty+2}C${tx-2} ${ty+h*.35} ${x+4} ${b-h*.45} ${x+10} ${b}Z"/><rect x="${x-10}" y="${b-1}" width="20" height="600"/>`;
   for(const a of [-174,-150,-124,-98,-66,-38,-8]){const r=h*(.42+R()*.12),ra=a*Math.PI/180,ex=tx+Math.cos(ra)*r,ey=ty+Math.sin(ra)*r+r*.4,mx=tx+Math.cos(ra)*r*.55,my=ty+Math.sin(ra)*r*.55-r*.14;
    p+=`<path d="M${tx} ${ty}Q${mx.toFixed(0)} ${(my-8).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}Q${mx.toFixed(0)} ${(my+12).toFixed(0)} ${tx} ${ty+7}Z"/>`}return p};
  const pl=`<g fill="#0c0220" stroke="#ff4fe0" stroke-width="2" stroke-opacity=".6">${palm(120,560,40)}${palm(260,390,-24)}</g>`;
  /* keyboard keys: front row first because the top face is seen from above */
  const rows=[[3,3,3,12,3,3,3],[5,...Array(10).fill(2),5],[4,...Array(11).fill(2),4],[3,...Array(12).fill(2),3],[...Array(13).fill(2),4],Array(15).fill(2)],pad=[[4,2,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,2,2,2],[2,2,2,2]];
  let kh='';rows.forEach((r,i)=>{r.forEach(s=>kh+=`<i style="grid-column:span ${s}"${s>2?' class="d"':''}></i>`);kh+='<span style="grid-column:span 2"></span>';pad[i].forEach(s=>kh+=`<i style="grid-column:span ${s}"></i>`)});$('#keys').innerHTML=kh}
 {let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  let h='';for(let i=0;i<16;i++){const z=14+R()*80;h+=`<div class="bk" style="left:${(R()*100).toFixed(1)}%;top:${(2+R()*40).toFixed(1)}%;width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;opacity:${(.12+R()*.3).toFixed(2)};animation-duration:${(7+R()*9).toFixed(1)}s;animation-delay:-${(R()*9).toFixed(1)}s"></div>`}$('#bokeh').innerHTML=h;
  h='';for(let i=0;i<6;i++){const sx=(i*22+R()*14).toFixed(0),sy=(Math.abs(i-2.5)*7+R()*8).toFixed(0),k=(.7+R()*.5).toFixed(2);h+=`<svg width="20" height="8" style="left:${sx}px;top:${sy}px;transform:scale(${k})"><path d="M0 4Q5 -1 10 4Q15 -1 20 4" style="animation-delay:-${(R()*.6).toFixed(2)}s"/></svg>`}$('#birds').innerHTML=h;
  const TB='<svg viewBox="0 0 100 200" width="100%" height="100%"><polygon points="47,52 53,52 56,200 44,200" fill="url(#twg)"/><ellipse cx="50" cy="52" rx="7" ry="5" fill="#f4f9fd" stroke="#b9cfe0"/><g class="bl" style="animation-duration:DURs"><path d="M50 52 L47 6 Q50 2 53 8 Z" fill="#fff" stroke="#b9cfe0"/><path d="M50 52 L47 6 Q50 2 53 8 Z" fill="#fff" stroke="#b9cfe0" transform="rotate(120 50 52)"/><path d="M50 52 L47 6 Q50 2 53 8 Z" fill="#fff" stroke="#b9cfe0" transform="rotate(240 50 52)"/></g><circle cx="50" cy="52" r="3" fill="#dfe9f2"/></svg>';
  $('#turbines').innerHTML=[[5,24,17],[11,20,12],[17,22,9],[84,23,13],[90,21,17],[96,24,10]].map(([l,b,hh],i)=>`<div class="tb" style="left:${l}%;bottom:${b}vh;height:${hh}vh;margin-left:-${(hh/4).toFixed(1)}vh">${TB.replace('DUR',(5+i%3*1.6).toFixed(1))}</div>`).join('')}
 {const els=[...document.querySelectorAll('.bg [style*="--pf"]')].map(e=>{const pf=parseFloat(e.style.getPropertyValue('--pf'))||0,z=parseFloat(e.style.getPropertyValue('--z'))||0,fl=!!e.closest('.floaters');e.classList.add('pl');
    return{e,pf,base:e.classList.contains('ly')&&!fl&&z?` translateZ(${-z}px) scale(${1+z/1000})`:''}}).filter(o=>o.pf);
   let sq=0,last=-1;const sp=()=>{sq=0;const y=Math.min(scrollY,innerHeight*1.6);if(Math.abs(y-last)<.5)return;last=y;for(const o of els)o.e.style.transform=`translate3d(0,${(-y*o.pf).toFixed(1)}px,0)${o.base}`};
   addEventListener('scroll',()=>{if(!sq)sq=requestAnimationFrame(sp)},{passive:true});addEventListener('resize',()=>{last=-1;sp()});sp()}
 const setNight=(on,quiet)=>{if(quiet)root.classList.add('notr');root.classList.toggle('night',on);
   if(quiet)requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('notr')));else refill()};
 $('#sunv').addEventListener('click',()=>setNight(true));$('#moonv').addEventListener('click',()=>setNight(false));
 let rt=0;const later=()=>{clearTimeout(rt);rt=setTimeout(populate,120)};
 populate();addEventListener('resize',later);new ResizeObserver(later).observe(document.querySelector('.wrap'));
 if(document.fonts)document.fonts.ready.then(()=>{lastKey='';populate()});
 {const cloud=(w)=>{const n=5+((w*7)|0)%3,parts=[];for(let i=0;i<n;i++){const cx=40+i*(140/n)+((i*37)%13),cy=58-Math.sin(i/(n-1)*Math.PI)*26,r=22+Math.sin(i/(n-1)*Math.PI)*18;parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>`)}
   return`<svg viewBox="0 0 220 100" width="${w}" height="${(w*100/220).toFixed(0)}"><defs><linearGradient id="cg${w|0}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#ffffff"/><stop offset=".8" stop-color="#eef7ff"/><stop offset="1" stop-color="#c4def5"/></linearGradient></defs><g fill="url(#cg${w|0})">${parts.join('')}<rect x="30" y="58" width="160" height="26" rx="13"/></g></svg>`};
   const H=['','',''];for(let i=0;i<9;i++){const tier=i%3,w=[90,150,240][tier]+((i*37)%50),top=[4,10,20][tier]+((i*53)%14),dur=[220,140,80][tier]+((i*41)%40);
     H[tier]+=`<div class="cl" style="top:${top}%;--bl:${[1.4,.5,0][tier]}px;--sy:${4+tier*6}px;--sb:${6+tier*6}px;--sa:${.08+tier*.06};animation-duration:${dur}s;animation-delay:-${((i*0.37)%1*dur).toFixed(0)}s;opacity:${[.6,.85,1][tier]}">${cloud(w)}</div>`}
   H.forEach((h,i)=>$('#cl'+i).innerHTML=h)}
 /* keep sky things (sun, clouds, big bubble, palms) clear of the computer and windows */
 {const bg=document.querySelector('.bg'),faces=[...document.querySelectorAll('#monitor,#mac3d .mtop,#mac3d .mside,#mac3d .base,#mac3d .btop,#mac3d .bside,#mac3d .kb,#mac3d .ktop,#mac3d .kside')];
  for(const f of faces)f.insertAdjacentHTML('beforeend','<u class="cm" style="left:0;top:0"></u><u class="cm" style="right:0;top:0"></u><u class="cm" style="right:0;bottom:0"></u><u class="cm" style="left:0;bottom:0"></u>');
  const quads=()=>faces.map(f=>[...f.querySelectorAll(':scope>u.cm')].map(u=>{const r=u.getBoundingClientRect();return[r.left,r.top]}));
  const boxes=()=>{const out=quads().map(q=>{const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);return{x:Math.min(...xs),y:Math.min(...ys)+scrollY,w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}});
    for(const e of document.querySelectorAll('header h1,.wins .win')){const r=e.getBoundingClientRect();out.push({x:r.left,y:r.top+scrollY,w:r.width,h:r.height})}return out};
  const clear=(x,y,w,h,ob)=>ob.every(b=>!(x<b.x+b.w&&b.x<x+w&&y<b.y+b.h&&b.y<y+h));
  const place=()=>{const W=innerWidth,H=innerHeight,ob=boxes(),m=Math.min(W,H);
    const r0=Math.max(28,Math.min(62,m*.065));let r=r0,sx=W-r-18,sy=r+18,ok=false;
    for(let t=0;t<4&&!ok;t++){const rr=Math.max(24,r0*Math.pow(.84,t));for(const y of [rr+16,rr+32])for(let x=W-rr-16;x>W*.5&&!ok;x-=12)if(clear(x-rr-22,y-rr-22,2*rr+44,2*rr+44,ob)){sx=x;sy=y;r=rr;ok=true}}
    if(!ok){r=Math.max(24,r0*.6);sx=W-r-14;sy=r+14}
    bg.style.setProperty('--sx',sx.toFixed(0)+'px');bg.style.setProperty('--sy',sy.toFixed(0)+'px');bg.style.setProperty('--sr',r.toFixed(0)+'px');
    let bs=m*.26/.8,bx=-1,by=0;for(let t=0;t<5&&bx<0;t++){bs*=.8;for(let y=Math.max(H*.52+bs/2,bs/2+20);y<H-bs/2-24&&bx<0;y+=16)for(let x=bs/2+14;x<W*.4&&bx<0;x+=16)if(clear(x-bs/2-30,y-bs/2-40,bs+60,bs+80,ob)){bx=x;by=y}}
    const bb=document.querySelector('.bigbub');bb.style.display=bx<0||bs<70?'none':'';bg.style.setProperty('--bx',bx.toFixed(0)+'px');bg.style.setProperty('--by',by.toFixed(0)+'px');bg.style.setProperty('--bs',bs.toFixed(0)+'px')};
  const mks=[...document.querySelectorAll('.mk')];let mq=0;
  const mask=()=>{mq=0;const W=innerWidth,H=innerHeight;let sh='';
    for(const q of quads()){if(q.every(p=>p[1]<-80)||q.every(p=>p[1]>H+80))continue;sh+=`<polygon points="${q.map(p=>p[0].toFixed(0)+','+p[1].toFixed(0)).join(' ')}"/>`}
    for(const e of document.querySelectorAll('.wins .win')){const r=e.getBoundingClientRect();if(r.bottom<-80||r.top>H+80)continue;sh+=`<rect x="${r.left.toFixed(0)}" y="${r.top.toFixed(0)}" width="${r.width.toFixed(0)}" height="${r.height.toFixed(0)}" rx="14"/>`}
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter><mask id="m"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="150" stroke-linejoin="round" filter="url(#b)">${sh}</g></mask></defs><rect width="${W}" height="${H}" mask="url(#m)"/></svg>`;
    const u=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;for(const el of mks){el.style.webkitMaskImage=u;el.style.maskImage=u}};
  const q=()=>{if(!mq)mq=requestAnimationFrame(mask)};let pt=0;const relayout=()=>{clearTimeout(pt);pt=setTimeout(place,140)};
  place();addEventListener('resize',relayout);new ResizeObserver(relayout).observe(document.querySelector('.wrap'));if(document.fonts)document.fonts.ready.then(relayout)}
}

let ac=null,an=null,out=null,buf=null,src=null,startAt=0,offset=0,playing=false,A=null,curName='',LOG=[],REPLAY=null,repIdx=0,recorder=null,recBlob=null,recName='',recHasData=false,autoRec=true,saveAfterStop=false;
const fd=new Uint8Array(1024),td=new Uint8Array(2048);

