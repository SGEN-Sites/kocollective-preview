(()=>{"use strict";const L=`#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform vec2 M; uniform float T; uniform sampler2D tKO, tTxt;
const float PI=3.14159265;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
float rr(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
vec2 rrn(vec2 p, vec2 b, float r){ vec2 e=vec2(.0008,0); return normalize(vec2(rr(p+e.xy,b,r)-rr(p-e.xy,b,r), rr(p+e.yx,b,r)-rr(p-e.yx,b,r))+1e-6); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
float ggx(float nh,float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d+1e-5); }
// soft rectangular light seen in direction d: c centre, u,v axes, s half sizes, e edge softness
float sb(vec3 d, vec3 c, vec3 u, vec3 v, vec2 s, float e){ float k=max(dot(d,c),0.); vec2 q=abs(vec2(dot(d,u),dot(d,v)))/max(k,.05)-s; return smoothstep(e,-e,q.x)*smoothstep(e,-e,q.y)*step(.05,k); }
`,O=`#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`,M=async(a,c,x)=>{const e=a.getContext("webgl2",{alpha:!!x,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!window.__gl,preserveDrawingBuffer:!0});if(!e)return null;const h=e.getExtension("EXT_texture_filter_anisotropic"),o=(y,w)=>{const k=e.createShader(y);return e.shaderSource(k,w),e.compileShader(k),k},l=e.createProgram(),b=o(e.VERTEX_SHADER,O),T=o(e.FRAGMENT_SHADER,c),z=e.getExtension("KHR_parallel_shader_compile"),t=async(y,w)=>{if(e.flush(),z)for(;!e[y](w,z.COMPLETION_STATUS_KHR);)await new Promise(k=>setTimeout(k,24))};if(await t("getShaderParameter",T),e.attachShader(l,b),e.attachShader(l,T),e.linkProgram(l),await t("getProgramParameter",l),!e.getProgramParameter(l,e.LINK_STATUS))return window.__gl&&console.error(e.getShaderInfoLog(T)),null;e.useProgram(l),e.bindVertexArray(e.createVertexArray());const u={},_=y=>y in u?u[y]:u[y]=e.getUniformLocation(l,y);let r=0;const g=(y,w,k={})=>{const E=r++,n=e.createTexture(),d=s=>{e.activeTexture(e.TEXTURE0+E),e.bindTexture(e.TEXTURE_2D,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,s),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);const i=k.mirror?e.MIRRORED_REPEAT:e.CLAMP_TO_EDGE;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,i),e.uniform1i(_(y),E),h&&e.texParameterf(e.TEXTURE_2D,h.TEXTURE_MAX_ANISOTROPY_EXT,4)};return typeof w=="string"?fetch(w).then(s=>s.blob()).then(s=>createImageBitmap(s,{imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"})).then(s=>(e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),v(s,d),{up:d})):(d(w),{up:d})},v=(y,w)=>{const k=e.pixelStorei.bind(e),E=e.pixelStorei;e.pixelStorei=(n,d)=>k(n,n===e.UNPACK_FLIP_Y_WEBGL?!1:d),w(y),e.pixelStorei=E};return{gl:e,u:_,tex:g}},P=(a,c)=>{let x=!1,e=0;const h=o=>{const l=Math.min(.05,(o-e)/1e3||.016);e=o,a(o/1e3,l)||c&&c()?requestAnimationFrame(h):x=!1};return()=>{x||(x=!0,e=performance.now(),requestAnimationFrame(h))}},N=/apple/i.test(navigator.vendor||""),C=a=>{if(!N)return{g:a,show:()=>{}};const c=document.createElement("canvas"),x=a.getContext("2d");return{g:c,show:()=>{a.width!==c.width||a.height!==c.height?(a.width=c.width,a.height=c.height):x.clearRect(0,0,a.width,a.height),x.drawImage(c,0,0)}}},D=(a,c,x,e,h)=>{const o=a.getBoundingClientRect(),l=Math.min(devicePixelRatio||1,h),b=Math.max(2,Math.round(o.width*l)),T=Math.max(2,Math.round(o.height*l));return(c.width!==b||c.height!==T)&&(c.width=b,c.height=T,x.viewport(0,0,b,T)),x.uniform2f(e("R"),b,T),[b,T]},I=L+`
uniform float A, D; uniform vec4 V; uniform ivec4 Z; uniform sampler2D tRoom, tWall; uniform float Ai; uniform float Q; uniform vec2 J;
const vec2 HS=vec2(.5,.793); const float RC=.062, TH=.05, PX=.27, CY=.805, TW=.15, GAP=.007; float rfl=0.;
vec3 room(vec3 d, float lod){ // the garden, seen as a far backdrop: fills the screen exactly like object-fit: cover once we are inside
  float a=R.x/R.y; vec2 p=d.xy/max(-d.z,.08); float h=max(V.z, V.z*a/Ai)*mix(1.10,1.,D); vec2 q=.5+p/(2.*h*vec2(Ai,1.)); q.y+=mix(.012,0.,D);
  return pow(textureLod(tRoom,q,lod).rgb,vec3(2.2))*mix(1.45,1.,smoothstep(.1,.9,D)); }
const vec3 GOLD=vec3(1.,.66,.27), EMR=vec3(.06,.55,.30);
vec3 env(vec3 d){
  vec3 c=mix(vec3(.004,.010,.008),vec3(.016,.050,.034),smoothstep(-.5,.9,d.y)); float fr=smoothstep(-.15,.5,d.z);
  c+=vec3(1.,.86,.60)*.62*smoothstep(-.30,.42,d.y-d.x*.55)*smoothstep(.95,.35,d.y-d.x*.2)*fr;
  c+=vec3(1.,.84,.58)*2.4*sb(d,normalize(vec3(-.62,.50,.62)),normalize(vec3(.70,0.,.70)),normalize(vec3(-.35,.86,-.35)),vec2(.60,.13),.14);
  c+=vec3(.55,1.,.78)*.55*sb(d,normalize(vec3(.80,.12,.58)),normalize(vec3(.58,0.,-.80)),vec3(0,1,0),vec2(.05,.85),.09);
  if(d.z<0.) c=mix(c,GOLD*.42+EMR*.16,smoothstep(0.,.9,-d.z)*.8);
  return c; }
vec3 metal(vec3 n, vec3 v, vec3 f0, float rough, vec2 q){
  vec3 c=vec3(0); float j=noise(vec2(q.x*7.,q.y*560.))-.5; for(int i=0;i<Z.x;i++){ float k=(float(i)-1.5)*rough; c+=env(reflect(-v,normalize(n+vec3(0.,k+j*rough*.7,0.)))); }
  c*=.25; float f=pow(1.-max(dot(n,v),0.),5.)*.6; return c*mix(f0,vec3(1),f); }
float leaf(vec2 a, vec2 b, float w){ vec2 e=vec2(cos(A),sin(A)), pv=vec2(PX,0), r=b-a, g=pv-a; float dt=r.x*e.y-r.y*e.x; if(abs(dt)<1e-4) return 1.; float s=(g.x*e.y-g.y*e.x)/dt, k=(g.x*r.y-g.y*r.x)/dt; float in_=smoothstep(-w,w,k+HS.x+PX)*smoothstep(-w,w,HS.x-PX-k)*step(.0,s)*step(s,1.); return 1.-in_; }
vec3 spill(vec3 p, float j){ // garden light that reaches a point in front of the wall, past the frame and past the leaf
  vec3 c=vec3(0); float z=max(p.z,.0), s=z/(z+2.4); for(int i=0;i<Z.y;i++){ float u=(float(i)+.5+(j-.5))/9.; vec3 l=vec3(mix(-1.05,1.05,u),1.75,-2.4), r=l-p; float xh=mix(p.x,l.x,s), yh=mix(p.y,l.y,s);
    float w=.010+.10*s; float v=smoothstep(w,-w,abs(xh)-HS.x)*smoothstep(w,-w,yh-1.59)*leaf(p.xz,l.xz,w*.8+.008); float d2=dot(r,r); c+=mix(EMR*.7,GOLD*1.6,exp(-l.x*l.x*2.6))*v*(r.y/sqrt(d2))/d2; }
  return c*1.7; }
float lamp(vec3 p, vec3 l, float k){ vec3 r=p-l; float d=length(r); float a=dot(r/d,normalize(vec3(0.,-1.,-.20))); return smoothstep(k,k+.17,a)*(l.z-p.z)/d/(d*d); } // a real downlight close to the wall: gives the scalloped cone
struct H{ float t; int m; vec3 n; vec2 q; float s; };
H scene(vec3 ro, vec3 rd){
  H h; h.t=1e5; h.m=0; h.n=vec3(0,1,0); h.q=vec2(0); h.s=0.;
  float ca=cos(A), sa=sin(A); vec3 q=ro-vec3(PX,CY,0); vec3 lo=vec3(ca*q.x+sa*q.z,q.y,-sa*q.x+ca*q.z), ld=vec3(ca*rd.x+sa*rd.z,rd.y,-sa*rd.x+ca*rd.z);
  if(abs(ld.z)<1e-4) ld.z=1e-4; float a=(TH*.5-lo.z)/ld.z, b=(-TH*.5-lo.z)/ld.z, tn=min(a,b), tf=max(a,b); vec2 C=vec2(-PX,0);
  if(tf>0.){ tn=max(tn,0.); vec2 p=lo.xy+ld.xy*tn-C; float d=rr(p,HS-GAP,RC);
    if(d<0.){ h.t=tn; h.m=ld.z<0.?1:2; h.n=vec3(0,0,ld.z<0.?1.:-1.); h.q=p; }
    else if(d<length(ld.xy)*(tf-tn)){ float t=tn, l=max(length(ld.xy),1e-4); for(int i=0;i<Z.z;i++){ d=rr(lo.xy+ld.xy*t-C,HS-GAP,RC); t+=max(d,.0004)/l; if(t>tf||d<.0004) break; } if(t<tf&&d<.004){ h.t=t; h.m=3; p=lo.xy+ld.xy*t-C; h.n=vec3(rrn(p,HS-GAP,RC),0); h.q=vec2(lo.z+ld.z*t,p.y); } }
    if(h.m>0) h.n=vec3(ca*h.n.x-sa*h.n.z,h.n.y,sa*h.n.x+ca*h.n.z); }
  if(ro.z>0.&&rd.z<0.){ float t=-ro.z/rd.z; vec3 p=ro+rd*t; if(p.y>0.){ float d=rr(p.xy-vec2(0,CY),HS,RC); if(d>0.){ if(t<h.t){ h.t=t; h.m=4; h.n=vec3(0,0,1); h.q=p.xy; h.s=d; } }
      else { vec3 e=ro+rd*((-TW-ro.z)/rd.z); if(rr(e.xy-vec2(0,CY),HS,RC)>0.){ float l=max(length(rd.xy),1e-4); for(int i=0;i<Z.w;i++){ d=-rr((ro+rd*t).xy-vec2(0,CY),HS,RC); t+=max(d,.0004)/l; if(d<.0004) break; } if(t<h.t){ h.t=t; h.m=5; p=ro+rd*t; h.n=vec3(-rrn(p.xy-vec2(0,CY),HS,RC),0); h.q=vec2(p.z,p.y); } } } } }
  if(rd.y<0.){ float t=-ro.y/rd.y; vec3 p=ro+rd*t; if(p.z>-TW&&t<h.t&&t>0.){ h.t=t; h.m=6; h.n=vec3(0,1,0); h.q=p.xz; } }
  return h; }
vec3 front(vec3 p, vec3 n, vec3 v, vec2 q, float side, float px){ // q in door space, px size of one pixel there. The exact KO mark is a sunk brass inlay
  vec2 k=(q-vec2(0.,.105))/vec2(.355,.355/1.2748)*.5+.5; k.x=side>0.?k.x:1.-k.x; vec4 t=vec4(.5,.5,0,1); float ins=step(0.,k.x)*step(k.x,1.)*step(0.,k.y)*step(k.y,1.); if(ins>.5) t=textureLod(tKO,k,max(0.,log2(768.*px/.71)));
  vec2 g=(t.rg-.50196)*2.008*ins; g.y=-g.y; float inl=t.b*ins, ao=mix(1.,t.a,ins); vec3 tx=normalize(vec3(cos(A),0.,sin(A)))*side; vec3 nn=normalize(n+(tx*g.x+vec3(0,1,0)*g.y)*1.35*ins);
  float fl=noise(q*vec2(9.,5.))*.4+noise(q*760.)*.35; vec3 L=normalize(vec3(-.42,.70,.58)); float nl=max(dot(nn,L),0.);
  float pool=lamp(vec3(p.x+.12,p.y,min(p.z,.12)),vec3(-.10,2.02,.62),.70)*1.35+.10; // the lamp over the door
  vec3 r=reflect(-v,nn); float f=min(.05+.95*pow(1.-max(dot(nn,v),0.),5.),.30);
  vec3 lac=vec3(.010,.080,.048)*(.70+fl*.6)*(pool*(.35+1.1*nl)+.10)+env(r)*f*.85+vec3(1.,.86,.62)*ggx(max(dot(nn,normalize(L+v)),0.),.30)*.03*pool;
  vec3 br=metal(nn,v,vec3(1.,.73,.38),.11,q)*1.25+vec3(1.,.70,.34)*(.05+.20*pool*(.3+nl));
  vec3 c=mix(lac*ao,br,inl);
  float e=-rr(q,HS-GAP,RC), ln=smoothstep(.0022+px,.0006,abs(e-.036)); vec2 w=q/(HS*2.)+.5; w.x=side>0.?w.x:1.-w.x; float tt=textureLod(tTxt,w,max(0.,log2(640.*px))).r*(1.-rfl);
  c=mix(c,metal(n,v,vec3(1.,.76,.44),.12,q)*1.1+vec3(1.,.74,.42)*(.07+.20*pool),max(ln*.8,tt*.95));
  c+=vec3(1.,.74,.40)*(.05+.10*pool)*smoothstep(.009,.0,e); return c; }
vec3 stone(vec2 q){ float n=fbm(q*2.3+3.), v=abs(noise(q*vec2(2.2,3.1)+n*2.4)-.5); return mix(vec3(.014,.020,.016),vec3(.032,.044,.035),n)+vec3(.05,.06,.045)*smoothstep(.012,.0,v)*.07; }
vec3 shade(vec3 ro, vec3 rd, H h, float j, float pk){
  vec3 p=ro+rd*h.t, v=-rd; float px=h.t*pk;
  if(h.m<3){ float sd=h.m==1?1.:-1.; vec3 c=front(p,h.n,v,h.q,sd,px/max(abs(dot(h.n,rd)),.15)); return sd>0.?c:c*.5+vec3(.012,.05,.032)*(GOLD*1.2+EMR*.6); }
  if(h.m==3){ vec3 c=metal(h.n,v,vec3(1.,.74,.40),.16,h.q*vec2(3.,1.)); float lit=max(dot(h.n,normalize(vec3(-.2,.2,-1.))),0.), y=smoothstep(-.8,.8,h.q.y); return c*.9+vec3(1.,.66,.29)*(.05+.16*y+lit*.8); }
  if(h.m==4){ vec2 q=h.q; float tx=textureLod(tWall,q*vec2(.215,.38)+vec2(.5,.16),max(0.,log2(1024.*.215*px))).r, hi=tx-.5;
    vec3 al=mix(vec3(.010,.060,.037),vec3(.026,.128,.082),clamp(tx*1.05,0.,1.));
    float l1=lamp(vec3(q,0.),vec3(-1.30,2.02,.34),.52), l2=lamp(vec3(q,0.),vec3(1.30,2.02,.34),.52);
    vec3 c=al*(.030+(l1+l2)*.60)*vec3(1.12,1.,.84); c*=1.+hi*.30; vec3 rf=reflect(rd,normalize(vec3(hi*.10,hi*.06,1.))); c+=env(rf)*.012;
    float op=smoothstep(.02,1.1,A); c+=al*GOLD*1.3*op*exp(-q.y*2.4)*exp(-q.x*q.x*.8)+al*EMR*.35*op*exp(-q.y*1.3)*exp(-q.x*q.x*.4);
    c+=GOLD*(.030+.050*op)*exp(-h.s*46.)+GOLD*.010*exp(-h.s*9.); c*=1.-.65*exp(-q.y*24.); return c; }
  if(h.m==5){ vec3 c=metal(h.n,v,vec3(1.,.72,.38),.14,h.q.yx); float k=smoothstep(-TW,0.,h.q.x), op=smoothstep(.0,.9,A); return c*.45+vec3(1.,.60,.23)*mix(.62,.14,k)*(.35+.75*op); }
  if(h.m==6){ if(p.z<0.) return vec3(1.,.62,.25)*(.10+.34*smoothstep(0.,.8,A)); vec3 b=stone(h.q), L=spill(p,j)*mix(1.,exp(-p.z*.50),V.w); float am=.10+.55*(lamp(vec3(p.x,.35,.02),vec3(-1.30,2.02,.34),.52)+lamp(vec3(p.x,.35,.02),vec3(1.30,2.02,.34),.52))*exp(-p.z*2.2); return b*(am+L*13.)+L*vec3(.70,.47,.27)*(V.w>.5?.66:1.); }
  return room(rd,0.); }
void main(){
  vec2 uv=((gl_FragCoord.xy+J)*2.-R)/R.y; float ez=D*D*(3.-2.*D);
  vec3 ro=vec3(M.x*.07*(1.-D)-.05*sin(D*PI),.80+M.y*.03*(1.-D),mix(3.3,-1.05,ez));
  vec2 sh=V.xy*(1.-smoothstep(0.,.72,D)); vec3 rd=normalize(vec3(uv*V.z+sh-vec2(M.x*.07,M.y*.03)*(1.-D)/3.3,-1.)); float pk=2.*V.z/R.y;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+J*37.,vec2(.06711056,.00583715)))); vec3 c=vec3(0), r=vec3(0), p=ro, o1=ro, d1=rd; float pass=0.; int N=Q>.5?4:3; bool fl=false;
  for(int i=0;i<=N;i++){ H k=scene(o1,d1); vec3 s=k.m==0?room(d1,i==0?0.:2.):shade(i==0?ro:p,d1,k,j,pk);
    if(i==0){ c=s; if(k.m==0) pass=1.; if(k.m!=6||ro.y<=0.||k.t>=7.) break; fl=true; p=ro+rd*k.t; o1=p+vec3(0,.002,0); rfl=1.; }
    else r+=min(k.m==0?s*.9:s,vec3(1.6));
    float a=(float(i)+j)/float(N); vec2 g=vec2(fract(a*2.+j*1.7)-.5,a-.5); d1=reflect(rd,normalize(vec3(g.x*.020,1.,g.y*.055))); }
  if(fl){ float fr=.05+.95*pow(1.-max(-rd.y,0.),5.); c+=r/float(N)*(.20+fr*.8)*(p.z<0.?.3:1.)*mix(exp(-p.z*.30),exp(-p.z*1.05),V.w); }
  vec3 s=pow(aces(c*1.25),vec3(1./2.2)), raw=pow(c,vec3(1./2.2)); s=mix(s,raw,pass*mix(.55,1.,smoothstep(.6,1.,D)));
  vec2 vg=gl_FragCoord.xy/R-.5; s*=1.-dot(vg,vg)*.55*(1.-smoothstep(.55,1.,D)); s+=(j-.5)*.008*(1.-D); o=vec4(s,1.); }`,G=(a,c,x)=>{const e=document.createElement("canvas");e.width=a,e.height=c;const h=e.getContext("2d");return h.fillStyle="#000",h.fillRect(0,0,a,c),h.fillStyle="#fff",h.textBaseline="alphabetic",x(h,a,c),e},q='"Hanken Grotesk",system-ui,sans-serif',F="Fraunces,Georgia,serif",j=async(a,c)=>{const{g:x,show:e}=C(a),h=await M(x,I);if(!h)return null;const{gl:o,u:l,tex:b}=h;await Promise.all([document.fonts.load('500 40px "Hanken Grotesk"'),document.fonts.load("400 40px Fraunces")]).catch(()=>{});const T=G(640,1015,(n,d,s)=>{n.font=`600 25px ${q}`,n.letterSpacing="3px",n.fillText("Member",64,96),n.textAlign="right",n.fillText("C10-0001705",d-62,96),n.textAlign="left",n.fillText("Est. 2026",64,s-74),n.textAlign="right",n.fillText("Santa Rosa",d-62,s-74)}),z=innerWidth/innerHeight<.8;b("tTxt",T),o.uniform4i(l("Z"),4,9,14,12),o.uniform1f(l("Ai"),z?1216/1536:1536/862),await Promise.all([b("tKO",c.base+"ko.webp"),b("tWall",c.base+"wall.webp",{mirror:1}),b("tRoom",c.base+(z?"room-p.webp":"room.webp"))]);const t={a:c.a??0,d:c.d??0,mx:0,my:0},u={...t};let _=c.max||(z?1.5:1.25),r=0;const g=()=>{const n=a.clientWidth/Math.max(1,a.clientHeight);let d,s;return n<1.05?(d=.5/(Math.min(.6,.335/n)*n),s=c.cy??.33):(d=.793/(c.dh||.7),s=c.cy??.075),[0,(.805-.8)/3.3-s*d/3.3,d/3.3,n<1.05?1:0]};let v=0;const y=[[0,0],[.25,-.17],[-.25,.17],[.375,.39],[-.125,-.39],[.125,.28],[-.375,-.28],[.06,-.06],[-.31,.44],[.31,-.44],[-.06,.11],[.44,.05]],w=(n,d)=>{const s=1-Math.exp(-d*9),i=1-Math.exp(-d*5);t.a+=(u.a-t.a)*s,t.d+=(u.d-t.d)*Math.min(1,s*1.5),t.mx+=(u.mx-t.mx)*i,t.my+=(u.my-t.my)*i;const f=Math.abs(u.a-t.a)+Math.abs(u.d-t.d)>.0012||Math.abs(u.mx-t.mx)+Math.abs(u.my-t.my)>.004,m=x.width;D(a,x,o,l,_),v=f||x.width!==m?0:v+1;const p=Math.max(0,v-1),R=y[p%12],A=g();return o.uniform4f(l("V"),A[0],A[1],A[2],A[3]),o.uniform1f(l("A"),t.a+t.mx*.1*Math.min(1,t.a*2)*(1-t.d)),o.uniform1f(l("D"),t.d),o.uniform2f(l("M"),t.mx,t.my),o.uniform1f(l("T"),n),o.uniform1f(l("Q"),A[3]?0:1),o.uniform2f(l("J"),R[0],R[1]),p>0?(o.enable(o.BLEND),o.blendColor(0,0,0,1/(p+1)),o.blendFunc(o.CONSTANT_ALPHA,o.ONE_MINUS_CONSTANT_ALPHA)):o.disable(o.BLEND),o.drawArrays(o.TRIANGLES,0,3),e(),!window.__gl&&f&&(d>.03?++r>8&&_>.55&&(_*=.8,r=0):r=Math.max(0,r-.4)),f||v<13},k=P(w);new ResizeObserver(k).observe(a),x.addEventListener("webglcontextlost",n=>{n.preventDefault(),a.style.opacity=0});const E={set:n=>{Object.assign(u,n),k()},jump:(n,d=1)=>{Object.assign(u,n),Object.assign(t,n),v=0,w(0,0);for(let s=1;s<d;s++)w(0,0)},get:()=>({...t})};return E.jump({}),E},U=L+`
uniform vec2 Ro; uniform float F, Lx; uniform sampler2D tEnv; uniform float Zm;
const vec2 HS=vec2(.793,.5); const float RC=.055, TH=.030;
vec3 tint(){ return F<.5?vec3(.42,.85,.62):F<1.5?vec3(.45,1.,.72):F<2.5?vec3(1.,.72,.50):F<3.5?vec3(.92,.97,1.):F<4.5?vec3(1.,.84,.52):F<5.5?vec3(.88,.95,1.):vec3(.78,.95,1.); }
vec3 env(vec3 d){
  float s=Lx*.35; vec3 c=mix(vec3(.010,.018,.015),vec3(.050,.085,.068),smoothstep(-.7,.9,d.y)); float y=d.y-(d.x-s)*.38;
  c+=vec3(1.,.95,.86)*(1.05*smoothstep(-.06,.34,y)*smoothstep(.80,.36,y)+.42*smoothstep(-.16,-.46,y));
  c+=vec3(1.,.95,.86)*2.3*sb(d,normalize(vec3(-.45+s,.58,.66)),normalize(vec3(.83,0.,.56)),normalize(vec3(-.30,.82,-.48)),vec2(.95,.10),.11);
  c+=vec3(1.,.97,.90)*1.2*sb(d,normalize(vec3(.62+s,.10,.78)),normalize(vec3(.78,0.,-.62)),vec3(0,1,0),vec2(.05,.9),.07);
  c+=vec3(.50,1.,.74)*.45*sb(d,normalize(vec3(-.86+s,-.05,.50)),normalize(vec3(.50,0.,.86)),vec3(0,1,0),vec2(.10,.9),.14);
  return c; }
vec3 brushed(vec3 n, vec3 v, vec3 f0, float rough, float j, vec3 dir){ vec3 c=vec3(0); for(int i=0;i<6;i++){ float k=(float(i)-2.5)/2.5*rough; c+=env(reflect(-v,normalize(n+dir*(k+j*rough*.7)))); } c/=6.; return c*mix(f0,vec3(1),pow(1.-max(dot(n,v),0.),5.)); }
vec3 facet(vec2 q, out float cut){ // cut crystal: large flat planes meeting on fine bright lines
  vec2 p=q*mat2(.92,-.39,.39,.92)*3.4; vec2 i=floor(p), f=fract(p), mr=vec2(0), mg=vec2(0); float md=8.; vec2 id=i;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o2=vec2(hash(i+g),hash(i+g+31.7)), r=g+o2-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; id=i+g; } }
  md=8.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y), o2=vec2(hash(i+g),hash(i+g+31.7)), r=g+o2-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); }
  float a=hash(id*3.1+2.)*6.283, k=.05+.16*hash(id+9.); cut=smoothstep(.0,.030,md); return normalize(vec3(cos(a)*k,sin(a)*k,1.)); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.y,R.x/1.62); vec3 ro=vec3(0,0,4.6), rd=normalize(vec3(uv*.150/Zm,-1.));
  float cy=cos(Ro.y), sy=sin(Ro.y), cx=cos(Ro.x), sx=sin(Ro.x); mat3 B=mat3(cy,sx*sy,-cx*sy, 0.,cx,sx, sy,-sx*cy,cx*cy); // world from card
  vec3 lo=ro*B, ld=rd*B; if(abs(ld.z)<1e-4) ld.z=1e-4; float a=(TH*.5-lo.z)/ld.z, b=(-TH*.5-lo.z)/ld.z, tn=min(a,b), tf=max(a,b);
  vec2 q=lo.xy+ld.xy*tn; float d=rr(q,HS,RC), px=.300*4.6/Zm/min(R.y,R.x/1.62)/max(abs(ld.z)*1.,.05); vec3 c=vec3(0); float al=0.;
  vec3 v=-ld; float side=ld.z<0.?1.:-1.; float spot=.34+1.05*exp(-dot(q-vec2(-.34+Lx*.35,.26),q-vec2(-.34+Lx*.35,.26))*1.5);
  if(d<px){ al=smoothstep(px,-px*.2,d); vec2 w=q; if(side<0.) w.x=-w.x; vec3 n=vec3(0,0,side);
    vec2 k=(w-vec2(.315,.0))/vec2(.405,.405/1.2748)*.5+.5; vec4 t=vec4(.5,.5,0,1); float ins=side>0.?step(0.,k.x)*step(k.x,1.)*step(0.,k.y)*step(k.y,1.):0.; if(ins>.5) t=textureLod(tKO,k,max(0.,log2(768.*fwidth(k.x))));
    vec2 g=(t.rg-.50196)*2.008*ins; g.y=-g.y; float inl=t.b*ins, ao=mix(1.,t.a,ins); vec3 nk=normalize(n+vec3(g*1.35,0.)*ins+vec3(q*vec2(.16,.26),0.)); vec3 L=normalize(vec3(-.45+Lx*.3,.62,.66)); L=L*B; float nl=max(dot(nk,L),0.); vec3 hv=normalize(L+v);
    float j=noise(vec2(w.x*5.,w.y*520.))-.5, jv=noise(vec2(w.x*640.,w.y*5.))-.5; vec3 f0, ink;
    if(F<.5){ float fb=noise(w*430.)*.6+noise(w*vec2(170.,230.))*.5; vec3 b0=vec3(.006,.050,.030)*(.50+fb*.95); float sh=pow(1.-max(dot(nk,v),0.),2.2); c=b0*(.25+1.7*nl)*spot+vec3(.05,.20,.12)*sh*.6; c*=mix(1.,.50,inl); c+=vec3(.6,.9,.7)*ggx(max(dot(nk,hv),0.),.55)*.012*spot; ink=vec3(1.,.77,.44); }
    else if(F<1.5){ vec3 b0=vec3(.002,.105,.058); float f=.045+.955*pow(1.-max(dot(nk,v),0.),5.); c=b0*(.20+1.45*nl)*spot*mix(1.,.55,inl)+env(reflect(-v,nk))*f*2.1+vec3(1.,.95,.85)*ggx(max(dot(nk,hv),0.),.20)*.03; ink=vec3(1.,.82,.50); }
    else if(F<2.5){ f0=vec3(.74,.36,.19); float pt=fbm(w*4.); c=brushed(nk,v,f0*(.80+.38*pt),.13,j,vec3(0,1,0))*.98+f0*.07*(.5+nl)*spot; c*=mix(1.,.62,inl); ink=vec3(.045,.016,.007); }
    else if(F<3.5){ f0=vec3(.84,.87,.89); vec2 rc=normalize(w+vec2(.9,.7)); float jr=noise(vec2(length(w+vec2(.9,.7))*420.,3.))-.5; c=brushed(nk,v,f0,.11,jr,vec3(rc,0.))*.92+f0*.06*(.5+nl)*spot; c*=mix(1.,.60,inl); ink=vec3(.018,.024,.027); }
    else if(F<4.5){ f0=vec3(1.,.70,.32); c=brushed(nk,v,f0,.10,j,vec3(0,1,0))*.98+f0*.08*(.5+nl)*spot; c*=mix(1.,.62,inl); ink=vec3(.050,.026,.006); }
    else if(F<5.5){ f0=vec3(.74,.80,.85); vec3 sat=brushed(nk,v,f0,.09,jv,vec3(1,0,0))*.95+f0*.09*(.5+nl)*spot; vec3 pol=env(reflect(-v,normalize(nk+vec3(.05,-.10,0.))))*f0*1.1+f0*.02; c=mix(sat,pol*.62,inl); ink=vec3(.010,.018,.022); }
    else { float cut; vec3 fn=facet(w,cut); vec3 n2=normalize(nk+vec3(fn.xy,0.)); vec3 r=reflect(-v,n2); vec3 disp=vec3(env(normalize(r+vec3(.045,0,0))).r,env(r).g,env(normalize(r-vec3(.055,0,0))).b); c=vec3(.16,.29,.34)*(.35+.9*nl)*spot+disp*vec3(.70,.90,1.)*.62; c+=vec3(.75,.95,1.)*pow(max(dot(n2,hv),0.),160.)*1.2; c=mix(c*1.25+vec3(.10,.15,.17),c,cut); c=mix(c,c*.50+vec3(.02,.05,.06),inl*.85); ink=vec3(.004,.024,.032); }
    if(F>1.5&&F<5.5) c+=f0*.17*smoothstep(.05,-.50,w.x)*smoothstep(.20,-.24,w.y); // keeps the engraved name readable at every angle
    c*=ao; vec2 wt=w/(HS*2.)+.5; vec2 T2=texture(tTxt,wt,-.6).rg; float tt=smoothstep(.10,.72,side>0.?T2.r:T2.g); vec3 ik=F<1.5?brushed(nk,v,ink,.12,j,vec3(0,1,0))*.6+ink*.42:ink; c=mix(c,ik,tt*.94);
    float e=-d; c=mix(c,c*1.5+tint()*.10,smoothstep(.0085,.0,e)*.8); float ln=smoothstep(.0020,.0008,abs(e-.030)); c=mix(c,F<1.5?ik:c*.72+ink*.2,ln*.55); }
  if(al<.999){ float l=max(length(ld.xy),1e-4), t=max(tn,0.), dd=1.; for(int i=0;i<18;i++){ dd=rr(lo.xy+ld.xy*t,HS,RC); t+=max(dd,.0003)/l; if(t>tf||dd<.0003) break; } if(t<tf&&dd<.003){ vec2 p=lo.xy+ld.xy*t; vec3 n=vec3(rrn(p,HS,RC),0.); vec3 m=F<1.5?vec3(.98,.76,.44):F<2.5?vec3(.86,.48,.28):F<4.5&&F>3.5?vec3(1.,.80,.46):vec3(.88,.92,.95); vec3 r=reflect(-v,n); vec3 k=env(normalize(B*r))*m*1.1+m*.16; c=mix(k,c,al); al=1.; } }
  c=pow(aces(c*1.12),vec3(1./2.2)); o=vec4(c*al,al); }`,B=["New and|Founding","Active","Bronze","Silver","Gold","Platinum","Diamond"],X=["New + Founding","Active","Bronze","Silver","Gold","Platinum","Diamond"],H=[0,0,0,0,1,2,3],K=async(a,c)=>{const{g:x,show:e}=C(a),h=await M(x,U,!0);if(!h)return null;const{gl:o,u:l,tex:b}=h;o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA),x.addEventListener("webglcontextlost",()=>{a.closest(".on")&&a.closest(".on").classList.remove("on")}),await Promise.all([document.fonts.load('600 40px "Hanken Grotesk"'),document.fonts.load("500 40px Fraunces")]).catch(()=>{});const T=(i,f,m,p)=>{i.beginPath();for(let R=0;R<10;R++){const A=-Math.PI/2+R*Math.PI/5,S=R%2?p*.42:p;i.lineTo(f+Math.cos(A)*S,m+Math.sin(A)*S)}i.closePath(),i.fill()},z=document.createElement("canvas");z.width=1270,z.height=801;const t=z.getContext("2d"),u=i=>{t.globalCompositeOperation="source-over",t.fillStyle="#000",t.fillRect(0,0,1270,801),t.globalCompositeOperation="lighter",t.fillStyle="#f00",t.textAlign="left",t.letterSpacing="1px",t.font=`600 38px ${q}`,t.fillText("Member",84,122),t.font=`500 92px ${F}`,t.letterSpacing="-1px",B[i].split("|").forEach((m,p,R)=>t.fillText(m,80,640-(R.length-1-p)*92)),t.font=`600 34px ${q}`,t.letterSpacing="1px",t.fillText("Est. 2026",84,716);for(let m=0;m<H[i];m++)T(t,104+m*52,186,20);t.fillStyle="#0f0",t.font=`400 120px ${F}`,t.letterSpacing="0px",t.fillText("THE CLUB",84,210),t.font=`600 34px ${q}`,t.letterSpacing="1px",["by KO Collective","","2425 Cleveland Ave #175, Santa Rosa","707-360-8910","Lic. C10-0001705-LIC"].forEach((m,p)=>t.fillText(m,86,280+p*62+(p>1?130:0)))};u(c.f||0);const _=b("tTxt",z);await b("tKO",c.base+"ko.webp");const r={f:c.f||0,rx:0,ry:0,vx:0,vy:0,z:c.zoom||1,l:0},g={rx:0,ry:0,l:0};let v=null,y=c.idle!==!1,w=0,k=c.max||1.6,E=!0,n=0;const d=(i,f)=>{w+=f;const m=60,p=11;let R=0;if(v){v.t=Math.min(1,v.t+f/v.d);const S=v.t<.5?4*v.t**3:1-Math.pow(-2*v.t+2,3)/2;R=v.dir*Math.PI*2*S,S>.25&&!v.done&&(v.done=1,r.f=v.to,u(v.to),_.up(z)),v.t>=1&&(v=null)}r.vx+=((g.rx-r.rx)*m-r.vx*p)*f,r.vy+=((g.ry-r.ry)*m-r.vy*p)*f,r.rx+=r.vx*f,r.ry+=r.vy*f,r.l+=(g.l-r.l)*Math.min(1,f*5);const A=y?1:0;return D(a,x,o,l,k),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.uniform2f(l("Ro"),r.rx+A*.055*Math.sin(w*.7),r.ry+R+A*.13*Math.sin(w*.52)),o.uniform1f(l("F"),r.f),o.uniform1f(l("Lx"),r.l+A*.5*Math.sin(w*.43)),o.uniform1f(l("Zm"),r.z),o.uniform1f(l("T"),i),o.drawArrays(o.TRIANGLES,0,3),e(),window.__gl||(f>.03?++n>12&&k>.7&&(k*=.82,n=0):n=Math.max(0,n-.4)),!!v||Math.abs(g.rx-r.rx)+Math.abs(g.ry-r.ry)+Math.abs(r.vx)+Math.abs(r.vy)>.004},s=P(d,()=>y&&E);if(new IntersectionObserver(i=>{E=i[0].isIntersecting,E&&s()}).observe(a),new ResizeObserver(()=>E&&s()).observe(a),c.tilt!==!1){const i=c.zone||a;i.addEventListener("pointermove",f=>{const m=a.getBoundingClientRect(),p=Math.max(-1,Math.min(1,(f.clientX-m.left)/m.width*2-1)),R=Math.max(-1,Math.min(1,(f.clientY-m.top)/m.height*2-1));g.ry=p*.42,g.rx=R*.26,g.l=p,s()},{passive:!0}),i.addEventListener("pointerleave",()=>{g.rx=g.ry=g.l=0,s()})}return s(),{rank:(i,f=1,m=.9)=>{(v?v.to===i:r.f===i)||(v={t:0,d:m,to:i,dir:f},s())},now:i=>{v=null,r.f=i,u(i),_.up(z),s()},turn:(i,f)=>{g.rx=i,g.ry=f,s()},still:(i,f,m,p)=>{y=!1,v=null,r.f=i,u(i),_.up(z),Object.assign(r,{rx:f,ry:m,l:p,vx:0,vy:0}),Object.assign(g,{rx:f,ry:m,l:p}),d(0,0)}}};window.Club3D={door:j,card:K,RANKS:X,STARS:H}})();
