/* RAVE.EXE · Offline track analysis: tempo + beat grid, intensity curve, drops and genre guess. */
/* ---------------- analysis ---------------- */
function detectBpm(L,R,sr){
  const hop=Math.round(sr/172),fps=sr/hop,N=Math.min(Math.floor(L.length/hop)-1,Math.floor(150*fps));
  if(N<fps*8)return{bpm:120,grid:0};
  const E=new Float32Array(N),c=1-Math.exp(-TAU*150/sr);let lp=0;
  for(let f=0;f<N;f++){let s=0;for(let i=f*hop,e=i+hop;i<e;i++){const x=(L[i]+R[i])*.5;lp+=(x-lp)*c;s+=lp*lp*4+x*x*.25}E[f]=Math.log(1e-9+s)}
  const O=new Float32Array(N);let acc=0;
  for(let f=1;f<N;f++){const v=Math.max(0,E[f]-E[f-1]);acc+=v;if(f>16)acc-=Math.max(0,E[f-16]-E[f-17]);O[f]=Math.max(0,v-acc/Math.min(f,16))}
  const maxL=Math.ceil(4*60*fps/70)+2,AC=new Float32Array(maxL+2);
  for(let l=Math.floor(60*fps/190);l<=maxL;l++){let s=0;for(let f=0;f+l<N;f++)s+=O[f]*O[f+l];AC[l]=s/(N-l)}
  const ai=x=>{const i=Math.floor(x),f=x-i;return AC[i]*(1-f)+AC[i+1]*f};
  let best=120,bs=-1;
  for(let b=70;b<=180;b+=.01){const p=60*fps/b,pr=Math.exp(-.5*((Math.log2(b/125)/.6)**2)),s=(ai(p)+.7*ai(2*p)+.5*ai(4*p))*(.6+.4*pr);if(s>bs){bs=s;best=b}}
  if(Math.abs(best-Math.round(best))<.12)best=Math.round(best);
  const p=60*fps/best;let bp=0,bv=-1;
  for(let ph=0;ph<p;ph+=.5){let s=0;for(let x=ph;x<N-1;x+=p)s+=O[Math.round(x)];if(s>bv){bv=s;bp=ph}}
  return{bpm:Math.round(best*100)/100,grid:(bp*hop/sr)%(60/best)};
}
function analyzeTrack(b){
  const sr=b.sampleRate,L=b.getChannelData(0),R=b.numberOfChannels>1?b.getChannelData(1):L,n=b.length,hop=1024,fps=sr/hop,N=Math.max(1,Math.floor(n/hop));
  const rms=new Float32Array(N),lo=new Float32Array(N),hi=new Float32Array(N),cl=1-Math.exp(-TAU*150/sr),ch=1-Math.exp(-TAU*4000/sr);let l1=0,h1=0;
  for(let f=0;f<N;f++){let e=0,el=0,eh=0;for(let i=f*hop,end=Math.min(n,i+hop);i<end;i++){const x=(L[i]+R[i])*.5;l1+=(x-l1)*cl;h1+=(x-h1)*ch;const hx=x-h1;e+=x*x;el+=l1*l1;eh+=hx*hx}
    rms[f]=Math.sqrt(e/hop);lo[f]=e>0?el/e:0;hi[f]=e>0?eh/e:0}
  const {bpm,grid}=detectBpm(L,R,sr);
  const db=Array.from(rms,v=>20*Math.log10(v+1e-7)),act=db.filter(v=>v>-55).sort((a,b)=>a-b);
  const pct=q=>act.length?act[Math.floor(q*(act.length-1))]:-60,p10=pct(.1),p95=pct(.95),dyn=p95-p10;
  const win=Math.max(1,Math.round(fps*1.5)),sm=new Float32Array(N);let s=0;
  for(let f=0;f<N;f++){s+=db[f];if(f>=win)s-=db[f-win];sm[f]=s/Math.min(f+1,win)}
  const int=new Float32Array(N);for(let f=0;f<N;f++)int[f]=clamp((sm[f]-p10)/Math.max(3,p95-p10),0,1);
  let wl=0,wh=0,ws=0;for(let f=0;f<N;f++)if(db[f]>p10){const w=rms[f];wl+=lo[f]*w;wh+=hi[f]*w;ws+=w}
  const mLo=ws?wl/ws:.4,mHi=ws?wh/ws:.05;
  let ons=0,last=-99;for(let f=1;f<N;f++)if(db[f]-db[f-1]>2.5&&f-last>fps*.08&&db[f]>p10){ons++;last=f}
  const dens=ons/(N/fps);
  const bl=60/bpm,lowE=f=>{let m=0;for(let k=-1;k<=1;k++){const i=f+k;if(i>=0&&i<N){const v=lo[i]*rms[i]*rms[i];if(v>m)m=v}}return m};
  let fa=0,fc=0;for(let t=grid;t<n/sr;t+=bl){const a=lowE(Math.round(t*fps)),c2=lowE(Math.round((t+bl/2)*fps));if(a+c2>0){fa+=a/(a+c2);fc++}}
  const four=fc?fa/fc:.5;
  const drops=[];let lastD=-99;for(let f=Math.round(fps*4);f<N;f++){if(int[f]>.72&&f/fps-lastD>16){let mn=1;for(let k=Math.round(fps*.5);k<=Math.round(fps*4);k++)mn=Math.min(mn,int[f-k]);if(mn<.45){drops.push(f/fps);lastD=f/fps}}}
  const F={bpm,bass:clamp((mLo-.25)/.5,0,1),bright:clamp((mHi-.02)/.12,0,1),dens:clamp((dens-1)/5,0,1),dyn:clamp((dyn-6)/18,0,1),four:clamp((four-.5)/.3,0,1)};
  const g=(x,m,sd)=>Math.exp(-.5*(((x-m)/sd)**2)),T=bpm;
  const sc={
    'Techno':g(T,132,8)*(.3+F.four)*(.5+F.bass*.5)*(1.2-F.bright*.6),
    'House':g(T,124,6)*(.3+F.four)*(.6+F.bright*.6),
    'Hard Techno':g(T,150,10)*(.3+F.four)*(.6+F.bass*.4),
    'Drum & Bass':Math.max(g(T,174,8),g(T,87,5)*F.dens)*(.5+F.dens)*(.6+F.bright*.4)*(1.1-F.four*.6),
    'Dubstep / Bass':Math.max(g(T,140,6),g(T,70,5))*(.4+F.bass)*(.5+F.dyn)*(1.1-F.four*.7),
    'Hip-Hop / Trap':Math.max(g(T,90,12),g(T,140,8)*.8)*(.4+F.bass)*(1.1-F.four*.7),
    'Pop / Hyperpop':g(T,118,25)*.55*(.5+F.bright),
    'Ambient / Chill':g(T,95,35)*.6*Math.pow(1.15-F.dens,2)*(1.2-F.four*.5)
  };
  const ranked=Object.entries(sc).sort((a,b)=>b[1]-a[1]),tot=ranked.reduce((a,b)=>a+b[1],0)||1;
  const energy=.5*F.dens+.5*clamp((T-90)/70,0,1);
  const vibe=energy<.3?(F.bright>.5?'Dreamy':'Moody'):F.bright>.55&&F.bass<.6?'Euphoric':F.bass>.6&&F.bright<.45?(energy>.6?'Dark & driving':'Heavy'):energy>.7?'Aggressive':'Bouncy';
  let firstSlot=0;const slot=8*bl;for(let k=0;k<n/sr/slot;k++){if(int[Math.floor((grid+k*slot)*fps)]>.3){firstSlot=k;break}}
  return{bpm,grid,fps,int,drops,di:0,genre:ranked[0][0],conf:ranked[0][1]/tot,runner:ranked[1][0],vibe,firstSlot};
}

