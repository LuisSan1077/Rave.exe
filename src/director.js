/* RAVE.EXE · Picks the next visual, runs transitions, records and saves videos. */
/* ---------- picking the next visual + transitions ---------- */
const TRN={1:'Crossfade',2:'Glitch slices',3:'Pixel melt',4:'Wipe',5:'Iris',6:'Channel static',7:'Zoom punch',8:'RGB slide',9:'Dither dissolve',10:'Blinds',11:'VHS roll',12:'White flash'};
const TR_SMOOTH=[1,4,5,7,9],TR_GLITCH=[2,3,6,8,10,11,12],TR_DROP=[6,7,12,2,3];
const SRC_W={all:[.2,.45,.35],presets:[0,1,0],classics:[1,0,0],generated:[0,0,1]};
let S=null,sceneCount=0,hold=false,lastBar=-1,trType=0,trStart=-9,trDur=.6,idleT=0;const recent=[];
const buildFrom=rc=>rc.kind==='hero'?buildHero(rc.idx,rc.seed):rc.kind==='preset'?buildPreset(rc.idx,rc.seed):buildProc(rc.seed,rc.fam,rc.iv);
function logEv(e){if(!REPLAY&&buf)LOG.push({t:+now().toFixed(3),...e});syncBtn()}
function newScene(onDrop=false,given=null,cut=false){
  if(REPLAY&&!given&&buf)return;
  let rc=given;
  if(!rc){const seed=rand32(),r=Math.random,iv=+(A&&buf?A.int[clamp(Math.floor(now()*A.fps),0,A.int.length-1)]:.6).toFixed(3);
    let fam=famNow();if($('#selScene').value==='auto'&&r()<.35)fam='any';
    const w=SRC_W[$('#src').value],u=r()*(w[0]+w[1]+w[2]),kind=u<w[0]?'hero':u<w[0]+w[1]?'preset':'proc';let idx=0;
    if(kind==='hero'){const o=HERO.map((h,i)=>i).filter(i=>fam==='any'||HERO[i][1]===fam);idx=o.length?pk(r,o):Math.floor(r()*4)}
    else if(kind==='preset'){const all=PRESETS.map((p,i)=>i).filter(i=>fam==='any'||PRESETS[i][1]===fam);let o=all.filter(i=>!recent.includes(i));if(!o.length)o=all.length?all:PRESETS.map((p,i)=>i);idx=pk(r,o);recent.push(idx);if(recent.length>10)recent.shift()}
    rc={kind,seed,idx,fam,iv}}
  const next=buildFrom(rc);
  if(S&&!cut){ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,oc.width,oc.height);ox.drawImage(sc,0,0);startTransition(onDrop,given)}else trType=0;
  S=next;sceneCount++;for(const L of S.layers){const i=recentT.indexOf(L.type);if(i>=0)recentT.splice(i,1);recentT.push(L.type)}while(recentT.length>10)recentT.shift();$('#vid').textContent=`${S.name} · #${sceneCount}`;
  if(!given)logEv({ev:'scene',kind:rc.kind,seed:rc.seed,idx:rc.idx,fam:rc.fam,iv:rc.iv,drop:onDrop,tr:trType,td:+trDur.toFixed(3)});
}
function doMutate(){const ms=rand32();mutate(S,ms);logEv({ev:'mut',seed:ms})}
function applyEv(e,cut){if(e.ev==='scene')newScene(e.drop,e,cut);else if(e.ev==='mut')mutate(S,e.seed)}
function repSeek(t){const ev=REPLAY.events;let k=-1;for(let i=0;i<ev.length;i++){if(ev[i].t>t)break;if(ev[i].ev==='scene')k=i}
  if(k<0){repIdx=0;if(ev.length&&ev[0].ev==='scene'){applyEv(ev[0],true);repIdx=1}return}
  applyEv(ev[k],true);let i=k+1;for(;i<ev.length&&ev[i].t<=t;i++)if(ev[i].ev==='mut')mutate(S,ev[i].seed);repIdx=i}
function startTransition(drop,given){
  if(given){trType=given.tr||0;if(trType&&prog){trStart=performance.now()/1000;trDur=given.td||.5;uploadOld();$('#trn').textContent=TRN[trType]}else{trType=0;$('#trn').textContent='Hard cut'}return}const m=$('#trans').value;let pool=m==='smooth'?TR_SMOOTH:m==='glitchy'?TR_GLITCH:m==='cuts'?[]:TR_SMOOTH.concat(TR_GLITCH);if(drop&&(m==='mixed'||m==='glitchy'))pool=TR_DROP;
  if(!pool.length||!prog){trType=0;$('#trn').textContent=m==='cuts'?'Hard cut':'—';return}
  trType=pk(Math.random,pool);trStart=performance.now()/1000;const bl=A?60/A.bpm:.5;trDur=clamp(bl*(drop?1:pk(Math.random,[1,2])),.3,1.2);uploadOld();$('#trn').textContent=TRN[trType]}
