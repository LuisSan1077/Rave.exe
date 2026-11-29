/* RAVE.EXE · Canvas setup, palettes, seeded RNG and drawing helpers. */
/* ---------------- visuals engine ---------------- */
const W=800,H=600;let RS=1;const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const sc=mk();let x=sc.getContext('2d');const pc=mk(),px2=pc.getContext('2d'),tc=mk(),tx=tc.getContext('2d'),oc=mk(),ox=oc.getContext('2d');
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pk=(r,a)=>a[Math.floor(r()*a.length)],rr=(r,a,b)=>a+r()*(b-a),rand32=()=>crypto.getRandomValues(new Uint32Array(1))[0];
let rs=1;const rand=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
const _rgb=new Map();function rgbOf(h){let v=_rgb.get(h);if(!v){v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));_rgb.set(h,v)}return v}
const col=(c,a=1)=>{const v=rgbOf(c);return`rgba(${v[0]},${v[1]},${v[2]},${clamp(a,0,1).toFixed(3)})`};
function mixHex(a,b,t){const A=rgbOf(a),B=rgbOf(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function textTheme(P){const hi=P.c[2]==='#ffffff'?P.c[1]:P.c[2];return{
  stops:[[0,'#ffffff'],[.32,mixHex(hi,'#ffffff',.35)],[.5,P.c[0]],[.54,mixHex(P.c[0],'#000000',.4)],[.66,'#ffffff'],[1,P.c[1]]],
  stroke:P.light?P.ink:P.c[0],extrude:P.light?P.ink:mixHex(P.bg0,'#000000',.6),glow:P.c[0],band:P.light?col(P.bg1,.6):col(P.bg0,.65),
  small:P.light?P.ink:mixHex(P.c[0],'#ffffff',.25),star:P.light?'#ffffff':mixHex(hi,'#ffffff',.4)}}
function hsl2hex(h,s,l){h=((h%360)+360)%360;s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return'#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
const PAL={
  bubblegum:{light:1,bg0:'#ff86bb',bg1:'#ffc3a6',c:['#8d7cf0','#f7d75a','#ffffff'],ink:'#2a1430',win:'#fff8ee',bar:'#8d7cf0'},
  lavenderOS:{light:1,bg0:'#c9b6ff',bg1:'#ffd6f0',c:['#5a4ad0','#ff7fb6','#ffffff'],ink:'#231a4a',win:'#fbf7ff',bar:'#5a4ad0'},
  peachy:{light:1,bg0:'#ffb48f',bg1:'#ffe3c4',c:['#ff5d8f','#7a6cf0','#fff7d6'],ink:'#3a1424',win:'#fffaf2',bar:'#ff5d8f'},
  holo:{light:1,bg0:'#ffd1f3',bg1:'#c8f1ff',c:['#b48cff','#38c6f0','#ff8fd8'],ink:'#3b2a5a',win:'#ffffff',bar:'#b48cff'},
  mint:{light:1,bg0:'#b8f5e0',bg1:'#f0fff6',c:['#ff7fb6','#7a6cf0','#2bd4a4'],ink:'#14302a',win:'#ffffff',bar:'#2bd4a4'},
  lemon:{light:1,bg0:'#fff3a8',bg1:'#ffd0e6',c:['#ff5da2','#6c8cff','#30c49a'],ink:'#2a1430',win:'#fffdf2',bar:'#6c8cff'},
  cyberBlue:{light:0,bg0:'#05082e',bg1:'#2a1a8a',c:['#3ad7ff','#ff4fd8','#ffffff'],ink:'#e8f6ff',win:'#0d1450',bar:'#ff4fd8'},
  ultraviolet:{light:0,bg0:'#0b0420',bg1:'#3b0f6e',c:['#ff3df2','#7df9ff','#fff36b'],ink:'#f6ecff',win:'#1a0838',bar:'#ff3df2'},
  sunsetGrid:{light:0,bg0:'#12002a',bg1:'#ff4f8b',c:['#ffd36e','#ff4fd8','#61e8ff'],ink:'#fff3e0',win:'#2a0a3a',bar:'#ffd36e'},
  bubbleNight:{light:0,bg0:'#1a0626',bg1:'#4a0f4f',c:['#ff8fd0','#ffd1f3','#8ef3ff'],ink:'#fff0fb',win:'#2c0b33',bar:'#ff8fd0'},
  phosphor:{light:0,bg0:'#010e07',bg1:'#03200f',c:['#00ff9c','#7dffc8','#d6ffe9'],ink:'#d6ffe9',win:'#02170c',bar:'#00ff9c'},
  amberCRT:{light:0,bg0:'#120800',bg1:'#2a1400',c:['#ffb000','#ffd27a','#fff1cc'],ink:'#fff1cc',win:'#1d0e00',bar:'#ffb000'},
  chromeBW:{light:0,bg0:'#030303',bg1:'#151515',c:['#ffffff','#9a9a9a','#e6e6e6'],ink:'#ffffff',win:'#101010',bar:'#ffffff'},
  cherry:{light:1,bg0:'#ffd3dc',bg1:'#fff0f3',c:['#ff3b6b','#7a6cf0','#ffd23f'],ink:'#3a0f1e',win:'#ffffff',bar:'#ff3b6b'},
  aqua:{light:1,bg0:'#9ff0ff',bg1:'#e8fdff',c:['#2b8cff','#ff6fd8','#ffe066'],ink:'#0f2a40',win:'#ffffff',bar:'#2b8cff'},
  babyblue:{light:1,bg0:'#bfe3ff',bg1:'#f3e8ff',c:['#6c7bff','#ff8fd0','#ffd84a'],ink:'#1c2350',win:'#ffffff',bar:'#6c7bff'},
  creamMono:{light:1,bg0:'#f6efe2',bg1:'#e9dfcc',c:['#ff5d8f','#7a6cf0','#1d1a16'],ink:'#1d1a16',win:'#ffffff',bar:'#1d1a16'},
  limeacid:{light:0,bg0:'#081400',bg1:'#1e3a00',c:['#c6ff00','#ff4fd8','#ffffff'],ink:'#f4ffd6',win:'#0f2200',bar:'#c6ff00'},
  grape:{light:0,bg0:'#14002a',bg1:'#3a0a6a',c:['#b48cff','#ff7ad9','#7df9ff'],ink:'#f3e9ff',win:'#22073f',bar:'#b48cff'},
  iceChrome:{light:1,bg0:'#e6f4ff',bg1:'#9fcfff',c:['#2f6bff','#ff4fb8','#ffffff'],ink:'#0f2340',win:'#f4f9ff',bar:'#2f6bff'},
  aeroPastel:{light:1,bg0:'#f3e9ff',bg1:'#cfefff',c:['#b28cff','#ff7ad9','#5fd6ff'],ink:'#2a1f4a',win:'#ffffff',bar:'#b28cff'},
  glitchMelt:{light:0,bg0:'#120018',bg1:'#2a0b3a',c:['#ff2fa0','#2fe6c8','#ffb347'],ink:'#ffffff',win:'#1a0626',bar:'#ff2fa0'},
  neonTribal:{light:0,bg0:'#07070c',bg1:'#161328',c:['#ff5ad7','#c6ff4a','#b58cff'],ink:'#ffffff',win:'#120f20',bar:'#ff5ad7'},
  chromeIce:{light:0,bg0:'#050b14',bg1:'#1a2a3e',c:['#dff6ff','#8fb8d8','#ffffff'],ink:'#f0fbff',win:'#0b1624',bar:'#8fb8d8'}
};
function makePalette(r,fam){
  if(fam==='any')fam=pk(r,['phosphor','neon','chrome','y2k','free','free']);
  const famPal={phosphor:['phosphor','phosphor','amberCRT'],neon:['cyberBlue','ultraviolet','sunsetGrid','bubbleNight','limeacid','grape','glitchMelt','neonTribal','glitchMelt'],chrome:['chromeBW','chromeIce','chromeIce','iceChrome'],y2k:['bubblegum','lavenderOS','peachy','holo','mint','lemon','cherry','aqua','babyblue','creamMono','iceChrome','aeroPastel','aeroPastel','iceChrome']};
  if(famPal[fam]&&r()<.55)return{...PAL[pk(r,famPal[fam])],fam};
  const h=r()*360;
  if(fam==='phosphor'){const g=pk(r,[140,150,40,185,0,275]);return{fam,light:0,bg0:hsl2hex(g,70,2),bg1:hsl2hex(g,60,7),c:[hsl2hex(g,100,52),hsl2hex(g+8,100,70),hsl2hex(g-6,90,86)],ink:hsl2hex(g,100,88),win:hsl2hex(g,70,6),bar:hsl2hex(g,100,52)}}
  if(fam==='chrome'){const tint=hsl2hex(h,90,62);return{fam,light:0,bg0:'#030303',bg1:'#141414',c:['#ffffff','#a8a8a8',r()<.4?tint:'#e0e0e0'],ink:'#ffffff',win:'#101010',bar:'#ffffff'}}
  if(fam==='y2k'){const b=pk(r,[330,320,300,345,195,45,270,160]);return{fam,light:1,bg0:hsl2hex(b,90,77),bg1:hsl2hex(b+35,90,85),c:[hsl2hex(b+200,75,60),hsl2hex(48,95,60),'#ffffff'],ink:hsl2hex(b+300,45,14),win:'#fffaf2',bar:hsl2hex(b+200,75,60)}}
  if(fam==='neon')return{fam,light:0,bg0:hsl2hex(h,70,4),bg1:hsl2hex(h+30,70,14),c:[hsl2hex(h+180,100,60),hsl2hex(h+120,100,62),hsl2hex(h+240,90,72)],ink:'#ffffff',win:hsl2hex(h,60,10),bar:hsl2hex(h+180,100,60)};
  const sch=pk(r,[[0,30,60],[0,180,30],[0,120,240],[0,150,210],[0,90,180]]),light=r()<.25;
  return{fam:'free',light:light?1:0,bg0:hsl2hex(h+180,light?60:55,light?86:4),bg1:hsl2hex(h+200,light?70:60,light?93:12),c:sch.map(d=>hsl2hex(h+d,92,light?46:60)),ink:light?hsl2hex(h,40,12):'#ffffff',win:light?'#ffffff':hsl2hex(h,40,8),bar:hsl2hex(h,92,light?46:60)};
}

/* ---------- drawing helpers ---------- */
function star4(cx,cy,r,k=.26){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*k:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()}
function starN(n,R,ri){x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?ri:R;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath()}
function shape(n,r){x.beginPath();if(!n){x.arc(0,0,Math.max(0,r),0,TAU);return}for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()}
function rrect(px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}
function heart(cx,cy,s){x.beginPath();x.moveTo(cx,cy+s*.45);x.bezierCurveTo(cx-s*1.2,cy-s*.3,cx-s*.5,cy-s*1.1,cx,cy-s*.45);x.bezierCurveTo(cx+s*.5,cy-s*1.1,cx+s*1.2,cy-s*.3,cx,cy+s*.45);x.closePath()}
function sticker(k,s){const fs=()=>{x.fill();x.stroke()};x.beginPath();
  if(k==='bolt'){x.moveTo(-.2*s,-s);x.lineTo(.5*s,-s);x.lineTo(.08*s,-.12*s);x.lineTo(.5*s,-.12*s);x.lineTo(-.35*s,s);x.lineTo(-.04*s,.15*s);x.lineTo(-.45*s,.15*s);x.closePath();fs()}
  else if(k==='saturn'){const fill=x.fillStyle;x.save();x.rotate(-.35);x.beginPath();x.ellipse(0,0,s*1.05,s*.3,0,Math.PI,TAU);x.lineWidth=s*.16;x.strokeStyle=fill;x.stroke();x.restore();
    x.beginPath();x.arc(0,0,s*.55,0,TAU);fs();x.save();x.rotate(-.35);x.beginPath();x.ellipse(0,0,s*1.05,s*.3,0,0,Math.PI);x.lineWidth=s*.16;x.strokeStyle=fill;x.stroke();x.restore()}
  else if(k==='alien'){x.moveTo(0,s*.95);x.bezierCurveTo(-s*.5,s*.6,-s*.85,-s*.1,-s*.7,-s*.5);x.bezierCurveTo(-s*.5,-s*1.05,s*.5,-s*1.05,s*.7,-s*.5);x.bezierCurveTo(s*.85,-s*.1,s*.5,s*.6,0,s*.95);fs();
    const ink=x.strokeStyle;x.shadowBlur=0;x.fillStyle=ink;for(const sd of[-1,1]){x.beginPath();x.ellipse(sd*s*.3,-s*.12,s*.28,s*.13,sd*.5,0,TAU);x.fill()}}
  else if(k==='moon'){x.arc(0,0,s*.85,Math.PI*.3,Math.PI*1.7);x.arc(s*.35,0,s*.66,Math.PI*1.42,Math.PI*.58,true);x.closePath();fs()}
  else if(k==='spark'){star4(0,0,s*1.15,.2);fs()}
  else if(k==='flameheart'){heart(0,s*.25,s*.85);fs();for(const f of[-.45,0,.45]){x.beginPath();x.moveTo(f*s-.2*s,-.3*s);x.quadraticCurveTo(f*s-.25*s,-.85*s,f*s+.05*s,-1.15*s);x.quadraticCurveTo(f*s+.02*s,-.7*s,f*s+.22*s,-.3*s);x.closePath();fs()}}
  else if(k==='butterfly'){for(const sd of[-1,1]){x.beginPath();x.moveTo(0,-s*.05);x.quadraticCurveTo(sd*s*.35,-s*1.05,sd*s*1.15,-s*.95);x.quadraticCurveTo(sd*s*.85,-s*.2,sd*s*.1,s*.05);x.closePath();fs();
      x.beginPath();x.moveTo(0,s*.05);x.quadraticCurveTo(sd*s*.75,s*.2,sd*s*.8,s*.9);x.quadraticCurveTo(sd*s*.3,s*.55,0,s*.25);x.closePath();fs()}
    x.beginPath();x.ellipse(0,0,s*.08,s*.45,0,0,TAU);x.fillStyle=x.strokeStyle;x.fill()}
  else if(k==='checkheart'){heart(0,s*.1,s);fs();x.save();heart(0,s*.1,s);x.clip();x.fillStyle='rgba(0,0,0,.28)';const c=s*.28;for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)if((i+j)%2===0)x.fillRect(i*c,j*c,c,c);x.restore();heart(0,s*.1,s);x.stroke()}
  else{const pts=[];for(let i=0;i<=8;i++)pts.push([-1.2*s+i*.3*s,(i%2?-1:1)*.32*s]);const fill=x.fillStyle,ink=x.strokeStyle;x.lineJoin='miter';
    x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.lineWidth=s*.2+3;x.strokeStyle=ink;x.stroke();x.lineWidth=s*.2;x.strokeStyle=fill;x.stroke()}}
function cloud(cx,cy,s,ink){const P=[[-1,0,.6],[-.45,-.35,.75],[.35,-.3,.7],[.95,0,.55],[0,.12,.7]];x.lineWidth=5;x.strokeStyle=ink;for(const[a,b,r]of P){x.beginPath();x.arc(cx+a*s,cy+b*s,r*s,0,TAU);x.stroke()}x.fillStyle='#ffffff';for(const[a,b,r]of P){x.beginPath();x.arc(cx+a*s,cy+b*s,r*s,0,TAU);x.fill()}}
function smile(cx,cy,r,k,ink='#2a1430'){x.fillStyle='#f7d75a';x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.stroke();x.fillStyle=ink;
  if(k===2){x.font=`${Math.round(r*.6)}px VT323, monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText('404',cx,cy-r*.2)}
  else if(k===1){for(const o of[-.4,0,.4]){x.beginPath();x.ellipse(cx+o*r,cy-r*.2,r*.1,r*.2,0,0,TAU);x.fill()}}else{for(const o of[-.32,.32]){x.beginPath();x.ellipse(cx+o*r,cy-r*.22,r*.09,r*.16,0,0,TAU);x.fill()}}
  x.beginPath();for(let i=0;i<=20;i++){const u=i/20,qx=cx-r*.55+u*r*1.1,qy=cy+r*.25+Math.sin(u*Math.PI*3)*r*.08+Math.sin(u*Math.PI)*r*.12;i?x.lineTo(qx,qy):x.moveTo(qx,qy)}x.stroke()}
function cd(cx,cy,r,a,ink='#2a1430'){x.save();x.translate(cx,cy);x.rotate(a);let g;
  if(x.createConicGradient){g=x.createConicGradient(0,0,0);['#fff6c9','#8fc8ff','#ffd0f0','#fff6c9','#c7a8ff','#ffe28a','#fff6c9'].forEach((c,i,arr)=>g.addColorStop(i/(arr.length-1),c))}else g='#e9e6ff';
  x.fillStyle=g;x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.fillStyle='#dfe8ff';x.beginPath();x.arc(0,0,r*.25,0,TAU);x.fill();x.stroke();x.fillStyle='#ff9cc6';x.beginPath();x.arc(0,0,r*.09,0,TAU);x.fill();x.stroke();x.restore()}
function globe(cx,cy,r,a,ink='#2a1430',fill='#fff8ee'){x.strokeStyle=ink;x.lineWidth=2.5;x.fillStyle=fill;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.stroke();
  for(let k=0;k<6;k++){const w=Math.cos(a+k*Math.PI/6)*r;x.beginPath();x.ellipse(cx,cy,Math.abs(w),r,0,0,TAU);x.stroke()}
  for(let k=-2;k<=2;k++){const yy=cy+k*r*.35,hw=Math.sqrt(Math.max(0,r*r-(k*r*.35)**2));x.beginPath();x.moveTo(cx-hw,yy);x.lineTo(cx+hw,yy);x.stroke()}}
function ringHalf(rx,ry,lw,ink,hi,front){x.beginPath();x.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:TAU);x.lineCap='butt';x.strokeStyle=ink;x.lineWidth=lw;x.stroke();x.strokeStyle=hi;x.lineWidth=lw*.45;x.stroke()}
function ringRider(rx,ry,a,size,ink){const sy=Math.sin(a),d=.75+.25*sy;x.globalAlpha=sy<0?.75:1;x.fillStyle='#ffffff';x.strokeStyle=ink;x.lineWidth=2.5;star4(Math.cos(a)*rx,sy*ry,size*d,.4);x.fill();x.stroke();x.globalAlpha=1}
function planet(cx,cy,r,a,P,tilt=-.35,t=0){const ink=P.light?P.ink:P.c[0],hi=P.light?'#ffffff':'rgba(255,255,255,.55)',rx=r*1.5,ry=r*.42,lw=Math.max(5,r*.13),a2=t*1.4,front=Math.sin(a2)>0;
  x.save();x.translate(cx,cy);x.rotate(tilt);ringHalf(rx,ry,lw,ink,hi,false);if(!front)ringRider(rx,ry,a2,r*.26,ink);x.restore();
  globe(cx,cy,r,a,ink,P.light?P.win:'#120d1c');
  x.save();x.translate(cx,cy);x.rotate(tilt);ringHalf(rx,ry,lw,ink,hi,true);if(front)ringRider(rx,ry,a2,r*.26,ink);x.restore()}
function win(px,py,w,h,msg,P,btn=true){x.fillStyle=P.win;x.strokeStyle=P.ink;x.lineWidth=2.5;x.fillRect(px,py,w,h);x.strokeRect(px,py,w,h);
  x.fillStyle=P.bar;x.fillRect(px,py,w,24);x.strokeRect(px,py,w,24);for(let i=0;i<3;i++){x.fillStyle=P.win;x.fillRect(px+w-64+i*20,py+5,14,14);x.strokeRect(px+w-64+i*20,py+5,14,14)}
  if(msg){const tc2=P.light?P.bar:P.c[0];x.fillStyle=tc2;x.font="26px VT323, monospace";const fz=Math.min(28,26*(w-24)/x.measureText(msg).width);x.font=`${fz}px VT323, monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(msg,px+w/2,py+24+(h-24)*(btn?.38:.5));
    if(btn&&h>=100){x.font="22px VT323, monospace";for(const[bx,l]of[[w*.2,'OK'],[w*.58,'=)']]){x.fillStyle=P.win;x.fillRect(px+bx,py+h-34,w*.22,22);x.strokeRect(px+bx,py+h-34,w*.22,22);x.fillStyle=tc2;x.fillText(l,px+bx+w*.11,py+h-23)}}}}
const DEF_WIN={win:'#fff8ee',ink:'#2a1430',bar:'#8d7cf0',light:1,c:['#8d7cf0']};
const POPMSG=['DANCE.EXE is running','404: chill not found','Too much bass?','Low battery, high vibes','Cannot stop. Will not stop.','New message: JUMP','Upload complete: VIBES','Warning: floor overheating','Rendering new vibe…','Speakers.exe at 110%','You’ve got beats','Connecting to dancefloor…','Glitter.dll loaded','Do you want to keep dancing?'];
function popup(p,t,P=DEF_WIN){const age=t-p.t0,s=Math.min(1,age*8)*(age>p.life-.15?Math.max(0,(p.life-age)/.15):1);if(s<=0)return;
  x.save();x.translate(p.x+130,p.y+60);x.scale(s,s);x.translate(-130,-60);win(0,0,260,120,p.msg,P);x.restore()}
const WORDS=['RAVE','2000','CYBER','ONLINE','XOXO','DIGITAL','LOADING','STAR','NEON','404','VIBE','HYPER','DREAM','CLUB','ERROR','PLAY','BASS','GLOW','LUV','REWIND','SIGNAL'];
const DATA=['SYS 2000','BUFFER OK','MEM 64MB','DIAL-UP','PING OK','FILE.ZIP','BOOT OK','LINK UP','VIBE.DLL','SYNC 100%','DISC 01','TRACK 07','BASS ON','LOOP ON','ONLINE','SAVED','PLAYING','LEVEL MAX'];

