/* RAVE.EXE · Music-reactive WebGL sky, drawn behind the day and night scenery.
   Day: soft god rays and a bloom around the sun, lens-flare ghosts, drifting cirrus and a horizon shimmer.
   Night: a domain-warped nebula, aurora curtains, a pulsing horizon glow and shooting stars.
   It adds light on top of the CSS sky gradients, so if WebGL is missing the page looks the same as before. */
const skyFrame=(()=>{
 const cv=$('#skyfx'),off=()=>{};if(!cv)return off;
 const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
 if(!gl){cv.remove();return off}
 const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R,S;uniform float T,N,B,M,HI,K,FL;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*vn(p);p=m*p;a*=.5;}return v;}
vec3 day(vec2 uv,float asp){
 vec2 p=vec2(uv.x*asp,uv.y),sp=vec2(S.x*asp,S.y),d=p-sp;float r=length(d);vec2 dir=d/max(r,1e-4);vec3 c=vec3(0);
 float rays=smoothstep(.35,1.,vn(dir*4.+vec2(T*.05,-T*.04)))*.8+pow(vn(dir*11.-T*.03),3.)*.7;
 c+=vec3(1.,.97,.86)*rays*exp(-r*1.5)*(.32+.35*B+.3*K);
 c+=vec3(1.,.96,.82)*(exp(-r*9.)*(.45+.35*K)+exp(-r*2.6)*.12);
 c+=vec3(.75,.92,1.)*smoothstep(.018,0.,abs(r-.3-.02*B))*.07;
 vec2 ax=vec2(.5*asp,.48)-sp;
 for(int i=1;i<6;i++){float fi=float(i);vec2 g=sp+ax*(.32+fi*.36);float gr=length(p-g),sz=.018+.03*fract(fi*.618);
  c+=mix(vec3(.55,.85,1.),vec3(.8,1.,.75),fract(fi*.41))*(smoothstep(sz,sz*.55,gr)*.07+smoothstep(sz*1.6,0.,gr)*.03)*(.6+.8*HI);}
 for(int i=0;i<3;i++){float fi=float(i),x=p.x+fi*1.9;
  float y=.6+.085*fi+.075*sin(x*1.05+T*.05+fi*1.7)+.035*sin(x*2.4-T*.07+fi*2.9),th=.028+.018*sin(x*1.6+T*.04+fi*4.)+.012*fi;
  float dd=(uv.y-y)/th,body=exp(-dd*dd),rim=exp(-pow((uv.y-y-th*.85)/(th*.16),2.));
  vec3 ir=mix(vec3(.62,1.,.86),vec3(.6,.86,1.),.5+.5*sin(x*2.2+fi*2.+T*.08));
  float fade=smoothstep(-.1,.35,p.x-fi*.15)*smoothstep(asp+.1,asp-.45,p.x+fi*.1);
  c+=ir*(body*.24+rim*.5)*fade*(.75+.5*M+.25*K);}
 float w=fbm(vec2(p.x*1.3-T*.01,p.y*4.6)+vec2(fbm(p*2.6+T*.015),0.)*.9);
 c+=vec3(1.)*smoothstep(.56,.86,w)*smoothstep(.5,.95,uv.y)*.32;
 c+=vec3(.85,.96,1.)*exp(-pow((uv.y-.34)/.07,2.))*(.08+.2*B+.25*FL);
 return c;}
