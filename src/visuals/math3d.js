/* RAVE.EXE · Small 3D toolkit: rotation, projection, meshes. */
/* ---------- 3D helpers ---------- */
const R3=(p,a,b,c)=>{let X=p[0],Y=p[1],Z=p[2];const ca=Math.cos(a),sa=Math.sin(a);let y=Y*ca-Z*sa,z=Y*sa+Z*ca;Y=y;Z=z;const cb=Math.cos(b),sb=Math.sin(b);let x1=X*cb+Z*sb;z=-X*sb+Z*cb;X=x1;Z=z;const cc=Math.cos(c),s2=Math.sin(c);x1=X*cc-Y*s2;y=X*s2+Y*cc;return[x1,y,Z]};
const PJ=(p,cx,cy,s,D)=>{const k=D/(D+p[2]);return[cx+p[0]*s*k,cy+p[1]*s*k,k]};
const shadeC=(h,b,a=1)=>{const v=rgbOf(h),w=clamp(b-1,0,1),m=Math.min(b,1);return`rgba(${v.map(c=>Math.round(clamp(c*m+(255-c*m)*w,0,255))).join(',')},${a})`};
const MESH=(()=>{const nz=v=>{const l=Math.hypot(...v);return v.map(c=>c/l)},m={},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const fromV=V=>{V=V.map(nz);let d=1e9;for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)d=Math.min(d,dist(V[i],V[j]));const adj=(i,j)=>Math.abs(dist(V[i],V[j])-d)<1e-6,E=[],Fc=[];
    for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)if(adj(i,j)){E.push([i,j]);for(let k=j+1;k<V.length;k++)if(adj(i,k)&&adj(j,k))Fc.push([i,j,k])}return{V,E,F:Fc}};
  const f=(1+Math.sqrt(5))/2,T=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
  m.tetra=fromV(T);m.octa=fromV([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]);
  m.icosa=fromV([[0,1,f],[0,1,-f],[0,-1,f],[0,-1,-f],[1,f,0],[1,-f,0],[-1,f,0],[-1,-f,0],[f,0,1],[f,0,-1],[-f,0,1],[-f,0,-1]]);
  const cv=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])cv.push([a,b,c]);m.cube={V:cv.map(nz),E:[],F:[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]};
  for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const d=i^j;if(d===1||d===2||d===4)m.cube.E.push([i,j])}
  const sv=[...T,...T.map(v=>v.map(c=>-c))].map(nz),sF=[[0,1,2],[0,1,3],[0,2,3],[1,2,3],[4,5,6],[4,5,7],[4,6,7],[5,6,7]],sE=[];for(const q of sF)for(const[a,b]of[[q[0],q[1]],[q[0],q[2]],[q[1],q[2]]])if(!sE.some(e=>e[0]===a&&e[1]===b))sE.push([a,b]);m.stella={V:sv,E:sE,F:sF};
  return m})();
const L3=[-.45,-.65,-.6];
