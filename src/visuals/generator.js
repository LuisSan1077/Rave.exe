/* RAVE.EXE · Scene builders, layout solver, mutation and rendering of a scene. */
/* ---------- scene builders ---------- */
const fbRand=r=>({zoom:rr(r,.975,1.045),rot:rr(r,-.03,.03),alpha:rr(r,.55,.88),dx:rr(r,-3,3),dy:rr(r,-3,3)});
function rollFx(r,o={}){const f={pix:r()<.1?rr(r,3,7):0,post:r()<.12?pk(r,[3,4,5,6]):0,duo:r()<.08?1:0,hueSpd:r()<.12?rr(r,.05,.4):0,hueBeat:r()<.1,warp:r()<.16?rr(r,.002,.008):0,vhs:r()<.16?rr(r,.3,1):0,dot:r()<.08?1:0,
  invBeat:r()<.1,invDrop:r()<.35,bloom:rr(r,.2,.9),rgb:rr(r,.5,1.6),strobe:r()<.1,bars:r()<.25,pixKick:r()<.15};for(const k in o)if(k in f)f[k]=o[k];return f}
const BUSY={shaderfx:2,flowfield:1,clipbg:2,terrain3d:2,cubegrid3d:2,starfield3d:1,acidmelt:2,datamosh:1,iceblades:1,stickers:1,halftone:2,dotwave:2,tunnel:2,grid:1,spectrum:1,skyline:1,burst:1,spiro:1,scope:1,orbits:1,rings:1,squiggle:1};
const HEAVY=['pix','post','duo','dot','vhs','warp'];
function capBusy(layers){let tot=0;return layers.filter(L=>{const b=BUSY[L.type]||0;if(!b)return true;const lim=layers.some(l=>LT[l.type].obj)?3:4;if(tot+b>lim)return false;tot+=b;return true})}
function capFx(f,keep){const on=HEAVY.filter(k=>f[k]&&k!==keep);const room=keep&&f[keep]?1:2;for(const k of on.slice(room))f[k]=0;return f}
function fitOrbits(layers){const O=layers.find(L=>L.type==='orbits');if(!O)return layers;let R=0;for(const L of layers)if(L.box){const b=L.box;for(const[px,py]of[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]])R=Math.max(R,Math.hypot(px-W/2,py-H/2))}
  if(!R)return layers;const need=R+48;if(need>255)return layers.filter(L=>L!==O);O.ry=Math.max(O.ry,need);O.rx=Math.max(O.rx,need/(1-.15*(O.n-1)),O.ry*1.25);if(O.rx>W/2+60)O.n=1;return layers}
function sceneBase(seed,r,P,layers,o={}){layers=fitOrbits(layout(r,capBusy(layers)));layers.sort((a,b)=>LT[a.type].z-LT[b.type].z);const ht=layers.some(l=>LT[l.type].txt&&LT[l.type].obj);
  const res={seed,P,layers,trail:rr(r,.12,.55),fb:o.fb?fbRand(r):(r()<.35?fbRand(r):null),sym:o.sym??(r()<.18?pk(r,[2,4,6,8]):0),mirror:o.mirror?true:r()<.1,grain:o.grain?true:r()<.3,bgGrid:P.light&&r()<.8,fx:(f=>{if(ht){f.pixKick=false;if(!o.pix)f.pix=0;if(!o.dot)f.dot=0}if(P.light){if(!o.duo)f.duo=0;f.invBeat=false;f.invDrop=false;f.strobe=false;if(!o.post&&f.post&&f.post<4)f.post=0}const keep=HEAVY.find(k=>o[k]);return capFx(f,keep)})(rollFx(r,o)),hueOff:0,hasText:ht};if(res.sym&&res.mirror)res.mirror=false;if(P.light&&!o.fb)res.fb=null;if(res.fb&&res.sym>4)res.sym=4;return res}
