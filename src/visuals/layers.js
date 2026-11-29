/* RAVE.EXE · Every layer type the generator can combine (LT). */
/* ---------- layer types ---------- */
const LT={
  clipbg:{z:0,make:r=>({...clipMake(r),a:rr(r,.6,.95),zoom:rr(r,1,1.2)}),
    draw(L,t,F,P){const c=clipFrame(L,F,P);if(!c)return;const z=L.zoom*(1+F.kick*.035);x.globalAlpha=P.light?L.a*.5:L.a;x.drawImage(c,W/2-W*z/2,H/2-H*z/2,W*z,H*z);x.globalAlpha=1}},
  clipwin:{z:5,obj:1,txt:1,size:()=>[316,264],make:r=>clipMake(r),
    draw(L,t,F,P){const bx=Math.round(L.cx-158),by=Math.round(L.cy-132),ink=P.light?P.ink:'#ffffff',w=308,h=256;
      x.fillStyle='rgba(0,0,0,.35)';x.fillRect(bx+8,by+8,w,h);x.fillStyle=P.light?'#ffffff':'#0a0a14';x.fillRect(bx,by,w,h);
      x.fillStyle=col(P.c[L.ci]);x.fillRect(bx,by,w,26);x.fillStyle=P.light?'#ffffff':'#000000';for(let i=0;i<3;i++)x.fillRect(bx+w-24-i*20,by+6,14,14);
      x.font='400 20px VT323, monospace';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(`clip_${CLIPS[L.clip]}.mp4`,bx+8,by+14);x.fillStyle='#ffffff';x.fillText(`clip_${CLIPS[L.clip]}.mp4`,bx+8,by+14);
      const c=clipFrame(L,F,P);if(c)x.drawImage(c,bx+8,by+32,292,216);else{for(let i=0;i<200;i++){x.fillStyle=Math.random()<.5?'#ffffff':'#333333';x.fillRect(bx+8+Math.random()*288,by+32+Math.random()*212,4,4)}}
      x.strokeStyle=ink;x.lineWidth=3;x.strokeRect(bx+1.5,by+1.5,w-3,h-3);x.lineWidth=2;x.strokeRect(bx+8,by+32,292,216)}},
  solid3d:{z:4,obj:1,center:1,size:L=>[L.R*2.9,L.R*2.9],make:r=>({sh:pk(r,['cube','octa','icosa','tetra','stella','icosa']),mode:pk(r,['shaded','shaded','glass','wire']),R:rr(r,62,92),sp:rr(r,.3,.8),ci:r()*3|0,ax:rr(r,0,TAU)}),
    draw(L,t,F,P){const M=MESH[L.sh],a=t*L.sp+L.ax,b=t*L.sp*.73+F.kick*.25,c=t*L.sp*.31,s=L.R*(1+Math.min(F.bass,1.3)*.1),D=5,V=M.V.map(v=>R3(v,a,b,c)),Q=V.map(v=>PJ(v,L.cx,L.cy,s,D)),fill=P.c[L.ci],edge=P.light?P.ink:'#ffffff';
      if(L.mode!=='wire'){const fs=M.F.map(f=>{const cn=[0,1,2].map(k=>f.reduce((q,i)=>q+V[i][k],0)/f.length),l=Math.hypot(...cn),n=cn.map(q=>q/l);return{f,z:cn[2],vis:n[0]*cn[0]+n[1]*cn[1]+n[2]*(cn[2]+D)<0,lt:clamp(n[0]*L3[0]+n[1]*L3[1]+n[2]*L3[2],0,1)}}).sort((p,q)=>q.z-p.z);
        for(const o of fs){if(L.mode==='shaded'&&!o.vis)continue;x.beginPath();o.f.forEach((i,k)=>k?x.lineTo(Q[i][0],Q[i][1]):x.moveTo(Q[i][0],Q[i][1]));x.closePath();
          if(L.mode==='glass'){x.fillStyle=col(fill,o.vis?.3:.12);x.fill();x.strokeStyle=col(edge,o.vis?.95:.35);x.lineWidth=o.vis?2.2:1.2}else{x.fillStyle=shadeC(fill,.3+o.lt*1.05+F.kick*.12);x.fill();x.strokeStyle=P.light?col(P.ink,.75):'rgba(255,255,255,.5)';x.lineWidth=1.5}x.lineJoin='round';x.stroke()}}
      else{x.strokeStyle=col(fill);x.lineWidth=2.6;x.shadowColor=fill;x.shadowBlur=P.light?0:12;x.beginPath();for(const[i,j]of M.E){x.moveTo(Q[i][0],Q[i][1]);x.lineTo(Q[j][0],Q[j][1])}x.stroke();x.shadowBlur=0;x.fillStyle=edge;for(const q of Q){x.beginPath();x.arc(q[0],q[1],3.2*q[2],0,TAU);x.fill()}}}},
  torus3d:{z:4,obj:1,center:1,size:L=>[(L.R+L.r)*2.7,(L.R+L.r)*2.7],make:r=>({kind:pk(r,['torus','knot','knot']),pq:pk(r,[[2,3],[3,5],[2,5],[3,4]]),R:rr(r,72,92),r:rr(r,7,11),sp:rr(r,.25,.6),ci:r()*3|0,c2:r()*3|0}),
    draw(L,t,F,P){const a=t*L.sp,b=t*L.sp*.6+F.kick*.2,c=t*.13,D=600,R=L.R*(1+Math.min(F.bass,1.3)*.07),seg=[],pt=p=>{const q=R3(p,a,b,c);return[...PJ(q,L.cx,L.cy,1,D),q[2]]};
      if(L.kind==='knot'){const[p,q]=L.pq,N=240,C=[];for(let i=0;i<=N;i++){const u=i/N*TAU,rr2=2+Math.cos(q*u);C.push(pt([rr2*Math.cos(p*u)*R/3,rr2*Math.sin(p*u)*R/3,Math.sin(q*u)*R/3]))}
        for(let i=0;i<N;i++)seg.push([C[i],C[i+1]]);seg.sort((m,n)=>(n[0][3]+n[1][3])-(m[0][3]+m[1][3]));x.lineCap='round';
        for(const[m,n]of seg){const k=(m[2]+n[2])/2,dz=clamp((1.25-k)*2,0,1);x.strokeStyle=shadeC(P.c[L.ci],clamp(.2+(k-.88)*2.6,.18,1.15)+F.kick*.1);x.lineWidth=L.r*2*k;x.beginPath();x.moveTo(m[0],m[1]);x.lineTo(n[0],n[1]);x.stroke();
          x.strokeStyle=`rgba(255,255,255,${(.55*(1-dz)).toFixed(2)})`;x.lineWidth=L.r*.45*k;x.beginPath();x.moveTo(m[0]-L.r*.35*k,m[1]-L.r*.35*k);x.lineTo(n[0]-L.r*.35*k,n[1]-L.r*.35*k);x.stroke()}}
      else{const NU=28,NV=12,G=[];for(let i=0;i<=NU;i++){G.push([]);const u=i/NU*TAU;for(let j=0;j<=NV;j++){const v=j/NV*TAU,rr2=R+L.r*1.6*Math.cos(v);G[i].push(pt([rr2*Math.cos(u),rr2*Math.sin(u),L.r*1.6*Math.sin(v)]))}}
        for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){seg.push([G[i][j],G[i+1][j]]);seg.push([G[i][j],G[i][j+1]])}seg.sort((m,n)=>(n[0][3]+n[1][3])-(m[0][3]+m[1][3]));
        for(const[m,n]of seg){const k=(m[2]+n[2])/2;x.strokeStyle=col(k>1?P.c[L.ci]:P.c[L.c2],clamp(.25+(k-.85)*2.2,.15,1));x.lineWidth=1+k*1.4;x.beginPath();x.moveTo(m[0],m[1]);x.lineTo(n[0],n[1]);x.stroke()}}}},
  sphere3d:{z:4,obj:1,center:1,size:L=>[L.R*3.1,L.R*3.1],make:r=>({n:pk(r,[180,240,320]),R:rr(r,60,80),sp:rr(r,.2,.5),ci:r()*3|0,c2:r()*3|0,bump:rr(r,.1,.2),pts:null}),
    draw(L,t,F,P){if(!L.pts){const g=Math.PI*(3-Math.sqrt(5));L.pts=Array.from({length:L.n},(_,i)=>{const y=1-2*(i+.5)/L.n,rad=Math.sqrt(1-y*y);return[Math.cos(g*i)*rad,y,Math.sin(g*i)*rad]})}
      const a=t*L.sp*.4,b=t*L.sp,D=600,out=L.pts.map((p,i)=>{const bin=4+Math.floor(Math.abs(p[1])*120+((i*7)%9)),d=1+L.bump*Math.min(1.3,(F.spec[bin]/255)*(.6+F.I*.6)+F.kick*.15),q=R3([p[0]*L.R*d,p[1]*L.R*d,p[2]*L.R*d],a,b,0);return[...PJ(q,L.cx,L.cy,1,D),q[2],d]}).sort((m,n)=>n[3]-m[3]);
      for(const q of out){const near=clamp((q[2]-.88)*3.2,0,1);x.fillStyle=col(near>.5?P.c[L.ci]:P.c[L.c2],.4+near*.6);x.beginPath();x.arc(q[0],q[1],(1.3+2.6*near)*(1+(q[4]-1)*2.5),0,TAU);x.fill()}}},
  terrain3d:{z:0,make:r=>({hz:rr(r,.34,.48),amp:rr(r,50,120),sp:rr(r,.6,1.5),ci:r()*3|0,c2:r()*3|0,cols:pk(r,[20,26,32]),sun:r()<.6,si:r()*3|0,f1:rr(r,.15,.35),f2:rr(r,.25,.6)}),
    draw(L,t,F,P){const hz=H*L.hz,rows=24,cols=L.cols,cell=W*1.6/cols,mv=t*L.sp,off=mv%1,base=Math.floor(mv);
      if(L.sun){const sr=80+F.bass*25,g=x.createLinearGradient(0,hz-sr,0,hz);g.addColorStop(0,col(P.c[L.si]));g.addColorStop(1,col(P.c[(L.si+1)%3]));x.fillStyle=g;x.beginPath();x.arc(W/2,hz,sr,Math.PI,0);x.fill()}
      const ht=(i,j)=>{const c=Math.abs(i-cols/2)/(cols/2),v=(Math.sin(i*L.f1*2.3+j*L.f2)+Math.sin(i*.71-j*.43)*.6+Math.sin(j*.21+i*.17)*.5)/2.1;return(.08+c*c*1.5)*L.amp*(.55+.45*v)*(1+Math.min(F.bass,1.3)*.45)};
      const row=j=>{const zz=.35+(j-off)*.3,pts=[];for(let i=0;i<=cols;i++){const h=ht(i,j+base);pts.push([W/2+(i-cols/2)*cell/zz,hz+(230-h)/zz])}return pts};
      let prev=null;x.lineJoin='round';
      for(let j=rows;j>=0;j--){const p=row(j);x.beginPath();x.moveTo(p[0][0],H+20);for(const q of p)x.lineTo(q[0],q[1]);x.lineTo(p[cols][0],H+20);x.closePath();x.fillStyle=P.bg1;x.fill();
        const fade=clamp(1-j/rows,0,1),cc=j%4===0?P.c[L.c2]:P.c[L.ci];x.strokeStyle=col(cc,.25+fade*.75);x.lineWidth=.8+fade*1.8;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke();
        if(prev){x.beginPath();for(let i=0;i<=cols;i++){x.moveTo(p[i][0],p[i][1]);x.lineTo(prev[i][0],prev[i][1])}x.stroke()}prev=p}}},
  starfield3d:{z:2.5,make:r=>({n:pk(r,[120,180,240]),sp:rr(r,.6,1.4),ci:r()<.5?-1:r()*3|0,streak:r()<.6,st:null}),
    draw(L,t,F,P){if(!L.st)L.st=Array.from({length:L.n},()=>[(Math.random()-.5)*2,(Math.random()-.5)*2,Math.random()]);const v=(.12+F.I*.5+F.kick*.7)*L.sp*Math.min(F.dt||.016,.05),c=L.ci<0?(P.light?P.ink:'#ffffff'):P.c[L.ci];
      x.strokeStyle=col(c,.9);x.fillStyle=col(c,.9);x.lineCap='round';
      for(const s of L.st){const z0=s[2];s[2]-=v;if(s[2]<=.03){s[0]=(Math.random()-.5)*2;s[1]=(Math.random()-.5)*2;s[2]=1;continue}
        const X=W/2+s[0]*W*.3/s[2],Y=H/2+s[1]*H*.3/s[2];if(X<-20||X>W+20||Y<-20||Y>H+20){s[2]=1;continue}const sz=.6+(1-s[2])*3.2;
        if(L.streak){const X0=W/2+s[0]*W*.3/(z0+v*3),Y0=H/2+s[1]*H*.3/(z0+v*3);x.lineWidth=sz;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X,Y);x.stroke()}else{x.beginPath();x.arc(X,Y,sz,0,TAU);x.fill()}}}},
  cubegrid3d:{z:1,make:r=>({n:pk(r,[7,9]),m:pk(r,[5,7]),pitch:rr(r,.55,.8),spin:rr(r,.08,.25),ci:r()*3|0,c2:r()*3|0,cw:rr(r,36,46)}),
    draw(L,t,F,P){const ya=Math.sin(t*L.spin)*.7+.6,D=900,cx=W/2,cy=H*.58,cw=L.cw,boxes=[];
      const tr=p=>{let q=R3(p,0,ya,0);q=R3(q,-L.pitch,0,0);return q},pr=q=>PJ(q,cx,cy,1,D);
      for(let i=0;i<L.n;i++)for(let j=0;j<L.m;j++){const X=(i-(L.n-1)/2)*cw,Z=(j-(L.m-1)/2)*cw,dd=Math.hypot(i-(L.n-1)/2,j-(L.m-1)/2),bin=3+Math.floor(dd*14),h=8+Math.pow(F.spec[bin]/255,2)*170*(.7+F.I*.5);
        const w=cw*.42,c=[];for(const a of[-1,1])for(const b of[0,1])for(const e of[-1,1])c.push(tr([X+a*w,-b*h,Z+e*w]));boxes.push({c,z:tr([X,-h/2,Z])[2],hh:h})}
      boxes.sort((p,q)=>q.z-p.z);const FC=[[0,2,6,4],[1,3,7,5],[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6]],NL=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,1,0],[0,-1,0]];
      for(const B of boxes){const cen=[0,1,2].map(k=>B.c.reduce((s,v)=>s+v[k],0)/8),Q=B.c.map(pr);
        FC.forEach((f,fi)=>{const fc=[0,1,2].map(k=>f.reduce((s,i)=>s+B.c[i][k],0)/4),n=fc.map((v,k)=>v-cen[k]),l=Math.hypot(...n)||1;if(n[0]*fc[0]+n[1]*fc[1]+n[2]*(fc[2]+D)>=0)return;
          const lt=clamp((n[0]*L3[0]+n[1]*L3[1]+n[2]*L3[2])/l,0,1),top=fi===5;x.beginPath();f.forEach((i,k)=>k?x.lineTo(Q[i][0],Q[i][1]):x.moveTo(Q[i][0],Q[i][1]));x.closePath();
          x.fillStyle=shadeC(top?P.c[L.c2]:P.c[L.ci],.35+lt*.9+(top?F.kick*.3:0));x.fill();x.strokeStyle=P.light?col(P.ink,.5):'rgba(0,0,0,.45)';x.lineWidth=1;x.stroke()})}}},
  heroPhos:{z:-1,make:()=>({}),draw:(L,t,F)=>HEROES.heroPhos(t,F)},
  heroCity:{z:-1,make:()=>({}),draw:(L,t,F)=>HEROES.heroCity(t,F)},
  heroChrome:{z:-1,make:()=>({}),draw:(L,t,F)=>HEROES.heroChrome(t,F)},
  heroY2K:{z:-1,make:()=>({}),draw:(L,t,F)=>HEROES.heroY2K(t,F)},
  grid:{z:0,make:r=>({hz:rr(r,.42,.68),n:8+(r()*14|0),sp:rr(r,.25,1),ci:r()*3|0,ceil:r()<.35,sun:r()<.5,si:r()*3|0}),
    draw(L,t,F,P){const hz=H*L.hz;
      if(L.sun){const sr=90+F.bass*30,g=x.createLinearGradient(0,hz-sr,0,hz);g.addColorStop(0,col(P.c[L.si]));g.addColorStop(1,col(P.c[(L.si+1)%3]));x.fillStyle=g;x.beginPath();x.arc(W/2,hz,sr,Math.PI,0);x.fill();
        x.fillStyle=col(P.bg1);for(let k=0;k<5;k++)x.fillRect(W/2-sr,hz-12-k*15,sr*2,2+k*.8)}
      x.strokeStyle=P.light?'rgba(255,255,255,.75)':col(P.c[L.ci],.45+.55*F.beat);x.lineWidth=2;const sp=(t*F.bpm/60*L.sp*.5)%1;
      for(const d of L.ceil?[1,-1]:[1]){const y1=d>0?H:0;
        for(let i=-L.n;i<=L.n;i++){x.beginPath();x.moveTo(W/2+i*W/L.n/5,hz);x.lineTo(W/2+i*W/L.n*1.6,y1);x.stroke()}
        for(let k=0;k<12;k++){const z=(k+sp)/12,y=hz+(y1-hz)*z*z;x.globalAlpha=z;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}x.globalAlpha=1}}},
  burst:{z:0,make:r=>({n:pk(r,[8,12,16,24]),inner:rr(r,.4,.7),ci:r()*3|0,fill:r()<.5,spin:rr(r,-.4,.4)}),
    draw(L,t,F,P){x.translate(W/2,H/2);x.rotate(t*L.spin);const R=230*(1+F.bass*.2+F.kick*.1);starN(L.n,R,R*L.inner);if(L.fill){x.fillStyle=col(P.c[L.ci],.22+.2*F.beat);x.fill()}x.strokeStyle=col(P.c[L.ci],.8);x.lineWidth=3;x.stroke()}},
  skyline:{z:1,make:r=>{const b=[];let q=-10;while(q<W){const w=30+r()*70;b.push({x:q,w,h:60+r()*220,bin:3+(r()*60|0)});q+=w+3}return{b,hz:rr(r,.55,.78),ci:r()*3|0,win:r()<.75}},
    draw(L,t,F,P){const hz=H*L.hz;for(const b of L.b){const h=b.h*(.6+.6*F.spec[b.bin]/255);x.fillStyle=P.light?col(P.ink,.9):'rgba(4,4,14,.94)';x.fillRect(b.x,hz-h,b.w,h);x.strokeStyle=col(P.c[L.ci],.6);x.lineWidth=1;x.strokeRect(b.x+.5,hz-h+.5,b.w-1,h);
      if(L.win){x.fillStyle=col(P.c[(L.ci+1)%3],.3+.6*F.mid);for(let wy=Math.floor(hz-h+8);wy<hz-10;wy+=14)for(let wx=Math.floor(b.x+5);wx<b.x+b.w-7;wx+=11)if((wx*7+wy*13+F.beatIdx)%5<2)x.fillRect(wx,wy,5,7)}}}},
  halftone:{z:1,make:r=>({cell:18+(r()*18|0),sh:pk(r,['dot','sq','dia','plus']),map:pk(r,['rad','x','y','ang','spiral']),ci:r()*3|0,k:rr(r,.6,1.4)}),
    draw(L,t,F,P){const c=L.cell,cols=Math.ceil(W/c),rows=Math.ceil(H/c);x.fillStyle=col(P.c[L.ci],.6);x.strokeStyle=col(P.c[L.ci],.6);x.lineWidth=2;
      for(let gy=0;gy<rows;gy++)for(let gx=0;gx<cols;gx++){const qx=gx*c+c/2,qy=gy*c+c/2,dx=qx-W/2,dy=qy-H/2;let u;
        switch(L.map){case'rad':u=Math.hypot(dx,dy)/500;break;case'x':u=Math.abs(dx)/400;break;case'y':u=1-qy/H;break;case'ang':u=(Math.atan2(dy,dx)/TAU+.5+t*.05)%1;break;default:u=((Math.hypot(dx,dy)/500+Math.atan2(dy,dx)/TAU+t*.1)%1+1)%1}
        const v=F.spec[2+Math.floor(clamp(u,0,1)*160)]/255,s=Math.min(c*.42,v*v*c*.42*L.k*(.45+F.I));if(s<.6)continue;
        if(L.sh==='dot'){x.beginPath();x.arc(qx,qy,s,0,TAU);x.fill()}else if(L.sh==='sq')x.fillRect(qx-s,qy-s,s*2,s*2);
        else if(L.sh==='dia'){x.beginPath();x.moveTo(qx,qy-s);x.lineTo(qx+s,qy);x.lineTo(qx,qy+s);x.lineTo(qx-s,qy);x.fill()}else{x.beginPath();x.moveTo(qx-s,qy);x.lineTo(qx+s,qy);x.moveTo(qx,qy-s);x.lineTo(qx,qy+s);x.stroke()}}}},
  dotwave:{z:1,make:r=>({cell:pk(r,[10,12,14,16]),fx:rr(r,.006,.02),fy:rr(r,.006,.02),sp:rr(r,.5,2),ci:r()*3|0}),
    draw(L,t,F,P){const c=L.cell;x.fillStyle=col(P.c[L.ci],.85);for(let qy=c/2;qy<H;qy+=c)for(let qx=c/2;qx<W;qx+=c){const v=.5+.5*Math.sin(qx*L.fx+t*L.sp+F.bass*2)*Math.cos(qy*L.fy-t*L.sp*.7),s=c*.5*v*(.35+F.I*.8);if(s>.5){x.beginPath();x.arc(qx,qy,s,0,TAU);x.fill()}}}},
  tunnel:{z:2,make:r=>({sides:pk(r,[0,3,4,5,6,8]),n:8+(r()*10|0),tw:rr(r,-1.2,1.2),sp:rr(r,.12,.5),lw:rr(r,1,5),ci:r()*3|0,asp:rr(r,.6,1),cyc:r()<.5}),
    draw(L,t,F,P){const N=L.n,sp=F.bpm/60*L.sp*(.35+F.I);x.translate(W/2+Math.sin(t*.7)*20*F.I,H/2+Math.cos(t*.5)*14*F.I);
      for(let i=0;i<N;i++){const z=((i+t*sp)%N)/N,s=20+z*z*z*1100;x.save();x.rotate(z*L.tw+t*.1*L.tw);x.scale(1,L.asp);x.lineWidth=1+z*L.lw*(.4+F.bass);x.strokeStyle=col(P.c[L.cyc?(L.ci+i)%3:L.ci],z);shape(L.sides,s/2);x.stroke();x.restore()}}},
  spectrum:{z:2,make:r=>({lay:pk(r,['bottom','mirror','radial','center']),n:pk(r,[24,32,48,64,96]),gap:rr(r,.1,.45),ci:r()*3|0,c2:r()*3|0,a:rr(r,.5,.95),rad:rr(r,90,170)}),
    draw(L,t,F,P){const n=L.n;for(let i=0;i<n;i++){const v=F.spec[2+Math.floor(i*(220/n))]/255,h=v*v*(.6+F.I*.6);x.fillStyle=col(P.c[i%2?L.ci:L.c2],L.a);
      if(L.lay==='radial'){x.save();x.translate(W/2,H/2);x.rotate(i/n*TAU+t*.1);const bw=TAU*L.rad/n*(1-L.gap);x.fillRect(-bw/2,L.rad,bw,h*200);x.restore()}
      else{const bw=W/n,w=bw*(1-L.gap),q=i*bw+(bw-w)/2,hh=h*H*(L.lay==='center'?.4:.45);
        if(L.lay==='bottom')x.fillRect(q,H-hh,w,hh);else if(L.lay==='mirror'){x.fillRect(q,H-hh,w,hh);x.fillRect(q,0,w,hh*.7)}else x.fillRect(q,H/2-hh/2,w,hh)}}}},
  scope:{z:3,make:r=>({mode:pk(r,['line','circle','mirror','xy']),amp:rr(r,.15,.35),lw:rr(r,1.5,4),ci:r()*3|0,echo:1+(r()*3|0),rad:rr(r,90,180)}),
    draw(L,t,F,P){for(let e=0;e<L.echo;e++){x.strokeStyle=col(P.c[(L.ci+e)%3],1-e*.28);x.lineWidth=L.lw;x.beginPath();
      if(L.mode==='circle'){for(let i=0;i<=256;i++){const v=(F.wave[(i%256)*8]-128)/128,a=i/256*TAU+t*.2,rad=L.rad+e*32+v*H*L.amp*(1+F.bass);x.lineTo(W/2+Math.cos(a)*rad,H/2+Math.sin(a)*rad)}}
      else if(L.mode==='xy'){for(let i=0;i<256;i++){const v1=(F.wave[i*8]-128)/128,v2=(F.wave[(i*8+64+e*30)%2048]-128)/128;x.lineTo(W/2+v1*W*.42*(1+F.bass*.5),H/2+v2*H*.42*(1+F.bass*.5))}}
      else{const sg=L.mode==='mirror'&&e%2?-1:1,oy=L.mode==='line'?(e-(L.echo-1)/2)*44:0;for(let i=0;i<256;i++){const v=(F.wave[i*8]-128)/128;x.lineTo(i/255*W,H/2+oy+sg*v*H*L.amp*(1+F.bass))}}
      x.stroke()}}},
  spiro:{z:3,make:r=>({a:1+(r()*6|0),b:1+(r()*6|0),d:rr(r,.1,1),lw:rr(r,1,3),ci:r()*3|0,sc:rr(r,.25,.42)}),
    draw(L,t,F,P){x.strokeStyle=col(P.c[L.ci],.85);x.lineWidth=L.lw;x.beginPath();for(let i=0;i<=360;i++){const u=i/360*TAU;x.lineTo(W/2+Math.sin(L.a*u+t*L.d)*W*L.sc*(1+F.bass*.2),H/2+Math.sin(L.b*u+t*L.d*.3)*H*L.sc*1.2*(1+F.mid*.2))}x.stroke()}},
  squiggle:{z:3,make:r=>({y:rr(r,80,520),n:3+(r()*3|0),amp:rr(r,6,16),fq:rr(r,.02,.05),w:rr(r,220,440),x0:rr(r,30,330)}),
    draw(L,t,F,P){x.strokeStyle=P.light?'#ffffff':col(P.c[2],.9);x.lineWidth=3.5;x.lineCap='round';for(let k=0;k<L.n;k++){x.beginPath();for(let q=0;q<=L.w;q+=4)x.lineTo(L.x0+q,L.y+k*17+Math.sin(q*L.fq+t*4+k)*L.amp*(.4+F.mid));x.stroke()}}},
  rings:{z:3,make:r=>({sides:pk(r,[0,0,4,6,3]),ci:r()*3|0,lw:rr(r,2,6),sp:rr(r,300,700),rs:[]}),
    draw(L,t,F,P){if(F.kickHit)L.rs.push({r:12,c:L.rs.length%3});x.translate(W/2,H/2);
      for(const q of L.rs){q.r+=F.dt*L.sp*(.5+F.I);x.strokeStyle=col(P.c[(L.ci+q.c)%3],1-q.r/620);x.lineWidth=L.lw;shape(L.sides,q.r);x.stroke()}
      for(let i=L.rs.length-1;i>=0;i--)if(L.rs[i].r>620)L.rs.splice(i,1)}},
  rainbow:{z:4,obj:1,size:L=>[L.R*2.55,L.R*1.8],make:r=>({R:rr(r,95,150),out:r()<.75}),
    draw(L,t,F,P){const R=L.R*(1+F.bass*.08),bw=R*.11,cx=L.cx,cy=L.box.y+L.R*1.24-F.beat*4;x.lineWidth=bw+.5;for(let i=0;i<6;i++){x.strokeStyle=RAINBOW[i];x.beginPath();x.arc(cx,cy,R-i*bw,Math.PI,0);x.stroke()}
      if(L.out){x.lineWidth=2.5;x.strokeStyle=P.light?P.ink:'#ffffff';x.beginPath();x.arc(cx,cy,R+bw/2,Math.PI,0);x.stroke();x.beginPath();x.arc(cx,cy,R-5.5*bw,Math.PI,0);x.stroke()}
      cloud(cx-R+2.5*bw,cy+bw,bw*2.3,P.light?P.ink:'#ffffff');cloud(cx+R-2.5*bw,cy+bw,bw*2.3,P.light?P.ink:'#ffffff')}},
  moons:{z:4,obj:1,size:L=>[L.r0*19.6,L.r0*2.9],make:r=>({r0:rr(r,18,30)}),
    draw(L,t,F,P){const n=7,lit=((F.beatIdx%n)+n)%n,ink=P.light?P.ink:'#ffffff';for(let i=0;i<n;i++){const cx=L.cx+(i-3)*L.r0*2.7,r0=L.r0*(i===lit?1+F.beat*.3:1),ph=(i/(n-1))*2-1;
      x.save();x.beginPath();x.arc(cx,L.cy,r0,0,TAU);x.fillStyle='#f7d75a';x.fill();x.lineWidth=2.5;x.strokeStyle=ink;x.stroke();x.clip();
      if(Math.abs(ph)>.05){x.fillStyle=P.bg0;x.beginPath();x.arc(cx+Math.sign(ph)*(.35+(1-Math.abs(ph))*1.4)*r0,L.cy,r0*1.02,0,TAU);x.fill()}x.restore()}}},
  coil:{z:4,obj:1,size:L=>[L.rx*2+12,L.n*15+L.rx*.6+12],make:r=>({n:6+(r()*5|0),rx:rr(r,40,62)}),
    draw(L,t,F,P){const comp=1-F.kick*.4;x.strokeStyle=P.light?'#ffffff':col(P.c[0]);x.lineWidth=3;for(let i=0;i<L.n;i++){x.beginPath();x.ellipse(L.cx,L.cy+(i-(L.n-1)/2)*15*comp,L.rx,L.rx*.28,0,0,TAU);x.stroke()}}},
  wirebox:{z:4,obj:1,center:1,size:L=>[L.s*6.1,L.s*6.1],make:r=>({s:rr(r,40,62),sp:rr(r,.2,.7),grid:r()<.5}),
    draw(L,t,F,P){const ax=t*L.sp,ay=t*L.sp*.7+F.kick*.3,s=L.s*(1+F.bass*.12),pr=(p)=>{let[a,b,c]=p;let y2=b*Math.cos(ax)-c*Math.sin(ax),z2=b*Math.sin(ax)+c*Math.cos(ax);let x3=a*Math.cos(ay)+z2*Math.sin(ay),z3=-a*Math.sin(ay)+z2*Math.cos(ay);const k=5/(5+z3);return[L.cx+x3*s*k,L.cy+y2*s*k]};
      const V=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])V.push(pr([a,b,c]));
      x.strokeStyle=P.light?P.ink:col(P.c[0]);x.lineWidth=2.5;x.beginPath();for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const d=(i^j);if(d===1||d===2||d===4){x.moveTo(...V[i]);x.lineTo(...V[j])}}
      if(L.grid)for(const u of[-1/3,1/3]){for(const[p,q]of[[[u,-1,-1],[u,1,-1]],[[u,-1,1],[u,1,1]],[[-1,u,-1],[1,u,-1]],[[-1,u,1],[1,u,1]]]){x.moveTo(...pr(p));x.lineTo(...pr(q))}}x.stroke()}},
  planet:{z:4,obj:1,center:1,size:L=>[L.r0*3.68,L.r0*2.6],make:r=>({r0:rr(r,45,80),tilt:rr(r,-.5,-.2)}),
    draw(L,t,F,P){planet(L.cx,L.cy,L.r0*(1+F.bass*.08),t*.7,P,L.tilt,t)}},
  orbits:{z:4,make:r=>({n:1+(r()*3|0),tilt:rr(r,-.6,.6),rx:rr(r,220,360),ry:rr(r,50,140),lw:rr(r,2,6),ci:r()*3|0,riders:1+(r()*3|0),spin:rr(r,-.3,.3)}),
    draw(L,t,F,P){for(let k=0;k<L.n;k++){x.save();x.translate(W/2,H/2);x.rotate(L.tilt+k*.5+t*L.spin);const rx=L.rx*(1-k*.15),ry=L.ry*(1+F.bass*.3);x.strokeStyle=P.light?P.ink:col(P.c[(L.ci+k)%3]);x.lineWidth=L.lw;x.beginPath();x.ellipse(0,0,rx,ry,0,0,TAU);x.stroke();
      for(let j=0;j<L.riders;j++){const a=t*F.bpm/60*Math.PI/2*(k%2?-1:1)+j*TAU/L.riders;ringRider(rx,ry,a,14+F.high*8,P.light?P.ink:'#000')}x.restore()}}},
  emblem:{z:5,obj:1,center:1,size:L=>[L.size*3,L.size*3],make:r=>({sh:pk(r,['star','poly','sphere','stack']),sides:3+(r()*5|0),size:rr(r,60,115),chrome:r()<.6,spin:rr(r,-.6,.6),ci:r()*3|0}),
    draw(L,t,F,P){const s=L.size*(1+.2*F.bass+.12*F.kick);if(L.sh==='sphere'){globe(L.cx,L.cy,s*.8,t*.8,P.light?P.ink:P.c[L.ci],P.light?P.win:'rgba(0,0,0,.6)');return}
      x.translate(L.cx,L.cy);x.rotate(t*L.spin+F.kick*.25);let fill;if(L.chrome){fill=x.createLinearGradient(-s,-s,s,s);fill.addColorStop(0,'#fff');fill.addColorStop(.45,'#7a7a7a');fill.addColorStop(.5,'#111');fill.addColorStop(.62,'#e6e6e6');fill.addColorStop(1,'#555')}else fill=col(P.c[L.ci],.95);
      x.fillStyle=fill;x.strokeStyle=P.light?P.ink:P.c[(L.ci+1)%3];x.lineWidth=4;
      if(L.sh==='star'){star4(0,0,s,.22);x.fill();x.stroke()}else if(L.sh==='poly'){shape(L.sides,s);x.fill();x.stroke()}
      else for(let k=3;k>=1;k--){x.rotate(t*.1*k*(k%2?1:-1));shape(L.sides,s*k/3);x.fillStyle=k%2?fill:col(P.bg0,.95);x.fill();x.stroke()}}},
  camera:{z:5,obj:1,center:1,size:L=>[360*L.s,290*L.s],make:r=>({s:rr(r,.72,1)}),
    draw(L,t,F,P){x.translate(L.cx,L.cy+35*L.s+Math.sin(t*1.3)*6);x.rotate(Math.sin(t*.8)*.12);const s=L.s*(1+F.bass*.08);x.scale(s,s);
      const g=x.createLinearGradient(-130,-90,130,90);g.addColorStop(0,'#ffe3f7');g.addColorStop(.3,'#ffb3e6');g.addColorStop(.48,'#ffffff');g.addColorStop(.55,'#b9c8ff');g.addColorStop(.8,'#c9a8ff');g.addColorStop(1,'#8fe9ff');
      const ink=P.light?P.ink:'#ffffff';x.lineWidth=3;x.strokeStyle=ink;x.fillStyle=g;rrect(-90,-108,70,34,8);x.fill();x.stroke();rrect(-135,-80,270,160,28);x.fill();x.stroke();
      x.fillStyle='rgba(20,20,40,.75)';rrect(72,-66,42,26,5);x.fill();x.stroke();
      x.beginPath();x.arc(0,8,64,0,TAU);x.fillStyle='#2a2440';x.fill();x.stroke();
      let lg;if(x.createConicGradient){lg=x.createConicGradient(t*2,0,8);RAINBOW.concat(RAINBOW[0]).forEach((c,i,a)=>lg.addColorStop(i/(a.length-1),c))}else lg='#b48cff';
      x.beginPath();x.arc(0,8,48,0,TAU);x.fillStyle=lg;x.fill();x.beginPath();x.arc(0,8,30,0,TAU);x.fillStyle='#0d0b1a';x.fill();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(-10,-4,9,5,-.6,0,TAU);x.fill();
      if(F.kick>.5){const fr=30+F.kick*34,fg=x.createRadialGradient(95,-92,0,95,-92,fr);fg.addColorStop(0,`rgba(255,255,255,${F.kick})`);fg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=fg;x.fillRect(95-fr,-92-fr,fr*2,fr*2)}
      x.fillStyle='#fff';star4(95,-92,10+F.kick*14,.3);x.fill()}},
  cds:{z:5,obj:1,size:L=>[L.r0*4,L.r0*2.45],make:r=>({r0:rr(r,40,62)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff',x1=L.box.x+L.r0*1.08,y1=L.box.y+L.r0*1.1;cd(x1,y1,L.r0*(1+F.bass*.06),t*F.bpm/60*1.2,ink);cd(x1+L.r0*2.1,y1+L.r0*.5,L.r0*.72,-t*F.bpm/60*1.5,ink)}},
  smileys:{z:5,obj:1,txt:1,size:L=>[L.r0*7.3,L.r0*2.95+8],make:r=>({r0:rr(r,26,40)}),
    draw(L,t,F,P){const x0=L.box.x+L.r0*1.05,y=L.box.y+L.r0*1.9;for(let i=0;i<3;i++){const on=((F.beatIdx%3)+3)%3===i;smile(x0+i*L.r0*2.6,y-(on?F.beat*L.r0*.8:F.beat*4),L.r0,i,P.light?P.ink:'#1a1020')}}},
  loadbar:{z:5,obj:1,size:L=>[L.w,32],make:r=>({w:rr(r,300,440),mode:pk(r,['bar','song'])}),
    draw(L,t,F,P){const n=16,f=L.mode==='song'?F.prog:(((F.beatIdx%n)+n)%n+1)/n,bx=L.box.x,by=L.box.y;x.fillStyle=P.win;x.strokeStyle=P.ink;x.lineWidth=2.5;rrect(bx,by,L.w,30,8);x.fill();x.stroke();
      const sw=(L.w-12)/n;for(let i=0;i<Math.round(f*n);i++){x.fillStyle=RAINBOW[i%6];rrect(bx+6+i*sw,by+6,sw-3,18,3);x.fill();x.lineWidth=1.5;x.stroke()}}},
  keys:{z:5,obj:1,txt:1,size:()=>[456,90],make:()=>({}),
    draw(L,t,F,P){const K=[['ESC',64],['SHIFT',150],['CTRL',110],['ALT',92]],on=((F.beatIdx%4)+4)%4;let q=L.box.x;const ky=L.box.y+4;x.font="30px 'Space Grotesk', sans-serif";x.textAlign='center';x.textBaseline='middle';
      K.forEach(([l,w],i)=>{const d=i===on?F.beat*7:0;x.fillStyle=P.light?'#d8cfc0':'#222';x.strokeStyle=P.light?P.ink:'#ffffff';x.lineWidth=2.5;rrect(q,ky+8,w,70,8);x.fill();x.stroke();x.fillStyle=P.light?'#fff8ee':'#333';rrect(q+6,ky+d,w-12,60,6);x.fill();x.stroke();x.fillStyle=P.light?P.ink:'#ffffff';x.font="22px 'Space Grotesk', sans-serif";x.fillText(l,q+w/2,ky+30+d);q+=w+12})}},
  player:{z:5,obj:1,size:()=>[322,212],make:()=>({}),
    draw(L,t,F,P){const w=320,h=210;L.x=L.box.x;L.y=L.box.y;win(L.x,L.y,w,h,'',P,false);const ink=P.light?P.ink:'#ffffff',acc=P.light?P.bar:P.c[0];x.strokeStyle=ink;x.lineWidth=2.5;x.fillStyle=P.light?'#ffffff':'#000';x.fillRect(L.x+14,L.y+36,w-28,110);x.strokeRect(L.x+14,L.y+36,w-28,110);
      for(let i=0;i<24;i++){const v=F.spec[2+i*6]/255;x.fillStyle=col(acc,.85);x.fillRect(L.x+24+i*11.6,L.y+140-v*96,8,v*96)}
      const cx=L.x+w/2,cy=L.y+172,s=13*(1+F.beat*.3);x.fillStyle=acc;x.beginPath();x.moveTo(cx-s*.7,cy-s);x.lineTo(cx+s,cy);x.lineTo(cx-s*.7,cy+s);x.closePath();x.fill();x.stroke();
      x.fillRect(cx-70,cy-11,7,22);x.fillRect(cx-60,cy-11,7,22);x.fillRect(cx+48,cy-10,20,20);x.strokeRect(cx+48,cy-10,20,20);
      x.beginPath();x.moveTo(L.x+20,L.y+h-10);x.lineTo(L.x+w-20,L.y+h-10);x.stroke();x.fillStyle=P.win;x.beginPath();x.arc(L.x+20+(w-40)*F.prog,L.y+h-10,6,0,TAU);x.fill();x.stroke()}},
  winstack:{z:5,obj:1,txt:1,size:L=>[280+L.n*L.dx+26,150+L.n*L.dy+28],make:r=>({n:6+(r()*8|0),dx:rr(r,5,10),dy:rr(r,4,8),sw:rr(r,.3,1),msg:pk(r,POPMSG)}),
    draw(L,t,F,P){for(let i=L.n-1;i>=0;i--){const qx=L.box.x+13+i*L.dx+Math.sin(t*L.sw*2+i*.4)*6*F.I,qy=L.box.y+14+i*L.dy+Math.cos(t*L.sw*2+i*.4)*5*F.I-(i===0?F.beat*5:0);win(qx,qy,280,150,i===0?L.msg:'',P)}}},
  popups:{z:6,obj:1,txt:1,size:()=>[400,290],make:()=>({pops:[],lb:-1}),
    draw(L,t,F,P){const bi=F.beatIdx;if(F.I>.25&&bi!==L.lb&&bi%(F.I>.7?1:2)===0){L.lb=bi;L.pops.push({x:L.box.x+Math.random()*(L.box.w-260),y:L.box.y+Math.random()*(L.box.h-120),msg:pk(Math.random,POPMSG),t0:t,life:60/F.bpm*(F.I>.7?3:5)});if(L.pops.length>5)L.pops.shift()}
      for(let i=L.pops.length-1;i>=0;i--)if(t-L.pops[i].t0>L.pops[i].life||t<L.pops[i].t0)L.pops.splice(i,1);for(const p of L.pops)popup(p,t,P)}},
  chromeword:{z:6,obj:1,txt:1,size:()=>[600,250],make:r=>({w:pk(r,WORDS),font:pk(r,['Audiowide','VT323','Permanent Marker']),rot:rr(r,-.08,.08),ext:r()<.65,sp:Array.from({length:5},()=>[r()*2-1,r()*2-1,8+r()*14])}),
    draw(L,t,F,P){const fam=L.font==='VT323'?'VT323, monospace':L.font==='Audiowide'?'Audiowide, sans-serif':"'Permanent Marker', cursive";let size=150;x.font=`${size}px ${fam}`;const mw=x.measureText(L.w).width;size=Math.min(140,size*520/mw)*(1+F.kick*.05);
      x.font=`${size}px ${fam}`;x.textAlign='center';x.textBaseline='middle';x.translate(L.cx,L.cy);x.rotate(L.rot+Math.sin(t*.9)*.03);const ink=P.light?P.ink:'#000000';
      const TT=textTheme(P);if(L.ext)for(let k=9;k>=1;k--){x.fillStyle=TT.extrude;x.fillText(L.w,k*1.3,k*1.3)}
      const g=x.createLinearGradient(0,-size/2,0,size/2);for(const[o,c]of TT.stops)g.addColorStop(o,c);
      x.lineJoin='round';x.lineWidth=6;x.strokeStyle=TT.stroke;x.strokeText(L.w,0,0);x.shadowColor=TT.glow;x.shadowBlur=P.light?0:14;x.fillStyle=g;x.fillText(L.w,0,0);x.shadowBlur=0;
      x.fillStyle=TT.star;for(const[a,b,s]of L.sp){star4(a*Math.min(mw,520)*.42,b*size*.42,s*(.6+F.high*.6),.3);x.fill()}}},
  hearts:{z:2.5,make:r=>({hs:[],ci:r()*3|0,gl:r()<.6}),
    draw(L,t,F,P){if((F.kickHit||Math.random()<F.I*.05)&&L.hs.length<26)for(let i=0;i<2;i++)L.hs.push({x:Math.random()*W,y:H+30,s:12+Math.random()*26,vy:40+Math.random()*90,ph:Math.random()*TAU});
      for(const h of L.hs){h.y-=h.vy*F.dt*(.6+F.I);const hx=h.x+Math.sin(t*2+h.ph)*14,s=h.s*(1+F.beat*.15);heart(hx,h.y,s);x.fillStyle=L.ci===2&&P.light?'#b48cff':col(P.c[L.ci]);x.fill();x.lineWidth=2.5;x.strokeStyle=P.light?P.ink:'#ffffff';x.stroke();
        if(L.gl){x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(hx-s*.4,h.y-s*.4,s*.18,s*.1,-.6,0,TAU);x.fill()}}
      for(let i=L.hs.length-1;i>=0;i--)if(L.hs[i].y<-60)L.hs.splice(i,1)}},
  bubbles:{z:2.5,make:r=>({bs:[]}),
    draw(L,t,F,P){if(Math.random()<.08+F.I*.15&&L.bs.length<22)L.bs.push({x:Math.random()*W,y:H+50,r:10+Math.random()*42,vy:30+Math.random()*70,ph:Math.random()*TAU});
      for(const b of L.bs){b.y-=b.vy*F.dt*(.6+F.I);const bx=b.x+Math.sin(t*1.5+b.ph)*18,r=b.r*(1+F.bass*.1),g=x.createRadialGradient(bx-r*.35,b.y-r*.35,r*.05,bx,b.y,r);
        g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(200,230,255,.25)');g.addColorStop(.75,'rgba(255,170,235,.3)');g.addColorStop(1,'rgba(160,255,240,.55)');x.fillStyle=g;x.beginPath();x.arc(bx,b.y,r,0,TAU);x.fill();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.5;x.stroke()}
      for(let i=L.bs.length-1;i>=0;i--)if(L.bs[i].y<-80)L.bs.splice(i,1)}},
  particles:{z:2.5,make:r=>({sh:pk(r,['star','dot','sq','ring','streak']),mo:pk(r,['burst','rain','drift','orbit','warp']),max:40+(r()*160|0),sz:rr(r,2,10),ci:r()*3|0,ps:[]}),
    draw(L,t,F,P){const ps=L.ps,dt=F.dt;
      if(L.mo==='burst'&&F.kickHit)for(let i=0;i<20;i++){const a=Math.random()*TAU,v=100+Math.random()*300*(.5+F.bass);ps.push({x:W/2,y:H/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.2})}
      else if(L.mo==='orbit'){while(ps.length<L.max/3)ps.push({a:Math.random()*TAU,r:60+Math.random()*260,w:.3+Math.random(),l:1e9})}
      else if(L.mo!=='burst'){for(let i=0;i<Math.ceil(F.I*3);i++){if(L.mo==='rain')ps.push({x:Math.random()*W,y:-10,vx:0,vy:100+Math.random()*250*(.5+F.I),l:4});
        else if(L.mo==='drift')ps.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30,l:2.5});
        else{const a=Math.random()*TAU;ps.push({x:W/2,y:H/2,vx:Math.cos(a)*20,vy:Math.sin(a)*20,l:3})}}}
      while(ps.length>L.max)ps.shift();
      const s0=L.sz*(.6+F.high);x.fillStyle=col(P.c[L.ci]);x.strokeStyle=col(P.c[L.ci]);x.lineWidth=2;
      for(const p of ps){if(L.mo==='orbit'){p.a+=dt*p.w*(.5+F.bass);p.x=W/2+Math.cos(p.a)*p.r;p.y=H/2+Math.sin(p.a)*p.r*.6}else{if(L.mo==='warp'){p.vx*=1+dt*3;p.vy*=1+dt*3}p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}
        x.globalAlpha=clamp(p.l,0,1);
        if(L.sh==='star'){star4(p.x,p.y,s0*2);x.fill()}else if(L.sh==='dot'){x.beginPath();x.arc(p.x,p.y,s0,0,TAU);x.fill()}else if(L.sh==='sq')x.fillRect(p.x-s0,p.y-s0,s0*2,s0*2);
        else if(L.sh==='ring'){x.beginPath();x.arc(p.x,p.y,s0*1.5,0,TAU);x.stroke()}else{x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-(p.vx||0)*.06,p.y-(p.vy||0)*.06);x.stroke()}}
      x.globalAlpha=1;for(let i=ps.length-1;i>=0;i--){const p=ps[i];if(p.l<=0||p.x<-50||p.x>W+50||p.y<-50||p.y>H+50)ps.splice(i,1)}}},
  sparkfield:{z:2.5,make:r=>({pts:Array.from({length:12+(r()*14|0)},()=>({x:r()*W,y:r()*H,s:4+r()*22,ph:r()*TAU})),ci:r()<.5?-1:r()*3|0}),
    draw(L,t,F,P){for(const p of L.pts){const tw=(.45+.55*Math.sin(t*3+p.ph))*(.6+F.high*.7),s=p.s*tw;if(s<1)continue;x.fillStyle=L.ci<0?'#ffffff':col(P.c[L.ci]);star4(p.x,p.y,s,.24);x.fill();
      if(p.s>18){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1;x.beginPath();x.moveTo(p.x-s*2.2,p.y);x.lineTo(p.x+s*2.2,p.y);x.moveTo(p.x,p.y-s*2.2);x.lineTo(p.x,p.y+s*2.2);x.stroke()}}}},
  chevrons:{z:7,ui:1,reserve:L=>L.pos==='corners'?[{x:20,y:16,w:140,h:50},{x:W-160,y:H-66,w:140,h:50}]:L.pos==='sides'?[{x:16,y:H/2-60,w:50,h:130},{x:W-66,y:H/2-60,w:50,h:130}]:[{x:W/2-140,y:16,w:280,h:50}],make:r=>({pos:pk(r,['corners','sides','top']),ci:r()*3|0}),
    draw(L,t,F,P){const on=((F.beatIdx%4)+4)%4,c=P.light?P.ink:col(P.c[L.ci]);x.strokeStyle=c;x.lineWidth=5;x.lineJoin='miter';
      const chev=(cx,cy,s,dir)=>{x.beginPath();x.moveTo(cx+dir*s*.5,cy-s);x.lineTo(cx-dir*s*.5,cy);x.lineTo(cx+dir*s*.5,cy+s);x.stroke()};
      const row=(x0,y0,dir,vert)=>{for(let i=0;i<4;i++){x.globalAlpha=i===on?1:.35;vert?(x.save(),x.translate(x0,y0+i*22),x.rotate(Math.PI/2),chev(0,0,12,dir),x.restore()):chev(x0+i*22*dir*-1,y0,12,dir)}x.globalAlpha=1};
      if(L.pos==='corners'){row(110,40,1,false);row(W-110,H-40,-1,false)}else if(L.pos==='sides'){row(40,H/2-40,1,true);row(W-40,H/2-40,-1,true)}else{row(W/2-40,40,1,false);row(W/2+40,40,-1,false)}}},
  datastrip:{z:8,ui:1,txt:1,reserve:L=>(L.side==='both'?['l','r']:[L.side]).map(sd=>({x:sd==='l'?0:W-170,y:0,w:170,h:H})),make:r=>({side:pk(r,['l','r','both']),lines:Array.from({length:16},()=>pk(r,DATA)),bars:Array.from({length:40},()=>1+(r()*4|0))}),
    draw(L,t,F,P){const c=P.light?P.ink:P.c[0];x.fillStyle=col(c,.8);x.font="16px VT323, monospace";x.textBaseline='alphabetic';
      for(const s of L.side==='both'?['l','r']:[L.side]){const bx=s==='l'?14:W-34;let yy=60;for(const b of L.bars){if(yy>H-60)break;x.fillRect(bx,yy,20,b);yy+=b+2}
        x.textAlign=s==='l'?'left':'right';const off=(t*24)%22;L.lines.forEach((ln,i)=>{const yy2=H-40-i*22+off;if(yy2>50&&yy2<H-30)x.fillText(ln,s==='l'?44:W-44,yy2)})}}},
  hud:{z:9,ui:1,txt:1,reserve:()=>[{x:0,y:0,w:W,h:56},{x:0,y:H-56,w:W,h:56}],make:r=>({ci:r()*3|0}),
    draw(L,t,F,P){x.fillStyle=col(P.light?P.ink:P.c[L.ci],.85);x.font="24px VT323, monospace";x.textBaseline='alphabetic';x.textAlign='left';
      x.fillText(`BPM ${F.bpm.toFixed(0)} // ${F.genre.toUpperCase()}`,28,40);x.fillText('INT '+'█'.repeat(Math.round(clamp(F.I,0,1)*14)).padEnd(14,'░'),28,H-28);
      x.textAlign='right';x.fillText(F.clock,W-28,40);x.fillText('VISUAL '+F.vnum,W-28,H-28)}},
  discoball:{z:5,obj:1,center:1,size:L=>[L.r*2.9,L.r*2.9],make:r=>({r:rr(r,45,72)}),
    draw(L,t,F,P){const r=L.r*(1+F.bass*.05);x.translate(L.cx,L.cy);
      if(F.beat>.2){x.strokeStyle=`rgba(255,255,255,${(F.beat*.8).toFixed(2)})`;x.lineWidth=2;for(let i=0;i<12;i++){const a=i/12*TAU+t*.3;x.beginPath();x.moveTo(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12);x.lineTo(Math.cos(a)*r*1.38,Math.sin(a)*r*1.38);x.stroke()}}
      x.save();x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle='#2a2a38';x.fill();x.clip();const rows=10,cols=16;
      for(let j=0;j<rows;j++){const v0=-1+j*2/rows,v1=v0+2/rows,ym=(v0+v1)/2,w=Math.sqrt(Math.max(0,1-ym*ym));
        for(let i=0;i<cols;i++){let l0=((i/cols)*TAU+t*.6)%TAU-Math.PI,l1=l0+TAU/cols;if(Math.cos(l0)<0&&Math.cos(l1)<0)continue;l0=Math.max(l0,-Math.PI/2);l1=Math.min(l1,Math.PI/2);if(l1<=l0)continue;
          const xa=Math.sin(l0)*w*r,xb=Math.sin(l1)*w*r,b=clamp(.3+.5*Math.cos((l0+l1)/2)*(1-Math.abs(ym)*.6)+(((i*7+j*13+F.beatIdx)%9)===0?.5*F.high:0),0,1);
          x.fillStyle=`rgb(${Math.round(255*b)},${Math.round(248*b)},${Math.round(255*Math.min(1,b+.05))})`;x.fillRect(xa+.6,v0*r+.6,xb-xa-1.2,(v1-v0)*r-1.2)}}
      x.fillStyle=col(P.c[0],.18);x.fillRect(-r,-r,2*r,2*r);const hg=x.createRadialGradient(-r*.35,-r*.4,0,-r*.35,-r*.4,r*.6);hg.addColorStop(0,'rgba(255,255,255,.8)');hg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=hg;x.fillRect(-r,-r,2*r,2*r);x.restore();
      x.lineWidth=3;x.strokeStyle=P.light?P.ink:'#ffffff';x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}},
  cassette:{z:5,obj:1,txt:1,size:L=>[300*L.s,200*L.s+12],make:r=>({s:rr(r,.75,1.02),lab:pk(r,['MIX 2000','SIDE A','PARTY MIX','NIGHT DRIVE','DANCE TAPE'])}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+Math.sin(t*1.2)*5);x.rotate(Math.sin(t*.7)*.05);x.scale(L.s,L.s);x.lineWidth=3;x.strokeStyle=ink;
      x.fillStyle=P.light?P.win:'#1b1b24';rrect(-135,-85,270,170,14);x.fill();x.stroke();
      x.fillStyle='#fffdf6';rrect(-112,-72,224,74,8);x.fill();x.stroke();for(let i=0;i<3;i++){x.fillStyle=RAINBOW[(i*2+1)%6];x.fillRect(-108,-28+i*8,216,6)}
      x.fillStyle=P.light?P.ink:'#1b1b24';x.font="28px VT323, monospace";x.textAlign='center';x.textBaseline='middle';x.fillText(L.lab,0,-50);
      x.fillStyle='#2a2440';rrect(-72,8,144,44,12);x.fill();x.stroke();
      const sp=t*F.bpm/60*2;for(const cx of[-42,42]){x.save();x.translate(cx,30);x.rotate(sp);x.fillStyle='#ffffff';x.beginPath();x.arc(0,0,17,0,TAU);x.fill();x.stroke();x.strokeStyle='#2a2440';x.lineWidth=3;for(let k=0;k<6;k++){x.rotate(TAU/6);x.beginPath();x.moveTo(5,0);x.lineTo(13,0);x.stroke()}x.restore()}
      x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.moveTo(-82,85);x.lineTo(-66,60);x.lineTo(66,60);x.lineTo(82,85);x.stroke();
      x.fillStyle=ink;for(const[a,b]of[[-122,-74],[122,-74],[-122,74],[122,74]]){x.beginPath();x.arc(a,b,3.5,0,TAU);x.fill()}}},
  flipphone:{z:5,obj:1,size:L=>[200*L.s,385*L.s],make:r=>({s:rr(r,.68,.95)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+11*L.s+Math.sin(t)*5);x.rotate(-.1+Math.sin(t*.8)*.05);x.scale(L.s,L.s);x.lineWidth=3;x.strokeStyle=ink;
      const g=x.createLinearGradient(-60,-160,60,170);g.addColorStop(0,'#e9ecff');g.addColorStop(.45,'#b9b2ff');g.addColorStop(.55,'#ffffff');g.addColorStop(1,'#ffb3e6');
      x.fillStyle=ink;rrect(36,-190,12,40,5);x.fill();x.fillStyle=g;rrect(-60,-160,120,150,22);x.fill();x.stroke();
      x.fillStyle=P.light?'#9fe8ff':'#0d1a2a';rrect(-44,-140,88,100,8);x.fill();x.stroke();
      for(let i=0;i<8;i++){const v=F.spec[2+i*12]/255;x.fillStyle=col(P.c[0]);x.fillRect(-38+i*10.5,-46-v*80,7,v*80)}
      x.fillStyle=g;rrect(-62,-14,124,20,8);x.fill();x.stroke();rrect(-60,8,120,160,22);x.fill();x.stroke();
      const on=((F.beatIdx%12)+12)%12;for(let k=0;k<12;k++){const kx=-36+(k%3)*36,ky=36+Math.floor(k/3)*30;x.fillStyle=k===on?col(P.c[1]):'#ffffff';rrect(kx-13,ky-10,26,20,7);x.fill();x.lineWidth=2;x.stroke()}}},
  floppy:{z:5,obj:1,size:L=>[200*L.s,205*L.s],make:r=>({s:rr(r,.8,1.12)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy);x.rotate(Math.sin(t*.9)*.07);x.scale(L.s,L.s);x.lineWidth=3;x.strokeStyle=ink;
      x.fillStyle=col(P.c[0]);x.beginPath();x.moveTo(-85,-85);x.lineTo(70,-85);x.lineTo(85,-70);x.lineTo(85,85);x.lineTo(-85,85);x.closePath();x.fill();x.stroke();
      const sx=-45+F.beat*22,sg=x.createLinearGradient(sx,-85,sx+90,-25);sg.addColorStop(0,'#f4f6fa');sg.addColorStop(.5,'#a9b0bb');sg.addColorStop(1,'#e3e7ee');x.fillStyle=sg;x.fillRect(sx,-85,90,60);x.strokeRect(sx,-85,90,60);
      x.fillStyle='#2a2440';x.fillRect(sx+58,-75,18,40);x.fillStyle='#fffdf6';x.fillRect(-65,5,130,72);x.strokeRect(-65,5,130,72);x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-55,22+i*15);x.lineTo(55,22+i*15);x.stroke()}}},
  boombox:{z:5,obj:1,size:L=>[375*L.s,240*L.s],make:r=>({s:rr(r,.7,.95)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+20*L.s);x.scale(L.s,L.s);x.lineWidth=3;x.strokeStyle=ink;
      x.lineWidth=10;x.beginPath();x.moveTo(-110,-90);x.lineTo(-110,-118);x.lineTo(110,-118);x.lineTo(110,-90);x.stroke();x.lineWidth=3;
      const g=x.createLinearGradient(0,-90,0,90);g.addColorStop(0,P.light?'#ffffff':'#3a3a48');g.addColorStop(1,P.light?'#e6dcff':'#16161e');x.fillStyle=g;rrect(-180,-90,360,180,20);x.fill();x.stroke();
      for(let i=0;i<5;i++){x.fillStyle=i===((F.beatIdx%5)+5)%5?col(P.c[1]):(P.light?'#d9d0ff':'#555');x.fillRect(-40+i*18,-84,12,8)}
      for(const sxp of[-110,110]){const R=56*(1+F.bass*.1+F.kick*.05);x.fillStyle='#1d1b28';x.beginPath();x.arc(sxp,15,R,0,TAU);x.fill();x.stroke();const cg=x.createRadialGradient(sxp-R*.2,15-R*.2,2,sxp,15,R*.75);cg.addColorStop(0,'#8a86a8');cg.addColorStop(1,'#26243a');x.fillStyle=cg;x.beginPath();x.arc(sxp,15,R*.72,0,TAU);x.fill();x.fillStyle=col(P.c[0]);x.beginPath();x.arc(sxp,15,R*.2,0,TAU);x.fill()}
      x.fillStyle='#2a2440';rrect(-46,-58,92,52,6);x.fill();x.stroke();x.fillStyle=P.light?'#ffffff':'#0b0b10';rrect(-46,8,92,58,6);x.fill();x.stroke();
      for(let i=0;i<8;i++){const v=F.spec[2+i*14]/255;x.fillStyle=RAINBOW[i%6];x.fillRect(-40+i*11,60-v*46,8,v*46)}}},
  lavalamp:{z:5,obj:1,size:L=>[135*L.s,325*L.s],make:r=>({s:rr(r,.72,1)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+5*L.s);x.scale(L.s,L.s);x.lineWidth=3;x.strokeStyle=ink;
      x.fillStyle='#b9bfca';x.beginPath();x.moveTo(-14,-160);x.lineTo(14,-160);x.lineTo(24,-128);x.lineTo(-24,-128);x.closePath();x.fill();x.stroke();
      x.save();x.beginPath();x.moveTo(-24,-128);x.lineTo(24,-128);x.lineTo(46,60);x.lineTo(-46,60);x.closePath();x.fillStyle=col(P.c[1],.85);x.fill();x.clip();
      for(let i=0;i<6;i++){const by=-30+Math.sin(t*.5+i*1.7)*80,bx=Math.sin(t*.3+i)*16,br=(12+(i%3)*7)*(1+F.bass*.2);x.fillStyle=col(P.c[0]);x.beginPath();x.arc(bx,by,br,0,TAU);x.fill()}
      x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-30,-128,10,188);x.restore();x.beginPath();x.moveTo(-24,-128);x.lineTo(24,-128);x.lineTo(46,60);x.lineTo(-46,60);x.closePath();x.stroke();
      const bg=x.createLinearGradient(-60,60,60,150);bg.addColorStop(0,'#f2f4f8');bg.addColorStop(.5,'#9aa1ad');bg.addColorStop(1,'#dfe3ea');x.fillStyle=bg;x.beginPath();x.moveTo(-46,60);x.lineTo(46,60);x.lineTo(60,150);x.lineTo(-60,150);x.closePath();x.fill();x.stroke()}},
  headphones:{z:5,obj:1,size:L=>[275*L.s,205*L.s],make:r=>({s:rr(r,.72,1)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+12*L.s);x.scale(L.s,L.s);x.lineCap='round';
      x.strokeStyle=ink;x.lineWidth=20;x.beginPath();x.arc(0,30,100,Math.PI*1.05,Math.PI*1.95);x.stroke();x.strokeStyle=col(P.c[0]);x.lineWidth=12;x.stroke();
      const k=1+F.kick*.08;for(const sd of[-1,1]){x.save();x.translate(sd*100,30);x.scale(k,k);const g=x.createLinearGradient(-28,-50,28,50);g.addColorStop(0,'#ffffff');g.addColorStop(.5,col(P.c[1]));g.addColorStop(1,col(P.c[0]));
        x.fillStyle=g;x.strokeStyle=ink;x.lineWidth=3;rrect(-28,-50,56,100,22);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(-sd*6,-18,8,18,0,0,TAU);x.fill();x.restore()}}},
  shades:{z:5,obj:1,size:L=>[330*L.s,115*L.s+12],make:r=>({s:rr(r,.8,1.1)}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';x.translate(L.cx,L.cy+Math.sin(t*1.4)*5);x.scale(L.s,L.s);x.lineWidth=6;x.strokeStyle=ink;x.lineJoin='round';
      const lens=(sd)=>{x.beginPath();x.moveTo(sd*12,-34);x.lineTo(sd*140,-38);x.quadraticCurveTo(sd*146,10,sd*112,36);x.lineTo(sd*40,36);x.quadraticCurveTo(sd*10,20,sd*12,-34);x.closePath()};
      for(const sd of[-1,1]){lens(sd);const g=x.createLinearGradient(0,-38,0,36);g.addColorStop(0,col(P.c[0]));g.addColorStop(.55,col(P.c[1]));g.addColorStop(1,col(P.c[2]));x.fillStyle=g;x.fill();
        x.save();lens(sd);x.clip();const hx=((t*.6)%1)*320-160;x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(hx,-40);x.lineTo(hx+26,-40);x.lineTo(hx-14,40);x.lineTo(hx-40,40);x.fill();x.restore();lens(sd);x.stroke()}
      x.beginPath();x.moveTo(-12,-26);x.quadraticCurveTo(0,-36,12,-26);x.stroke();x.beginPath();x.moveTo(-140,-36);x.lineTo(-158,-40);x.moveTo(140,-36);x.lineTo(158,-40);x.stroke()}},
  badge:{z:6,obj:1,txt:1,size:L=>[L.r*2.35,L.r*2.35],make:r=>({r:rr(r,56,80),w:pk(r,['NEW!','HOT','WOW','VIP','100%','FREE','LIVE','YAY']),ci:r()*3|0}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff',R=L.r*(1+F.kick*.06);x.translate(L.cx,L.cy);x.rotate(Math.sin(t*1.1)*.12);starN(14,R,R*.84);x.fillStyle=col(P.c[(L.ci+1)%3]);x.fill();x.lineWidth=4;x.strokeStyle=ink;x.stroke();
      x.beginPath();x.arc(0,0,R*.64,0,TAU);x.fillStyle=P.light?'#ffffff':'#111';x.fill();x.lineWidth=3;x.stroke();
      x.fillStyle=P.light?P.ink:'#ffffff';let fz=R*.46;x.font=`${fz}px Audiowide, sans-serif`;const mw=x.measureText(L.w).width;if(mw>R*1.1){fz*=R*1.1/mw;x.font=`${fz}px Audiowide, sans-serif`}x.textAlign='center';x.textBaseline='middle';x.fillText(L.w,0,2)}},
  butterflies:{z:2.5,make:r=>({bs:Array.from({length:4+(r()*4|0)},()=>({x:r()*W,y:r()*H,vx:rr(r,-40,40),vy:rr(r,-25,25),ph:r()*TAU,c:r()*3|0,s:rr(r,.7,1.3)}))}),
    draw(L,t,F,P){const ink=P.light?P.ink:'#ffffff';for(const b of L.bs){b.x+=(b.vx+Math.sin(t+b.ph)*20)*F.dt;b.y+=(b.vy+Math.cos(t*1.3+b.ph)*16)*F.dt;if(b.x<-40)b.x=W+40;if(b.x>W+40)b.x=-40;if(b.y<-40)b.y=H+40;if(b.y>H+40)b.y=-40;
      const f=.25+.75*Math.abs(Math.sin(t*F.bpm/60*Math.PI*2+b.ph));x.save();x.translate(b.x,b.y);x.scale(b.s,b.s);x.fillStyle=col(P.c[b.c]);x.strokeStyle=ink;x.lineWidth=2;
      for(const sd of[-1,1]){x.beginPath();x.ellipse(sd*13*f,-6,13*f,11,sd*.3,0,TAU);x.fill();x.stroke();x.beginPath();x.ellipse(sd*9*f,8,8*f,7,-sd*.3,0,TAU);x.fill();x.stroke()}
      x.lineWidth=3;x.beginPath();x.moveTo(0,-12);x.lineTo(0,14);x.stroke();x.restore()}}},
  acidmelt:{z:0,make:r=>({mode:pk(r,['acid','acid','chrome']),fx:rr(r,.025,.06),fy:rr(r,.03,.07),sp:rr(r,.3,.9),tw:rr(r,1.2,3),bands:rr(r,1.5,3.5),lut:null,cv:null}),
    draw(L,t,F,P){const gw=160,gh=120;if(!L.cv){L.cv=document.createElement('canvas');L.cv.width=gw;L.cv.height=gh;L.g=L.cv.getContext('2d');L.img=L.g.createImageData(gw,gh)}
      if(!L.lut){const stops=L.mode==='chrome'?['#0b1630','#2f6bff','#ffffff','#9fd2ff','#1b2a55','#e8f4ff','#3d84ff','#0b1630']:[P.bg0,P.c[0],P.c[1],P.c[2]==='#ffffff'?P.bg1:P.c[2],P.c[0],P.bg0];
        L.lut=new Uint8Array(256*3);for(let i=0;i<256;i++){const u=i/255*(stops.length-1),k=Math.min(stops.length-2,Math.floor(u)),f=u-k,a=rgbOf(stops[k]),b=rgbOf(stops[k+1]);for(let c=0;c<3;c++)L.lut[i*3+c]=Math.round(a[c]+(b[c]-a[c])*f)}}
      const d=L.img.data,ts=t*L.sp,bw=F.bass*1.6,lut=L.lut;let p=0;
      for(let yy=0;yy<gh;yy++){const wy=Math.sin(yy*L.fy+ts*.8)*L.tw;for(let xx=0;xx<gw;xx++){const v=Math.sin(xx*L.fx+wy+ts)+Math.sin((xx+yy)*.021-ts*.6+Math.sin(yy*.05+ts)*1.5)+Math.sin(Math.hypot(xx-80,yy-60)*.09-ts*1.3-bw);
          let u=((v*L.bands*.18+.5+t*.03)%1+1)%1;const i=(u*255|0)*3;d[p]=lut[i];d[p+1]=lut[i+1];d[p+2]=lut[i+2];d[p+3]=255;p+=4}}
      L.g.putImageData(L.img,0,0);x.imageSmoothingEnabled=true;x.drawImage(L.cv,0,0,W,H)}},
  datamosh:{z:3.8,make:r=>({amt:rr(r,.5,1),seed:(r()*1e6)|0,blk:r()<.6}),
    draw(L,t,F,P){const rs=sc.width/W;tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,tc.width,tc.height);tx.drawImage(sc,0,0);
      const q=mulberry(L.seed+Math.floor(F.beatIdx/2)),n=Math.round((3+F.I*9)*L.amt*(.6+F.kick*.6));
      for(let i=0;i<n;i++){const y=q()*H,h=4+q()*36,dx=(q()-.5)*120*(.4+F.bass),st=q();
        if(st<.55)x.drawImage(tc,0,y*rs,tc.width,h*rs,dx,y,W,h);
        else{const drip=20+q()*90*(.5+F.I);x.drawImage(tc,q()*W*rs,y*rs,W*.3*rs,1*rs,(q()-.2)*W,y,W*.3,drip)}}
      if(L.blk){for(let i=0;i<Math.round(n/3);i++){x.fillStyle=col(P.c[i%3],.35+q()*.3);x.fillRect(q()*W,q()*H,20+q()*140,2+q()*14)}}}},
  iceblades:{z:2.2,make:r=>({n:pk(r,[6,8,10,12,14]),len:rr(r,220,320),w0:rr(r,18,34),sp:rr(r,.1,.35),tilt:rr(r,.55,.8),two:r()<.6}),
    draw(L,t,F,P){x.translate(W/2,H/2);x.scale(1,L.tilt);const ice=P.light?['#ffffff','#9fd2ff','#2f6bff','#e8f4ff']:['#ffffff','#7fb2ff','#16305f','#cfe6ff'];
      for(const layer of L.two?[0,1]:[0]){x.save();x.rotate((layer?-1:1)*t*L.sp+layer*Math.PI/L.n);const len=L.len*(layer?.7:1)*(1+F.bass*.18+F.kick*.06);
        for(let i=0;i<L.n;i++){x.save();x.rotate(i*TAU/L.n);const g=x.createLinearGradient(0,-L.w0,len*.6,L.w0);g.addColorStop(0,ice[0]);g.addColorStop(.35,ice[1]);g.addColorStop(.55,ice[2]);g.addColorStop(.75,ice[3]);g.addColorStop(1,ice[1]);
          x.fillStyle=g;x.beginPath();x.moveTo(20,-L.w0*.4);x.quadraticCurveTo(len*.55,-L.w0,len,0);x.quadraticCurveTo(len*.55,L.w0*.6,20,L.w0*.4);x.closePath();x.globalAlpha=layer?.75:.95;x.fill();
          x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.5;x.beginPath();x.moveTo(30,-L.w0*.2);x.quadraticCurveTo(len*.5,-L.w0*.55,len*.95,0);x.stroke();x.restore()}x.restore()}}},
  stickers:{z:2.6,make:r=>{const kinds=['bolt','saturn','alien','moon','spark','flameheart','butterfly','checkheart','barbed'],n=6+(r()*3|0),items=[];
      for(let i=0;i<n;i++){const a=i/n*TAU+r()*.4,rad=rr(r,.82,.98);items.push({k:pk(r,kinds),x:W/2+Math.cos(a)*(W/2-62)*rad,y:H/2+Math.sin(a)*(H/2-58)*rad,s:rr(r,26,40),rot:rr(r,-.5,.5),ph:r()*TAU})}return{items,neon:r()<.6}},
    draw(L,t,F,P){const NEON=['#ff5ad7','#b58cff','#c6ff4a','#62f3ff'],ink=P.light?P.ink:'#000000';
      L.items.forEach((it,i)=>{const on=((F.beatIdx%L.items.length)+L.items.length)%L.items.length===i,s=it.s*(1+(on?F.beat*.25:0));x.save();x.translate(it.x,it.y+Math.sin(t*1.3+it.ph)*5);x.rotate(it.rot+Math.sin(t*.7+it.ph)*.12);
        const g=x.createLinearGradient(-s,-s,s,s);if(L.neon){g.addColorStop(0,NEON[i%4]);g.addColorStop(.5,NEON[(i+1)%4]);g.addColorStop(1,NEON[(i+2)%4])}else{g.addColorStop(0,P.c[0]);g.addColorStop(.5,P.c[1]);g.addColorStop(1,P.c[2])}
        x.fillStyle=g;x.strokeStyle=ink;x.lineWidth=2.5;x.lineJoin='round';if(!P.light){x.shadowColor=NEON[i%4];x.shadowBlur=on?18:8}
        sticker(it.k,s);x.restore()})}},
  aeroorbs:{z:2.5,make:r=>({os:Array.from({length:3+(r()*4|0)},()=>({x:r()*W,y:r()*H,r:rr(r,30,80),vx:rr(r,-14,14),vy:rr(r,-10,10),c:r()*3|0,ph:r()*TAU}))}),
    draw(L,t,F,P){for(const o of L.os){o.x+=o.vx*F.dt;o.y+=o.vy*F.dt;if(o.x<-90)o.x=W+90;if(o.x>W+90)o.x=-90;if(o.y<-90)o.y=H+90;if(o.y>H+90)o.y=-90;
      const r=o.r*(1+F.bass*.08+Math.sin(t+o.ph)*.03),tint=P.c[o.c]==='#ffffff'?P.c[0]:P.c[o.c],g=x.createRadialGradient(o.x-r*.35,o.y-r*.4,r*.05,o.x,o.y,r);
      g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,col(tint,.35));g.addColorStop(.85,col(tint,.55));g.addColorStop(1,col(tint,.85));x.fillStyle=g;x.beginPath();x.arc(o.x,o.y,r,0,TAU);x.fill();
      x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2;x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(o.x+r*.25,o.y+r*.45,r*.35,r*.12,-.4,0,TAU);x.fill()}}},
  gelstack:{z:5,obj:1,size:L=>[255*L.s,232*L.s],make:r=>({s:rr(r,.75,1.05),n:4+(r()*2|0),hue:r()<.5}),
    draw(L,t,F,P){x.translate(L.cx,L.cy+8*L.s);x.scale(L.s,L.s);const cols=L.hue?['#b28cff','#ff7ad9','#9fd2ff','#c6ff4a','#ffd84a']:[P.c[0],P.c[1],P.c[2]==='#ffffff'?P.c[0]:P.c[2],P.c[0],P.c[1]];
      for(let i=0;i<L.n;i++){const y=60-i*34-(i===L.n-1?F.beat*10:0),rx=110-i*12,ry=30-i*2,c=cols[i%cols.length],wob=i===L.n-1?Math.sin(t*3)*4:0;
        const g=x.createLinearGradient(-rx,y-ry,rx,y+ry+20);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.35,col(c,.75));g.addColorStop(1,col(c,.95));
        x.fillStyle=col(c,.9);x.beginPath();x.ellipse(wob,y+16,rx,ry,0,0,Math.PI);x.lineTo(-rx+wob,y);x.ellipse(wob,y,rx,ry,0,Math.PI,0,true);x.closePath();x.fill();
        x.fillStyle=g;x.beginPath();x.ellipse(wob,y,rx,ry,0,0,TAU);x.fill();x.strokeStyle=P.light?P.ink:'rgba(255,255,255,.8)';x.lineWidth=2;x.stroke();
        x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(wob-rx*.35,y-ry*.35,rx*.28,ry*.22,-.2,0,TAU);x.fill()}}},
  chromering:{z:5,obj:1,center:1,size:L=>[L.R*2.5,L.R*2.5],make:r=>({R:rr(r,85,120),sp:rr(r,.4,1),th:rr(r,.22,.32)}),
    draw(L,t,F,P){x.translate(L.cx,L.cy);x.rotate(Math.sin(t*.4)*.3);const R=L.R*(1+F.bass*.06),sq=.35+.65*Math.abs(Math.cos(t*L.sp)),th=R*L.th;
      const ice=P.light?['#0f2340','#2f6bff','#ffffff','#9fd2ff','#e8f4ff']:['#000000','#3d6bb5','#ffffff','#7fb2ff','#cfe6ff'];
      for(let k=0;k<5;k++){x.beginPath();x.ellipse(0,0,R,R*sq,0,0,TAU);x.strokeStyle=ice[k];x.lineWidth=th*(1-k*.18);x.stroke()}
      x.beginPath();x.ellipse(0,-th*.18,R,R*sq,0,Math.PI*1.1,Math.PI*1.6);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=th*.12;x.stroke();
      x.fillStyle='#ffffff';star4(R*.72,-R*sq*.72,10+F.kick*10,.3);x.fill()}}
};
const WEIGHTS={
  phosphor:{clipbg:2,clipwin:1,solid3d:2,terrain3d:2,starfield3d:2,sphere3d:2,torus3d:1,datamosh:1,floppy:1,cassette:1,flipphone:1,tunnel:3,halftone:3,scope:3,spiro:2,rings:2,hud:2,spectrum:1,grid:1,particles:1,orbits:1,dotwave:3,datastrip:2,wirebox:1,planet:1,chevrons:1,burst:1},
  neon:{clipbg:2,clipwin:1,terrain3d:3,solid3d:2,torus3d:2,cubegrid3d:2,starfield3d:2,sphere3d:1,stickers:2,datamosh:1,acidmelt:2,iceblades:1,discoball:1,boombox:1,headphones:1,shades:1,lavalamp:1,butterflies:1,grid:3,skyline:2,spectrum:2,particles:2,tunnel:2,emblem:1,orbits:.5,scope:1,rings:1,spiro:1,hud:1,chevrons:2,sparkfield:2,wirebox:1,planet:1,burst:1,datastrip:1,chromeword:1,bubbles:1},
  chrome:{clipbg:2,clipwin:1,solid3d:3,torus3d:3,sphere3d:2,cubegrid3d:1,starfield3d:1,iceblades:2,chromering:.5,acidmelt:1,datamosh:1,discoball:1,cassette:1,boombox:1,shades:1,emblem:1.5,orbits:1,particles:2,spectrum:2,rings:1,spiro:1,scope:1,halftone:1,tunnel:1,sparkfield:3,burst:2,chromeword:1,planet:1,bubbles:1,chevrons:1,datastrip:1},
  y2k:{clipwin:2,clipbg:1,solid3d:1,torus3d:1,sphere3d:1,cubegrid3d:1,aeroorbs:2,gelstack:1,stickers:2,chromering:.3,acidmelt:1,discoball:1,cassette:1,flipphone:1,floppy:1,boombox:1,lavalamp:1,headphones:1,shades:1,badge:1,butterflies:2,grid:2,winstack:2,popups:2,rainbow:2,moons:1,hearts:2,smileys:2,loadbar:1,keys:1,player:1,squiggle:2,coil:1,wirebox:1,camera:1,chromeword:1,sparkfield:3,bubbles:2,cds:2,planet:2,burst:1,emblem:1,spectrum:1,orbits:.5,datastrip:1,chevrons:1},
};
WEIGHTS.free=Object.fromEntries(Object.keys(LT).filter(k=>!k.startsWith('hero')).map(k=>[k,1]));
const OVERLAY=['starfield3d','sparkfield','particles','rings','bubbles','hearts','butterflies','aeroorbs'];

