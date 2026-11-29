/* RAVE.EXE · The four hand-made classic scenes. */
/* ---------- classic scenes (the originals), now usable as base layers ---------- */
const city={b1:[],b2:[]};
{rs=7;for(const[arr,hmin,hmax]of[[city.b2,70,200],[city.b1,110,250]]){let q=-10;while(q<W){const w=40+rand()*70;arr.push({x:q,w,h:hmin+rand()*(hmax-hmin),bin:3+Math.floor(rand()*60)});q+=w+4}}}
const sparks=[],pops=[];let lastPopBeat=-1;
const HEROES={
  heroPhos(t,F){
    x.fillStyle=`rgba(1,14,7,${.3+.3*F.flash})`;x.fillRect(0,0,W,H);
    for(let gy=0;gy<24;gy++)for(let gx=0;gx<32;gx++){const q1=gx*25+12.5,q2=gy*25+12.5,d=Math.hypot(q1-W/2,q2-H/2)/500,v=F.spec[Math.min(300,2+Math.floor(d*120))]/255,r=v*v*10*(.5+F.I);
      if(r>.4){x.fillStyle=`rgba(0,255,156,${.2+.5*v})`;x.beginPath();x.arc(q1,q2,r,0,TAU);x.fill()}}
    x.save();x.translate(W/2,H/2);const N=14,sp=F.bpm/60*.25*(.35+F.I);
    for(let i=0;i<N;i++){const z=((i+t*sp)%N)/N,s=20+z*z*z*1100;x.save();x.rotate(z*.8+t*.12*(F.I+.2));x.strokeStyle=`rgba(0,255,156,${z})`;x.lineWidth=1+z*5*(.4+F.bass);x.strokeRect(-s/2,-s*.375,s,s*.75);x.restore()}
    x.restore();
    x.strokeStyle='rgba(190,255,225,.85)';x.lineWidth=2;x.beginPath();for(let i=0;i<256;i++){const v=(F.wave[i*8]-128)/128;x.lineTo(i/255*W,H*.5+v*H*.22*(1+F.bass))}x.stroke();
    x.fillStyle='rgba(0,255,156,.85)';x.font="24px VT323, monospace";x.textAlign='left';x.textBaseline='alphabetic';
    x.fillText(`BPM ${F.bpm.toFixed(0)} // ${F.genre.toUpperCase()}`,28,40);x.fillText('INT '+'█'.repeat(Math.round(clamp(F.I,0,1)*14)).padEnd(14,'░'),28,H-28);x.textAlign='right';x.fillText(F.clock,W-28,40)},
  heroCity(t,F){
    const hz=370,g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#03052a');g.addColorStop(1,'#3a1a8a');x.fillStyle=g;x.fillRect(0,0,W,hz);
    rs=3;for(let i=0;i<70;i++){const sx=rand()*W,sy=rand()*hz*.8,tw=.5+.5*Math.sin(t*3+i);x.fillStyle=`rgba(255,255,255,${.15+.7*tw*F.high})`;x.fillRect(sx,sy,2,2)}
    x.fillStyle='#fff';for(const[sx,sy,r]of[[120,70,16],[680,110,22],[560,40,10]]){star4(sx,sy,r*(.6+F.high*.8));x.fill()}
    const sr=100+F.bass*24,sg=x.createLinearGradient(0,hz-sr,0,hz);sg.addColorStop(0,'#8ff3ff');sg.addColorStop(1,'#ff3df2');x.fillStyle=sg;x.beginPath();x.arc(W/2,hz,sr,Math.PI,0);x.fill();
    x.fillStyle='#3a1a8a';for(let k=0;k<6;k++)x.fillRect(W/2-sr,hz-10-k*14,sr*2,3+k*.6);
    for(const b of city.b2){const h=b.h*(.6+.6*F.spec[b.bin]/255);x.fillStyle='#1d1768';x.fillRect(b.x,hz-h,b.w,h)}
    for(const b of city.b1){const h=b.h*(.7+.5*F.spec[b.bin]/255);x.fillStyle='#0b0a2e';x.fillRect(b.x,hz-h,b.w,h);x.strokeStyle='rgba(120,200,255,.55)';x.lineWidth=1;x.strokeRect(b.x+.5,hz-h+.5,b.w-1,h);
      x.fillStyle=`rgba(130,225,255,${.3+.65*F.mid})`;for(let wy=Math.floor(hz-h+10);wy<hz-12;wy+=16)for(let wx=Math.floor(b.x+6);wx<b.x+b.w-8;wx+=12)if((wx*7+wy*13+F.beatIdx)%5<2)x.fillRect(wx,wy,5,8)}
    x.fillStyle='#0a0420';x.fillRect(0,hz,W,H-hz);x.strokeStyle=`rgba(255,61,242,${.45+.55*F.beat})`;x.lineWidth=2;
    for(let i=-14;i<=14;i++){x.beginPath();x.moveTo(W/2+i*18,hz);x.lineTo(W/2+i*150,H);x.stroke()}
    const sp=(t*F.bpm/60*.5)%1;for(let k=0;k<12;k++){const z=(k+sp)/12,y=hz+(H-hz)*z*z;x.globalAlpha=z;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}x.globalAlpha=1;
    if(F.I>.55){x.strokeStyle='rgba(190,240,255,.5)';x.lineWidth=1;for(let i=0;i<Math.floor((F.I-.55)*70);i++){const yy=Math.random()*H,xx=Math.random()*W;x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+60+Math.random()*220,yy);x.stroke()}}},
  heroChrome(t,F){
    x.fillStyle='#050505';x.fillRect(0,0,W,H);
    const nb=48;for(let i=0;i<nb;i++){const v=F.spec[2+i*3]/255,h=v*v*H*.35*(.6+F.I);x.fillStyle=`rgba(255,255,255,${.1+.25*v})`;x.fillRect(i*(W/nb)+2,H-h,W/nb-4,h);x.fillRect(i*(W/nb)+2,0,W/nb-4,h*.5)}
    const tl=-.32+Math.sin(t*.3)*.08,ry=86+F.bass*24,a=t*F.bpm/60*Math.PI/2,fr=Math.sin(a)>0;
    x.save();x.translate(W/2,H/2);x.rotate(tl);ringHalf(330,ry,6,'#ffffff','#9a9a9a',false);if(!fr)ringRider(330,ry,a,22,'#000');x.restore();
    x.save();x.translate(W/2,H/2);x.rotate(t*.35+F.kick*.25);const r=105*(1+.25*F.bass+.15*F.kick),cg=x.createLinearGradient(-r,-r,r,r);
    cg.addColorStop(0,'#fff');cg.addColorStop(.45,'#7a7a7a');cg.addColorStop(.5,'#111');cg.addColorStop(.62,'#e6e6e6');cg.addColorStop(1,'#555');x.fillStyle=cg;star4(0,0,r,.22);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.restore();
    x.save();x.translate(W/2,H/2);x.rotate(tl);ringHalf(330,ry,6,'#ffffff','#9a9a9a',true);if(fr)ringRider(330,ry,a,22,'#000');x.restore();
    if(F.hit&&sparks.length<30)sparks.push({x:Math.random()*W,y:Math.random()*H,r:6+Math.random()*16,l:1});
    for(const s of sparks){x.fillStyle=`rgba(255,255,255,${s.l})`;star4(s.x,s.y,s.r*(1.4-s.l*.4));x.fill();s.l-=.035}
    for(let i=sparks.length-1;i>=0;i--)if(sparks[i].l<=0)sparks.splice(i,1);
    for(let i=0;i<450;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.25)';x.fillRect(Math.random()*W,Math.random()*H,2,2)}},
  heroY2K(t,F){
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff86bb');g.addColorStop(1,'#ffc3a6');x.fillStyle=g;x.fillRect(0,0,W,H);
    const hz=400;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;for(let gx=0;gx<=W;gx+=40){x.beginPath();x.moveTo(gx+.5,0);x.lineTo(gx+.5,hz);x.stroke()}for(let gy=0;gy<=hz;gy+=40){x.beginPath();x.moveTo(0,gy+.5);x.lineTo(W,gy+.5);x.stroke()}
    for(let i=-12;i<=12;i++){x.beginPath();x.moveTo(W/2+i*40,hz);x.lineTo(W/2+i*140,H);x.stroke()}
    const sp=(t*F.bpm/60*.25)%1;for(let k=0;k<10;k++){const z=(k+sp)/10,y=hz+(H-hz)*z*z;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
    planet(660,120,64,t*.7,PAL.bubblegum,-.35,t);
    x.fillStyle='#fff';for(const[sx,sy,r]of[[560,60,14],[740,240,10],[60,330,12],[420,40,9]]){star4(sx,sy,r*(.7+F.high*.8),.3);x.fill()}
    cd(110,480,62,t*F.bpm/60*1.2);cd(240,515,44,-t*F.bpm/60*1.5);
    const bi=F.beatIdx;for(let i=0;i<3;i++){const on=((bi%3)+3)%3===i;smile(470+i*96,480-(on?F.beat*28:F.beat*6),36,i)}
    if(F.I>.3&&bi!==lastPopBeat&&bi%(F.I>.7?1:2)===0){lastPopBeat=bi;pops.push({x:40+Math.random()*280,y:40+Math.random()*190,msg:pk(Math.random,POPMSG),t0:t,life:60/F.bpm*(F.I>.7?3:5)});if(pops.length>6)pops.shift()}
    for(let i=pops.length-1;i>=0;i--)if(t-pops[i].t0>pops[i].life||t<pops[i].t0)pops.splice(i,1);for(const p of pops)popup(p,t);
    x.fillStyle='#fff8ee';x.strokeStyle='#2a1430';x.lineWidth=2.5;x.fillRect(40,H-36,W-80,20);x.strokeRect(40,H-36,W-80,20);
    const C=['#f0645f','#f7a55a','#f7d75a','#8fd67a','#7ab6f0','#a98cf0'],nbk=Math.floor(F.prog*36);for(let i=0;i<nbk;i++){x.fillStyle=C[i%6];x.fillRect(44+i*((W-88)/36),H-32,(W-88)/36-3,12)}}
};
const RAINBOW=['#f0645f','#f7a55a','#f7d75a','#8fd67a','#7ab6f0','#b48cff'];