const SAFE={x0:48,y0:44,x1:W-48,y1:H-44},GAP=18;
function placeObj(L,r,boxes){const T=LT[L.type],[w,h]=T.size(L);if(w>SAFE.x1-SAFE.x0||h>SAFE.y1-SAFE.y0)return false;
  for(let k=0;k<80;k++){let px,py;if(T.center&&k<10){px=(W-w)/2+(r()-.5)*80;py=(H-h)/2+(r()-.5)*70}else{px=SAFE.x0+r()*(SAFE.x1-SAFE.x0-w);py=SAFE.y0+r()*(SAFE.y1-SAFE.y0-h)}
    px=clamp(px,SAFE.x0,SAFE.x1-w);py=clamp(py,SAFE.y0,SAFE.y1-h);const b={x:px,y:py,w,h};
    if(boxes.every(o=>b.x+b.w+GAP<=o.x||o.x+o.w+GAP<=b.x||b.y+b.h+GAP<=o.y||o.y+o.h+GAP<=b.y)){L.box=b;L.cx=px+w/2;L.cy=py+h/2;boxes.push(b);return true}}
  return false}
function freeArea(layers){let x0=SAFE.x0,y0=SAFE.y0,x1=SAFE.x1,y1=SAFE.y1;const res=[];for(const L of layers){const T=LT[L.type];if(T.reserve)res.push(...T.reserve(L))}
  for(const b of res){if(b.h>=H*.9){if(b.x<W/2)x0=Math.max(x0,b.x+b.w+GAP);else x1=Math.min(x1,b.x-GAP)}else if(b.w>=W*.9){if(b.y<H/2)y0=Math.max(y0,b.y+b.h+8);else y1=Math.min(y1,b.y-8)}}
  const mx=Math.max(x0,W-x1),my=Math.max(y0,H-y1);return{a:{x0:mx,y0:my,x1:W-mx,y1:H-my},res}}
function arrangements(o){const G=26,n=o.length,out=[];const R=(items)=>out.push(items);
  if(n===1)R([[0,0]]);
  if(n>=2){let xx=0;const row=o.map(q=>{const c=xx+q.w/2;xx+=q.w+G;return[c,0]});R(row);
    let yy=0;const colm=o.map(q=>{const c=yy+q.h/2;yy+=q.h+G;return[0,c]});R(colm)}
  if(n===3){const[a,b,c]=o;R([[0,0],[-(a.w/2+G+b.w/2),0],[a.w/2+G+c.w/2,0]]);
    const rw=b.w+G+c.w,bh=Math.max(b.h,c.h);R([[0,-(a.h/2+G/2)],[-rw/2+b.w/2,G/2+bh/2],[rw/2-c.w/2,G/2+bh/2]]);R([[0,a.h/2+G/2],[-rw/2+b.w/2,-(G/2+bh/2)],[rw/2-c.w/2,-(G/2+bh/2)]])}
  if(n===2){const[a,b]=o;R([[-(b.w/2+G/2),0],[a.w/2+G/2,0]])}
  return out}
function arrange(objs,layers){if(!objs.length)return true;const{a,res}=freeArea(layers),acx=(a.x0+a.x1)/2,acy=(a.y0+a.y1)/2;
  const o=objs.map(L=>{const[w,h]=LT[L.type].size(L);return{L,w,h}});
  for(const pos of arrangements(o)){let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;o.forEach((q,i)=>{mnx=Math.min(mnx,pos[i][0]-q.w/2);mxx=Math.max(mxx,pos[i][0]+q.w/2);mny=Math.min(mny,pos[i][1]-q.h/2);mxy=Math.max(mxy,pos[i][1]+q.h/2)});
    const gw=mxx-mnx,gh=mxy-mny;if(gw>a.x1-a.x0||gh>a.y1-a.y0)continue;const ox=acx-(mnx+mxx)/2,oy=acy-(mny+mxy)/2;
    const boxes=o.map((q,i)=>({x:pos[i][0]+ox-q.w/2,y:pos[i][1]+oy-q.h/2,w:q.w,h:q.h}));
    if(boxes.some(b=>res.some(r2=>b.x<r2.x+r2.w+GAP&&r2.x<b.x+b.w+GAP&&b.y<r2.y+r2.h+GAP&&r2.y<b.y+b.h+GAP)))continue;
    o.forEach((q,i)=>{q.L.box=boxes[i];q.L.cx=boxes[i].x+q.w/2;q.L.cy=boxes[i].y+q.h/2});return true}
  return false}
