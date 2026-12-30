/* gl.js — the light engine behind every picture on the site. WebGL2, no libraries.
   Two solids (tapered capsule, rounded box), two shadow-casting spot lights with haze,
   many small unshadowed lamps, and a film finish. Colour on this site only comes from light. */
(function () {
  const VX = window.VX, V = VX.V;

  /* ---------- small matrix helpers (column-major) ---------- */
  function persp(tanX, tanY, sx, sy, n, f) {
    return new Float32Array([1 / tanX, 0, 0, 0, 0, 1 / tanY, 0, 0, -sx, -sy, -(f + n) / (f - n), -1, 0, 0, (-2 * f * n) / (f - n), 0]);
  }
  function view(eye, f, r, u) {
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, eye), -V.dot(u, eye), V.dot(f, eye), 1]);
  }
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function basis(eye, tgt, roll) {
    const f = V.norm(V.sub(tgt, eye));
    let r = V.cross(f, [0, 1, 0]); if (V.len(r) < 1e-4) r = [1, 0, 0]; r = V.norm(r);
    let u = V.cross(r, f);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r2 = V.add(V.mul(r, c), V.mul(u, s)); u = V.add(V.mul(u, c), V.mul(r, -s)); r = r2; }
    return { f, r, u };
  }
  VX.basis = basis;
  /* quaternion helpers for boxes */
  const Q = {
    id: [0, 0, 0, 1],
    axis: (a, t) => { const s = Math.sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(t / 2)]; },
    mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
    rot: (q, v) => { const t = V.mul(V.cross([q[0], q[1], q[2]], v), 2); return V.add(V.add(v, V.mul(t, q[3])), V.cross([q[0], q[1], q[2]], t)); },
    // columns x,y,z -> quaternion
    frame: (x, y, z) => {
      const m = x[0] + y[1] + z[2]; let s;
      if (m > 0) { s = Math.sqrt(m + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
      if (x[0] > y[1] && x[0] > z[2]) { s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
      if (y[1] > z[2]) { s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
      s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
    }
  };
  VX.Q = Q;

  /* ---------- shaders ---------- */
  const H = '#version 300 es\nprecision highp float;precision highp int;\n';
  const CAPV = `layout(location=0) in vec4 aV;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=3) in vec4 iC;layout(location=4) in vec4 iD;
  void solid(out vec3 P,out vec3 N){vec3 ax=iB.xyz-iA.xyz;float L=length(ax);ax=L>1e-6?ax/L:vec3(0,1,0);
    vec3 t=abs(ax.y)<.98?normalize(cross(ax,vec3(0,1,0))):normalize(cross(ax,vec3(1,0,0)));vec3 b=cross(ax,t);
    float e=aV.x,s=e*2.-1.,r=mix(iA.w,iB.w,e),cp=max(iD.x,.03);vec3 c=mix(iA.xyz,iB.xyz,e);
    vec3 rad=t*cos(aV.w)+b*sin(aV.w);float sl=L>1e-6?(iA.w-iB.w)/L:0.;
    P=c+rad*(r*aV.y)+ax*(s*r*iD.x*aV.z);N=normalize(rad*aV.y*cp+ax*(s*aV.z+sl*aV.y*cp));}`;
  const BOXV = `layout(location=0) in vec3 aS;layout(location=5) in vec3 aN;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=6) in vec4 iQ;layout(location=3) in vec4 iC;layout(location=4) in vec4 iD;
  vec3 qr(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
  void solid(out vec3 P,out vec3 N){float r=min(iA.w,min(iB.x,min(iB.y,iB.z)));vec3 p=aS*(iB.xyz-r)+aN*r;P=iA.xyz+qr(iQ,p);N=qr(iQ,aN);}`;
  const VS = (g) => H + g + `uniform mat4 uVP;out vec3 vP;out vec3 vN;flat out vec4 vC;flat out vec4 vD;
  void main(){vec3 P,N;solid(P,N);vP=P;vN=N;vC=iC;vD=iD;gl_Position=uVP*vec4(P,1.);}`;
  const DVS = (g) => H + g + `uniform mat4 uVP;void main(){vec3 P,N;solid(P,N);gl_Position=uVP*vec4(P,1.);}`;
  const DFS = H + 'void main(){}';
  /* scan plane: things tagged 1 stand on one side of the plane x = uScan.x, things tagged 2 on the other */
  const CUT = `uniform vec4 uScan;bool gone(float id,float x){float t=floor(id/32.+.001);return t>.5&&(t<1.5?x>uScan.x:x<uScan.x);}`;
  const DVX = (g) => H + g + `uniform mat4 uVP;out float vX;flat out float vI;void main(){vec3 P,N;solid(P,N);vX=P.x;vI=iD.z;gl_Position=uVP*vec4(P,1.);}`;
  const DFX = H + CUT + 'in float vX;flat in float vI;void main(){if(gone(vI,vX))discard;}';
  const NOISE = `float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
  const MAXL = 40;
  const FS = (scan) => H + NOISE + (scan ? '\n#define SCAN\n' + CUT : '') + `
  in vec3 vP;in vec3 vN;flat in vec4 vC;flat in vec4 vD;out vec4 o;
  uniform vec3 uEye;uniform vec3 uLp[2];uniform vec3 uLd[2];uniform vec3 uLc[2];uniform vec4 uLa[2];uniform mat4 uLm[2];
  uniform highp sampler2DShadow uS0;uniform highp sampler2DShadow uS1;
  uniform int uNg;uniform vec4 uGp[${MAXL}];uniform vec2 uGi[${MAXL}];uniform vec4 uQp[${MAXL}];uniform vec4 uQc[${MAXL}];uniform vec3 uAmb;uniform vec2 uFog;
  float sh(int i,vec3 P,vec3 N){float k=uLa[i].w;vec4 q=uLm[i]*vec4(P+N*k,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.z>1.||s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
    float a=ign(gl_FragCoord.xy)*6.2832,r=0.;for(int j=0;j<9;j++){float d=sqrt((float(j)+.5)/9.)*uLa[i].z,t=a+float(j)*2.399963;vec3 c=vec3(s.xy+d*vec2(cos(t),sin(t)),s.z-.0004);
      r+=i==0?texture(uS0,c):texture(uS1,c);}return r/9.;}
  vec3 brdf(vec3 N,vec3 E,vec3 L,vec3 alb,float ro,float me){float nl=max(dot(N,L),0.);if(nl<=0.)return vec3(0);vec3 Hh=normalize(L+E+1e-5);float nh=max(dot(N,Hh),0.),nv=max(dot(N,E),.02),vh=clamp(dot(E,Hh),0.,1.);
    float a=ro*ro,a2=a*a,d=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*d*d);float k=(ro+1.)*(ro+1.)/8.;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
    vec3 F0=mix(vec3(.04),alb,me);vec3 F=F0+(1.-F0)*pow(max(1.-vh,0.),5.);return (alb*(1.-me)+D*G*F)*nl;}
  void main(){
  #ifdef SCAN
    if(gone(vD.z,vP.x))discard;
  #endif
    vec3 N=normalize(vN),E=normalize(uEye-vP);vec3 alb=vC.rgb;float ro=vC.a,em=vD.y,me=vD.w;vec3 c=alb*uAmb*(.6+.4*N.y);
    for(int i=0;i<2;i++){if(uLa[i].x>1.5)continue;vec3 L=uLp[i]-vP;float d2=dot(L,L);L/=sqrt(d2);float k=smoothstep(uLa[i].x,uLa[i].y,dot(-L,uLd[i]));
      if(k>0.){k*=sh(i,vP,N)/d2;c+=uLc[i]*k*brdf(N,E,L,alb,ro,me);}}
    for(int g=0;g<uNg;g++){vec3 q=uGp[g].xyz-vP;if(dot(q,q)>uGp[g].w)continue;int e=int(uGi[g].y);for(int i=int(uGi[g].x);i<e;i++){vec3 L=uQp[i].xyz-vP;float d2=dot(L,L),R=uQp[i].w;if(d2>R*R)continue;L/=sqrt(d2);float k=smoothstep(uQc[i].w,min(uQc[i].w+.10,1.),L.y);if(k<=0.)continue;
      float w=1.-d2/(R*R);c+=uQc[i].rgb*k*w*w/(d2+.15)*brdf(N,E,L,alb,ro,me);}}
    c+=alb*em;
  #ifdef SCAN
    if(uScan.y>0.){float q=vP.x-uScan.x,tg=step(32.,vD.z);c+=vec3(.80,.90,1.)*uScan.y*smoothstep(-.05,-.02,vP.y)*(exp(-q*q*9e4)*(.35+1.5*tg)+tg*step(0.,q)*exp(-q*16.)*.5*pow(.5+.5*cos(q*900.),6.));}
  #endif
    float z=length(uEye-vP);c*=exp(-max(z-uFog.y,0.)*uFog.x);if(!(c.r+c.g+c.b<1e6))c=vec3(0);o=vec4(clamp(c,0.,60.),1.);}`;
  const AFS = H + `in vec3 vP;in vec3 vN;flat in vec4 vC;flat in vec4 vD;out vec4 o;void main(){o=vec4(vD.z/255.,normalize(vN)*.5+.5);}`;
  const QVS = H + `layout(location=0) in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const RAY = `uniform vec3 uEye,uF,uR,uU;uniform vec4 uT;uniform vec2 uNF;uniform sampler2D uDepth;
  vec3 ray(vec2 v){vec2 n=v*2.-1.;return uF+uR*((n.x-uT.z)*uT.x)+uU*((n.y-uT.w)*uT.y);}
  float lin(float d){float z=d*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}`;
  const VOL = H + NOISE + RAY + `in vec2 v;out vec4 o;uniform vec3 uLp[2];uniform vec3 uLd[2];uniform vec3 uLc[2];uniform vec4 uLa[2];uniform mat4 uLm[2];uniform float uHaze,uTime;
  uniform highp sampler2DShadow uS0;uniform highp sampler2DShadow uS1;
  float n3(vec3 p){vec3 q=p*1.7+vec3(uTime*.05,uTime*-.03,uTime*.04);float a=sin(q.x*1.3+sin(q.y*1.7+q.z))+sin(q.y*2.1+sin(q.z*1.9+q.x*1.1))+sin(q.z*1.7+sin(q.x*2.3+q.y));return .5+.5*a/3.;}
  void main(){vec3 rd=ray(v);float len=length(rd),tm=lin(texture(uDepth,v).r)*len;rd/=len;float j=ign(gl_FragCoord.xy);vec3 sum=vec3(0);
    for(int i=0;i<2;i++){if(uLa[i].x>1.5)continue;vec3 co=uEye-uLp[i],D=uLd[i];float cs=uLa[i].x,c2=cs*cs,dv=dot(rd,D),dc=dot(co,D);float a=dv*dv-c2,b=2.*(dv*dc-dot(rd,co)*c2),c=dc*dc-dot(co,co)*c2;
      float t0=-1.,t1=-1.;bool ins=dc>0.&&c>0.;float det=b*b-4.*a*c;if(det<=0.){if(!ins)continue;t0=0.;t1=tm;}else{float q=sqrt(det),p=(-b-q)/(2.*a),r=(-b+q)/(2.*a);if(p>r){float s=p;p=r;r=s;}
        bool vp=p>0.&&dc+p*dv>0.,vr=r>0.&&dc+r*dv>0.;if(ins){t0=0.;t1=vp?p:vr?r:tm;}else if(vp&&vr){t0=p;t1=r;}else if(vp||vr){t0=vp?p:r;t1=tm;}else continue;}
      t1=min(t1,tm);if(t1<=t0)continue;t1=min(t1,t0+7.);const int NS=14;float dt=(t1-t0)/float(NS),s=0.;
      for(int k=0;k<NS;k++){vec3 P=uEye+rd*(t0+(float(k)+j)*dt);vec3 L=P-uLp[i];float d=length(L);float g=smoothstep(cs,mix(cs,uLa[i].y,1.),dot(L/d,D));vec4 q=uLm[i]*vec4(P,1.);vec3 u=q.xyz/q.w*.5+.5;
        float w=1.;if(u.z<1.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)w=i==0?texture(uS0,vec3(u.xy,u.z-.0006)):texture(uS1,vec3(u.xy,u.z-.0006));
        s+=g*w/(d*d+.35)*(.45+.9*n3(P));}
      float ph=.65+.5*pow(max(dot(rd,-D),0.),3.)+.25*max(dot(rd,D),0.);sum+=uLc[i]*s*dt*ph;}
    o=vec4(sum*uHaze,1.);}`;
  const BLUR = H + `in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uD;void main(){vec3 c=texture(uA,v).rgb*.227;c+=(texture(uA,v+uD*1.385).rgb+texture(uA,v-uD*1.385).rgb)*.316;c+=(texture(uA,v+uD*3.231).rgb+texture(uA,v-uD*3.231).rgb)*.0702;o=vec4(c,1.);}`;
  const BRIGHT = H + `in vec2 v;out vec4 o;uniform sampler2D uA,uB;void main(){vec3 c=texture(uA,v).rgb+texture(uB,v).rgb*.4;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.7,2.4,l)*min(1.,6./max(l,.001)),1.);}`;
  const FIN = H + RAY + `in vec2 v;out vec4 o;uniform sampler2D uA,uV,uG,uX;uniform float uExp,uSeed,uGrain,uFade;uniform vec4 uCut;uniform int uBands;uniform vec2 uZ;uniform vec4 uEdge;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 tone(vec3 x){x*=uExp;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
  vec3 pal(float i){return i<.5?vec3(.03,.03,.034):i<1.5?vec3(1.,.66,.38):i<2.5?vec3(.46,.62,1.):i<3.5?vec3(1.,1.,1.):i<4.5?vec3(.60,.42,.28):i<5.5?vec3(.13,.14,.17):i<6.5?vec3(.07,.075,.09):i<7.5?vec3(.36,.25,.17):i<8.5?vec3(.19,.28,.48):vec3(.10,.11,.13);}
  void main(){vec3 c=texture(uA,v).rgb+texture(uV,v).rgb+texture(uG,v).rgb*.55;c=tone(c);c=pow(c,vec3(1./2.2));
    if(uBands>0){float id=floor(texture(uX,v).r*255.+.5);float z=lin(texture(uDepth,v).r);vec3 n=texture(uX,v).yzw*2.-1.;
      if(v.x>uCut.z){c=vec3(dot(c,vec3(.3,.6,.1)))*.34;}
      else if(v.x>uCut.y){float s=.62+.38*max(dot(n,normalize(vec3(-.3,.8,.5))),0.);c=pal(id)*s;}
      else if(v.x>uCut.x){float k=clamp((z-uZ.x)/(uZ.y-uZ.x),0.,1.);k=pow(1.-k,1.35);c=vec3(k*.96+.02);}}
    vec2 q=v-.5;c*=1.-.32*dot(q,q)*2.;float g=(h(gl_FragCoord.xy+uSeed)-.5);c+=g*uGrain*(1.-.6*c);
    vec4 e=smoothstep(vec4(0),max(uEdge,1e-4),vec4(v.x,1.-v.x,1.-v.y,v.y));o=vec4(mix(vec3(.0196),c,e.x*e.y*e.z*e.w)*uFade,1.);}`;
  /* fine lines drawn over the finished picture, in css pixels */
  const INKV = H + `layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=3) in vec4 iC;uniform vec2 uSz;out vec2 vQ;flat out vec4 vA;flat out vec4 vB;flat out vec4 vC;
  void main(){vec2 a=iA.xy,b=iA.zw,d=b-a;float L=length(d),w=iB.x+1.5;d=L>1e-4?d/L:vec2(1,0);vec2 n=vec2(-d.y,d.x);vec2 c=vec2((gl_VertexID&1)==0?-1.:1.,(gl_VertexID&2)==0?-1.:1.);
    vec2 p=(c.x<0.?a:b)+d*c.x*w+n*c.y*w;vQ=p;vA=iA;vB=iB;vC=iC;gl_Position=vec4(p.x/uSz.x*2.-1.,1.-p.y/uSz.y*2.,0.,1.);}`;
  const INKF = H + `in vec2 vQ;flat in vec4 vA;flat in vec4 vB;flat in vec4 vC;uniform float uK;out vec4 o;void main(){vec2 p=vQ-vA.xy,d=vA.zw-vA.xy;float h=clamp(dot(p,d)/max(dot(d,d),1e-6),0.,1.);float q=length(p-d*h)-vB.x;float k=clamp(.5-q*uK,0.,1.)*vC.a;o=vec4(vC.rgb*k,k);}`;
  const BV = H + `layout(location=0) in vec4 aV;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=3) in vec4 iC;uniform mat4 uVP;out vec3 vP;out vec3 vN;out float vT;flat out vec4 vC;
  void main(){vec3 ax=iB.xyz-iA.xyz;ax=normalize(ax);vec3 t=abs(ax.y)<.98?normalize(cross(ax,vec3(0,1,0))):vec3(1,0,0);t=normalize(t-ax*dot(t,ax));vec3 b=cross(ax,t);vec3 rad=t*cos(aV.w)+b*sin(aV.w);
    vP=mix(iA.xyz,iB.xyz,aV.x)+rad*mix(iA.w,iB.w,aV.x);vN=rad;vT=aV.x;vC=iC;gl_Position=uVP*vec4(vP,1.);}`;
  const BF = H + `in vec3 vP;in vec3 vN;in float vT;flat in vec4 vC;out vec4 o;uniform vec3 uEye;void main(){vec3 E=normalize(uEye-vP);float k=abs(dot(normalize(vN),E));o=vec4(vC.rgb*vC.a*k*k*k*pow(max(1.-vT,0.),1.4),1.);}`;

  /* ---------- geometry ---------- */
  function capMesh(seg, phis) {
    const v = [], ix = [], rows = [];
    const row = (e, p) => { const s = v.length / 4; for (let i = 0; i <= seg; i++) v.push(e, Math.cos(p), Math.sin(p), (i / seg) * Math.PI * 2); rows.push(s); };
    for (let k = phis.length - 1; k >= 0; k--) row(0, phis[k]);
    for (let k = 0; k < phis.length; k++) row(1, phis[k]);
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < seg; i++) { const a = rows[r] + i, b = rows[r + 1] + i; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    return { v: new Float32Array(v), ix: new Uint16Array(ix) };
  }
  function boxMesh() {
    const v = [], ix = [], S = [-1, -1, 1, 1], T = [-1, 0, 0, 1];
    const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];
    for (const [n, a, b] of F) {
      const s0 = v.length / 6;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const c = [0, 1, 2].map((k) => n[k] + a[k] * S[i] + b[k] * S[j]);
        const m = V.norm([0, 1, 2].map((k) => n[k] + a[k] * T[i] + b[k] * T[j]));
        v.push(...c, ...m);
      }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const p = s0 + j * 4 + i; ix.push(p, p + 1, p + 4, p + 4, p + 1, p + 5); }
    }
    return { v: new Float32Array(v), ix: new Uint16Array(ix) };
  }

  /* ---------- stage ---------- */
  VX.Stage = function (cv, opt) {
    opt = opt || {};
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!opt.keep || VX.STATIC });
    if (!gl) return null;
    const hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    const CF = gl.getExtension('EXT_color_buffer_float') ? gl.R11F_G11F_B10F : hf ? gl.RGBA16F : gl.RGBA8;
    const SM = opt.shadow || 1024;

    function prog(vs, fs) {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o);
        p['s' + t] = o;
      }
      gl.linkProgram(p); p.u = {};
      return p;
    }
    const U = (p, n) => (n in p.u ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)));
    const P = { capD: prog(DVS(CAPV), DFS), boxD: prog(DVS(BOXV), DFS), cap: prog(VS(CAPV), FS()), box: prog(VS(BOXV), FS()), ink: prog(INKV, INKF), vol: prog(QVS, VOL), blur: prog(QVS, BLUR), bright: prog(QVS, BRIGHT), fin: prog(QVS, FIN), beam: prog(BV, BF) };
    if (opt.scan) { P.capDS = prog(DVX(CAPV), DFX); P.boxDS = prog(DVX(BOXV), DFX); P.capS = prog(VS(CAPV), FS(1)); P.boxS = prog(VS(BOXV), FS(1)); } // only used while the scan runs: cutting pixels away costs the early depth test
    if (opt.layers) { P.capA = prog(VS(CAPV), AFS); P.boxA = prog(VS(BOXV), AFS); }
    for (const k in P) if (!gl.getProgramParameter(P[k], gl.LINK_STATUS)) { console.error('gl', k, gl.getProgramInfoLog(P[k]), gl.getShaderInfoLog(P[k]['s' + gl.VERTEX_SHADER]), gl.getShaderInfoLog(P[k]['s' + gl.FRAGMENT_SHADER])); return null; }

    /* instance buffers */
    const MC = opt.maxCap || 5200, MB = opt.maxBox || 2600, MM = 80, MI = 400;
    const capD = new Float32Array(MC * 16), boxD = new Float32Array(MB * 20), beamD = new Float32Array(MM * 12);
    let nc = 0, nb = 0, nm = 0;
    const D = Math.PI / 180;
    function setup(mesh, data, stride, attrs, geo) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, mesh.v, gl.STATIC_DRAW); geo();
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.ix, gl.STATIC_DRAW);
      const bb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      attrs.forEach((loc, i) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, stride * 4, i * 16); gl.vertexAttribDivisor(loc, 1); });
      gl.bindVertexArray(null);
      return { vao, bb, n: mesh.ix.length };
    }
    const g4 = () => { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); };
    const arc = (l) => l.map((a) => a * D), gb = () => { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, 24, 12); };
    const list = (box, mesh, max) => { const n = box ? 20 : 16, d = new Float32Array(max * n); return Object.assign(setup(mesh, d, n, box ? [1, 2, 6, 3, 4] : [1, 2, 3, 4], box ? gb : g4), { d, w: n, c: 0 }); };
    const near3 = capMesh(opt.seg || 18, arc([0, 9, 30, 52, 73, 90])), far3 = capMesh(12, arc([0, 20, 50, 90])), dark = capMesh(9, arc([0, 45, 90])), cube = boxMesh();
    const LS = { near: list(0, near3, MC), far: list(0, far3, MC), box: list(1, cube, MB), sc: [list(0, dark, MC), list(0, dark, MC)], sb: [list(1, cube, MB), list(1, cube, MB)] };
    const push = (L, src, o) => { const n = L.w, q = L.c++ * n, d = L.d; for (let k = 0; k < n; k++) d[q + k] = src[o + k]; };
    const send = (L) => { if (L.c) { gl.bindBuffer(gl.ARRAY_BUFFER, L.bb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, L.d, 0, L.c * L.w); } };
    const show = (L) => { if (L.c) { gl.bindVertexArray(L.vao); gl.drawElementsInstanced(gl.TRIANGLES, L.n, gl.UNSIGNED_SHORT, 0, L.c); } };
    /* a view volume; test() gives the depth of a sphere's centre, or -1 when it is outside */
    const volume = (e, B, tx, ty, sx, sy, far) => {
      const f = B.f, r = B.r, u = B.u, a = tx * (1 - sx), b = tx * (1 + sx), c = ty * (1 - sy), d = ty * (1 + sy), na = Math.hypot(1, a), nb = Math.hypot(1, b), nc = Math.hypot(1, c), nd = Math.hypot(1, d);
      return (px, py, pz, R) => { const x = px - e[0], y = py - e[1], z = pz - e[2], w = x * f[0] + y * f[1] + z * f[2]; if (w < -R || w > far + R) return -1; const h = x * r[0] + y * r[1] + z * r[2], v = x * u[0] + y * u[1] + z * u[2];
        return h - a * w > R * na || -h - b * w > R * nb || v - c * w > R * nc || -v - d * w > R * nd ? -1 : Math.max(w, 1e-3); };
    };
    function sort(vm, vl, lod) {
      LS.near.c = LS.far.c = LS.box.c = LS.sc[0].c = LS.sc[1].c = LS.sb[0].c = LS.sb[1].c = 0; let o, x, y, z, R, w;
      for (let i = 0; i < nc; i++) { o = i * 16; const d = capD; x = (d[o] + d[o + 4]) / 2; y = (d[o + 1] + d[o + 5]) / 2; z = (d[o + 2] + d[o + 6]) / 2; const q = Math.max(d[o + 3], d[o + 7]); R = Math.hypot(d[o] - d[o + 4], d[o + 1] - d[o + 5], d[o + 2] - d[o + 6]) / 2 + q * 1.42;
        w = vm(x, y, z, R); if (w > 0) push(q / w > lod ? LS.near : LS.far, d, o); for (let k = 0; k < 2; k++) if (vl[k] && vl[k](x, y, z, R) > 0) push(LS.sc[k], d, o); }
      for (let i = 0; i < nb; i++) { o = i * 20; const d = boxD; R = Math.hypot(d[o + 4], d[o + 5], d[o + 6]); if (vm(d[o], d[o + 1], d[o + 2], R) > 0) push(LS.box, d, o); if (d[o + 17] < 0.01) for (let k = 0; k < 2; k++) if (vl[k] && vl[k](d[o], d[o + 1], d[o + 2], R) > 0) push(LS.sb[k], d, o); }
      send(LS.near); send(LS.far); send(LS.box); for (let k = 0; k < 2; k++) { send(LS.sc[k]); send(LS.sb[k]); }
    }
    const bm = setup(capMesh(28, [0]), beamD, 12, [1, 2, 3], g4);
    const inkD = new Float32Array(MI * 12), im = setup(cube, inkD, 12, [1, 2, 3], () => {}); let ni = 0;
    const quad = gl.createVertexArray(); gl.bindVertexArray(quad); const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

    /* targets */
    const tex = (w, h, f, ft, ty, fl) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const fbo = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
    const sh = [0, 1].map(() => { const t = tex(SM, SM, gl.DEPTH_COMPONENT24, 0, 0, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); const f = fbo(null, t); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f }; });
    let R = null;
    function targets(w, h) {
      if (R && R.w === w && R.h === h) return;
      if (R) { R.t.forEach((t) => gl.deleteTexture(t)); R.f.forEach((f) => gl.deleteFramebuffer(f)); R.r.forEach((r) => gl.deleteRenderbuffer(r)); }
      const ns = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, CF, gl.SAMPLES) || [0])[0] || 0);
      const col = tex(w, h, CF, 0, 0, gl.LINEAR), dep = tex(w, h, gl.DEPTH_COMPONENT24, 0, 0, gl.NEAREST), F = fbo(col, dep);
      const rb = (f, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ns, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; };
      const M = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, M);
      const r1 = rb(CF, gl.COLOR_ATTACHMENT0), r2 = rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
      const vw = Math.max(2, Math.round(w / 3)), vh = Math.max(2, Math.round(h / 3)), bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2), cw = Math.max(2, w >> 3), ch = Math.max(2, h >> 3);
      const v1 = tex(vw, vh, CF, 0, 0, gl.LINEAR), v2 = tex(vw, vh, CF, 0, 0, gl.LINEAR), b1 = tex(cw, ch, CF, 0, 0, gl.LINEAR), b2 = tex(cw, ch, CF, 0, 0, gl.LINEAR), b0 = tex(bw, bh, CF, 0, 0, gl.LINEAR);
      R = { w, h, vw, vh, bw, bh, cw, ch, col, dep, F, M, v1, v2, b0, b1, b2, Fv1: fbo(v1), Fv2: fbo(v2), Fb0: fbo(b0), Fb1: fbo(b1), Fb2: fbo(b2), t: [col, dep, v1, v2, b0, b1, b2], r: [r1, r2] };
      R.f = [F, M, R.Fv1, R.Fv2, R.Fb0, R.Fb1, R.Fb2];
      if (opt.layers) { R.x = tex(w, h, gl.RGBA8, 0, 0, gl.NEAREST); R.xd = tex(w, h, gl.DEPTH_COMPONENT24, 0, 0, gl.NEAREST); R.Fx = fbo(R.x, R.xd); R.t.push(R.x, R.xd); R.f.push(R.Fx); }
    }

    const S = { gl, cv, lamps: [], q: 1, tag: 0 };
    S.begin = () => { nc = nb = nm = ni = 0; S.tag = 0; S.lamps.length = 0; };
    /* m: { c:[r,g,b], r:roughness, m:metal, e:emission, id } ; flat 0 = disc end, 1 = round end */
    S.cap = (a, b, ra, rb, m, flat) => {
      if (nc >= MC) return; const o = nc++ * 16, d = capD;
      d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = a[2]; d[o + 3] = ra; d[o + 4] = b[0]; d[o + 5] = b[1]; d[o + 6] = b[2]; d[o + 7] = rb;
      d[o + 8] = m.c[0]; d[o + 9] = m.c[1]; d[o + 10] = m.c[2]; d[o + 11] = m.r; d[o + 12] = flat == null ? 1 : flat; d[o + 13] = m.e || 0; d[o + 14] = (m.id || 0) + 32 * S.tag; d[o + 15] = m.m || 0;
    };
    S.box = (c, h, q, r, m) => {
      if (nb >= MB) return; const o = nb++ * 20, d = boxD; q = q || Q.id;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = r; d[o + 4] = h[0]; d[o + 5] = h[1]; d[o + 6] = h[2]; d[o + 7] = 0;
      d[o + 8] = q[0]; d[o + 9] = q[1]; d[o + 10] = q[2]; d[o + 11] = q[3];
      d[o + 12] = m.c[0]; d[o + 13] = m.c[1]; d[o + 14] = m.c[2]; d[o + 15] = m.r; d[o + 16] = 0; d[o + 17] = m.e || 0; d[o + 18] = (m.id || 0) + 32 * S.tag; d[o + 19] = m.m || 0;
    };
    S.beam = (a, b, ra, rb, col, k) => {
      if (nm >= MM || k <= 0.001) return; const o = nm++ * 12, d = beamD;
      d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = a[2]; d[o + 3] = ra; d[o + 4] = b[0]; d[o + 5] = b[1]; d[o + 6] = b[2]; d[o + 7] = rb; d[o + 8] = col[0]; d[o + 9] = col[1]; d[o + 10] = col[2]; d[o + 11] = k;
    };
    /* a line (or a dot, when both ends are the same) over the picture; css pixels, colour 0..1 */
    S.ink = (a, b, w, col, k) => { if (!a || !b || ni >= MI || k <= 0.004) return; const o = ni++ * 12, d = inkD; d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = b[0]; d[o + 3] = b[1]; d[o + 4] = w; d[o + 8] = col[0]; d[o + 9] = col[1]; d[o + 10] = col[2]; d[o + 11] = k; };
    /* a downlight without shadow: position, colour (linear), range, cosine of the cone edge */
    S.lamp = (p, col, k, range, cosOut) => { if (k > 0.002 && S.lamps.length < MAXL) S.lamps.push({ p, c: V.mul(col, k), R: range, co: cosOut == null ? 0.72 : cosOut }); };

    const bindT = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
    const solids = (a, b) => { gl.useProgram(a); show(LS.near); show(LS.far); gl.useProgram(b); show(LS.box); };
    const black = tex(1, 1, gl.RGBA8, 0, 0, gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, black); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    function lightU(p, L) {
      gl.uniform3fv(U(p, 'uLp'), L.p); gl.uniform3fv(U(p, 'uLd'), L.d); gl.uniform3fv(U(p, 'uLc'), L.c); gl.uniform4fv(U(p, 'uLa'), L.a); gl.uniformMatrix4fv(U(p, 'uLm'), false, L.m);
      bindT(0, sh[0].t); bindT(1, sh[1].t); gl.uniform1i(U(p, 'uS0'), 0); gl.uniform1i(U(p, 'uS1'), 1);
    }

    /* f: { eye, tgt, fov, roll, sx, sy, exp, haze, amb, fog:[k,start], lights:[{p,t,ang,soft,c,k}], time, fade, cut } */
    S.render = (f, W, HH) => {
      if (gl.isContextLost()) return;
      if (W == null) {
        const cw = Math.max(1, cv.clientWidth), ch = Math.max(1, cv.clientHeight), k = Math.min(window.devicePixelRatio || 1, opt.dpr || 1.6, Math.sqrt((opt.px || 1.7e6) / (cw * ch))) * S.q;
        W = Math.max(8, Math.round(cw * k)); HH = Math.max(8, Math.round(ch * k));
      }
      const nt = f.tiles || 1; if (cv.width !== W * nt || cv.height !== HH) { cv.width = W * nt; cv.height = HH; }
      targets(W, HH);
      const near = f.near || 0.05, far = f.far || 60, asp = W / HH;
      // fov is vertical for wide frames, horizontal-safe for tall ones
      const tY = Math.tan((f.fov * D) / 2) * (asp < 1.2 && f.fit !== false ? Math.max(1, 1.2 / asp * 0.82) : 1), tX = tY * asp;
      const B = basis(f.eye, f.tgt, f.roll), sx = f.sx || 0, sy = f.sy || 0;
      const VP = mul(persp(tX, tY, sx, sy, near, far), view(f.eye, B.f, B.r, B.u));
      S.cam = { VP, W, H: HH, B, tX, tY, sx, sy, eye: f.eye };

      const cone = [0, 1].map((i) => { const l = f.lights[i]; if (!l || l.k <= 0.001) return null; const t = Math.tan(l.ang * D) * 1.04; return volume(l.p, basis(l.p, l.t), t, t, 0, 0, V.dist(l.p, l.t) * 3.2); });
      sort(volume(f.eye, B, tX, tY, sx, sy, far), cone, 26 * tY / HH);

      const scan = f.scan, PD = scan ? [P.capDS, P.boxDS] : [P.capD, P.boxD], PM = scan ? [P.capS, P.boxS] : [P.cap, P.box];
      /* lights */
      const L = { p: new Float32Array(6), d: new Float32Array(6), c: new Float32Array(6), a: new Float32Array(8), m: new Float32Array(32) };
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
      gl.disable(gl.CULL_FACE);
      for (let i = 0; i < 2; i++) {
        const l = f.lights[i];
        if (!l || l.k <= 0.001) { L.a[i * 4] = 2; continue; }
        const b = basis(l.p, l.t), dist = V.dist(l.p, l.t), co = Math.cos(l.ang * D), ci = Math.cos(l.ang * D * (1 - (l.soft == null ? 0.35 : l.soft)));
        const tn = Math.tan(l.ang * D) * 1.04, m = mul(persp(tn, tn, 0, 0, dist * 0.12, dist * 3.2), view(l.p, b.f, b.r, b.u));
        for (let k = 0; k < 3; k++) { L.p[i * 3 + k] = l.p[k]; L.d[i * 3 + k] = b.f[k]; L.c[i * 3 + k] = l.c[k] * l.k * dist * dist; }
        L.a.set([co, ci, (l.blur || 0.0032), (l.bias || 0.004)], i * 4); L.m.set(m, i * 16);
        gl.bindFramebuffer(gl.FRAMEBUFFER, sh[i].f); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
        for (const [p, q] of [[PD[0], LS.sc[i]], [PD[1], LS.sb[i]]]) { gl.useProgram(p); gl.uniformMatrix4fv(U(p, 'uVP'), false, m); if (scan) gl.uniform4fv(U(p, 'uScan'), scan); show(q); } gl.disable(gl.POLYGON_OFFSET_FILL);
      }

      /* main */
      gl.bindFramebuffer(gl.FRAMEBUFFER, R.M); gl.viewport(0, 0, W, HH); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const qp = new Float32Array(MAXL * 4), qc = new Float32Array(MAXL * 4);
      S.lamps.forEach((l, i) => { qp.set([l.p[0], l.p[1], l.p[2], l.R], i * 4); qc.set([l.c[0], l.c[1], l.c[2], l.co], i * 4); });
      const gp = new Float32Array(MAXL * 4), gi = new Float32Array(MAXL * 2); let ng = 0;
      for (let i = 0; i < S.lamps.length;) { // neighbours in the list form a group of up to four
        const a = S.lamps[i]; let e = i + 1; while (e < S.lamps.length && e - i < 4 && V.dist(a.p, S.lamps[e].p) < 3) e++;
        const c = V.mul(S.lamps.slice(i, e).reduce((q, l) => V.add(q, l.p), [0, 0, 0]), 1 / (e - i)), R = Math.max(...S.lamps.slice(i, e).map((l) => V.dist(l.p, c) + l.R)); gp.set([c[0], c[1], c[2], R * R], ng * 4); gi.set([i, e], ng * 2); ng++; i = e;
      }
      for (const p of PM) {
        gl.useProgram(p); gl.uniformMatrix4fv(U(p, 'uVP'), false, VP); gl.uniform3fv(U(p, 'uEye'), f.eye); lightU(p, L);
        gl.uniform1i(U(p, 'uNg'), ng); if (ng) { gl.uniform4fv(U(p, 'uGp'), gp); gl.uniform2fv(U(p, 'uGi'), gi); gl.uniform4fv(U(p, 'uQp'), qp); gl.uniform4fv(U(p, 'uQc'), qc); }
        gl.uniform3fv(U(p, 'uAmb'), f.amb || [0.006, 0.007, 0.009]); gl.uniform2fv(U(p, 'uFog'), f.fog || [0.1, 4]); if (scan) gl.uniform4fv(U(p, 'uScan'), scan);
      }
      solids(PM[0], PM[1]);
      if (nm) {
        gl.bindBuffer(gl.ARRAY_BUFFER, bm.bb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, beamD, 0, nm * 12);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(P.beam); gl.uniformMatrix4fv(U(P.beam, 'uVP'), false, VP); gl.uniform3fv(U(P.beam, 'uEye'), f.eye);
        gl.bindVertexArray(bm.vao); gl.drawElementsInstanced(gl.TRIANGLES, bm.n, gl.UNSIGNED_SHORT, 0, nm); gl.disable(gl.BLEND); gl.depthMask(true);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.M); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.F);
      gl.blitFramebuffer(0, 0, W, HH, 0, 0, W, HH, gl.COLOR_BUFFER_BIT, gl.NEAREST); const hz = cone[0] || cone[1]; if (hz || opt.layers) gl.blitFramebuffer(0, 0, W, HH, 0, 0, W, HH, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      if (opt.layers && f.cut) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, R.Fx); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        for (const p of [P.capA, P.boxA]) { gl.useProgram(p); gl.uniformMatrix4fv(U(p, 'uVP'), false, VP); }
        solids(P.capA, P.boxA);
      }

      /* haze, bloom, finish */
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quad);
      const cam = (p) => { gl.uniform3fv(U(p, 'uEye'), f.eye); gl.uniform3fv(U(p, 'uF'), B.f); gl.uniform3fv(U(p, 'uR'), B.r); gl.uniform3fv(U(p, 'uU'), B.u); gl.uniform4f(U(p, 'uT'), tX, tY, sx, sy); gl.uniform2f(U(p, 'uNF'), near, far); };
      const pass = (p, fb, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(p); };
      const blur = (src, fb, w, h, dx, dy) => { pass(P.blur, fb, w, h); bindT(0, src); gl.uniform1i(U(P.blur, 'uA'), 0); gl.uniform2f(U(P.blur, 'uD'), dx, dy); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      if (hz) {
        pass(P.vol, R.Fv1, R.vw, R.vh); cam(P.vol); lightU(P.vol, L); bindT(2, R.dep); gl.uniform1i(U(P.vol, 'uDepth'), 2); gl.uniform1f(U(P.vol, 'uHaze'), f.haze == null ? 0.1 : f.haze); gl.uniform1f(U(P.vol, 'uTime'), f.time || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        blur(R.v1, R.Fv2, R.vw, R.vh, 1.15 / R.vw, 0); blur(R.v2, R.Fv1, R.vw, R.vh, 0, 1.15 / R.vh);
      }
      pass(P.bright, R.Fb0, R.bw, R.bh); bindT(0, R.col); bindT(1, hz ? R.v1 : black); gl.uniform1i(U(P.bright, 'uA'), 0); gl.uniform1i(U(P.bright, 'uB'), 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      blur(R.b0, R.Fb1, R.cw, R.ch, 1 / R.cw, 0); blur(R.b1, R.Fb2, R.cw, R.ch, 0, 1 / R.ch); blur(R.b2, R.Fb1, R.cw, R.ch, 2.4 / R.cw, 0); blur(R.b1, R.Fb2, R.cw, R.ch, 0, 2.4 / R.ch);
      const F = P.fin; pass(F, null, W, HH); cam(F); bindT(0, R.col); bindT(1, hz ? R.v1 : black); bindT(2, R.dep); bindT(3, R.b2); gl.uniform1i(U(F, 'uA'), 0); gl.uniform1i(U(F, 'uV'), 1); gl.uniform1i(U(F, 'uDepth'), 2); gl.uniform1i(U(F, 'uG'), 3);
      if (opt.layers) { bindT(4, R.x); gl.uniform1i(U(F, 'uX'), 4); if (f.cut) { gl.uniform4f(U(F, 'uCut'), f.cut[0], f.cut[1], f.cut[2], 0); gl.uniform2f(U(F, 'uZ'), f.zr[0], f.zr[1]); } } else gl.uniform1i(U(F, 'uX'), 0);
      gl.uniform1i(U(F, 'uBands'), opt.layers && f.cut ? 1 : 0);
      gl.uniform1f(U(F, 'uExp'), f.exp == null ? 1 : f.exp); gl.uniform1f(U(F, 'uSeed'), VX.STATIC ? 3 : (Math.random() * 97) | 0); gl.uniform1f(U(F, 'uGrain'), f.grain == null ? 0.05 : f.grain); gl.uniform1f(U(F, 'uFade'), f.fade == null ? 1 : f.fade);
      gl.uniform4fv(U(F, 'uEdge'), f.edge || [0, 0, 0, 0]);
      if (nt > 1) for (let i = 0; i < nt; i++) { gl.viewport(i * W, 0, W, HH); gl.uniform4f(U(F, 'uCut'), i > 0 ? -1 : 2, i > 1 ? -1 : 2, i > 2 ? -1 : 2, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); } // the same moment, one layer in each tile
      else gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (f.ink) f.ink();
      if (ni) {
        const w = cv.clientWidth || W, h = cv.clientHeight || HH; gl.bindBuffer(gl.ARRAY_BUFFER, im.bb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inkD, 0, ni * 12); gl.useProgram(P.ink); gl.uniform2f(U(P.ink, 'uSz'), w, h); gl.uniform1f(U(P.ink, 'uK'), W / w);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(im.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ni); gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
      for (let i = 0; i < 5; i++) bindT(i, null);
    };
    /* world point -> css pixels in this canvas */
    S.project = (p, w0, h0) => {
      const c = S.cam; if (!c) return null; const cw = w0 || cv.clientWidth, ch = h0 || cv.clientHeight; const m = c.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 0.02) return null;
      return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * cw, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * ch, w];
    };
    /* keep the frame rate: when frames come late, lower the internal resolution; go back up once, carefully */
    let acc = 0, cnt = 0, lastT = 0, top = 1, calm = 0;
    S.pace = () => {
      const t = performance.now(), goal = VX.frameMs || 16.7, d = t - lastT; lastT = t; if (d > 250 || goal !== S._g) { S._g = goal; acc = cnt = 0; return; } acc += d; cnt++;
      if (cnt < 24) return; const k = acc / cnt / goal; acc = cnt = 0;
      if (k > 1.3 && S.q > 0.5) { top = S.q * 0.95; S.q = Math.max(0.5, S.q * 0.82); calm = 0; } else if (k < 1.12 && S.q < top && ++calm > 6) { S.q = Math.min(top, S.q * 1.08); calm = 0; }
    };
    S.drawn = () => [LS.near.c, LS.far.c, LS.box.c, LS.sc[0].c, LS.sb[0].c, LS.sc[1].c, LS.sb[1].c];
    S.count = () => [nc, nb, nm, S.lamps.length];
    return S;
  };
})();
