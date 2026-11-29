/* RAVE.EXE · Generated video clips, tinted to the current palette. */
/* ---------- generated video clips (tinted to the palette) ---------- */
const CLIPS=['tunnel','plasma','metaballs','voronoi','starburst','chrome','torus'],RAWCLIP=[5,6],VID={};
const clipCv=document.createElement('canvas');clipCv.width=400;clipCv.height=300;const ccx=clipCv.getContext('2d');
const probe=document.createElement('canvas');probe.width=probe.height=2;const pbx=probe.getContext('2d',{willReadFrequently:true});
function getClip(i){let v=VID[i];if(!v){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src='assets/clips/'+CLIPS[i]+'.mp4';v._ok=null;VID[i]=v;v.play().catch(()=>{})}
  v._use=performance.now();if(v.paused&&v._ok!==false)v.play().catch(()=>{});if(v.readyState<2)return null;
  if(v._ok===null){try{pbx.clearRect(0,0,2,2);pbx.drawImage(v,0,0,2,2);pbx.getImageData(0,0,1,1);v._ok=true}catch(e){v._ok=false;v.pause()}}return v._ok?v:null}
setInterval(()=>{const n=performance.now();for(const k in VID){const v=VID[k];if(!v.paused&&n-v._use>1500)v.pause()}},1000);
function clipFrame(L,F,P){const v=getClip(L.clip);if(!v)return null;const pr=clamp((F.bpm||120)/120*L.rate,.5,2);if(Math.abs(v.playbackRate-pr)>.05)v.playbackRate=pr;
  ccx.globalCompositeOperation='source-over';ccx.globalAlpha=1;ccx.drawImage(v,0,0,400,300);
  if(L.mode==='tint'){const g=ccx.createLinearGradient(0,0,400,300);g.addColorStop(0,P.c[L.ci]);g.addColorStop(.5,P.c[(L.ci+1)%3]);g.addColorStop(1,P.c[(L.ci+2)%3]);ccx.globalCompositeOperation='multiply';ccx.fillStyle=g;ccx.fillRect(0,0,400,300);ccx.globalCompositeOperation='source-over'}return clipCv}
const clipMake=r=>{const c=r()*CLIPS.length|0;return{clip:c,mode:RAWCLIP.includes(c)&&r()<.6?'raw':'tint',ci:r()*3|0,rate:rr(r,.75,1.25)}};
