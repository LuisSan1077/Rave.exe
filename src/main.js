/* RAVE.EXE · The per-frame loop that ties everything together. */
/* ---------------- main loop ---------------- */
const pk2={b:.2,m:.2,h:.2};let prevB=0,prevH=0,kick=0,lastKick=0,hitT=0,dropT=-99;
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const specIdle=new Uint8Array(1024),waveIdle=new Uint8Array(2048).fill(128);
let lastTs=performance.now(),lastKv=-1;
newScene();
function frame(ts){
  const dt=clamp((ts-lastTs)/1000,.001,.1);lastTs=ts;const wall=ts/1000;
  const live=!!(buf&&ac&&playing),t=buf?now():wall;
  let spec=specIdle,wave=waveIdle,bass,mid,high;
  if(live){an.getByteFrequencyData(fd);an.getByteTimeDomainData(td);spec=fd;wave=td;
    let sb=0,sm=0,sh=0;for(let i=1;i<8;i++)sb+=fd[i];for(let i=8;i<94;i++)sm+=fd[i];for(let i=94;i<560;i++)sh+=fd[i];bass=sb/7/255;mid=sm/86/255;high=sh/466/255}
  else{for(let i=0;i<1024;i++)specIdle[i]=Math.max(0,Math.min(255,(150-i*.25)*(.6+.4*Math.sin(wall*2+i*.05))));for(let i=0;i<2048;i++)waveIdle[i]=128+Math.sin(i*.02+wall*3)*34*Math.sin(wall);
    bass=.35+.3*Math.max(0,Math.sin(wall*TAU*2));mid=.3;high=.3+.2*Math.sin(wall*7)}
  pk2.b=Math.max(pk2.b*.996,bass,.05);pk2.m=Math.max(pk2.m*.996,mid,.05);pk2.h=Math.max(pk2.h*.996,high,.05);
  const nb=bass/pk2.b,nm=mid/pk2.m,nh=high/pk2.h,react=$('#react').value/100,fxk=$('#fxamt').value/100;
  let kickHit=false;if(nb-prevB>.16&&wall-lastKick>.18){kick=1;lastKick=wall;kickHit=true}prevB=nb;kick*=Math.exp(-dt*8);
  const hit=nh-prevH>.12&&wall-hitT>.09;if(hit)hitT=wall;prevH=nh;
  const bpm=A?A.bpm:120,bl=60/bpm,grid=A?A.grid:0,ph=((((t-grid)/bl)%1)+1)%1,beat=Math.pow(1-ph,3),beatIdx=Math.floor((t-grid)/bl);
  const iv=A?A.int[clamp(Math.floor(t*A.fps),0,A.int.length-1)]:.5,lvl=nb*.5+nm*.3+nh*.2,I=clamp((.55*iv+.45*lvl)*react,0,1.2);
  if(A&&live&&A.di>=0&&A.di<A.drops.length&&t>=A.drops[A.di]){dropT=wall;A.di++;if(A.di>=A.drops.length)A.di=-1;if(!hold&&!REPLAY)newScene(true)}
  if(REPLAY&&live){const ev=REPLAY.events;while(repIdx<ev.length&&ev[repIdx].t<=t){applyEv(ev[repIdx],false);repIdx++}}
  if(live){const bar=Math.floor((t-grid)/(4*bl));if(bar!==lastBar){const first=lastBar<0;lastBar=bar;const ev=+$('#every').value;
    if(!hold&&!REPLAY&&!first&&bar>0){if(ev&&bar%ev===0)newScene();else if(bar%4===0)doMutate()}}}
  else if(!buf&&!hold){idleT+=dt;if(idleT>6){idleT=0;newScene()}}
  const flash=Math.exp(-(wall-dropT)*3)*.55;
  const F={spec,wave,bass:clamp(nb*react,0,1.3),mid:clamp(nm*react,0,1.3),high:clamp(nh*react,0,1.3),kick,kickHit,hit,beat,beatIdx,I,flash,bpm,dt,prog:buf?t/dur():(wall*.05)%1,
    genre:A?genreNow():'NO SIGNAL',clock:fmt(t),vnum:sceneCount,vid:S.seed.toString(16).toUpperCase().padStart(8,'0').slice(0,6)};
  qualityTick(dt);x.setTransform(RS,0,0,RS,0,0);
  renderScene(S,t,F);x.setTransform(1,0,0,1,0,0);
  const amt=$('#crt').value/100,fx=S.fx;let tp=1;if(trType){tp=(wall-trStart)/trDur;if(tp>=1){trType=0;tp=1}}
  if(prog){gl.viewport(0,0,glc.width,glc.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,sc);
    const pixU=(fx.pix?fx.pix*(1+kick*1.5):0)+(fx.pixKick?kick*8:0)+(flash>.25?flash*10:0);
    const hueU=S.hueOff+(fx.hueSpd?t*fx.hueSpd:0)+(fx.hueBeat?beatIdx*.6:0);
    const invU=Math.min(1,(fx.invBeat&&((beatIdx%4)+4)%4===0?beat*.9:0)+(fx.invDrop&&flash>.35?1:0));
    const strobe=fx.strobe&&I>.8&&beat>.75?.22:0;
    gl.uniform1f(U.time,wall%600);gl.uniform1f(U.amt,amt);gl.uniform1f(U.glitch,clamp(((I-.6)*1.2+flash*1.5)*amt*fxk,0,1));gl.uniform1f(U.flash,flash+strobe*fxk);gl.uniform1f(U.curve,.09*amt+.01);
    gl.uniform1f(U.pix,pixU*fxk);gl.uniform1f(U.post,fxk>.2?fx.post:0);gl.uniform1f(U.duo,fx.duo*Math.min(1,fxk));gl.uniform1f(U.hue,hueU*Math.min(1,fxk));gl.uniform1f(U.warp,fx.warp*(1+F.bass*2)*fxk);
    gl.uniform1f(U.vhs,fx.vhs*fxk);gl.uniform1f(U.dotsc,fx.dot*Math.min(1,fxk));gl.uniform1f(U.inv,invU*Math.min(1,fxk));gl.uniform1f(U.bloom,fx.bloom*(1+I*.6));gl.uniform1f(U.rgb,fx.rgb*(.5+fxk*.5));
    gl.uniform1f(U.tr,trType);gl.uniform1f(U.tp,tp);gl.uniform3fv(U.c1,hexv(S.P.bg0));gl.uniform3fv(U.c2,hexv(S.P.c[0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  if(buf){$('#time').textContent=`${fmt(t)} / ${fmt(dur())}`;}
  updMeters(live,iv,dt,wall);skyFrame(wall,F,live);
  if(Math.abs(kick-lastKv)>.03){lastKv=kick;bgEl.style.setProperty('--kick',kick.toFixed(2))}
  $('#ledP').classList.toggle('on',live);$('#ledB').classList.toggle('hot',beat>.5);$('#ledD').classList.toggle('hot',flash>.05);
  if(A&&mapImg){const m=map.getContext('2d');m.drawImage(mapImg,0,0);const q=t/dur()*map.width;m.fillStyle='#0b3a5c';m.fillRect(q-1,0,3,map.height)}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
