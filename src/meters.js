/* RAVE.EXE · Song map, bar-averaged meters and adaptive render quality. */
/* ---------------- song map ---------------- */
const map=$('#map');let mapImg=null;
function drawMapBase(){const r=map.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);map.width=Math.max(1,Math.round(r.width*d));map.height=Math.max(1,Math.round(r.height*d));mapImg=null;
  if(!A)return;const c=document.createElement('canvas');c.width=map.width;c.height=map.height;const m=c.getContext('2d'),w=c.width,h=c.height,N=A.int.length;
  m.fillStyle='#f4fbff';m.fillRect(0,0,w,h);m.fillStyle='#bfe7ff';m.beginPath();m.moveTo(0,h);for(let i=0;i<w;i++){const v=A.int[Math.floor(i/w*N)];m.lineTo(i,h-4-v*(h-14))}m.lineTo(w,h);m.fill();
  m.strokeStyle='#1a8fe0';m.lineWidth=2*d;m.beginPath();for(let i=0;i<w;i++){const v=A.int[Math.floor(i/w*N)];i?m.lineTo(i,h-4-v*(h-14)):m.moveTo(i,h-4-v*(h-14))}m.stroke();
  m.fillStyle='#3fae1e';m.font=`${16*d}px VT323, monospace`;m.textAlign='center';for(const t of A.drops){const px=t/dur()*w;m.fillRect(px-1,0,2*d,h);m.fillText('★',px,14*d)}
  mapImg=c}
new ResizeObserver(drawMapBase).observe(map);
map.addEventListener('pointerdown',e=>{if(!buf)return;const r=map.getBoundingClientRect();seek(clamp((e.clientX-r.left)/r.width,0,1)*dur())});

/* ---------------- band meters: averaged over the last bar ---------------- */
const MK=['b','m','h','i'],AVG={b:0,m:0,h:0,i:0},SHOW={b:0,m:0,h:0,i:0},MEL={};
for(const k of MK){const el=document.querySelector(`.m[data-k="${k}"]`);MEL[k]={i:el.querySelector('i'),o:el.querySelector('output'),b:el.querySelector('b')}}
new ResizeObserver(()=>MEL.i.i.style.setProperty('--bw',MEL.i.b.clientWidth+'px')).observe(MEL.i.b);
let lastMeterState='',numT=0;
function bandLevel(a,b){let s=0;for(let q=a;q<b;q++)s+=fd[q];return s/(b-a)/255}
function updMeters(live,iv,dt,wall){
  const st=live?'live':'idle';if(st!==lastMeterState){lastMeterState=st;$('#meters').classList.toggle('idle',!live);if(!live)for(const k of MK){AVG[k]=0;SHOW[k]=0;MEL[k].i.style.width='0';MEL[k].o.textContent='—'}}
  if(!live)return;
  const hz=ac.sampleRate/2048,bin=f=>Math.max(1,Math.min(1023,Math.round(f/hz))),raw={b:bandLevel(bin(30),bin(160)),m:bandLevel(bin(160),bin(2500)),h:bandLevel(bin(2500),bin(14000))};
  const tau=A?4*60/A.bpm:2,k1=1-Math.exp(-dt/tau);
  for(const k of['b','m','h'])AVG[k]+=(raw[k]-AVG[k])*k1;
  AVG.i+=(iv-AVG.i)*k1;
  const sc2=v=>(v-.12)/.78,tgt={b:sc2(AVG.b),m:sc2(AVG.m),h:sc2(AVG.h),i:AVG.i};
  for(const k of MK){SHOW[k]+=(clamp(tgt[k],0,1)-SHOW[k])*Math.min(1,dt*4);MEL[k].i.style.width=`calc(${(SHOW[k]*100).toFixed(1)}% - 4px)`}
  if(wall-numT>.5){numT=wall;for(const k of MK)MEL[k].o.textContent=String(Math.round(SHOW[k]*100))}}
/* ---------------- render quality ---------------- */
let rsCap=2,slowT=0,fastT=0;
function setRS(v){v=Math.round(clamp(v,1,rsCap)*4)/4;if(v===RS)return;RS=v;for(const c of[sc,pc,tc,oc]){c.width=Math.round(W*RS);c.height=Math.round(H*RS)}}
function wantRS(){const r=glc&&glc.isConnected?glc.width:sc.width;return clamp(r/W,1,rsCap)}
function qualityTick(dt){const want=wantRS();if(want<RS-.01){setRS(want);return}
  if(dt>.026){slowT+=dt;fastT=0;if(slowT>1.5&&RS>1){rsCap=Math.max(1,RS-.5);setRS(rsCap);slowT=0}}else{slowT=Math.max(0,slowT-dt*.5);fastT+=dt;if(fastT>8&&RS<want){setRS(Math.min(want,RS+.25));fastT=0}}}
setTimeout(()=>setRS(wantRS()),300);
