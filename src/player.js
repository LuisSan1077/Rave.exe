/* RAVE.EXE · Loading files, the demo track, the fullscreen tip and transport. */
/* ---------------- loading ---------------- */
function setName(t){const box=$('#nm'),sp=$('#nmTxt');box.classList.remove('marq');sp.textContent=t;box.title=t;
  requestAnimationFrame(()=>{const over=sp.scrollWidth-box.clientWidth+24;if(over>0){const gap=' ★ ';sp.textContent=t+gap+t+gap;const one=(sp.scrollWidth)/2;box.style.setProperty('--ms',one+'px');box.style.setProperty('--md',Math.max(6,one/38).toFixed(1)+'s');box.classList.add('marq')}})}
function setStatus(t){setName(t)}
addEventListener('resize',()=>{const b=$('#nm');if(b&&b.title)setName(b.title)});
async function loadFile(file){
  if(!file)return;audio();pause();setStatus('Loading '+file.name+'…');
  try{const ab=await file.arrayBuffer();const b=await ac.decodeAudioData(ab);setStatus('Analysing…');await new Promise(r=>setTimeout(r,30));useBuffer(b,file.name.replace(/\.[^.]+$/,''))}
  catch(e){setStatus('Couldn’t read that file. Try an MP3 or WAV.')}
}
let tipT=0;function showFsTip(){const e=$('#fstip');if(document.fullscreenElement)return;clearTimeout(tipT);e.classList.remove('out');e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';tipT=setTimeout(()=>{e.classList.add('out');tipT=setTimeout(()=>{e.hidden=true;e.classList.remove('out')},450)},4000)}
function useBuffer(b,name){
  stopRec();buf=b;offset=0;A=analyzeTrack(b);curName=name;LOG=[];bgEl.style.setProperty('--beatdur',(60/A.bpm).toFixed(3)+'s');setName(name);$('#insert').hidden=true;
  applyAnalysis();drawMapBase();lastBar=-1;showFsTip();
  if(REPLAY){const ok=Math.abs((REPLAY.track.duration||0)-b.duration)<1.5;note(ok?`Replaying the saved show for “${REPLAY.track.name}”.`:`This replay was made for “${REPLAY.track.name}”, which looks like a different song. It will still play, but may not line up.`);repSeek(0)}else newScene();play();
}
const genreNow=()=>$('#selGenre').value==='auto'?A.genre:$('#selGenre').value;
const famNow=()=>{const v=$('#selScene').value;return v==='auto'?(A?FAMOF[genreNow()]:'any'):v};
function applyAnalysis(){
  if(!A)return;
  $('#genre').textContent=genreNow();
  $('#conf').textContent=$('#selGenre').value==='auto'?`Best guess, ${Math.round(A.conf*100)}% sure. Next closest: ${A.runner}.`:'Set by you in Settings.';
  $('#bpm').textContent=`${A.bpm.toFixed(1)} BPM`;$('#vibe').textContent=A.vibe;$('#scene').textContent=FAMNAME[famNow()];
}
$('#selGenre').addEventListener('change',()=>{applyAnalysis();newScene()});$('#selScene').addEventListener('change',()=>{applyAnalysis();if(!A)$('#scene').textContent=FAMNAME[famNow()];newScene()});$('#src').addEventListener('change',()=>newScene());
const fileIn=$('#file');
$$('[data-load]').forEach(b=>b.addEventListener('click',()=>{audio();fileIn.click()}));
fileIn.addEventListener('change',()=>{loadFile(fileIn.files[0]);fileIn.value=''});
let demoBuf=null;$$('[data-demo]').forEach(b=>b.addEventListener('click',async()=>{audio();pause();setStatus('Loading the demo…');
  try{if(!demoBuf){const r=await fetch('assets/demo/sols.mp3');if(!r.ok)throw new Error('missing');demoBuf=await ac.decodeAudioData(await r.arrayBuffer())}useBuffer(demoBuf,'S0L!S · Demo by RENE RIGS')}
  catch(e){await new Promise(r=>setTimeout(r,30));useBuffer(makeDemo(),'Demo · Pink Static (original)')}}));
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)loadFile(f)});
$('#play').addEventListener('click',()=>{audio();playing?pause():play()});
const goFs=()=>{const m=$('#monitor');try{if(document.fullscreenElement)document.exitFullscreen();else m.requestFullscreen().catch(()=>{})}catch(e){}};
$('#fs').addEventListener('click',goFs);$('#rew').addEventListener('click',()=>{if(buf)seek(0)});
addEventListener('keydown',e=>{if(e.target.closest('textarea,input,select'))return;if(e.key===' '&&buf){e.preventDefault();audio();playing?pause():play()}else if(e.key==='f'||e.key==='F')goFs()});
/* ---------------- demo track (original, made in the page) ---------------- */
function makeDemo(){
  const sr=ac.sampleRate,bpm=130,bars=48,q=60/bpm/4,n=Math.ceil((bars*16*q+1.5)*sr),Lc=new Float32Array(n),Rc=new Float32Array(n);
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1};const NZ=new Float32Array(sr);for(let i=0;i<sr;i++)NZ[i]=rnd();
  const off=()=>Math.floor((rnd()*.5+.5)*sr*.5);
  const add=(t,len,fn,pan=0)=>{const s0=Math.floor(t*sr);if(s0>=n)return;const m=Math.min(n-s0,Math.floor(len*sr)),gl=Math.min(1,1-pan),gr=Math.min(1,1+pan);for(let i=0;i<m;i++){const v=fn(i/sr,i);Lc[s0+i]+=v*gl;Rc[s0+i]+=v*gr}};
  const kick=t=>add(t,.45,x=>Math.sin(TAU*(42*x+120*(1-Math.exp(-32*x))/32))*Math.exp(-x*6.5));
  const hat=(t,v,open,pan=0)=>{let lp=0;const o=off();add(t,open?.28:.07,(x,i)=>{const z=NZ[(i+o)%sr];lp+=(z-lp)*.6;return(z-lp)*v*Math.exp(-x/(open?.06:.014))},pan)};
  const clap=(t,v)=>{let a=0,b=0;const o=off();add(t,.3,(x,i)=>{const z=NZ[(i+o)%sr];a+=(z-a)*.22;b+=((z-a)-b)*.45;const e=x<.03?Math.exp(-(x%.0105)*170):Math.exp(-(x-.03)*20);return b*e*v*1.7})};
  const crash=t=>{let lp=0;const o=off();add(t,2,(x,i)=>{const z=NZ[(i+o)%sr];lp+=(z-lp)*.7;return(z-lp)*.4*Math.exp(-x*2.2)})};
  const riser=(t,len)=>{let lp=0,hp=0;const o=off();add(t,len,(x,i)=>{const z=NZ[(i+o)%sr],k=x/len;lp+=(z-lp)*(.02+.5*k*k);hp+=(lp-hp)*.02;return(lp-hp)*.35*k*k})};
  const acid=(t,f,len,v,acc)=>{let low=0,band=0,ph=0;add(t,len,x=>{ph+=f/sr;const sw=2*(ph-Math.floor(ph))-1,fc=Math.min(4500,(acc?2400:950)*Math.exp(-x*(acc?8:13))+170),F=2*Math.sin(Math.PI*fc/sr);low+=F*band;const hi=sw-low-.2*band;band+=F*hi;return Math.tanh(low*1.8)*Math.min(1,x/.002)*Math.exp(-x*4)*(len-x<.008?(len-x)/.008:1)*v})};
  const pad=(t,fs,len)=>{let lp=0;const ph=fs.map(()=>0);add(t,len,x=>{let s=0;for(let k=0;k<fs.length;k++){ph[k]+=fs[k]/sr;s+=2*(ph[k]-Math.floor(ph[k]))-1}s/=fs.length;lp+=(s-lp)*.05;return lp*.5*Math.min(1,x/(len*.35))*Math.min(1,(len-x)/(len*.3))})};
  const PAT=[0,null,12,0,3,null,15,0,null,7,0,12,10,null,3,5],ACC=[2,6,11,14];
  for(let bar=0;bar<bars;bar++){
    const sec=bar<8?'intro':bar<16?'build':bar<32?'drop':bar<40?'break':'drop',bt=bar*16*q,sh=[0,-4,-2,-5][Math.floor(bar/4)%4];
    if(bar===16||bar===40)crash(bt);if(bar===14||bar===38)riser(bt,q*32);
    if(sec==='break'&&bar%4===0)pad(bt,[174.61,207.65,261.63,349.23,174.61*1.005],q*64);
    for(let s=0;s<16;s++){const t=bt+s*q;
      if(sec!=='break'&&!(bar===15&&s>=8)&&s%4===0)kick(t);
      if(sec!=='break'&&s%4===2)hat(t,.28,true);
      if(sec==='drop'&&s%4!==2)hat(t,s%2?.13:.08,false,s%4===1?.35:-.35);
      if(sec==='drop'&&(s===4||s===12))clap(t,.55);
      if((sec==='build'&&bar>=12||sec==='break'&&bar>=36)&&s%2===0)clap(t,.05+.3*(((bar%4)*16+s)/64));
      const p=PAT[s];if((sec==='drop'||sec==='build'&&s%2===0)&&p!==null)acid(t,43.65*Math.pow(2,(p+sh)/12),q*.95,sec==='build'?.3:.5,ACC.includes(s));
    }
  }
  let pk=1e-6;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(Lc[i]),Math.abs(Rc[i]));
  const g=1.35/pk;for(let i=0;i<n;i++){Lc[i]=Math.tanh(Lc[i]*g)*.9;Rc[i]=Math.tanh(Rc[i]*g)*.9}
  const b=ac.createBuffer(2,n,sr);b.copyToChannel(Lc,0);b.copyToChannel(Rc,1);return b;
}

