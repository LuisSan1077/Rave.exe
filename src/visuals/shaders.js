/* RAVE.EXE · GPU-generated backgrounds for the screen (the "shaderfx" layer).
   One small offscreen WebGL canvas renders a full-screen fragment shader at half resolution, and the layer
   draws it into the Canvas 2D frame. Every look is driven by the scene's seed (mode, scale, offset, warp,
   symmetry) and colored with the scene's palette, so a seed always rebuilds the same piece.
   Techniques: domain-warped fBm (after Inigo Quilez's "warping" article), aurora curtains,
   Voronoi cells (after Steven Worley), a polar-folded kaleidoscope and interference rings. */
const SFX_MODES=['liquid','aurora','cells','kaleido','moire'];
const SFX=(()=>{let gl=null,cv=null,U=null,ok=null;
 const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R,OF;uniform float T,B,M,HI,K,BT,MODE,SC,WP,SYM;uniform vec3 C0,C1,C2,C3;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n*19.19));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*vn(p);p=m*p;a*=.5;}return v;}
vec3 pal(float u){u=fract(u)*4.;float f=smoothstep(0.,1.,fract(u));
 if(u<1.)return mix(C0,C1,f);if(u<2.)return mix(C1,C2,f);if(u<3.)return mix(C2,C3,f);return mix(C3,C0,f);}
vec3 liquid(vec2 p){vec2 q=vec2(fbm(p+T*.08),fbm(p+vec2(5.2,1.3)-T*.07));
 vec2 r=vec2(fbm(p+WP*q+vec2(1.7,9.2)+T*.1+B*.25),fbm(p+WP*q+vec2(8.3,2.8)-T*.06));float f=fbm(p+WP*r);
 vec3 c=pal(f*1.5+length(q)*.5+T*.02);return c*(.35+1.1*f*f)+pow(f,5.)*(1.2+2.*K);}
vec3 aurora(vec2 p,vec2 uv){vec3 c=mix(C0,C3*.25,uv.y*.6);
 for(int i=0;i<4;i++){float fi=float(i),x=p.x*(.8+fi*.25)+fi*2.3;
  float y0=-.25+fi*.18+.18*sin(x*1.3+T*.25+fi)+.12*(fbm(vec2(x*1.5,T*.15+fi*3.))-.5)-B*.06;
  float dy=p.y-y0,e=smoothstep(-.01,.02,dy)*exp(-max(dy,0.)*(4.5-fi*.6));
  float st=pow(vn(vec2(x*18.,T*.4+fi*5.)),1.5)*.8+.25;
  c+=mix(pal(fi*.25+.3),pal(fi*.25+.55),smoothstep(0.,.5,dy))*e*st*(.55+.6*M+.5*K);}
 return c;}
vec3 cells(vec2 p){p+=vec2(T*.07,-T*.05);vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(i+g);o=.5+.45*sin(T*.6+6.2831*o);float d=length(g+o-f);
  if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
 float e=d2-d1,hsh=h21(id),pulse=.5+.5*sin(hsh*30.+BT*6.2831);
 vec3 fill=pal(hsh+T*.03)*(.18+.35*pulse*(.4+K));return fill*(1.-d1*.6)+pal(hsh+.5)*exp(-e*(26.-12.*B))*1.3;}
vec3 kaleido(vec2 p){float r=length(p),a=atan(p.y,p.x),s=6.2831/SYM;a=mod(a+T*.05,s);a=abs(a-s*.5);
 vec2 q=r*vec2(cos(a),sin(a));float f=fbm(q*2.6+vec2(-T*.25,T*.1)+B*.4);
 float rings=.5+.5*sin(r*14.-T*2.-f*6.);vec3 c=pal(f*1.2+r*.35-T*.04);
 return c*(.25+.9*f)*(.6+.5*rings)+pow(rings,12.)*pal(f+.5)*(.4+K);}
vec3 moire(vec2 p){float v=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=.6*vec2(sin(T*.31+fi*2.1),cos(T*.23+fi*1.7));v+=sin(length(p-c)*(18.+6.*B)-T*2.5+fi);}
 float b=floor((v*.5+1.5)*2.)/6.,e=1.-abs(fract(v+.5)-.5)*2.;
 return pal(b+T*.03)*(.22+.5*smoothstep(.2,.9,b))+pal(b+.5)*pow(e,16.)*(.9+.8*K)+HI*.06;}