function layout(r,layers){const objs=layers.filter(L=>LT[L.type].obj).sort((p,q)=>{const A=LT[p.type].size(p),B=LT[q.type].size(q);return B[0]*B[1]-A[0]*A[1]});
  while(objs.length>3)objs.pop().drop=1;
  while(objs.length&&!arrange(objs,layers))objs.pop().drop=1;
  return layers.filter(L=>!L.drop)}
const recentT=[];const wOf=(pool,k)=>pool[k]*(recentT.includes(k)?.12:1);
/* full-screen backdrops paint over each other, so a scene gets at most one */
const FULLBG=new Set(['clipbg','acidmelt','shaderfx']);
function addLayer(r,layers,pool){const hasBg=layers.some(l=>FULLBG.has(l.type)),keys=Object.keys(pool).filter(k=>pool[k]>0&&!layers.some(l=>l.type===k)&&!(hasBg&&FULLBG.has(k)));if(!keys.length)return;let tot=keys.reduce((a,k)=>a+wOf(pool,k),0),u=r()*tot,p=keys[0];for(const k of keys){u-=wOf(pool,k);if(u<=0){p=k;break}}layers.push({type:p,...LT[p].make(r)})}
function buildProc(seed,fam,energy){const r=mulberry(seed),P=makePalette(r,fam),pool={...(WEIGHTS[P.fam]||WEIGHTS.free)},layers=[];const n=2+Math.round(clamp(energy,0,1)*2+r());for(let i=0;i<n;i++){if(layers.filter(l=>LT[l.type].obj).length>=2)for(const k in pool)if(LT[k].obj)pool[k]=0;addLayer(r,layers,pool)}
  const S=sceneBase(seed,r,P,layers);S.name='Generated #'+seed.toString(16).toUpperCase().padStart(8,'0').slice(0,6);return S}
function buildPreset(i,seed){const r=mulberry(seed),pr=PRESETS[i],P={...PAL[pr[2]],fam:pr[1]};
  const layers=pr[3].map(e=>{const[type,ov]=Array.isArray(e)?e:[e,{}];return{type,...LT[type].make(r),...ov}});if(r()<.35)addLayer(r,layers,WEIGHTS[pr[1]]);
  const S=sceneBase(seed,r,P,layers,pr[4]);S.name=`Preset · ${pr[0]}`;return S}
function buildHero(k,seed){const r=mulberry(seed),h=HERO[k],P={...PAL[h[2]],fam:h[1]},layers=[{type:h[0]}];const ov=Object.fromEntries(OVERLAY.filter(o=>(WEIGHTS[h[1]][o]||0)>0).map(o=>[o,1]));const n=r()<.3?0:r()<.7?1:2;for(let i=0;i<n;i++)addLayer(r,layers,ov);
  const S=sceneBase(seed,r,P,layers);S.hero=true;S.fb=null;S.trail=1;S.sym=0;S.mirror=false;S.name=`Classic · ${h[3]}${n?` + ${layers.slice(1).map(l=>l.type).join(' + ')}`:''}`;return S}
function mutate(S,seed){const r=mulberry(seed),a=Math.floor(r()*6);
  if(a===0)S.hueOff+=(r()<.5?-1:1)*(S.P.light?.15+r()*.25:.3+r()*.8);else if(a===1){if(!S.hero){S.sym=pk(r,[0,0,2,4,6,8]);if(S.sym)S.mirror=false;if(S.fb&&S.sym>4)S.sym=4}}else if(a===2){if(!S.hero&&!S.P.light)S.fb=r()<.6?fbRand(r):null}
  else if(a===3){const k=pk(r,(S.hasText?['post','duo','warp','vhs']:['pix','post','duo','warp','vhs','dot']).filter(q=>!(S.P.light&&q==='duo')));S.fx[k]=S.fx[k]?0:{pix:4,post:4,duo:1,warp:.005,vhs:.6,dot:1}[k];capFx(S.fx,k)}
  else{const cand=S.layers.filter(L=>!L.type.startsWith('hero')&&!LT[L.type].ui);if(!cand.length)return;const L=pk(r,cand),i=S.layers.indexOf(L),NL={type:L.type,...LT[L.type].make(r)};
    if(LT[L.type].obj){const trial=S.layers.slice();trial[i]=NL;const objs=trial.filter(M=>LT[M.type].obj).sort((p,q)=>{const A=LT[p.type].size(p),B=LT[q.type].size(q);return B[0]*B[1]-A[0]*A[1]});if(!arrange(objs,trial))return}
    S.layers[i]=NL;S.layers=fitOrbits(S.layers)}}