$('#reroll').addEventListener('click',()=>{if(REPLAY&&buf){note('Turn off the replay to make new visuals.');return}newScene()});
const note=msg=>{$('#saveNote').textContent=msg};
let DL=null;(async()=>{try{if(window.claude&&claude.use)DL=await claude.use('downloads');else DL={save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}}catch(e){DL=null}
  if(!DL){$('#dlVid').hidden=true;note('Downloads aren’t available in this view. Open RAVE.EXE in a browser to save your videos.')}})();
const safeName=n=>(n||'track').replace(/[^\w\- .()]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80)||'track';
const recType=()=>{if(!window.MediaRecorder)return'';for(const t of['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])if(MediaRecorder.isTypeSupported(t))return t;return''};
const recOK=()=>!!recType()&&!!(glc.captureStream||sc.captureStream);
function startTake(){if(!buf||!recOK()||!ac)return;
  const vs=(prog?glc:sc).captureStream(30),dest=ac.createMediaStreamDestination();out.connect(dest);
  const type=recType(),vtype=type.replace(/,\s*(opus|mp4a[^,]*)/,''),vt=vs.getVideoTracks()[0],vt2=vt.clone();
  const mkRec=(tracks,mt,ab)=>new MediaRecorder(new MediaStream(tracks),{mimeType:MediaRecorder.isTypeSupported(mt)?mt:undefined,videoBitsPerSecond:6e6,...(ab?{audioBitsPerSecond:192e3}:{})});
  const ra=mkRec([vt,...dest.stream.getAudioTracks()],type,true),rv=mkRec([vt2],vtype,false),ca=[],cv=[],nm=curName;let left=2;
  const take={get state(){return ra.state},pause(){if(ra.state==='recording')ra.pause();if(rv.state==='recording')rv.pause()},resume(){if(ra.state==='paused')ra.resume();if(rv.state==='paused')rv.resume()},stop(){if(ra.state!=='inactive')ra.stop();if(rv.state!=='inactive')rv.stop()}};
  recorder=take;recHasData=false;
  ra.ondataavailable=e=>{if(e.data&&e.data.size){ca.push(e.data);if(!recHasData){recHasData=true;syncBtn()}}};
  rv.ondataavailable=e=>{if(e.data&&e.data.size)cv.push(e.data)};
  const done=()=>{if(--left)return;try{out.disconnect(dest)}catch(e){}vs.getTracks().forEach(tk=>tk.stop());vt2.stop();if(recorder===take)recorder=null;
    if(ca.length){recBlob={av:new Blob(ca,{type:ra.mimeType||type}),v:cv.length?new Blob(cv,{type:rv.mimeType||vtype}):null};recName=nm;note(`Recording of “${nm}” is ready. Press Download video to save it.`)}
    syncBtn();if(pendingAudio!==null){const w=pendingAudio;pendingAudio=null;saveVideo(w)}if(playing&&buf&&!recorder)startTake()};
  ra.onstop=done;rv.onstop=done;ra.start(1000);rv.start(1000);syncBtn()}
let pendingAudio=null;
function stopRec(){if(recorder&&recorder.state!=='inactive')recorder.stop()}
async function saveVideo(withAudio){if(!DL){note('Downloads aren’t available in this view. Open RAVE.EXE in a browser to save your videos.');return}if(!recBlob)return;
  const blob=withAudio||!recBlob.v?recBlob.av:recBlob.v,ext=blob.type.includes('mp4')?'mp4':'webm';if(!withAudio&&!recBlob.v)note('A video-only copy wasn’t available, so this one includes audio.');
  try{await DL.save({filename:`${safeName(recName)} - RAVE.EXE visuals${withAudio?'':' (no audio)'}.${ext}`,data:blob});note(withAudio?'Video saved with audio.':'Video saved without audio.')}
  catch(e){note(e&&e.code==='declined'?'Download cancelled. The recording is still here if you change your mind.':e&&e.code==='rate_limited'?'Another download is still open. Try again in a moment.':'The video couldn’t be saved here.')}}
const ask=$('#dlAsk'),closeAsk=()=>{ask.hidden=true;$('#dlVid').focus()};
ask.addEventListener('click',e=>{if(e.target===ask){closeAsk();return}const b=e.target.closest('[data-aud]');if(!b)return;const v=b.dataset.aud;closeAsk();if(v==='x')return;const w=v==='1';
  if(recorder&&recorder.state!=='inactive'){pendingAudio=w;note('Finishing the recording…');stopRec()}else saveVideo(w)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ask.hidden)closeAsk()});
$('#dlVid').addEventListener('click',()=>{if(!(recBlob||(recorder&&recHasData)))return;ask.hidden=false;ask.querySelector('[data-aud="1"]').focus()});

$('#hold').addEventListener('click',e=>{hold=!hold;e.currentTarget.setAttribute('aria-pressed',hold);e.currentTarget.textContent=hold?'Holding':'Hold this one';e.currentTarget.classList.toggle('pri',hold)});