vec3 night(vec2 uv,float asp){
 vec2 p=vec2(uv.x*asp,uv.y);vec3 c=vec3(0);float t=T;
 vec2 q=vec2(fbm(p*1.4+t*.012),fbm(p*1.4+vec2(5.2,1.3)-t*.01));
 float n=fbm(p*1.1+q*2.2+vec2(t*.006,0.));
 c+=mix(vec3(.3,.04,.62),vec3(1.,.22,.72),q.x)*pow(n,3.2)*1.25*smoothstep(.38,1.,uv.y)*(.8+.4*M);
 for(int i=0;i<3;i++){float fi=float(i),x=p.x*(.85+fi*.3)+fi*3.1;
  float y0=.7+.07*fi+.05*sin(x*1.25+t*.12+fi*2.)+.08*(fbm(vec2(x*1.6,t*.07+fi*4.))-.5);
  float dy=uv.y-y0,e=smoothstep(-.003,.008,dy)*exp(-max(dy,0.)*(9.-fi*1.5))*(1.-smoothstep(.1,.32,dy));
  float st=pow(vn(vec2(x*26.,t*.2+fi*7.)),1.6)*.8+pow(vn(vec2(x*70.,t*.35)),3.)*.6;
  vec3 ac=mix(vec3(.1,1.,.85),vec3(1.,.2,.85),smoothstep(.0,.12,dy));ac=mix(ac,vec3(.55,.2,1.),smoothstep(.12,.3,dy));
  c+=ac*e*st*(.5+.7*M+.4*K)*(1.-fi*.25);}
 vec2 mp=vec2(S.x*asp,S.y);c+=vec3(1.,.55,.95)*(exp(-length(p-mp)*5.)*.22+exp(-length(p-mp)*14.)*.2);
 c+=vec3(1.,.3,.78)*exp(-pow((uv.y-.36)/.055,2.))*(.12+.45*B+.35*FL);
 c+=vec3(.24,.94,1.)*exp(-pow((uv.y-.355)/.012,2.))*(.05+.25*K);
 for(int i=0;i<3;i++){float fi=float(i),rate=.18+.07*fi,u=t*rate+fi*.37,slot=floor(u),ph=fract(u);
  float gate=step(h21(vec2(slot*1.7,fi+3.)),.55+.4*FL);
  vec2 s0=vec2((.15+.85*h21(vec2(slot,fi)))*asp,.66+.3*h21(vec2(fi,slot+1.)));
  vec2 dr=normalize(vec2(-1.,-.42+.3*h21(vec2(slot,fi+9.))));
  vec2 rel=p-(s0+dr*ph*.75);float al=dot(rel,-dr),pe=length(rel+dr*al);
  float tl=step(0.,al)*smoothstep(.22,0.,al)*smoothstep(.0035,0.,pe);
  c+=vec3(1.,.88,1.)*tl*gate*smoothstep(0.,.1,ph)*(1.-ph)*1.4;}
 return c;}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec3 c=vec3(0);
 if(N<.999)c+=day(uv,asp)*(1.-N);if(N>.001)c+=night(uv,asp)*N;
 c+=(h21(gl_FragCoord.xy+fract(T))-.5)/255.;c=max(c,0.);
 gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b))*.6,0.,1.));}`;
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('skyfx:',gl.getShaderInfoLog(s));return null}return s};
 const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs){cv.remove();return off}
 const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return off}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const U={};for(const k of['R','S','T','N','B','M','HI','K','FL'])U[k]=gl.getUniformLocation(pr,k);
 const root=document.documentElement,bg=$('.bg'),rm=matchMedia('(prefers-reduced-motion: reduce)');root.classList.add('skyon');
 /* the CSS switches day and night over 1.6 s after a 0.5 s delay; the sky follows the same curve */
 let n=root.classList.contains('night')?1:0,nFrom=n,nTo=n,nT0=-1,dirty=true,lost=false;const sm={b:0,m:0,h:0,k:0,f:0};
 new MutationObserver(()=>{const want=root.classList.contains('night')?1:0;if(want===nTo)return;nFrom=n;nTo=want;nT0=root.classList.contains('notr')?-2:performance.now()/1000;dirty=true}).observe(root,{attributes:true,attributeFilter:['class']});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>location.reload());
 const size=()=>{const s=Math.min(.55,1000/Math.max(1,innerWidth)),w=Math.max(2,Math.round(innerWidth*s)),h=Math.max(2,Math.round(innerHeight*s));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;dirty=true}};
 addEventListener('resize',size);size();
 const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,px=v=>parseFloat(v)||0;
 return(wall,F,live)=>{if(lost)return;
  if(nT0===-2){n=nTo;nT0=-1;dirty=true}else if(nT0>=0){const u=clamp((wall-nT0-.5)/1.6,0,1);n=nFrom+(nTo-nFrom)*ease(u);if(u>=1)nT0=-1;dirty=true}
  const still=rm.matches;if(still&&!dirty)return;
  /* react to the music while it plays; stay calm while idle */
  const g=still?0:live?1:.2,a=1-Math.exp(-F.dt*10);
  sm.b+=(Math.min(F.bass,1.2)*g-sm.b)*a;sm.m+=(Math.min(F.mid,1.2)*g-sm.m)*a;sm.h+=(Math.min(F.high,1.2)*g-sm.h)*a;sm.k=Math.max(sm.k*Math.exp(-F.dt*6),F.kick*g);sm.f=Math.max(sm.f*Math.exp(-F.dt*2),F.flash*2*g);
  const W0=innerWidth,H0=innerHeight,sx=px(bg.style.getPropertyValue('--sx'))||W0*.9,sy=px(bg.style.getPropertyValue('--sy'))||H0*.14;
  gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.S,sx/W0,1-sy/H0);
  gl.uniform1f(U.T,still?40:wall%900);gl.uniform1f(U.N,n);gl.uniform1f(U.B,sm.b);gl.uniform1f(U.M,sm.m);gl.uniform1f(U.HI,sm.h);gl.uniform1f(U.K,sm.k);gl.uniform1f(U.FL,Math.min(sm.f,1));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);dirty=false}
})();
