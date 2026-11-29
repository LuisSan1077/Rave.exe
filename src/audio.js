/* RAVE.EXE · Web Audio graph: source -> analyser -> output. */
/* ---------------- audio ---------------- */
function audio(){
  if(ac){if(ac.state!=='running')ac.resume();return}
  ac=new (window.AudioContext||window.webkitAudioContext)();
  an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.55;out=ac.createGain();
  an.connect(out);out.connect(ac.destination);
}
const dur=()=>buf?buf.duration:0;
const now=()=>playing?clamp(ac.currentTime-startAt,0,dur()):offset;
function play(){if(!buf)return;audio();src=ac.createBufferSource();src.buffer=buf;src.connect(an);src.start(0,offset);startAt=ac.currentTime-offset;playing=true;
  const me=src;src.onended=()=>{if(src===me&&playing&&now()>=dur()-.1){playing=false;offset=0;src=null;syncBtn();stopRec()}};if(recorder&&recorder.state==='paused')recorder.resume();else if(!recorder&&autoRec)startTake();syncBtn()}
function pause(){if(!playing)return;offset=now();const s=src;src=null;playing=false;try{s.stop()}catch(e){}if(recorder&&recorder.state==='recording')recorder.pause();syncBtn()}
function seek(t){const was=playing;if(was)pause();offset=clamp(t,0,dur());if(A)A.di=A.drops.findIndex(d=>d>offset-.05);if(REPLAY)repSeek(offset);else LOG=LOG.filter(e=>e.t<=offset);lastBar=-1;if(was)play()}
const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',ICON_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
function syncBtn(){const pb=$('#play'),st=playing?'pause':'play';if(pb.dataset.st!==st){pb.dataset.st=st;pb.innerHTML=playing?ICON_PAUSE:ICON_PLAY;pb.setAttribute('aria-label',playing?'Pause':'Play')}pb.disabled=!buf;$('#rew').disabled=!buf;$('#lcdTag').textContent=!buf?'NO DISC':playing?'PLAYING':'PAUSED';$('#dlVid').disabled=!(recBlob||(recorder&&recHasData));$('#recDot').hidden=!(recorder&&recorder.state==='recording')}

