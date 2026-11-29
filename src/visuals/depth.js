/* RAVE.EXE · Gives flat sprites real depth: extruded, tilting, lit. */
/* ---------- give flat sprites real depth: extruded, tilting, lit ---------- */
const o3=mk(),o3x=o3.getContext('2d'),o3s=mk(),o3sx=o3s.getContext('2d');
const ITEMS=new Set(['hearts','bubbles','butterflies','stickers','aeroorbs','sparkfield','particles','orbits','squiggle']);
const REAL3D=new Set(['solid3d','torus3d','sphere3d','wirebox','discoball','planet']),POP=new Set(['hearts','butterflies','stickers']);
function sizeO3(){if(o3.width!==sc.width||o3.height!==sc.height){o3.width=o3s.width=sc.width;o3.height=o3s.height=sc.height}}
function renderTo3(T,L,t,F,P){sizeO3();o3x.setTransform(1,0,0,1,0,0);o3x.globalCompositeOperation='source-over';o3x.globalAlpha=1;o3x.clearRect(0,0,o3.width,o3.height);o3x.setTransform(RS,0,0,RS,0,0);
  const main=x;x=o3x;x.save();try{T.draw(L,t,F,P)}finally{x.restore();x=main}}
function silhouette(bx,by,bw,bh,P,ci){const X=bx*RS,Y=by*RS,w=bw*RS,h=bh*RS;o3sx.setTransform(1,0,0,1,0,0);o3sx.globalCompositeOperation='source-over';o3sx.clearRect(X,Y,w,h);o3sx.drawImage(o3,X,Y,w,h,X,Y,w,h);
  o3sx.globalCompositeOperation='source-in';const g=o3sx.createLinearGradient(0,Y,0,Y+h),c=P.c[ci%3];g.addColorStop(0,shadeC(c,P.light?.62:.5));g.addColorStop(1,shadeC(c,P.light?.38:.22));o3sx.fillStyle=g;o3sx.fillRect(X,Y,w,h);o3sx.globalCompositeOperation='source-over'}
function sheen(bx,by,bw,bh,ph){const X=bx*RS,Y=by*RS,w=bw*RS,h=bh*RS,p=X+(ph*.5+.5)*w*1.6-w*.3,g=o3x.createLinearGradient(p-w*.25,Y,p+w*.25,Y+h*.6);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');o3x.setTransform(1,0,0,1,0,0);o3x.globalCompositeOperation='source-atop';o3x.fillStyle=g;o3x.fillRect(X,Y,w,h);o3x.globalCompositeOperation='source-over'}
function draw3d(L,T,t,F,P){const b=L.box,pad=26,bx=Math.max(0,Math.floor(b.x-pad)),by=Math.max(0,Math.floor(b.y-pad)),bw=Math.min(W,Math.ceil(b.x+b.w+pad))-bx,bh=Math.min(H,Math.ceil(b.y+b.h+pad))-by;
  renderTo3(T,L,t,F,P);silhouette(bx,by,bw,bh,P,(L.ci|0)+1);
  const sw=T.txt?.3:.48,th=Math.sin(t*.55+b.x*.013)*sw+Math.min(F.kick,1)*.05,c=Math.cos(th),sn=Math.sin(th),cx=b.x+b.w/2,cy=b.y+b.h/2,d=Math.min(b.w,b.h)*.08,N=7,s=.86;
  sheen(bx,by,bw,bh,sn/.5);
  for(let k=N;k>=0;k--){const f=k/N;x.save();x.translate(cx-sn*d*f,cy+d*.32*f);x.transform(s*c,s*sn*.12,0,s,0,0);x.translate(-cx,-cy);x.drawImage(k?o3s:o3,bx*RS,by*RS,bw*RS,bh*RS,bx,by,bw,bh);x.restore()}}
function drawPop(T,L,t,F,P){renderTo3(T,L,t,F,P);silhouette(0,0,W,H,P,(L.ci|0)+1);const N=4;
  for(let k=N;k>=0;k--){x.drawImage(k?o3s:o3,0,0,o3.width,o3.height,k*1.4,k*2.2,W,H)}}
