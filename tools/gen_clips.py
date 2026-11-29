# Renders the seven looping video clips in assets/clips with NumPy + ffmpeg.
# Every frame is computed from math (no stock footage). Clips are grayscale or chrome so
# the visualizer can tint them to any palette. Usage: python3 tools/gen_clips.py [name ...]
import numpy as np,subprocess,sys,time
W,H,N,FPS=400,300,96,24
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
X=(xx-W/2)/(H/2);Y=(yy-H/2)/(H/2)
def enc(name,frames_fn):
    t0=time.time()
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'assets/clips/{name}.mp4'],stdin=subprocess.PIPE)
    for i in range(N):
        f=frames_fn(i/N)
        if f.ndim==2:f=np.repeat(f[...,None],3,2)
        p.stdin.write((np.clip(f,0,1)*255).astype(np.uint8).tobytes())
    p.stdin.close();p.wait();print(name,round(time.time()-t0,1),'s')
TAU=2*np.pi
R=np.sqrt(X*X+Y*Y)+1e-6;A=np.arctan2(Y,X)
def tunnel(ph):
    d=1/R; u=d*2+ph*4; v=A/TAU*12+ph*2
    chk=((np.floor(u)+np.floor(v))%2)
    glow=np.exp(-((u%1-.5)**2)*40)*.6
    f=(chk*.85+glow)*np.clip(R*1.4,0,1)
    return f
def plasma(ph):
    a=TAU*ph
    v=np.sin(X*3+a)+np.sin((Y*4-a)*1.0)+np.sin((X*2+Y*3)+2*a)+np.sin(np.sqrt((X*3+np.cos(a))**2+(Y*3+np.sin(a))**2)*2.5)
    return (np.sin(v*1.6)*.5+.5)**1.6
def metaballs(ph):
    a=TAU*ph;f=np.zeros_like(X)
    for k in range(6):
        cx=np.cos(a*(1+k%3)+k*1.7)*0.9;cy=np.sin(a*(1+(k+1)%2)+k*2.3)*0.6
        f+=0.09/((X-cx)**2+(Y-cy)**2+1e-3)
    m=np.clip((f-1)*3,0,1);edge=np.exp(-((f-1.0)**2)*30)
    shine=np.clip((f-1.6)*.6,0,1)
    return np.clip(m*.55+edge*.8+shine*.6,0,1)
def voronoi(ph):
    a=TAU*ph;pts=[];rng=np.random.default_rng(3)
    base=rng.uniform(-1.3,1.3,(14,2));sp=rng.integers(1,3,14);r=rng.uniform(.1,.35,14);o=rng.uniform(0,TAU,14)
    d1=np.full_like(X,9);d2=np.full_like(X,9)
    for k in range(14):
        cx=base[k,0]+np.cos(a*sp[k]+o[k])*r[k];cy=base[k,1]*.8+np.sin(a*sp[k]+o[k])*r[k]
        d=np.sqrt((X-cx)**2+(Y-cy)**2);n1=np.minimum(d1,d);d2=np.where(d<d1,d1,np.minimum(d2,d));d1=n1
    e=d2-d1;return np.clip(np.exp(-e*40)*1.0+np.exp(-d1*9)*.35,0,1)
def starburst(ph):
    a=TAU*ph
    rays=np.sin(A*16+a*2)*.5+.5;rings=np.sin(R*14-a*4)*.5+.5
    f=(rays**3)*np.clip(1.2-R,0,1)+ (rings**8)*.7*np.clip(R,0,1)
    return np.clip(f,0,1)
def chrome(ph):
    a=TAU*ph
    h=np.sin(X*2.1+np.sin(Y*1.7+a)*1.2+a)+np.sin(Y*2.6-np.cos(X*1.3-a)*1.1-a)*.8+np.sin((X+Y)*3.2+2*a)*.35
    gx=np.gradient(h,axis=1)*170;gy=np.gradient(h,axis=0)*170
    nz=1/np.sqrt(gx*gx+gy*gy+1);nx=gx*nz;ny=gy*nz
    v=-ny*.95+nx*.3
    sky=np.clip(.75+v*.4,0,1)*(v>0.05)+np.clip(.32-v*.6,0,1)*(v<=0.05)
    dark=np.exp(-((v-.05)*9)**2)
    lum=np.clip(sky-dark*.75,0,1)
    spec=np.clip((nx*-.5+ny*-.7+nz*.5)-0.62,0,1)*4
    img=np.stack([lum*.94,lum*.97,lum*1.0+ (1-lum)*.08],2)+spec[...,None]
    return np.clip(img,0,1)
def torus_rm(ph):
    a=TAU*ph;ca,sa=np.cos(a),np.sin(a);cb,sb=np.cos(a*2),np.sin(a*2)
    ro=np.array([0,0,-2.7],np.float32);rd=np.stack([X*.7,Y*.7,np.ones_like(X)],-1);rd/=np.linalg.norm(rd,axis=-1,keepdims=True)
    t=np.zeros_like(X);hit=np.zeros_like(X,bool)
    def sdf(p):
        x,y,z=p[...,0],p[...,1],p[...,2]
        y2=y*ca-z*sa;z2=y*sa+z*ca;x2=x*cb+z2*sb;z3=-x*sb+z2*cb
        q=np.sqrt(x2*x2+y2*y2)-1.0;return np.sqrt(q*q+z3*z3)-.42
    for i in range(48):
        p=ro+rd*t[...,None];d=sdf(p);hit|=d<1e-3;t=np.where(hit,t,t+d);
    p=ro+rd*t[...,None];e=1e-3
    n=np.stack([sdf(p+np.array([e,0,0]))-sdf(p-np.array([e,0,0])),sdf(p+np.array([0,e,0]))-sdf(p-np.array([0,e,0])),sdf(p+np.array([0,0,e]))-sdf(p-np.array([0,0,e]))],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    l=np.array([-.5,-.7,-.6]);l/=np.linalg.norm(l);dif=np.clip((n*l).sum(-1),0,1)
    rv=rd-2*(rd*n).sum(-1,keepdims=True)*n;spec=np.clip((rv*l).sum(-1),0,1)**24
    rim=(1-np.abs((n*rd).sum(-1)))**3
    f=np.where(hit,.12+dif*.75+spec*.9+rim*.4,0)
    return f
which=sys.argv[1:]
for name,fn in [('tunnel',tunnel),('plasma',plasma),('metaballs',metaballs),('voronoi',voronoi),('starburst',starburst),('chrome',chrome),('torus',torus_rm)]:
    if not which or name in which:enc(name,fn)
