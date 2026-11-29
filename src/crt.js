/* RAVE.EXE · WebGL post-processing: CRT, effects and the 12 transitions. */
/* ---------------- CRT + effects + transitions (WebGL) ---------------- */
const glc=$('#gl'),gl=glc.getContext('webgl',{antialias:false});let prog=null,U={},tex=null,tex2=null;
if(gl){
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs=`precision mediump float;
uniform sampler2D tex,old;uniform float time,amt,glitch,flash,curve,pix,post,duo,hue,warp,vhs,dotsc,inv,bloom,rgb,tr,tp;uniform vec3 c1,c2;varying vec2 uv;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 hueRot(vec3 c,float a){vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
vec2 warpc(vec2 q){q.x+=sin(q.y*18.+time*3.)*warp+sin(q.y*53.-time*5.)*warp*.4;q.y+=sin(q.x*12.+time*2.)*warp*.6;
  if(vhs>0.){float b=fract(q.y*.6-time*.18);float band=1.-smoothstep(0.,.05,abs(b-.5));q.x+=band*.03*vhs*(h1(floor(q.y*220.)+floor(time*30.))-.5);q.x+=sin(q.y*260.+time*35.)*.0007*vhs;}
  float ln=floor(q.y*48.),n=h1(ln*12.9898+floor(time*18.)*78.233);if(n>1.-glitch*.3)q.x+=(n-.5)*.1*glitch;return q;}
vec2 pixc(vec2 q,float p){if(p>1.){vec2 cell=vec2(p/800.,p/600.);q=(floor(q/cell)+.5)*cell;}return q;}
vec3 rgbS(sampler2D s,vec2 q,float ca){return vec3(texture2D(s,q+vec2(ca,0.)).r,texture2D(s,q).g,texture2D(s,q-vec2(ca,0.)).b);}
void main(){
  vec2 q=uv*2.-1.;q+=q*(q.yx*q.yx)*curve;q=q*.5+.5;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  float ca=(.0012+.004*amt+.012*glitch)*rgb;vec2 w=warpc(q);float P=pix;
  bool on=tr>.5&&tp<1.;
  if(on&&tr>2.5&&tr<3.5)P=max(P,1.+70.*sin(tp*3.14159));
  vec2 qn=pixc(w,P);vec3 c=rgbS(tex,qn,ca);
  vec3 bl=(texture2D(tex,qn+vec2(.004,0.)).rgb+texture2D(tex,qn-vec2(.004,0.)).rgb+texture2D(tex,qn+vec2(0.,.006)).rgb+texture2D(tex,qn-vec2(0.,.006)).rgb)*.25;c+=bl*bloom*(.4+amt)*.6;
  if(on){float p=tp;vec3 o=rgbS(old,qn,ca);
    if(tr<1.5){c=mix(o,c,p);}
    else if(tr<2.5){float n=h1(floor(q.y*36.)*7.31+floor(p*14.));o=rgbS(old,qn+vec2((n-.5)*.25*(1.-p),0.),ca*4.);c=n<p?c:o;}
    else if(tr<3.5){c=p<.5?o:c;}
    else if(tr<4.5){float e=p*1.2-.1;float m=smoothstep(e-.015,e+.015,q.x);c=mix(c,o,m)+vec3(1.)*(1.-smoothstep(0.,.02,abs(q.x-e)))*.8;}
    else if(tr<5.5){float d=distance(q,vec2(.5))*1.42;float m=smoothstep(p*1.1-.02,p*1.1,d);c=mix(c,o,m)+vec3(1.)*(1.-smoothstep(0.,.015,abs(d-p*1.1)))*.7;}
    else if(tr<6.5){float n=h2(floor(gl_FragCoord.xy/2.)+fract(time)*91.);float k=sin(p*3.14159);c=mix(p<.5?o:c,vec3(n),k*.92);}
    else if(tr<7.5){float s=1.+(1.-p)*.7;vec3 cz=rgbS(tex,(qn-.5)/s+.5,ca*(1.+(1.-p)*6.));vec3 oz=rgbS(old,(qn-.5)/(1.+p*.8)+.5,ca);c=mix(oz,cz,smoothstep(0.,.45,p))+vec3(1.)*max(0.,.6-p*1.5);}
    else if(tr<8.5){float off=1.-p;if(q.x>off){vec2 qs=qn-vec2(off,0.);float k=.02*(1.-p);c=vec3(texture2D(tex,qs+vec2(k,0.)).r,texture2D(tex,qs).g,texture2D(tex,qs-vec2(k,0.)).b);}else{c=rgbS(old,qn+vec2(p,0.),ca*3.);}}
    else if(tr<9.5){float n=h2(floor(gl_FragCoord.xy/3.));c=n<p?c:o;}
    else if(tr<10.5){float v=fract(q.x*12.);c=v<p?c:o;}
    else if(tr<11.5){vec2 qr=vec2(qn.x+(h1(floor(q.y*90.)+p*40.)-.5)*.03,fract(qn.y+p*p*1.6));c=mix(rgbS(old,qr,ca*3.),c,smoothstep(.55,.95,p));}
    else{c=mix(o,c,step(.25,p))+vec3(1.)*clamp(1.-abs(p-.25)*4.,0.,1.)*1.1;}
  }
  if(post>1.5)c=floor(c*post+.5)/post;
  float lum=dot(c,vec3(.299,.587,.114));
  if(duo>0.)c=mix(c,mix(c1,c2,smoothstep(.05,.9,lum)),duo);
  if(hue!=0.)c=hueRot(c,hue);
  if(dotsc>0.){vec2 g=fract(gl_FragCoord.xy/5.)-.5;float rr=sqrt(clamp(lum,0.,1.))*.62;float m=1.-smoothstep(rr-.08,rr,length(g));c=mix(c,c*m*1.35,dotsc);}
  c=mix(c,1.-c,inv);
  float s=sin(q.y*300.*3.14159)*.5+.5;c*=mix(1.,.68+.32*s,amt);
  float m=mod(gl_FragCoord.x,3.);vec3 mk=vec3(m<1.?1.:.8,(m>=1.&&m<2.)?1.:.8,m>=2.?1.:.8);c*=mix(vec3(1.),mk,amt*.7);
  vec2 v=q*(1.-q);c*=pow(clamp(v.x*v.y*18.,0.,1.),.22);
  c+=(h2(gl_FragCoord.xy+fract(time)*100.)-.5)*.07*amt;c+=flash;gl_FragColor=vec4(c,1.);}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))prog=null;
  else{gl.useProgram(prog);const bb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    for(const k of['time','amt','glitch','flash','curve','pix','post','duo','hue','warp','vhs','dotsc','inv','bloom','rgb','tr','tp','c1','c2','tex','old'])U[k]=gl.getUniformLocation(prog,k);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    const mkTex=unit=>{gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,oc);return t};
    tex2=mkTex(1);tex=mkTex(0);gl.uniform1i(U.tex,0);gl.uniform1i(U.old,1)}
}
function uploadOld(){if(!prog)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,oc);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)}
const hexv=h=>rgbOf(h).map(v=>v/255);
if(!prog){glc.remove();sc.className='fb';$('#tube').prepend(sc)}
const tubeRO=new ResizeObserver(()=>{if(!prog)return;const r=glc.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);glc.width=Math.max(1,Math.round(r.width*d));glc.height=Math.max(1,Math.round(r.height*d))});
tubeRO.observe($('#tube'));