function kaleido(n){tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,tc.width,tc.height);tx.drawImage(sc,0,0);
  for(let i=0;i<n;i++){x.save();x.translate(W/2,H/2);x.rotate(i*TAU/n);if(i%2)x.scale(1,-1);x.beginPath();x.moveTo(0,0);x.arc(0,0,900,-.002,TAU/n+.002);x.closePath();x.clip();x.drawImage(tc,-W/2,-H/2,W,H);x.restore()}}
function renderScene(S,t,F){
  const P=S.P;
  if(!S.hero){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,P.bg0);g.addColorStop(1,P.bg1);x.save();x.globalAlpha=S.fb?1:S.trail+.25*F.flash;x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();
    if(S.fb){x.save();x.globalAlpha=S.fb.alpha;x.translate(W/2+S.fb.dx,H/2+S.fb.dy);x.rotate(S.fb.rot*(1+F.bass));const z=S.fb.zoom+F.bass*.012;x.scale(z,z);x.drawImage(pc,-W/2,-H/2,W,H);x.restore()}
    if(P.light&&S.bgGrid){x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=1;for(let q=0;q<=W;q+=40){x.beginPath();x.moveTo(q+.5,0);x.lineTo(q+.5,H);x.stroke()}for(let q=0;q<=H;q+=40){x.beginPath();x.moveTo(0,q+.5);x.lineTo(W,q+.5);x.stroke()}}}
  x.save();if(F.I>.8||F.flash>.1){const s=(F.I-.8)*14+F.flash*16;x.translate((Math.random()-.5)*s,(Math.random()-.5)*s)}
  const split=S.sym||S.mirror,drawPat=L=>{const T=LT[L.type];if(POP.has(L.type))drawPop(T,L,t,F,P);else{x.save();T.draw(L,t,F,P);x.restore()}};
  for(const L of S.layers){const T=LT[L.type];if(!T.obj&&!T.ui&&!(split&&ITEMS.has(L.type)))drawPat(L)}
  x.restore();
  if(S.sym)kaleido(S.sym);
  if(S.mirror){tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,tc.width,tc.height);tx.drawImage(sc,0,0);x.save();x.beginPath();x.rect(W/2,0,W/2,H);x.clip();x.translate(W,0);x.scale(-1,1);x.drawImage(tc,0,0,W,H);x.restore()}
  if(split){x.save();if(F.I>.8||F.flash>.1){const s=(F.I-.8)*14+F.flash*16;x.translate((Math.random()-.5)*s,(Math.random()-.5)*s)}for(const L of S.layers){const T=LT[L.type];if(!T.obj&&!T.ui&&ITEMS.has(L.type))drawPat(L)}x.restore()}
  px2.setTransform(1,0,0,1,0,0);px2.clearRect(0,0,pc.width,pc.height);px2.drawImage(sc,0,0);
  if(S.grain)for(let i=0;i<420;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.22)';x.fillRect(Math.random()*W,Math.random()*H,2,2)}
  x.save();if(F.I>.85||F.flash>.1){const s=(F.I-.85)*8+F.flash*8;x.translate((Math.random()-.5)*s,(Math.random()-.5)*s)}
  for(const L of S.layers){const T=LT[L.type];if(T.obj){if(L.box&&!REAL3D.has(L.type))draw3d(L,T,t,F,P);else{x.save();T.draw(L,t,F,P);x.restore()}}}x.restore();
  for(const L of S.layers){const T=LT[L.type];if(T.ui){x.save();T.draw(L,t,F,P);x.restore()}}
  if(S.fx.bars&&F.flash>.2){const B=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];x.globalAlpha=F.flash*.8;B.forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*W/7,0,W/7+1,H*.75)});x.globalAlpha=1}
}