void main(){vec2 uv=gl_FragCoord.xy/R,p=(uv-.5)*vec2(R.x/R.y,1.)*SC+OF;vec3 c;
 if(MODE<.5)c=liquid(p);else if(MODE<1.5)c=aurora((uv-.5)*vec2(R.x/R.y,1.)*2.+vec2(OF.x*.1,0.),uv);else if(MODE<2.5)c=cells(p*1.6);else if(MODE<3.5)c=kaleido((uv-.5)*vec2(R.x/R.y,1.)*SC*.8);else c=moire((uv-.5)*vec2(R.x/R.y,1.)*SC*.6);
 c+=(h21(gl_FragCoord.xy+fract(T))-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
 const init=()=>{ok=false;try{cv=document.createElement('canvas');cv.width=W/2;cv.height=H/2;
   gl=cv.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,depth:false,stencil:false,alpha:false});if(!gl)return;
   const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
   const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
   if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
   U={};for(const k of['R','OF','T','B','M','HI','K','BT','MODE','SC','WP','SYM','C0','C1','C2','C3'])U[k]=gl.getUniformLocation(pr,k);
   gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.R,cv.width,cv.height);ok=true}catch(e){console.warn('shaderfx:',e.message);ok=false}};
 const v3=h=>rgbOf(h).map(q=>q/255);
 /* returns the rendered canvas, or null when WebGL is unavailable */
 return(L,t,F,P)=>{if(ok===null)init();if(!ok||gl.isContextLost())return null;
  gl.uniform1f(U.T,(t*L.sp)%600);gl.uniform1f(U.B,Math.min(F.bass,1.3));gl.uniform1f(U.M,Math.min(F.mid,1.3));gl.uniform1f(U.HI,Math.min(F.high,1.3));gl.uniform1f(U.K,F.kick);
  gl.uniform1f(U.BT,(F.beatIdx||0)+1-(F.beat||0));gl.uniform1f(U.MODE,SFX_MODES.indexOf(L.mode));gl.uniform1f(U.SC,L.sc);gl.uniform1f(U.WP,L.wp);gl.uniform1f(U.SYM,L.sym);gl.uniform2f(U.OF,L.ox,L.oy);
  const c=L.rot?[P.c[L.rot%3],P.c[(L.rot+1)%3],P.c[(L.rot+2)%3]]:P.c;gl.uniform3fv(U.C0,v3(P.bg0));gl.uniform3fv(U.C1,v3(c[0]));gl.uniform3fv(U.C2,v3(c[1]));gl.uniform3fv(U.C3,v3(c[2]));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return cv}})();

/* field direction at (px,py): three crossed sine waves, cheap and smooth, scaled by the layer's curl */
const flowAngle=(L,px,py,t)=>(Math.sin(px*L.fq+t*.15+L.ph)*Math.cos(py*L.fq*1.3-t*.11)+Math.sin((px+py)*L.fq*.7+t*.07+L.ph*2)*.6)*Math.PI*L.curl;

Object.assign(LT,{
  shaderfx:{z:0,make:r=>({mode:pk(r,SFX_MODES),sc:rr(r,1.6,3.4),wp:rr(r,2.5,5),sym:pk(r,[5,6,8,10,12]),ox:rr(r,-50,50),oy:rr(r,-50,50),sp:rr(r,.6,1.4),rot:r()*3|0,a:rr(r,.8,1)}),
    draw(L,t,F,P){const c=SFX(L,t,F,P);if(!c){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,P.bg0);g.addColorStop(1,P.bg1);x.fillStyle=g;x.fillRect(0,0,W,H);return}
      x.globalAlpha=P.light?L.a*.7:L.a;x.imageSmoothingEnabled=true;x.drawImage(c,0,0,W,H);x.globalAlpha=1}},
  flowfield:{z:1.5,make:r=>({n:260+(r()*360|0),fq:rr(r,.004,.012),sp:rr(r,40,110),curl:rr(r,.6,2),ph:rr(r,0,TAU),tail:rr(r,4,10),lw:rr(r,1.2,2.6),sd:r()*4294967296>>>0,ci:r()<.4?-1:r()*3|0,ps:null}),
    draw(L,t,F,P){if(!L.ps){L.q=mulberry(L.sd);L.ps=Array.from({length:L.n},(_,i)=>({x:L.q()*W,y:L.q()*H,l:L.q()*5,c:i%3}))}
      const q=L.q,dt=F.dt,v=L.sp*(.35+F.I*.9+F.kick*1.6),paths=[new Path2D(),new Path2D(),new Path2D()];
      for(const p of L.ps){const a=flowAngle(L,p.x,p.y,t),dx=Math.cos(a),dy=Math.sin(a);p.x+=dx*v*dt;p.y+=dy*v*dt;p.l-=dt;
        if(p.l<0||p.x<-20||p.x>W+20||p.y<-20||p.y>H+20){p.x=q()*W;p.y=q()*H;p.l=2+q()*4;continue}
        const k=L.tail*(1+F.kick*.8),pt=paths[L.ci<0?p.c:L.ci];pt.moveTo(p.x,p.y);pt.lineTo(p.x-dx*k,p.y-dy*k)}
      x.lineCap='round';x.lineWidth=L.lw*(1+F.high*.4);if(!P.light)x.globalCompositeOperation='lighter';
      paths.forEach((pt,i)=>{x.strokeStyle=col(P.light&&P.c[i]==='#ffffff'?P.ink:P.c[i],P.light?.85:.55+.3*F.beat);x.stroke(pt)})}}
});
/* register with every style family: GPU backgrounds and flow fields suit them all */
for(const[f,w]of Object.entries({phosphor:[2,2],neon:[3,2],chrome:[2.5,2],y2k:[1.5,1],free:[1,1]})){WEIGHTS[f].shaderfx=w[0];WEIGHTS[f].flowfield=w[1]}
