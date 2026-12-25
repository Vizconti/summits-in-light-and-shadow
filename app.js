let T;
const $=i=>document.getElementById(i), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ss=t=>t*t*(3-2*t), D2R=Math.PI/180;
const CW=44,CH=41,CX=2048,CY=1908,BX=6144,BY=1408,BW=BX*.14,BH=BY*.14,X0=0,Z0=-10,CURV=.87/(2*6371); // km; x runs along the range towards the east-south-east, z across it towards the south
const PROBE=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),d=g.getExtension('WEBGL_debug_renderer_info'),n=d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):'';const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();return n}catch(e){return''}})(),low=/Intel|SwiftShader|llvmpipe|Basic|Mali-[GT]\d\d?\b|Adreno \(TM\) [1-5]\d\d/i.test(PROBE);
const small=Math.min(innerWidth,innerHeight)<700, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- loading ---------- */
// The wait: a small outline of Everest fills with light from its foot to its top as the data comes in.
// The browser itself runs the movement, so it stays smooth while the relief is being unpacked.
const LITE=(small||low)&&!/[?&]full/.test(location.search),SHOW=['eve','k2','kar','ann'],PIECES=['kar','gar','bhu','nam']; // LITE: a phone or a modest computer takes the detailed massifs at 21 m instead of 11, four times lighter
const BASE=8741426,MASS=LITE?9484692:20351826,FULL=1500;let need=BASE+MASS,got=0,t0=0,goal=0,aimed=0; // FULL: the shortest time from foot to top, in ms
function fill(p){const e=$('fill');if(!e||p<=aimed)return 0;const m=new DOMMatrix(getComputedStyle(e).transform).m42/(e.offsetHeight||1),t=reduced?0:Math.max(250,(p-1+m)*FULL);aimed=p;e.style.transition=`transform ${t}ms linear`;e.style.transform=`translateY(${(1-p)*100}%)`;return t}
const topped=()=>new Promise(f=>{const t=fill(1),e=$('fill');let w=null;const end=()=>{clearTimeout(w);e.ontransitionend=null;$('mt').classList.add('top');setTimeout(f,reduced?0:450)};e.ontransitionend=()=>{if(aimed===1)end()};w=setTimeout(end,t+(t?700:0))});
// Everything the film shows is loaded and prepared behind the wait, so that nothing changes on screen afterwards.
// The opening film was computed in advance, image by image, and is played as a video, with the lights and the names of the summits in its images. The chart and the words stay live.
// If it cannot load or play, the same film is drawn live, as it was before.
const kept=new Map(); // files downloaded ahead, still packed
const vid=$('vid'),SHAPE=()=>innerWidth<innerHeight?'tall':'wide',RATIO={wide:16/9,tall:.5},FILM={wide:18570115,wide60:20393512,tall:5935930};
// On a wide screen the film exists at 60 and at 30 images a second. The first is for computers whose graphics chip decodes it by itself; one that drops images gets the second on its next visit.
const pref=(v)=>{try{if(v)localStorage['summits-film']=v;return localStorage['summits-film']}catch(e){}},wish=(/[?&]film=(30|60)\b/.exec(location.search)||[])[1];
async function reel(k){if(k!=='wide')return k;if(wish)return wish==='60'?'wide60':k;if(pref()==='30')return k;try{const i=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="avc1.64002a"',width:1920,height:1080,bitrate:4000000,framerate:60}});return i.supported&&i.smooth&&i.powerEfficient?'wide60':k}catch(e){return k}}
let file='',hid=false;document.addEventListener('visibilitychange',()=>hid=true);vid.addEventListener('pause',()=>{const q=vid.getVideoPlaybackQuality?.();if(q&&file==='wide60'&&!hid&&q.totalVideoFrames>240&&q.droppedVideoFrames>q.totalVideoFrames*.08)pref('30')});
let shape='',rec=false,roll=null;
function record(count){const k=SHAPE();if(shape===k&&roll)return roll;shape=k;rec=false;return roll=(async()=>{try{const f=await reel(k);if(count)need+=FILM[f]-FILM[k];const b=await bytes(f+'.mp4',{count,type:'video/mp4'});if(shape!==k)return;file=f;if(vid.src)URL.revokeObjectURL(vid.src);vid.src=URL.createObjectURL(b);await new Promise((ok,no)=>{vid.onloadeddata=ok;vid.onerror=()=>no(Error('film'));setTimeout(()=>no(Error('film too slow')),12000);vid.load()});
  rec=true}catch(e){console.warn(e);rec=false;if(shape===k)shape=''}})()}
const FIRST=!reduced&&!location.hash.slice(1)&&!/[?&]live/.test(location.search)&&!(()=>{try{return sessionStorage.getItem('summits-view')}catch(e){return 0}})();if(FIRST){need=BASE+FILM[SHAPE()];record(true)}
// The first choice, before the opening film: with or without sound. Browsers only allow sound after a click, so this click starts both, and the sound is there from the first image.
// It can be made while the page is still loading: the film then starts by itself as soon as it is ready.
const ld=$('load'),GATE=!reduced&&!location.hash.slice(1)&&!(()=>{try{return sessionStorage.getItem('summits-view')}catch(e){return 0}})();let ear=null,gated=GATE,choose;const chosen=new Promise(f=>choose=f);
const behind=b=>{for(const e of document.body.children)if(e!==ld&&e.tagName!=='SCRIPT')e.inert=b},ungate=()=>{gated=false;$('gate').hidden=true;behind(false)};
if(GATE){behind(true);$('gate').hidden=false;const pick=b=>{if(!gated||ld.classList.contains('set'))return;ld.classList.add('set');$(b?'g1':'g0').classList.add('mine');$('g1').disabled=$('g0').disabled=true;$('gn').textContent='Starting in a moment';
  if(b)try{ear=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});ear.resume().catch(()=>{})}catch(e){console.warn(e)}choose(b)};$('g1').onclick=()=>pick(true);$('g0').onclick=()=>pick(false);
  addEventListener('keydown',e=>{if(!gated)return;if(e.key==='Enter'&&!ld.contains(e.target)){e.preventDefault();pick(true)}e.stopImmediatePropagation()},true)}
function heard(n){got+=n;goal=Math.max(goal,.86*clamp(got/need));if(goal-aimed>.04)fill(goal)}
async function bytes(u,o={}){if(!t0)t0=performance.now();const h=kept.get(u);if(h){kept.delete(u);const b=await h;if(b)return new Blob([b],{type:o.type||''})}const q=await fetch(u);if(!q.ok)throw Error(u+' '+q.status);const rd=q.body.getReader(),ps=[];for(;;){const{done,value}=await rd.read();if(done)break;ps.push(value);if(o.count)heard(value.length)}return new Blob(ps,{type:o.type||''})}
const img=async(u,count)=>createImageBitmap(await bytes(u,{count,type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
let wk=null,wn=0;const wq=new Map(),here=async(gz,half)=>(await import('./relief.js')).decode(gz,half);
try{wk=new Worker('relief.js',{type:'module'});wk.onmessage=e=>{const q=wq.get(e.data.id);wq.delete(e.data.id);if(e.data.err)here(q.gz,q.half).then(q.ok,q.no);else q.ok(e.data.r)};wk.onerror=()=>{wk=null;for(const q of wq.values())here(q.gz,q.half).then(q.ok,q.no);wq.clear()}}catch(e){wk=null}
const unpack=(gz,half)=>wk?new Promise((ok,no)=>{const id=wn++;wq.set(id,{gz,half,ok,no});wk.postMessage({id,gz,half})}):here(gz,half);
const dir=k=>k+(LITE&&k&&!PIECES.includes(k)?'/s/':'/'),load=async(k,half,count)=>{const g=bytes(k+'relief.json',{count}).then(async b=>unpack(await b.arrayBuffer(),half));return Promise.all([g,...['ground','snow','sky'].map(f=>img(k+f+'.webp',count))])};
function tex(im,o){const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=!!o.mips;t.minFilter=o.mips?T.LinearMipmapLinearFilter:T.NearestFilter;t.magFilter=o.mips?T.LinearFilter:T.NearestFilter;t.needsUpdate=true;return t}

/* ---------- light and air, shared by sky and ground ---------- */
const AIR=`
uniform vec3 uSun,uSunC,uSkyA; uniform float uNight;
const vec3 bR=vec3(.0036,.0084,.0200); const float bM=.0030;
float ph(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*k*sqrt(k));}
// optical path of an exponential atmosphere between two heights (km above sea level)
float path(float h0,float h1,float s,float H){float d=abs(h1-h0)/H;return s*exp(-min(h0,h1)/H)*(d<.001?1.:(1.-exp(-d))/d);}
vec3 airlight(vec3 v,vec3 tau,float tm,out vec3 tr){
  float c=dot(v,uSun); vec3 t=tau+tm; tr=exp(-t);
  float low=1.-smoothstep(.0,.30,uSun.y); vec3 warm=uSunC*mix(vec3(1.),vec3(1.12,.74,.92),low); vec3 mul=uSkyA*vec3(.10,.10,.12);
  vec3 high=vec3(dot(uSunC,vec3(.45,.4,.15)))*vec3(.62,.80,1.25); float up=.22+.62*smoothstep(-.02,.42,v.y);
  vec3 rs=tau*(.0597*(1.+c*c))*mix(warm,high,up*low); vec3 ms=tm*(ph(c,.72)*.55+.035)*warm;
  return ((rs+ms)/max(t,vec3(1e-5))*9.+mul)*(1.-tr);
}
vec3 sky(vec3 v,float h){
  float e=max(v.y,0.); float m=1./(e+.15*pow(e*57.3+3.885,-1.253));
  vec3 tau=bR*8.*exp(-h/8.)*m; float tm=bM*1.4*exp(-max(h-3.,0.)/1.4)*min(m,18.);
  vec3 tr; vec3 c=airlight(v,tau,tm,tr);
  c+=vec3(.0012,.0018,.004)*uNight; return c;
}
// what lies beyond the mapped relief: hazy dark plains, then the thin blue edge of the air, seen from high up
vec3 earth(vec3 v,float h0){vec3 a=sky(vec3(v.x,max(v.y,0.),v.z),h0);float up=smoothstep(14.,34.,h0);if(up<=0.||v.y>=0.)return a;
  float z=max(length(v.xz),.02),t=v.y/z,k=${CURV.toFixed(9)},q=t*t-4.*k*(h0-.4);vec3 tr;float hm=h0-t*t/(4.*k),s=300.*exp(-max(hm-.4,0.)/9.);vec3 c=airlight(v,bR*s,bM*min(s,30.)*.4,tr);
  if(q>0.){float l=(-t-sqrt(q))/(2.*k*z);vec3 g=airlight(v,bR*path(h0,.4,l,8.),bM*path(max(h0-3.,0.),0.,l,1.4),tr);c=mix(c,vec3(.0045,.0065,.010)*tr+g,smoothstep(0.,.0035,q));}
  return mix(a,c+vec3(.0012,.0018,.004)*uNight,up);}
vec3 tone(vec3 x){x*=.96;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}`;
const DEC=`float H(vec4 t){return (floor(t.r*255.+.5)*256.+floor(t.g*255.+.5))*.25;}`;
// full relief at 10.7 m: stored whole, beside the 21.5 m grid made from it
const HI=`uniform sampler2D uD2; float hi(ivec2 q){q=clamp(q,ivec2(0),ivec2(${CX*2-1},${CY*2-1}));return H(texelFetch(uD2,q,0));}`;
const VS=`precision highp float; precision highp sampler2D; uniform sampler2D uH; uniform vec2 uO,uN,uKm,uC,uR; uniform float uS,uHi; out vec2 vUv; out vec3 vW; out float vH; ${DEC} ${HI}
void main(){vec2 g=clamp(uO+position.xy*uS,vec2(0.),uN-1.); ivec2 q=ivec2(g*2.+.5); float h=(uHi>.5?hi(q):H(texelFetch(uH,ivec2(g+.5),0)))/1000.-position.z*uS*.004*uKm.x/44.;
 vUv=uHi>.5?(vec2(q)+.5)/(uN*2.):(g+.5)/uN; vec2 l=(vUv-.5)*uKm; vec3 p=vec3(l.x*uR.x-l.y*uR.y+uC.x,h,l.x*uR.y+l.y*uR.x+uC.y); vH=h; vec2 d=p.xz-cameraPosition.xz; p.y-=dot(d,d)*${CURV.toFixed(9)}; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS=`precision highp float; uniform sampler2D uG,uNm,uSh,uRk,uSw,uFl,uSn; uniform float uRing,uLow; uniform vec2 uR; uniform vec4 uK[4]; uniform float uKo[4]; uniform vec4 uP[4],uF[6]; uniform float uFg[6],uPo[4],uKp[4],uSelf,uPr; uniform sampler2D uLit,uB; uniform vec3 uDawn; in vec2 vUv; in vec3 vW; in float vH; out vec4 o; ${AIR}
// rock grain comes from one tileable texture (value and slope), read at two scales; its mipmaps fade it with distance
const mat2 M2=mat2(.848,.530,-.530,.848);
vec4 rk(vec2 p,float f){vec4 a=texture(uRk,p/560.)-.5;if(f>0.){vec4 b=texture(uRk,M2*p/118.+.37)-.5;a=vec4(a.x+b.x*.75*f,a.yz+f*.9*(b.yz*M2),a.w+.6*f*b.w);}return a;}
// how much dawn a point receives: around each summit, once its first ascent has come
vec2 dawn(){if(vH<3.6)return vec2(0.);vec2 q=(vW.xz-vec2(${X0-BW/2},${Z0-BH/2}))/.14-.5,f=fract(q);ivec2 i=ivec2(floor(q));vec2 o=vec2(0.);if(q.x<0.||q.y<0.||q.x>6142.||q.y>1406.)return o;
 for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1);vec4 t=texelFetch(uLit,i+d,0);int gi=int(t.g*255.+.5);if(gi<2)continue;vec2 b=texelFetch(uB,ivec2(int(t.r*255.+.5)+256*(gi&1),0),0).rb*2.;float h=t.b*255.*.036;
  o+=(d.x>0?f.x:1.-f.x)*(d.y>0?f.y:1.-f.y)*(float(gi>>1)/127.)*b*smoothstep(h-1.9,h-.25,vH);}return o;}
void main(){
 // two reliefs of the same place never swap at once: one dissolves into the other
 float dz=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(uSelf<1.&&dz>=uSelf)discard;
 if(uRing>1.5){vec2 d=abs(vW.xz-vec2(${X0}.,${Z0}.));if(d.x<${BW/2-1.5}&&d.y<${BH/2-1.5})discard;for(int i=0;i<4;i++){vec2 e=abs(vW.xz-uP[i].xy);if(uPo[i]>dz&&e.x<uP[i].z-1.5&&e.y<uP[i].w-1.5)discard;}}
 if(uRing>.5||uPr>1.5)for(int i=0;i<4;i++){if(uRing<.5&&uKp[i]+1.5>uPr)continue;vec2 d=vW.xz-uK[i].xy;vec2 l=vec2(d.x*uK[i].z+d.y*uK[i].w,-d.x*uK[i].w+d.y*uK[i].z);if(uKo[i]>dz&&abs(l.x)<${CW/2-.12}&&abs(l.y)<${CH/2-.12})discard;}
 vec2 g=texture(uNm,vUv).xy,sv; vec4 sw=texture(uSh,vUv),gt=texture(uG,vUv); sv=sw.rg; vec3 N=normalize(vec3(-g.x*uR.x+g.y*uR.y,1.,-g.x*uR.y-g.y*uR.x)); float svf=sv.y;
 vec3 a=pow(gt.rgb,vec3(2.2)); float l=dot(a,vec3(.3,.5,.2)),sl=length(g);
 vec3 V=vW-cameraPosition; float s=length(V); V/=s;
 float near=uRing>.5?0.:1.-smoothstep(8.,26.,s); float cov=texture(uSn,vUv).r;if(uRing>1.5&&vW.x<-700.)for(int i=0;i<4;i++){vec2 e=abs(vW.xz-uP[i].xy)-uP[i].zw;cov*=mix(1.,smoothstep(4.3,5.5,vH),uPo[i]*(1.-smoothstep(20.,150.,max(e.x,e.y))));}float cov_=cov, snow=cov; // share of snow and ice, from seven Novembers
 float hol=uRing>.5?0.:gt.a*2.-1.; // hollow or rib
 l=dot(a,vec3(.3,.5,.2)); float grey=mix(.25,.75,smoothstep(.8,1.5,sl)),mao=1.; vec3 rock=mix(a,l*vec3(1.05,1.,.93),grey)*.54, ice=vec3(.665,.675,.69)*(1.-.16*max(hol,-.2)-.10*smoothstep(1.,2.2,sl));
 if(near>.01){ // finer than the measured relief and the 10 m imagery: synthetic materials, faded out with distance
  vec3 q=vec3(vW.x,vH,vW.z)*1000.,w=pow(abs(N),vec3(3.)); w=max(w/(w.x+w.y+w.z)-(uLow>.5?.27:.16),0.); w/=w.x+w.y+w.z;
  float ff=1.-smoothstep(4.,9.,s),cliff=1.-w.y,cb=texture(uSn,vUv,1.8).r,part=4.*cb*(1.-cb),dev=clamp(sl-sw.b*4.,-.8,.8); vec4 n=vec4(0.),r; vec3 e=vec3(0.),es=e; float hs=0.,mk=1.,fm=smoothstep(.35,.75,cliff)*(.35+1.1*smoothstep(-.15,.3,hol));
  if(cov<.985||cb<.985){ // rock: beds stay level on the walls
   if(w.y>0.){r=rk(q.xz,ff);n+=w.y*r;e+=w.y*vec3(r.y,0.,r.z);}
   if(w.x>0.){r=rk(q.zy,ff);n+=w.x*r;e+=w.x*vec3(0.,r.z,r.y);}
   if(w.z>0.){r=rk(q.xy+99.,ff);n+=w.z*r;e+=w.z*vec3(r.y,r.z,0.);}}
  if(cov>.015||cb>.015){ // snow: wind ripples on the gentle slopes, flutes running down the steep ones
   if(w.y>0.){vec4 k=texture(uSw,M2*q.xz/900.)-.5;mk=smoothstep(-.10,.16,k.x);es+=w.y*.38*vec3(k.y,0.,k.z);hs+=w.y*k.x;if(ff>0.){k=texture(uSw,q.zx/150.)-.5;es+=w.y*ff*.30*mk*vec3(k.z,0.,k.y);hs+=w.y*ff*.4*k.x;}}
   if(w.x>0.){r=texture(uFl,q.zy*vec2(1.,.45)/610.)-.5;es+=w.x*vec3(0.,r.z*.4,r.y)*1.25*fm;hs+=w.x*r.x;}
   if(w.z>0.){r=texture(uFl,q.xy*vec2(1.,.45)/610.+.3)-.5;es+=w.z*vec3(r.y,r.z*.4,0.)*1.25*fm;hs+=w.z*r.x;}}
  // the map gives how much of each 10 m cell is white; inside a partly white cell, ledges and cracks only decide where
  float k=.13+.22*(1.-ff); float sn=smoothstep(.5-k,.5+k,mix(cov,cb,.4)+part*(-n.x*1.5+e.y*.8*cliff-dev*.42+hol*.20)); sn=max(sn,.26*smoothstep(.14,.46,e.y*cliff+n.x*.5)*smoothstep(.0,.35,cb+.18*ff)*(.4+.6*ff)); snow=mix(cov,sn,near);
  rock*=mix(vec3(1.),(1.+n.x*1.9)*mix(vec3(.86,.94,1.05),vec3(1.05,1.,.90),smoothstep(-.25,.25,n.w)),near);
  float hard=smoothstep(.9,1.9,sl)*smoothstep(.05,-.25,hs); ice=mix(ice,mix(ice*(1.+hs*.16),vec3(.40,.50,.60),hard*.45),near);
  mao=1.-near*mix(clamp(-n.x*.9,0.,.45),clamp(-hs*.5,0.,.25),snow);
  e=mix(e*mix(.75,1.15,cliff),es*mix(.42,.62,cliff),snow); e-=N*dot(e,N); N=normalize(N-e*near); }
 a=min(mix(rock,ice,snow),vec3(.90)); svf*=mao;
 svf*=1.-.48*hol; float nl=dot(N,uSun), vis=sv.x;
 float wrap=mix(max(nl,0.),max((nl+.10)/1.10,0.),snow);
 vec3 dir=uSunC*wrap*vis;
 vec3 amb=uSkyA*svf*(.62+.38*N.y)+uSunC*max(uSun.y,0.)*.12*(1.-svf*.75)*(.25+.65*l);  // sky, plus light returned by the slopes around
 float hv=max(dot(N,normalize(uSun-V)),0.); vec3 spec=uSunC*vis*snow*pow(hv,28.)*.10*step(0.,nl);
 vec3 c=a*(dir+amb)+spec;
 vec2 dd=dawn(); float dw=dd.x,ud=1.-uNight; vec3 c0=c;
 if(dd.y>.003){c+=uNight*(a*.82+.05)*vec3(.16,.50,1.45)*dd.y*(.30+.95*max((dot(N,uDawn)+.35)/1.35,0.))*(.55+.45*svf); c=mix(c,c0*vec3(.13,.21,.40)+a*vec3(.0,.008,.030),ud*smoothstep(0.,.50,dd.y)*.92);}
 float be=0.;for(int i=0;i<6;i++){vec2 d=vW.xz-uF[i].xy;be+=uFg[i]*pow(clamp(1.-length(d)/(1.6*uF[i].w),0.,1.),1.2)*smoothstep(uF[i].z-1.9,uF[i].z-.25,vH);}
 if(be>.003){float f=max((dot(N,uDawn)+.25)/1.25,0.);c=mix(c,c0*vec3(1.20,.88,.42)+(a*.8+.06)*vec3(.50,.32,.07)*(.35+.65*f),clamp(be*.9,0.,.85));}
 if(dw>.003){float f=max((dot(N,uDawn)+.25)/1.25,0.);vec3 warm=mix(vec3(1.55,.62,.30),vec3(1.9,1.15,.66),clamp(dw-.75,0.,1.));c+=uNight*(a*.82+.05)*warm*dw*(.20+1.05*f)*(.55+.45*svf);
  c=mix(c,c0*mix(vec3(1.20,.88,.42),vec3(1.50,1.22,.68),clamp(dw-.75,0.,1.))+(a*.8+.06)*vec3(.50,.32,.07)*(.35+.65*f),ud*clamp(dw*.95,0.,.93));}
 float h0=cameraPosition.y; vec3 tau=bR*path(h0,vH,s,8.); float tm=bM*path(max(h0-3.,0.),max(vH-3.,0.),s,1.4); vec3 tr; vec3 air=airlight(V,tau,tm,tr);
 c=c*tr+air;
 if(uRing>1.5){vec2 e=min(vUv,1.-vUv)*vec2(2560.,1760.);float k=smoothstep(0.,260.,min(e.x,e.y)); if(k<1.)c=mix(earth(V,h0),c,k);}
 o=vec4(tone(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
const SKYF=`precision highp float; in vec3 vD; out vec4 o; ${AIR} float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 v=normalize(vD); vec3 c=earth(v,cameraPosition.y); float d=dot(v,uSun);
 c+=uSunC*(smoothstep(.99994,.99998,d)*30.+pow(max(d,0.),900.)*.5)*step(-.01,v.y);
 vec3 p=v*190.,i=floor(p);float r=hs(i);if(r>.988&&v.y>0.){float s=length(fract(p)-.5);c+=vec3(.9,.92,1.)*smoothstep(.3,0.,s)*(r-.988)*60.*uNight*smoothstep(0.,.2,v.y);}
 o=vec4(tone(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;


const start=async()=>{
const J=u=>fetch(u).then(r=>r.json());
const mod=import('./three.module.min.js'),basics=Promise.all([load('',false,true),load('wide/',false,true),img('lit.webp',true),J('peaks.json'),J('cores.json'),J('years.json'),J('alt.json'),J('patches.json'),J('beyond.json')]);
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),asked=()=>{try{return decodeURIComponent(location.hash.slice(1)).toLowerCase()}catch(e){return''}}; // #jannu-east opens on that summit
// the detailed massif the visitor sees first: those of the film, or the one around the summit named in the address
let ORD=SHOW;const order=basics.then(b=>{const p=asked()&&b[3].find(p=>slug(p[0])===asked());if(p){const d=k=>Math.hypot(p[2]-b[4][k][0],p[3]-b[4][k][1]);ORD=['kan','ann','eve'].sort((a,c)=>d(a)-d(c))}const o=asked()&&b[8].find(p=>slug(p[0])===asked());if(o){const g=Object.keys(b[7]).sort((a,c)=>Math.hypot(o[2]-b[7][a][2],o[3]-b[7][a][3])-Math.hypot(o[2]-b[7][c][2],o[3]-b[7][c][3]))[0];ORD=Math.hypot(o[2]-b[4].k2[0],o[3]-b[4].k2[1])<30?['k2','kar']:[g]}if(p||o){ORD=ORD.slice(0,o?2:1);need=BASE+MASS/4}return ORD});
const [[bh,bg,bs,bv],[wh,wg,ws,wv],li,PK,CO,YS,ALT,PA,BN]=await basics;T=await mod;await order;
const SEC=new Set(ALT.sec),UNC=new Set(ALT.unc),GONE=new Set(ALT.gone); // secondary tops, uncertain positions, a duplicate that is not shown
// beyond Nepal: 75 summits that the archive does not follow. One light for the first ascent, never added to the counts of the archive
const N0=PK.length,ODD=new Set(),out=i=>i>=N0;for(const[n,h,x,z,y,t,c,where,range]of BN){const i=PK.length;PK.push([n,h,x,z,y,c===1?t:null,c===1?1:0,'Beyond Nepal: first ascents only.',1,c===2?'First ascent disputed':c?'First climbed in '+Math.floor(t):'No known ascent',range,where]);YS.push(t&&c===1?[Math.floor(t),1]:[]);if(c===2)ODD.add(i)}
const OTHER={K2:'Chogori, Qogir, Godwin-Austen','Nanga Parbat':'Diamer','Gasherbrum I':'Hidden Peak','Broad Peak':'Faichan Kangri',Shishapangma:'Xixabangma, Gosainthan','Baintha Brakk':'The Ogre',Masherbrum:'K1','Gurla Mandhata':'Naimona’nyi',Jomolhari:'Chomolhari',Chogolisa:'Bride Peak','Gangkhar Puensum':'Kangkar Punzum'};PK.forEach((p,i)=>{if(out(i)&&OTHER[p[0]])ALT.names[i]=OTHER[p[0]]});
const cap1=x=>x[0].toUpperCase()+x.slice(1),MOTHER={'Yalung Kang West':'Yalung Kang','Kangchenjunga North':'Kangchenjunga','Api West':'Api','Kanjiroba North':'Kanjiroba','Chumbu North':'Chumbu','Chaw East':'Chaw Peak','Kanti Himal East':'Kanti Himal','Nampa South':'Nampa','Mera South':'Mera','Yangra Kangri South':'Yangra Kangri (Ganesh I)'},topOf=i=>'secondary top'+(MOTHER[PK[i][0]]?' of '+MOTHER[PK[i][0]]:''); // the higher peak, only where the archive or the name says it
const ring=i=>!PK[i][6]&&!GONE.has(i)&&!ODD.has(i);
await new Promise(r=>setTimeout(r,30));
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'}); R.outputColorSpace=T.LinearSRGBColorSpace; R.autoClear=false; const gl=R.getContext();
let dpr=Math.min(devicePixelRatio||1,low?(small?1.25:1):small?1.5:2);const dmax=dpr;if(low)dpr*=.85;const GW=LITE?2048:4096,GH=LITE?1908:3816;
// a phone may take the 3D memory back while the page is in the background: the page then reloads, and returns to the same view
const KEEP='summits-view',back=(()=>{try{const v=JSON.parse(sessionStorage.getItem(KEEP));sessionStorage.removeItem(KEEP);return v&&Date.now()-v.at<36e5?v:null}catch(e){return null}})();
$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();stop=true;const again=()=>{const n=back&&performance.now()<60000?(back.n||0)+1:0;if(n>1){const m=document.createElement('p');m.id='lost';m.setAttribute('role','alert');m.textContent='The 3D view was stopped by this device. Reload the page to try again.';document.body.append(m);return}
  try{sessionStorage.setItem(KEEP,JSON.stringify({at:Date.now(),n,free,sec,playing,G:{...G},tmode,dark,CL}))}catch(e){}location.reload()};if(document.hidden)document.addEventListener('visibilitychange',again,{once:true});else again()});
const F32=!!gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_half_float_linear');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.05,3200), an=Math.min(low?2:8,R.capabilities.getMaxAnisotropy());
// one still light for the whole film: the relief is lit and shadowed once
const moon=new T.Vector3(-.42,.62,.66).normalize();
const SU={uSun:{value:moon},uSunC:{value:new T.Color().setRGB(1.02,.92,.74)},uSkyA:{value:new T.Color().setRGB(.082,.125,.225)},uNight:{value:0}};
const litT=tex(li,{}),glow=new Uint8Array(4096),glowT=new T.DataTexture(glow,1024,1,T.RGBAFormat);glowT.needsUpdate=true;
const KU={uK:{value:[0,1,2,3].map(()=>new T.Vector4())},uKo:{value:[0,0,0,0]},uKp:{value:[0,0,0,0]},uPo:{value:[0,0,0,0]},uP:{value:[0,1,2,3].map(()=>new T.Vector4(1e6,0,1,1))},uF:{value:[...Array(6)].map(()=>new T.Vector4(1e6,0,9,1))},uFg:{value:[0,0,0,0,0,0]},uLit:{value:litT},uB:{value:glowT},uDawn:{value:new T.Vector3(.50,.42,.76).normalize()}};
/* full-screen passes: slopes once, shadows whenever the sun moves */
const qs=new T.Scene(),qc=new T.Camera(),qm=new T.Mesh(new T.PlaneGeometry(2,2)); qm.frustumCulled=false; qs.add(qm);
const QV='out vec2 u; void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const qmat=(f,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QV,fragmentShader:'precision highp float; precision highp sampler2D; in vec2 u; out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
function pass(m,rt){qm.material=m;R.setRenderTarget(rt);R.render(qs,qc);R.setRenderTarget(null)}
/* materials for the close views, drawn once on the graphics card, nothing to download: rock (beds, blocks, cracks), wind-packed snow, fluted ice */
const MTT=n=>{const r=new T.WebGLRenderTarget(n,n,{depthBuffer:false,generateMipmaps:true,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});r.texture.anisotropy=low?2:8;return r};
const RKT=MTT(low?512:1024),SWT=MTT(512),FLT=MTT(512);
{const N=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float pn(vec2 x,vec2 m){x*=m;vec2 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(mod(i,m)),h2(mod(i+vec2(1,0),m)),f.x),mix(h2(mod(i+vec2(0,1),m)),h2(mod(i+vec2(1,1),m)),f.x),f.y);}
 float fb(vec2 x,vec2 m){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*pn(x+.137*float(i),m);a*=.5;m*=2.;}return s;}
 vec3 wo(vec2 x,vec2 m){x*=m;vec2 i=floor(x),f=x-i;float a=9.,b=9.,id=0.;for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){vec2 g=vec2(k,j),c=mod(i+g,m),r=g+.15+.7*vec2(h2(c),h2(c+71.))-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h2(c+19.);}else b=min(b,d);}return vec3(sqrt(a),sqrt(b)-sqrt(a),id);}
 `;
 const mk=(rt,H,k)=>{const n=rt.width,a=new T.WebGLRenderTarget(n,n,{depthBuffer:false,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  pass(qmat(N+H,{}),a);pass(qmat(`uniform sampler2D uZ;void main(){ivec2 p=ivec2(gl_FragCoord.xy);int n=${n};vec4 c=texelFetch(uZ,p,0);
   vec2 g=vec2(texelFetch(uZ,ivec2((p.x+1)%n,p.y),0).r-texelFetch(uZ,ivec2((p.x+n-1)%n,p.y),0).r,texelFetch(uZ,ivec2(p.x,(p.y+1)%n),0).r-texelFetch(uZ,ivec2(p.x,(p.y+n-1)%n),0).r)*float(n)*${k};o=vec4(c.r,clamp(g*.5+.5,0.,1.),c.g);}`,{uZ:{value:a.texture}}),rt);a.dispose()};
 mk(RKT,`void main(){vec2 w=vec2(fb(u,vec2(3)),fb(u+.4,vec2(3)))-.5;vec2 v=u+w*.10;
  float y=v.y*11.+(fb(u+.7,vec2(2,3))-.5)*1.6,b=floor(y),f=y-b,r=h2(vec2(mod(b,11.),3.));float bed=r*.5+smoothstep(.0,.18,f)*.24-smoothstep(.72,1.,f)*.20;
  vec3 A=wo(v+w*.05,vec2(7,5)),B=wo(v*1.+.31,vec2(23,15)),D=wo(u+w*.03,vec2(61,43));
  float g1=1.-abs(2.*pn(u+w*vec2(.10,.03),vec2(9,3))-1.),g2=1.-abs(2.*pn(u+w*.05+.3,vec2(23,8))-1.),g3=1.-abs(2.*pn(u+w*.04+.6,vec2(53,24))-1.);
  float z=bed*.26+(1.-g1*g1)*.30+(1.-g2*g2)*.24+(1.-g3*g3)*.15+B.z*.15+D.z*.12+(fb(u+w*.1,vec2(5))-.5)*.55-.07*(1.-smoothstep(0.,.10,B.y));
  o=vec4(z-.12,fb(u+w*.3,vec2(4,7))*.75+.3*r,0.,1.);}`,'.035');
 mk(SWT,`void main(){vec2 v=u+vec2(0.,(fb(u,vec2(3))-.5)*.16);float a=fb(v,vec2(5,17)),b=fb(v+.3,vec2(14,52)),r=1.-abs(2.*a-1.);float z=.45*r+.33*b+.45*fb(u,vec2(3));o=vec4(z,b,0.,1.);}`,'.05');
 mk(FLT,`void main(){vec2 v=u+vec2((fb(u,vec2(3,2))-.5)*.10,0.);float a=pn(v,vec2(13,2)),b=pn(v+.4,vec2(29,3)),c=pn(v+.2,vec2(71,6));float z=(1.-abs(2.*a-1.))*.55+(1.-abs(2.*b-1.))*.30+c*.12;o=vec4(z,b,0.,1.);}`,'.045');}
const rg=(d,w,h)=>{const t=new T.DataTexture(d,w,h,T.RGFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t};
function field(hi,gi,nx,ny,w,h,cx,cz,ring,vi,si,rc=1,rs=0){const di=!!hi.half,VT=tex(vi,{mips:true});VT.format=T.RedFormat;
  let S=null;if(si){S=tex(si,{mips:true});S.format=T.RedFormat;S.anisotropy=an}
  const uH={value:rg(hi.half||hi.full,nx,ny)};let G=tex(gi,{mips:true});G.anisotropy=an;
  const px=w*1000/nx,fx=di?2:1,mx=nx*fx,my=ny*fx,uD2={value:di?rg(hi.full,nx*2,ny*2):null};
  const pre=[],up=(...L)=>{for(const t of L)if(t)pre.push(()=>{R.initTexture(t);const m=t.image;if(m&&m.close)m.close();else if(m&&m.data)t.image={width:m.width,height:m.height,data:null}})};up(uH.value,uD2.value,G,S,VT);
  const nt=new T.WebGLRenderTarget(mx,my,{type:T.HalfFloatType,format:F32?T.RGFormat:T.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}); nt.texture.anisotropy=an;const rt=[nt];
  pre.push(()=>pass(qmat(`uniform sampler2D uH;${DEC} ${di?HI:''} float a(ivec2 p){return H(texelFetch(uH,clamp(p,ivec2(0),ivec2(${nx-1},${ny-1})),0));}
   void main(){ivec2 p=ivec2(gl_FragCoord.xy);const ivec2 X=ivec2(1,0),Y=ivec2(0,1);
   ${fx===2?'#define F hi':'#define F a'}
   o=vec4(vec2(F(p+X)-F(p-X),F(p+Y)-F(p-Y))/${(2*px/fx).toFixed(4)},0.,1.);}`,{uH,uD2}),nt));
  if(!ring){const g2=new T.WebGLRenderTarget(GW,GH,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}); // colour, with the hollow-or-rib measure beside it
    const G0=G;pre.push(()=>{pass(qmat(`uniform sampler2D uG,uN;vec2 s(vec2 d){return texture(uN,(gl_FragCoord.xy+d)/vec2(${GW}.,${GH}.)).xy;} void main(){float c=(s(vec2(1.3,0.)).x-s(vec2(-1.3,0.)).x+s(vec2(0.,1.3)).y-s(vec2(0.,-1.3)).y)*.5;o=vec4(texture(uG,gl_FragCoord.xy/vec2(${GW}.,${GH}.)).rgb,clamp(c,-1.,1.)*.5+.5);}`,{uG:{value:G0},uN:{value:nt.texture}}),g2);G0.dispose()});G=g2.texture;rt.push(g2);G.anisotropy=an}
  if(!ring){G.anisotropy=an}
  const o={type:F32?T.FloatType:T.HalfFloatType,format:F32?T.RedFormat:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false};
  const hx=nx/2,hy=ny/2,ha=new T.WebGLRenderTarget(nx,ny,o),hl=new T.WebGLRenderTarget(hx,hy,o),A=new T.WebGLRenderTarget(hx,hy,o),B=new T.WebGLRenderTarget(hx,hy,o),V=new T.WebGLRenderTarget(nx,ny,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}); V.texture.anisotropy=an;rt.push(V);
  pre.push(()=>pass(qmat(`uniform sampler2D uH;${DEC} void main(){o=vec4(H(texelFetch(uH,ivec2(gl_FragCoord.xy),0)));}`,{uH}),ha));
  const SM=`uniform sampler2D uA,uZ; uniform vec2 uD; uniform float uT; float f(ivec2 p){return (p.x<0||p.y<0||p.x>=${hx}||p.y>=${hy})?-1e4:texelFetch(uA,p,0).r;}
   float s(vec2 p){p-=.5;vec2 i=floor(p),k=p-i;ivec2 q=ivec2(i);return mix(mix(f(q),f(q+ivec2(1,0)),k.x),mix(f(q+ivec2(0,1)),f(q+ivec2(1,1)),k.x),k.y);}`;
  pre.push(()=>pass(qmat(`uniform sampler2D uZ;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;o=vec4(.25*(texelFetch(uZ,p,0).r+texelFetch(uZ,p+ivec2(1,0),0).r+texelFetch(uZ,p+ivec2(0,1),0).r+texelFetch(uZ,p+ivec2(1,1),0).r));}`,{uZ:{value:ha.texture}}),hl));
  const u1={uA:{value:null},uZ:{value:ha.texture},uD:{value:new T.Vector2()},uT:{value:0}};
  const m0=qmat(SM+'void main(){o=vec4(s(gl_FragCoord.xy+uD)-uT);}',u1), m1=qmat(SM+'void main(){float a=f(ivec2(gl_FragCoord.xy));o=vec4(max(a,s(gl_FragCoord.xy+uD)-uT));}',u1),
    m2=qmat(SM+`uniform sampler2D uSv,uN; void main(){vec2 q=gl_FragCoord.xy/vec2(${nx}.,${ny}.);float d=s(gl_FragCoord.xy*.5)-texelFetch(uZ,ivec2(gl_FragCoord.xy),0).r;o=vec4(1.-smoothstep(${ring?'-40.,40.':'-7.,7.'},d),texture(uSv,q).r*1.028,length(textureLod(uN,q,${fx===2?'3.2':'2.2'}).xy)*.25,1.);}`,{...u1,uSv:{value:VT},uN:{value:nt.texture}});
  const f={uH,V,rt,hi:di,jobs:[],shade(sx,sz,tan){const n=ring?7:9,p2=px*2;let a=A,b=B;f.jobs=[...pre.splice(0),()=>{u1.uA.value=hl.texture;u1.uD.value.set(sx,sz);u1.uT.value=p2*tan;pass(m0,A)}];
    for(let i=0;i<n;i++){const L=2**i,x=a,y=b;f.jobs.push(()=>{u1.uA.value=x.texture;u1.uD.value.set(sx*L,sz*L);u1.uT.value=p2*tan*L;pass(m1,y)});[a,b]=[b,a]}
    const z=a;f.jobs.push(()=>{u1.uA.value=z.texture;pass(m2,V);for(const t of[ha,hl,A,B])t.dispose()})},run(n){while(n-->0&&f.jobs.length)f.jobs.shift()()}};
  f.mat=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{...SU,uH,uD2,uHi:{value:0},uG:{value:G},uNm:{value:nt.texture},uSh:{value:V.texture},uRk:{value:RKT.texture},uSw:{value:SWT.texture},uFl:{value:FLT.texture},uSn:{value:S||G},uO:{value:new T.Vector2()},uS:{value:128},uN:{value:new T.Vector2(nx,ny)},uKm:{value:new T.Vector2(w,h)},uC:{value:new T.Vector2(cx,cz)},uR:{value:new T.Vector2(rc,rs)},uK:KU.uK,uKo:KU.uKo,uP:KU.uP,uF:KU.uF,uFg:KU.uFg,uPo:KU.uPo,uKp:KU.uKp,uLit:KU.uLit,uB:KU.uB,uDawn:KU.uDawn,uRing:{value:+ring},uSelf:{value:1},uPr:{value:1},uLow:{value:low?1:0}}});
  f.big=[];const k=w/nx,tile=(i,j,n)=>{const m=new T.Mesh(LOD[3],f.mat),o=new T.Vector2(i,j);m.frustumCulled=false;m.visible=false;m.onBeforeRender=()=>{const u=f.mat.uniforms;u.uO.value.copy(o);u.uS.value=n;u.uHi.value=m.geometry===FINE?1:0;f.mat.uniformsNeedUpdate=true};
    const lx=-w/2+(i+n/2)*k,lz=-h/2+(j+n/2)*k,x=cx+lx*rc-lz*rs,z=cz+lx*rs+lz*rc,r=n*k*.71;scene.add(m);return{m,x,z,r,s:new T.Sphere(new T.Vector3(x,5.5,z),Math.hypot(r,3.5))}};
  for(let j=0;j<ny-1;j+=512)for(let i=0;i<nx;i+=512){const B=tile(i,j,512);B.kids=[];for(let v=j;v<Math.min(j+512,ny-1);v+=128)for(let u=i;u<Math.min(i+512,nx);u+=128)B.kids.push(tile(u,v,128));f.big.push(B)}
  f.tiles=f.big.flatMap(B=>[B,...B.kids]);
  return f}
function grid(n){const v=[],ix=[],at=(i,j)=>j*(n+1)+i;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push(i/n,j/n,0);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);if((i+j)&1)ix.push(a,c,b,b,c,d);else ix.push(a,c,d,a,d,b)}
  const sk=f=>{const b=v.length/3;for(let k=0;k<=n;k++){const s=f(k);v.push(v[s*3],v[s*3+1],1)}for(let k=0;k<n;k++){const a=f(k),c=f(k+1);ix.push(a,b+k,c,c,b+k,b+k+1)}};sk(k=>at(k,0));sk(k=>at(k,n));sk(k=>at(0,k));sk(k=>at(n,k));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);return g}
const LOD=[128,64,32,16].map(grid),FINE=grid(256);

const shadow=f=>{const c=f.mat.uniforms.uR.value,h=Math.hypot(moon.x,moon.z),x=moon.x/h,z=moon.z/h;f.shade(x*c.x+z*c.y,-x*c.y+z*c.x,moon.y/h)};
const base=field(bh,bg,BX,BY,BW,BH,X0,Z0,true,bv,bs);shadow(base);base.run(99);
const wide=field(wh,wg,2048,1408,2560,1760,0,-60,2,wv,ws);shadow(wide);wide.run(99);
const cores=[],patches=[];
// a relief that is no longer needed gives its memory back
function drop(f){for(const t of f.tiles){scene.remove(t.m)}const u=f.mat.uniforms;for(const k of['uH','uD2','uG','uNm','uSh','uSn']){const t=u[k]&&u[k].value;if(t){if(t.image&&t.image.close)t.image.close();t.dispose()}}for(const t of f.rt)t.dispose();f.mat.dispose()}
function add(k,im){const i=[0,1,2,3].find(j=>!cores.some(f=>f.slot===j)),c=CO[k],f=field(im[0],im[1],CX,CY,CW,CH,c[0],c[1],false,im[3],im[2],c[2],c[3]);f.k=k;f.slot=i;shadow(f);f.mat.uniforms.uPr.value=c[4]+1;KU.uKp.value[i]=c[4];f.on=()=>KU.uK.value[i].set(...c.slice(0,4));f.set=a=>{f.a=a;KU.uKo.value[i]=a;f.mat.uniforms.uSelf.value=a};f.set(0);f.off=()=>{KU.uKo.value[i]=0};cores.push(f);return f}
// beyond the relief of Nepal, more pieces of the range at 140 m
function piece140(k,im){const i=[0,1,2,3].find(j=>!patches.some(f=>f.slot===j)),[nx,ny,x,z]=PA[k],w=nx*.14,h=ny*.14,f=field(im[0],im[1],nx,ny,w,h,x,z,true,im[3],im[2]);f.k=k;f.slot=i;shadow(f);f.on=()=>{KU.uP.value[i].set(x,z,w/2,h/2);dirty=true};f.jobs.push(()=>{f.cpu=copy(f,nx,ny,w,h,x,z,4,true)});f.set=a=>{f.a=a;KU.uPo.value[i]=a;f.mat.uniforms.uSelf.value=a};f.set(0);f.off=()=>{KU.uP.value[i].set(1e6,0,1,1);KU.uPo.value[i]=0};patches.push(f);return f}

/* a small copy of the relief on the processor side, for the camera and the labels */
function copy(f,nx,ny,w,h,cx,cz,n,later){let come=!later;const gx=nx/n,gy=ny/n,gr=new T.WebGLRenderTarget(gx,gy,{depthBuffer:false}),b=new Uint8Array(gx*gy*4);
  pass(qmat(`uniform sampler2D uH;${DEC} void main(){float m=0.;ivec2 p=ivec2(gl_FragCoord.xy)*${n};for(int j=0;j<${n};j++)for(int i=0;i<${n};i++)m=max(m,H(texelFetch(uH,min(p+ivec2(i,j),ivec2(${nx-1},${ny-1})),0)));o=vec4(floor(m/256.)/255.,mod(floor(m),256.)/255.,0.,1.);}`,{uH:f.uH}),gr);
  // later: read without making the picture wait for the graphics card; until then, the coarser relief around answers
  if(later)R.readRenderTargetPixelsAsync(gr,0,0,gx,gy,b).then(()=>{come=true;dirty=true},e=>console.warn(e)).then(()=>gr.dispose());else{R.readRenderTargetPixels(gr,0,0,gx,gy,b);gr.dispose()}
  return(x,z)=>{if(!come)return -1;const i=Math.floor(((x-cx)/w+.5)*gx),j=Math.floor(((z-cz)/h+.5)*gy);if(i<0||j<0||i>=gx||j>=gy)return -1;const k=(j*gx+i)*4;return(b[k]*256+b[k+1])/1000}}
const gBase=copy(base,BX,BY,BW,BH,X0,Z0,4),gWide=copy(wide,2048,1408,2560,1760,0,-60,2);
const ground=(x,z)=>{let v=gBase(x,z);if(v>=0)return v;for(const f of patches)if(f.cpu&&(v=f.cpu(x,z))>=0)return v;return Math.max(0,gWide(x,z))};

const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,depthTest:false,depthWrite:false,uniforms:SU,vertexShader:'out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*400.,1.);}',fragmentShader:SKYF}));dome.frustumCulled=false;dome.renderOrder=-1e3;scene.add(dome);

/* ---------- the story ---------- */
// Everest, K2, then every first ascent from 1909 to today, one dot per summit; the summits with no ascent; Machapuchare; the whole range
const P=n=>{const p=PK.find(p=>p[0]===n);return [p[2],p[4]/1000,p[3]]},M=P('Machhapuchhare'),END=50; // seconds
// two sides, each with its own years in "Through time": Nepal, and the ranges further west and east
const side=i=>out(i)&&Math.abs(PK[i][2])>430?1:0;
PK.forEach((p,i)=>p.i=i);
const ALPEN=.80,glare=n=>.30+1.70*(n/14727)**.36,level=PK.map((p,i)=>out(i)?p[6]?ALPEN:0:p[6]?glare(p[8]):0),TIER=h=>h>=8000?2:h>=7000?1:0; // in the free flight, the more climbs, the brighter
const climbed=PK.filter(p=>p[6]);
const REACH=PK.map((p,i)=>out(i)&&p[6]?Math.min(2.2+2.6*clamp((p[1]-5800)/2600),Math.max(.5,.8*Math.min(9,...PK.filter(q=>q[1]>p[1]).map(q=>Math.hypot(q[2]-p[2],q[3]-p[3]))))):0);
function nearest(){const L=[];for(let i=N0;i<PK.length;i++)if(PK[i][6]){const d=Math.hypot(PK[i][2]-eye[0],PK[i][3]-eye[2]);if(d<260)L.push([d,i])}L.sort((a,b)=>a[0]-b[0]);for(let k=0;k<6;k++){const e=L[k];if(e){const p=PK[e[1]];KU.uF.value[k].set(p[2],p[3],p[4]/1000,REACH[e[1]]);KU.uFg.value[k]=glow[e[1]*4]/127}else KU.uF.value[k].set(1e6,0,9,1)}}
const code=p=>p.i,pos=new Float32Array(climbed.length*3),cd=new Float32Array(climbed.length),bn=new Float32Array(climbed.length);climbed.forEach((p,i)=>{bn[i]=out(p.i)?1:0;pos.set([p[2],p[4]/1000+.05,p[3]],i*3);cd[i]=code(p)});
const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(pos,3));hg.setAttribute('cd',new T.BufferAttribute(cd,1));hg.setAttribute('bn',new T.BufferAttribute(bn,1));
const HM=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{uB:KU.uB,uNight:SU.uNight,uPx:{value:900},uAs:{value:1},uRm:{value:0}},
 vertexShader:`uniform sampler2D uB;uniform float uPx,uRm,uAs;in float cd,bn;out float vB,vP,vN;void main(){vec3 p=position;vec2 d=p.xz-cameraPosition.xz;p.y-=dot(d,d)*${CURV.toFixed(9)};float s=length(p-cameraPosition);float wide=smoothstep(25.,110.,cameraPosition.y);p+=normalize(cameraPosition-p)*mix(min(.9,s*.03),s*.2,wide);vec4 g=texelFetch(uB,ivec2(int(cd+.5),0),0);vB=g.r*2.;vP=g.a;vN=bn;vB*=smoothstep(3.,14.,s)*(1.-.75*smoothstep(60.,420.,s)*(1.-wide));float big=1.+uRm*2.*smoothstep(.75,2.,vB)+mix(.25,1.3,smoothstep(25.,90.,s))*vP;big*=mix(1.,.95+.21*vB*vB,wide*max(.4,uRm));vB*=1.+.7*wide;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=vB<.01?0.:uPx*clamp(2.6/s,.013+.011*wide*uAs,.16)*(.8+.35*vB)*big;}`,
 fragmentShader:`precision highp float;uniform float uNight;in float vB,vP,vN;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float g=pow(1.-r,3.)*.20+exp(-r*42.*(1.+3.*vP))*.55*(1.+.6*vP);float d=1.-uNight,m=min((pow(1.-r,3.)*.12+exp(-r*56.)*1.25)*vB,1.);o=mix(vec4(mix(vec3(1.,.72,.24),vec3(1.,.96,.78),exp(-r*46.))*m,m*.94),vec4(vec3(1.,.60,.33)*g*vB,0.),uNight);}`});
const halo=new T.Points(hg,HM);halo.frustumCulled=false;halo.renderOrder=5e3;scene.add(halo);
/* free flight only: a small cold glow for a summit with no recorded ascent, one chevron above 7,000 m, two above 8,000 m */
const mp=new Float32Array(PK.length*3),mi=new Float32Array(PK.length*3);PK.forEach((p,i)=>{mp.set([p[2],p[4]/1000+.05,p[3]],i*3);mi.set([i,GONE.has(i)?0:TIER(p[1]),ring(i)?1:0],i*3)});
const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));mg.setAttribute('mk',new T.BufferAttribute(mi,3));
const MM=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,uniforms:{uB:KU.uB,uS:{value:40},uRm:HM.uniforms.uRm,uMk:{value:new T.Vector2(1,1)}},
 vertexShader:`uniform sampler2D uB;uniform float uS,uRm;uniform vec2 uMk;in vec3 mk;out vec3 vK;out float vA;void main(){vec3 p=position;vec2 d=p.xz-cameraPosition.xz;p.y-=dot(d,d)*${CURV.toFixed(9)};float s=length(p-cameraPosition);p+=normalize(cameraPosition-p)*min(.9,s*.03);vA=uRm*mix(1.,.45,smoothstep(40.,260.,s)*uMk.x)*(mk.z>.5?uMk.y:uMk.x);float wide=smoothstep(60.,130.,cameraPosition.y);vK=vec3(mk.xy,mk.z);vK.x=texelFetch(uB,ivec2(int(mk.x+.5),0),0).g*(1.-wide);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=mk.y+mk.z<.5||uRm<.01||vA<.01?0.:uS*mix(1.,.72,smoothstep(40.,260.,s))*(1.-.35*wide);}`,
 fragmentShader:`precision highp float;uniform float uS;in vec3 vK;in float vA;out vec4 o;
float chev(vec2 q,float y){float w=2.6/uS;return (1.-smoothstep(w*.5,w*1.3,abs(q.y-y+abs(q.x)*.62)))*(1.-smoothstep(.20,.24,abs(q.x)));}
void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float a=0.;vec3 c=vec3(1.,.93,.84);float w=2.6/uS;
 if(vK.y>.5)a=chev(q,.60)*vK.x;if(vK.y>1.5)a=max(a,chev(q,.84)*vK.x);
 if(vK.z>.5){c=vec3(.56,.78,1.);float r=length(q),k=1.-smoothstep(.07,.07+w*1.8,r);c=mix(vec3(.10,.35,.84),vec3(.30,.57,.96),k);a=max(a,max(k*.95,.62*exp(-r*r*18.)));}
 o=vec4(c,a*vA);if(o.a<.01)discard;}`});
const marks=new T.Points(mg,MM);marks.frustumCulled=false;marks.renderOrder=6e3;scene.add(marks);

const eye=[0,8,0]; let yaw=0,pit=0,oy=0,op=0,free=false,sec=0,playing=!reduced,dirty=true;
const look=(e,t)=>{const x=t[0]-e[0],y=t[1]-e[1],z=t[2]-e[2];return[Math.atan2(x,-z),Math.atan2(y-(x*x+z*z)*CURV,Math.hypot(x,z))]};
/* ---------- the opening film ---------- */
// Everything here is a function of the second t, so that the slider can go anywhere.
const film=(()=>{
const B1=2.2,TK=5.4,B2=6,TC=9.4,ALL=24.6,TD=25,TE=27.6,TM=32.6,TX=39.4; // light on Everest; cut to K2; its light; cut to the range; all lit; the busiest decade; the summits with no ascent; Machapuchare; away
const INK='#f4f1ea',DIM='#aeb9cb',GOLD='#ffd28a',BLUE='#8fc6ff',S=(a,b,t)=>ss(clamp((t-a)/(b-a))),soft=x=>1-Math.pow(1-clamp(x),3),span=(a,b,t,i=.3,o=.3)=>S(a,a+i,t)*(1-S(b-o,b,t));
const ix=n=>PK.findIndex(p=>p[0]===n),E=P('Everest'),K=P('K2'),iE=ix('Everest'),iK=ix('K2'),iM=ix('Machhapuchhare');
const own=[...Array(N0).keys()].filter(i=>!GONE.has(i)),lit=own.filter(i=>PK[i][6]),cold=own.filter(i=>!PK[i][6]),fy=i=>PK[i][5]||2026.9;
// the years over the range: slower at the start, and around 1953
const YT=[[TC,1909.2],[10.3,1909.2],[10.6,1909.7],[11.9,1949.9],[13.5,1953.6],[15.8,1965.5],[16.7,1969],[20.6,2010],[23.2,2020],[ALL,2026.95],[99,2026.95]];
const yearAt=t=>{if(t<TC)return 1909.2;let i=1;while(t>YT[i][0])i++;const a=YT[i-1],b=YT[i];return mix(a[1],b[1],(t-a[0])/(b[0]-a[0]))};
const secOf=y=>{for(let i=1;i<YT.length;i++)if(y<=YT[i][1]&&YT[i][1]>YT[i-1][1]){const a=YT[i-1],b=YT[i];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return ALL};
const at=PK.map((p,i)=>i<N0&&p[6]&&!GONE.has(i)?secOf(fy(i)):Infinity),tK2=secOf(PK[iK][5]);

/* the camera */
const pull=(e0,k0,e1,k1)=>{ // from a close view to a far one, at an even pace on screen
  const po=(e,k)=>{const d=e.map((v,i)=>v-k[i]),D=Math.hypot(...d);return{k,l:Math.log(D),a:Math.atan2(d[0],d[2]),b:Math.asin(d[1]/D)}},A=po(e0,k0),B=po(e1,k1),n=200,I=[0];for(let i=1;i<=n;i++)I[i]=I[i-1]+Math.exp(mix(A.l,B.l,(i-.5)/n));
  return u=>{const x=clamp(u)*n,i=Math.min(n-1,Math.floor(x)),w=mix(I[i],I[i+1],x-i)/I[n],k=A.k.map((v,j)=>mix(v,B.k[j],w)),D=Math.exp(mix(A.l,B.l,u)),a=mix(A.a,B.a,u),b=mix(A.b,B.b,u);return[[k[0]+Math.sin(a)*Math.cos(b)*D,k[1]+Math.sin(b)*D,k[2]+Math.cos(a)*Math.cos(b)*D],k]}};
const near3=(p,a,b,u)=>a.map((v,i)=>(i===1?0:p[i])+mix(v,b[i],u)),mA=[-4.31,6.15,2.91],mB=[-3.26,6.3,2.64];
let rise,leave,W=1,H=1,tall=false;
function frame(){const r=rec?RATIO[shape]:W/H;tall=r<1;const g=tall?clamp(.8/r,1,1.7):1;
  rise=tall?pull([336+94*g,4+56*g,-10+106*g],[336,4,-10],[-2+432*g,4+659*g,-123+696*g],[-2,4,-123]):pull([420,46,92],[340,4,-10],[62,330,462],[11,4,-4]);
  const o=ARC(),c=Math.cos(o.p)*o.D,h=ground(o.x,o.z);leave=pull(near3(M,mA,mB,1),[M[0],6.4,M[2]],[o.x-Math.sin(o.y)*c,h+Math.sin(o.p)*o.D,o.z+Math.cos(o.y)*c],[o.x,h,o.z])}
function view(t){const r=rec?RATIO[shape]:W/H,f=tall?2*Math.atan(clamp(.31/r,.404,.6))/D2R:42,x=tall?0:-.13,y=tall?.05:.10; // on a wide screen the mountain stands right of the words
  if(t<TK){const u=t/TK;return{e:near3(E,[-8.08,6.85,2.92],[-6.95,6.98,3.08],u),k:[E[0]+.1,mix(7.72,7.80,u),E[2]],fov:tall?f:34,x:tall?x:-.12,y}}
  if(t<TC){const u=(t-TK)/(TC-TK);return{e:near3(K,[1.6,7.9,11.6],[-1.4,7.7,9.9],u),k:[K[0],mix(7.25,7.35,u),K[2]],fov:f,x,y}}
  if(t<TM){const q=clamp((t-TC)/(24.4-TC)),[e,k]=rise(q*.55+ss(q)*.45),z=-Math.max(0,t-24.4)*.003;return{e:e.map((v,i)=>mix(v,k[i],z)),k,fov:tall?50:44,x:0,y:tall?.13:.03}}
  const F=tall?58:44,Y=tall?.10:.07,u=clamp((t-TM)/(TX-TM));if(t<TX)return{e:near3(M,mA,mB,u),k:[M[0],mix(6.35,6.4,u),M[2]],fov:f,x,y};
  // the range is in view after six seconds; the camera then drifts on, very slowly, and leaves it alone on screen for a while
  const v=.955*ss(clamp((t-TX)/5.7))+.045*ss(clamp((t-TX)/(END-.3-TX))),[e,k]=leave(v);return{e,k,fov:mix(f,F,v),x:mix(x,0,v),y:mix(y,tall?.15:.07,v)}}

/* the light: morning gold near the mountains, a night that lifts over the range */
const away=t=>S(TX+1,TX+3.2,t),DAY=[[1.30,.88,.52],[.075,.115,.235]],NIGHT=[[.085,.125,.235],[.030,.052,.115]],PLAIN=[[1.02,.92,.74],[.082,.125,.225]];
function sun(t){const d=t<TK?mix(.62,1,soft(t/2.6)):t<TC?mix(.75,1,soft((t-TK)/1.5)):t<TM?.24+.54*S(TC+1,ALL,t):mix(.7,1,soft((t-TM)/1.8)),lift=t<TK?[1.22,[1.75,1.5,1.22]]:[1,[1,1,1]],w=S(TX,TX+2.5,t),c=j=>DAY[j].map((v,i)=>mix(NIGHT[j][i]*Math.pow(v/NIGHT[j][i],d)*(j?lift[1][i]:lift[0]),PLAIN[j][i],w));SU.uSunC.value.setRGB(...c(0));SU.uSkyA.value.setRGB(...c(1))}
function lamp(i,t){const one=t0=>t>t0?ss(clamp((t-t0)/.18))*(.9+.9*Math.exp(-(t-t0)/.7)):0;if(t<TK)return i===iE?one(B1):0;if(t<TC)return i===iK?one(B2):0;if(t>=TM)return 0;const a=t-at[i];return a>0?ss(clamp(a/.2))*(.72+1.05*Math.exp(-a/.55))*(1-.8*S(TE,TE+.8,t)):0}

/* the chart: one dot per summit, one column per decade, then the undated, then those with no recorded ascent */
const bin=i=>PK[i][5]?Math.floor(PK[i][5]/10)-190:13,DOT={},CN=Array(15).fill(0),TOLD=[];DOT[iE]=[5,0];DOT[iK]=[5,1];CN[5]=2;
for(const i of[...lit].sort((a,b)=>at[a]-at[b]))if(i!==iE){const b=bin(i);DOT[i]=[b,CN[b]++]}
const cAt={};[...cold].sort((a,b)=>PK[a][2]-PK[b][2]).forEach((i,k)=>{cAt[i]=TE+.55+2.3*k/cold.length;DOT[i]=[14,CN[14]++]});
const land=i=>i===iE?B1+.2:i===iK?B2+.2:i in cAt?cAt[i]+.1:at[i]+.06,DOTS=[iK,...lit,...cold],BUSY=CN.indexOf(Math.max(...CN.slice(0,13))),order=[...lit].map(i=>at[i]).concat(tK2).sort((a,b)=>a-b);
const count=t=>{let n=0;while(n<order.length&&order[n]<t)n++;return n};
const fx=$('fx'),g=fx.getContext('2d');let md=1,OY=0,U=8,AC=5,X0_=20,BY=0,CW_=0,PTS=1,NAMES=[],blank=false,PX=12,CAPS=20;
const colX=b=>X0_+(b<13?b*(AC+.55):b===13?13*(AC+.55)+.7:14*(AC+.55)+2.9)*U;
function size(force){if(W===innerWidth&&H===innerHeight&&!force)return;W=innerWidth;H=innerHeight;cam.aspect=W/H;md=Math.min(small?2:1.5,devicePixelRatio||1);frame();
  AC=tall?5:8;const cols=15*(AC+.55)+2.6,m=tall?16:Math.max(20,W*.034);U=Math.min((W-2*m)/cols,H*(tall?.17:.15)/Math.ceil(CN[14]/AC),14);CW_=cols*U;X0_=tall?(W-CW_)/2:m;BY=$('play').getBoundingClientRect().top;BY=(BY>0?BY:H-66)-50;PX=tall||H<480?10.5:clamp(W*.0088,12.5,16);CAPS=tall||H<480?16:clamp(W*.0145,20,26);PTS=clamp(Math.min(W,H*.8)/1080*1.15,.4,1.1);NAMES=rec?[]:naming();
  OY=rec?Math.max(0,Math.floor(BY-U*Math.ceil(CN[14]/AC)-46-(tall?70:90))):0;fx.style.top=OY+'px';fx.style.height=H-OY+'px';fx.width=Math.round(W*md);fx.height=Math.round((H-OY)*md)} // over the recording, only the chart is drawn: the sheet stops above it
const font=(w,s,f)=>g.font=`${w} ${s}px "${f?'Fraunces':'Instrument Sans'}"`;
const txt=(s,x,y,c,a=1,al='center',sh=8)=>{if(a<=.01)return;if(says){says.push([g.font,s,x,y,c,Math.round(a*50)/50,al,sh]);return}g.globalAlpha=a;g.textAlign=al;g.shadowColor='rgba(3,7,18,.95)';g.shadowBlur=sh*md;g.fillStyle=c;g.fillText(s,x,y);g.shadowBlur=0;g.globalAlpha=1};
// Blurred shadows and hundreds of dots are slow to draw: what has not changed since the last image is kept on two sheets, one for the words of the chart, one for the dots at rest
let fonts=0;document.fonts.addEventListener('loadingdone',()=>fonts++);let says=null,saidKey='',dotKey='';const sheet=()=>document.createElement('canvas').getContext('2d'),wordsOf=sheet(),dotsOf=sheet(),down=new Set();
const fresh_=(s)=>{if(s.canvas.width!==fx.width||s.canvas.height!==fx.height){s.canvas.width=fx.width;s.canvas.height=fx.height;return true}return false},wipe=s=>{s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,fx.width,fx.height);s.setTransform(md,0,0,md,0,-OY*md)};
const lay=s=>{g.setTransform(1,0,0,1,0,0);g.drawImage(s.canvas,0,0);g.setTransform(md,0,0,md,0,-OY*md)};
const slot=i=>{const[b,k]=DOT[i];return[colX(b)+U*(k%AC+.5),BY-U*(Math.floor(k/AC)+.5)]};
function chart(t){const al=1-S(TX,TX+.6,t);if(al<=0)return;const hot=S(TD,TD+.4,t)*(1-S(TE,TE+.4,t)),bl=S(TE+.3,TE+.8,t),px=PX,top=BY-U*Math.ceil(CN[14]/AC)-46;
  const q=g.createLinearGradient(0,top-(tall?70:90),0,top+50);for(let i=0;i<=5;i++)q.addColorStop(i/5,`rgba(5,9,20,${(.84*ss(i/5)*al).toFixed(3)})`);g.fillStyle=q;g.fillRect(0,top-(tall?70:90),W,H);
  // the settled dots go in three strokes of the brush; only the ones that have just landed are drawn one by one
  const R=U*.42,sets=[[],[],[]],fresh=[];let nb=0;for(const i of DOTS){const a=t-land(i);if(a<0)continue;const b=DOT[i][0];if(b===14)nb++;(a<.5?fresh:sets[b===14?2:b===BUSY?1:0]).push(i)}
  const tone=b=>b===14?1:b===BUSY?1-.35*bl:1-.6*hot-.35*bl;const looks=sets.map((L,k)=>[(al*tone([0,BUSY,14][k])).toFixed(2),k===2?BLUE:k===1&&hot>.5?'#fff0cf':GOLD]),dk_=looks+'|'+[W,H,BY,U],rest=sets.flat();
  if(fresh_(dotsOf)||dk_!==dotKey||rest.length<down.size){dotKey=dk_;down.clear();wipe(dotsOf)}
  if(rest.length>down.size)sets.forEach((L,k)=>{dotsOf.globalAlpha=looks[k][0];dotsOf.fillStyle=looks[k][1];dotsOf.beginPath();for(const i of L)if(!down.has(i)){down.add(i);const[x,y]=slot(i);dotsOf.moveTo(x+R,y);dotsOf.arc(x,y,R,0,7)}dotsOf.fill()});lay(dotsOf);
  for(const i of fresh){const f=Math.exp(-(t-land(i))/.18),[x,y]=slot(i),b=DOT[i][0];g.globalAlpha=al*tone(b);g.fillStyle=f>.2?'#fff6df':b===14?BLUE:GOLD;g.beginPath();g.arc(x,y,R+U*.4*f,0,7);g.fill()}
  g.globalAlpha=.5*al;g.fillStyle=INK;g.fillRect(X0_,BY+2,CW_,1);g.globalAlpha=1;says=[];
  const mid=b=>colX(b)+U*AC/2;font(500,px);const st=U*(AC+.55)<PX*3.6?2:1;for(let b=st-1;b<13;b+=st)txt(1900+b*10+'s',mid(b),BY+15,b===BUSY&&hot>.5?INK:DIM,al,'center',4);
  const two=(a,c,b,col,v)=>{txt(a,mid(b),BY+15,col,v*al,'center',4);txt(c,mid(b),BY+15+px,col,v*al,'center',4)};two('no','date',13,DIM,S(ALL-1,ALL,t));two('no','ascent',14,BLUE,bl);
  const h=S(TD,TD+.5,t);if(h>0)for(let b=0;b<14;b++)if(CN[b]){font(b===BUSY?600:500,b===BUSY?px+4:px);txt(CN[b],mid(b),BY-U*Math.ceil(CN[b]/AC)-5,b===BUSY?'#fff0cf':INK,al*h*(b===BUSY?1:1-.3*hot),'center',4)}
  if(nb){font(600,px+4);txt(nb,mid(14),BY-U*Math.ceil(nb/AC)-6,BLUE,al,'center',4)}
  font(400,CAPS,1);const cy=BY-U*Math.ceil(51/AC)-(CAPS+10),cap=(s,a)=>txt(s,X0_,cy,INK,a*al,'left');cap('One dot, one summit',span(B1+.9,TK,t));cap('First ascents by decade',S(TC+.2,TC+.6,t)*(1-S(TD-.1,TD+.2,t)));cap('The busiest decade: the '+(1900+BUSY*10)+'s',span(TD+.1,TE,t));cap('Every summit, one dot',S(TE+3.4,TE+3.8,t));
  font(500,Math.max(11,PX*.95));txt('Summits in Nepal, plus K2. Data: The Himalayan Database ©',X0_,BY+(tall?42:40),DIM,.95*al,'left',4);
  const L=says,key=L.join('|')+fonts;says=null;if(fresh_(wordsOf)||key!==saidKey){saidKey=key;wipe(wordsOf);for(const[f,s,x,y,c,a,al,sh]of L){const w=wordsOf;w.font=f;w.globalAlpha=a;w.textAlign=al;w.shadowColor='rgba(3,7,18,.95)';w.shadowBlur=sh*md;w.fillStyle=c;w.fillText(s,x,y)}}lay(wordsOf)}

/* over the range: points of light, a circle for each new one, and a few names, one or two at a time */
const spark=(()=>{const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d'),q=x.createRadialGradient(48,48,0,48,48,48);[[0,'255,250,232,1'],[.07,'255,240,200,.98'],[.14,'255,212,130,.72'],[.32,'255,184,82,.24'],[.62,'255,170,60,.06'],[1,'255,170,60,0']].forEach(([a,c])=>q.addColorStop(a,`rgba(${c})`));x.fillStyle=q;x.fillRect(0,0,96,96);return k})();
// the summits with no recorded ascent: the same drawing as the lights, in a cold blue, smaller and quieter
const frost=(()=>{const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d'),q=x.createRadialGradient(48,48,0,48,48,48);[[0,'92,158,246,.92'],[.06,'62,132,238,.84'],[.13,'38,104,222,.46'],[.3,'28,88,208,.15'],[.6,'24,80,200,.03'],[1,'24,80,200,0']].forEach(([a,c])=>q.addColorStop(a,`rgba(${c})`));x.fillStyle=q;x.fillRect(0,0,96,96);return k})();
function points(t){const dm=S(TE,TE+.8,t),all=.55*Math.exp(-Math.pow((t-ALL-.25)/.35,2)),low_=BY-U*8;g.globalCompositeOperation='screen';
  for(const i of lit){const a=t-at[i];if(a<=0)continue;const[x,y,z]=project(byI[i]);if(z>1||x<-30||x>W+30||y>low_)continue;const k=PTS*(PK[i][1]>=8000?56:42)*(1+1.5*Math.exp(-a/.28)+all)*mix(1.25,1,clamp((t-TC)/9));g.globalAlpha=ss(clamp(a/.1))*(.74+.26*Math.exp(-a/.4))*(1-.86*dm);g.drawImage(spark,x-k/2,y-k/2,k,k);
    if(a<.75){g.globalAlpha=Math.pow(1-a/.75,1.4);g.strokeStyle='#ffe9bd';g.lineWidth=.6+1.6*(1-a/.75);g.beginPath();g.arc(x,y,PTS*(7+44*soft(a/.75)),0,7);g.stroke()}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function rings(t){g.strokeStyle='#4a8cf0';for(const i of cold){const a=t-(cAt[i]-.1);if(a<=0)continue;const[x,y]=project(byI[i]),k=PTS*(tall?40:62)*(1+.3*Math.exp(-a/.28));g.globalAlpha=ss(clamp(a/.12))*.88;g.drawImage(frost,x-k/2,y-k/2,k,k);if(a<.75){g.globalAlpha=.3*Math.pow(1-a/.75,1.4);g.lineWidth=.6+1.2*(1-a/.75);g.beginPath();g.arc(x,y,PTS*(6+22*soft(a/.75)),0,7);g.stroke()}}g.globalAlpha=1}
function halo(i,t,t0){const a=t-t0;if(!rec||a<=0)return;const[x,y]=project(byI[i]),k=Math.min(W,H)*.15*(1+.9*Math.exp(-a/.5));g.globalCompositeOperation='screen';g.globalAlpha=ss(clamp(a/.18))*.95;g.drawImage(spark,x-k/2,y-k/2,k,k);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function flare(i,t,t0){const a=t-t0;if(a<=0||a>1.6)return;const[x,y]=project(byI[i]),k=Math.exp(-a/.28),R=Math.min(W,H)*.5*(.4+.6*soft(a/.4)),q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,236,190,${(.85*k).toFixed(3)})`);q.addColorStop(.18,`rgba(255,205,125,${(.38*k).toFixed(3)})`);q.addColorStop(1,'rgba(255,190,110,0)');g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);g.globalCompositeOperation='source-over'}
const label=n=>n==='Annapurna I'?'Annapurna':n;
function naming(){const L=[],fs=tall?16:20,keep=[sec,free];const box=(i,t)=>{sec=t;free=false;setCam();const[x,y,z]=project(byI[i]);font(400,fs,1);const h=g.measureText(label(PK[i][0])).width/2+8;return z>1||x<W*.03||x>W*.97||y<(tall?H*.31:H*.28)||y>BY-U*12-20||!tall&&x-h<W*.30&&y<H*.46?null:[clamp(x,h+12,W-h-12),y,h]};
  const put=(i,t0,d)=>{const a=box(i,t0+.1),b=box(i,t0+d);if(!a||!b)return false;for(const l of L)if(t0<l.t0+l.d+.05&&l.t0<t0+d+.05)for(const s of[Math.max(t0,l.t0),Math.min(t0+d,l.t0+l.d)]){const p=box(i,s),q=box(l.i,s);if(!p||!q||Math.abs(p[0]-q[0])<p[2]+q[2]+8&&Math.abs(p[1]-q[1])<fs*3.2)return false}L.push({i,t0,d});return true};
  for(const[n,d]of[['Langpo',1.5],['Annapurna I',1.1],['Everest',1.8],['Dhaulagiri I',1.5],['Jannu East',1.8]])put(ix(n),at[ix(n)],d);
  for(let t=11.2;t<24;t+=.4)if(L.filter(l=>l.t0<t+.4&&l.t0+l.d>t+.1).length<2)for(const i of lit.filter(i=>at[i]>=t&&at[i]<t+.4&&!L.some(l=>l.i===i)).sort((a,b)=>PK[b][1]-PK[a][1]).slice(0,12))if(put(i,at[i],1.25))break;
  [sec,free]=keep;return L}
function named(t){const fs=tall?16:20;for(const l of NAMES){const a=span(l.t0,l.t0+l.d,t,.12,.3);if(a<=.01)continue;const[x,y]=project(byI[l.i]),n=label(PK[l.i][0]);font(400,fs,1);const h=g.measureText(n).width/2+8,q=clamp(x,h+12,W-h-12),u=fs*1.7;g.globalAlpha=a*.85;g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(x,y-7);g.lineTo(x,y-u);g.stroke();txt(n,q,y-u-fs*1.1,INK,a);font(500,fs*.74);txt(Math.floor(fy(l.i)),q,y-u-fs*.25,GOLD,a)}}
function pulse(x,y,r,big,t,a){const p=((t-TM)%2.4)/2.4;g.strokeStyle=big?BLUE:'#fff';g.lineWidth=big?2:1.2;g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,7);if(big)g.stroke();else{g.fillStyle='#fff';g.fill()}g.globalAlpha=a*.8*(1-p);g.beginPath();g.arc(x,y,r+(big?30:13)*soft(p),0,7);g.stroke();g.globalAlpha=1}
// everything that is tied to a place on the relief, and the shade under the title. The recording holds this layer in its own images, so that a light can never part from its summit on a slow computer; it is drawn here only when the film is live
function geo(t){const k=.62*(1-away(t)),q=g.createLinearGradient(0,0,0,H*.36);q.addColorStop(0,`rgba(4,8,20,${k})`);q.addColorStop(.5,`rgba(4,8,20,${k*.5})`);q.addColorStop(1,'rgba(4,8,20,0)');g.fillStyle=q;g.fillRect(0,0,W,H*.36);
  if(t<TK){halo(iE,t,B1);flare(iE,t,B1)}else if(t<TC){halo(iK,t,B2);flare(iK,t,B2)}else if(t<TM){points(t);if(t>TE)rings(t);named(t)}
  else if(t<TX+1){const a=S(TM+.6,TM+1,t)*(1-S(TX,TX+.6,t)),n=byI[iM].p,[x,y0]=project({p:[n[0]+.057,n[1]+.04,n[2]+.163]}),y=y0-(tall?10:12),k=PTS*(tall?84:130);/* above the notch between the two tops: the light stands for the whole mountain */g.globalAlpha=a;g.drawImage(frost,x-k/2,y-k/2,k,k);pulse(x,y,0,true,t,a)}}
function draw(t){if(free||t>=END-.05){if(!blank){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,fx.width,fx.height);blank=true}return}blank=false;g.setTransform(md,0,0,md,0,-OY*md);g.clearRect(0,0,W,H);
  if(!rec)geo(t);
  chart(t);if(t>=TM&&t<TX+1)pulse(...slot(iM),U*.55,false,t,S(TM+.6,TM+1,t)*(1-S(TX,TX+.6,t)))}

/* the words */
const seen_=PK.filter((p,i)=>!GONE.has(i)).length,BIG=[[-1,B1,'','When was each Himalayan summit first climbed?'],[B1+.1,TK,'nm','Everest'],[TK+.1,TC,'nm','K2'],[TC+.05,10.95,'','Now the other 400'],[10.95,TE,'yr',''],[TE+.3,TM,'cold','About 100 summits have no recorded ascent'],[TM+.15,TM+3.4,'','Including this one'],[TM+3.4,TX,'','Long may it stay that way'],[TX+.9,TX+7,'','The whole range is yours to explore']],
 SUB=[[B1+.1,TK,'','First climbed 29 May 1953','Tenzing Norgay and Edmund Hillary'],[B2+.1,TC,'','First climbed 31 July 1954','Achille Compagnoni and Lino Lacedelli'],[10.95,TE,'','',''],[TM+.9,TX,'cold','Machapuchare, 6,993 m','Sacred to the Gurung people, closed to climbers'],[TX+1.5,TX+7,'',seen_+' summits, from the Karakoram to Namcha Barwa','']];
const put=(e,s)=>{if(e._s!==s)e.textContent=e._s=s};
function words(t){const b=BIG.find(b=>t>=b[0]&&t<b[1]),s=SUB.find(b=>t>=b[0]&&t<b[1]),B=$('sb'),G_=$('sg'),Z=$('ss'),n=b&&b[2]==='yr'?count(t):0;
  if(b){B.className=b[2];$('say').className=t>TX?'low':'';put(B,b[2]==='yr'?String(Math.min(2026,Math.floor(yearAt(t)+1e-6))):b[3])}B.style.opacity=b?span(b[0],b[1],t,.3,.22):0;
  if(s){G_.className=s[2];put(G_,s[3]||n+(n===1?' summit climbed':' summits climbed'));put(Z,s[4])}G_.style.opacity=Z.style.opacity=s?span(s[0],s[1],t,.3,.22):0}

/* the sound: a low note on each turning point, a short run of high ones after it; the lights ring by themselves */
const deg=k=>[6000,6050,6200,6350,6500,6700,6900,7150,7500,8000][k],bells=[],bell=(t,k,kind=3)=>bells.push({t,alt:k<0?7000:deg(k),kind,x:E[0],z:E[2]}),low_=t=>bell(t,-1,2),runs=(t,L)=>L.forEach((k,i)=>bell(t+i*.14,k));
low_(B1);runs(B1+.12,[3,5,6,8]);low_(B2);runs(B2+.12,[4,6,7,9]);low_(ALL);runs(ALL+.1,[5,7,8,9]);bell(TD+.15,5);bell(TD+.3,8);{let z=0,k=0;for(const t of Object.values(cAt).sort((a,b)=>a-b))if(t-z>.19){z=t;bell(t+.1,Math.max(0,6-Math.floor(k++/2)%7))}}low_(TM+.05);bell(TM+.9,6);bell(TM+3.45,4);bell(TM+3.75,7);low_(TX+.9);runs(TX+1.1,[4,6,8,9]);
return{view,sun,lamp,away,far:t=>t>TX+2.4,size,draw,words,bells,notes:at,NAMES:()=>NAMES}})();
/* free flight: a point on the ground, a distance to it, a heading, a tilt. C is where the camera is, G where it is going */
const NORTH=-19.9*D2R,TMIN=4*D2R,TMAX=84*D2R,DMIN=2.5,DMAX=640,V=['x','z','D','y','p'];
const C={x:0,z:0,D:20,y:0,p:.3,h:6,l:0},G={...C};let trip=null;
// how far the view may go: a corridor along the range, from Batura Sar to Namcha Barwa
const WAY=[[-1190,-560,-375],[-790,-548,-375],[-690,-340,-210],[-560,-130,0],[-430,-112,72],[-400,-92,72],[415,-92,72],[480,-170,20],[600,-240,-70],[880,-535,-440],[935,-535,-440]],way=(x,j)=>{let i=1;while(i<WAY.length-1&&x>WAY[i][0])i++;const a=WAY[i-1],b=WAY[i];return mix(a[j],b[j],clamp((x-a[0])/(b[0]-a[0])))};
let arc=false,last_=null;const lim=()=>{if(arc)return;G.x=clamp(G.x,-1180,925);G.z=clamp(G.z,way(G.x,1),way(G.x,2));G.D=clamp(G.D,DMIN,DMAX);G.p=clamp(G.p,TMIN,TMAX);G.D=Math.min(G.D,(innerWidth<innerHeight?440:320)/Math.sin(G.p))};
function place(){const c=Math.cos(C.p)*C.D,x=C.x-Math.sin(C.y)*c,z=C.z+Math.cos(C.y)*c;let y=C.h+Math.sin(C.p)*C.D+C.l;y=Math.max(y,ground(x,z)+.12);eye.splice(0,3,x,y,z);[,pit]=look(eye,[C.x,C.h,C.z]);yaw=C.y}
function freeze(){ // leave the film from the view on screen
  if(free)return;const y=yaw+oy,p=pit+op,s=[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];if(sec>=END-.05&&!oy&&!op){Object.assign(C,ARC());C.h=ground(C.x,C.z);C.l=0;C.y=near(C.y,0);for(const k of V)G[k]=C[k];arc=true;free=true;trip=null;ptr=null;setPlay(false);return} // the last view of the film is one of the free flight
  let d=1.5;for(;d<900;d*=1.015)if(eye[1]+s[1]*d<ground(eye[0]+s[0]*d,eye[2]+s[2]*d))break;if(d>=900)d=22;
  Object.assign(C,{x:eye[0]+s[0]*d,z:eye[2]+s[2]*d,h:eye[1]+s[1]*d,D:d,y,p:-p,l:0});for(const k of V)G[k]=C[k];lim();free=true;trip=null;ptr=null;sec=END;oy=op=0;setPlay(false)}
const near=(a,b)=>b+((a-b+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; // same angle as a, by the shorter way from b
let aim=null;const crisp=s=>Object.values(CO||{}).some(c=>Math.hypot(s.p[0]-c[0],s.p[2]-c[1])<21); // detailed relief around it
function fly(o,s){aim=s||null;freeze();Object.assign(G,o);arc=o===last_;lim();G.y=near(G.y,C.y);const f={...C},far=Math.hypot(G.x-C.x,G.z-C.z);trip={f,t:0,T:reduced?.01:clamp(1.1+far/130,1.1,far>500?5:3.6),up:Math.max(0,far*.42-Math.max(C.D,G.D)*.5)};dirty=true}
function step(dt){ // true while the camera still moves
  let m=0;
  if(trip){trip.t=Math.min(1,trip.t+dt/trip.T);const e=ss(trip.t),f=trip.f;for(const k of['x','z','y','p'])C[k]=mix(f[k],G[k],e);C.D=Math.exp(mix(Math.log(f.D),Math.log(G.D),e))+trip.up*Math.sin(Math.PI*e);C.p=mix(C.p,.75,.5*Math.sin(Math.PI*e)*clamp(trip.up/20));if(trip.t>=1)trip=null;m=1}
  else{const k=reduced?1:1-Math.exp(-dt*9);for(const v of V){const d=v==='D'?Math.log(G.D/C.D):G[v]-C[v];if(v==='D')C.D*=Math.exp(d*k);else C[v]+=d*k;m=Math.max(m,Math.abs(d)/(v==='x'||v==='z'?C.D:1))}}
  const k=1-Math.exp(-dt*5),h=ground(C.x,C.z);const dh=h-C.h;C.h+=dh*k;const c=Math.cos(C.p)*C.D,ex=C.x-Math.sin(C.y)*c,ez=C.z+Math.cos(C.y)*c;let g=0;for(const[a,b]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]])g=Math.max(g,ground(ex+a,ez+b));
  const dl=Math.max(0,g+.35-(C.h+Math.sin(C.p)*C.D))-C.l;C.l+=dl*k;return m>4e-4||Math.abs(dh)>.004||Math.abs(dl)>.004}
function setCam(){let v=null;if(!free){v=film.view(sec);eye.splice(0,3,...v.e);eye[1]=Math.max(eye[1],ground(eye[0],eye[2])+.25);[yaw,pit]=look(eye,v.k)}
  else place();
  const y=yaw+oy,p=clamp(pit+op,-1.5,1.2);cam.position.set(...eye);cam.up.set(0,1,0);cam.lookAt(eye[0]+Math.sin(y)*Math.cos(p),eye[1]+Math.sin(p),eye[2]-Math.cos(y)*Math.cos(p));
  const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.near=clamp((eye[1]-ground(eye[0],eye[2]))*.06,.05,14);cam.fov=v?v.fov:w<h?58:44;cam.setViewOffset(w,h,v?w*v.x:0,h*(v?v.y:w<h?.15:.07),w,h);cam.updateProjectionMatrix();if(v&&rec&&sec<END)crop(v,w/h);cam.updateMatrixWorld()}
const PF=new T.PerspectiveCamera(),now1=new T.Matrix4();
function crop(v,r){const q=RATIO[shape],a=PF.projectionMatrix.elements,b=cam.projectionMatrix.elements;PF.aspect=q;PF.near=cam.near;PF.far=cam.far;PF.fov=v.fov;PF.setViewOffset(1000*q,1000,1000*q*v.x,1000*v.y,1000*q,1000);PF.updateProjectionMatrix();
  const x=r<q?q/r:1,y=r>q?r/q:1;for(let i=0;i<16;i++){const k=i%4===0?x:i%4===1?y:1;b[i]=a[i]*k}cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
// The whole opening is a recording. Its last image stays until the live relief is ready behind it, then fades into it: bared says that this is done
let bared=false;const covered=()=>rec&&!free&&(sec<END-.05||!bared),busyFilm=()=>covered()&&playing;
function screen_(){const o=covered()?1:0;if(vid._o!==o){vid._o=o;vid.style.opacity=o;vid.style.visibility=o?'visible':'hidden';$('gl').style.opacity=1-o}}
function bare(){if(!rec||free)return;if(sec<END-.05)bared=false;else if(!bared&&!playing&&SHOW.every(k=>[...cores,...patches].some(f=>f.k===k&&f.ok&&f.a>=1))){bared=true;dirty=true}}

/* ---------- lights, years, words ---------- */
/* through time: the same flight, with the lights of any year; a summit shines more as its ascents add up */
// four chapters on one clock: Nepal, then the same years further west, twice, so that the view crosses the range only between chapters
const CHP=[[0,1909.5,1971],[1,1930.6,1971],[0,1971,2026.95],[1,1971,2012.5]];{let s=0;for(const c of CHP){c[3]=s;s+=c[2]-c[1]}}const CE=CHP[3][3]+CHP[3][2]-CHP[3][1];
let CL=CE,ci=3,now2=[2030,2030],said='';
function setClock(c){CL=clamp(c,0,CE);if(CL>=CE){TY=T1;now2=[T1,T1];ci=3;return}ci=0;while(ci<3&&CL>=CHP[ci+1][3])ci++;const h=CHP[ci];TY=h[1]+CL-h[3];now2=[0,0];for(let k=0;k<=ci;k++)now2[CHP[k][0]]=k===ci?TY:CHP[k][2]}
const tick=i=>{const f=first(i),s=side(i);if(f>3000)return Infinity;const h=CHP.find(h=>h[0]===s&&f<h[2]);return h?h[3]+Math.max(0,f-h[1]):CE},yr=i=>now2[side(i)],mine=i=>TY>=T1||CHP[ci][0]===side(i);
const MORE=PK.filter((p,i)=>out(i)&&p[6]).length,T0=1909,T1=2030,first=i=>PK[i][6]?PK[i][5]||2026.9:1e9,RATE=y=>y<1948?12:CHP[ci][0]?9:6;let tmode=false,dark=false,hold=0,intro=false,follow=false,touched=0,TY=T1,tplay=false;
const upTo=(i,Y)=>{const a=YS[i];let n=0;for(let k=0;k<a.length&&a[k]<=Y;k+=2)n+=a[k+1]*Math.min(1,Y-a[k]);return n};
// a light fades when nobody climbs back: full for eight years after an ascent, then down to a quarter over thirty more, never out.
// Trekking peaks keep theirs, because the archive follows only a few of their climbs.
// where a summit stands, as the archive writes it
const LAND=['Nepal','Nepal','China','India','Nepal / China','Nepal / India','Nepal / India / China'];
const landOf=i=>out(i)?'':', '+LAND[ALT.land[i]],TREK=new Set([...ALT.trek,...PK.keys()].filter(i=>i>=N0||ALT.trek.includes(i))),fadeOf=g=>1-.75*ss(clamp((g-8)/30)),fade=(i,Y)=>{if(TREK.has(i))return 1;const a=YS[i],f=first(i);let e=f,w=1;for(let k=0;k<a.length&&a[k]<=Y;k+=2){const y=Math.max(a[k],f);w=mix(fadeOf(Math.max(0,y-e)),1,clamp((Y-y)/.8));e=Math.max(e,Math.min(Y,a[k]+1))}return Math.min(w,fadeOf(Math.max(0,Y-e)))};
// great firsts, one every few years: the highest or the most striking (names and dates from the archive)
const FIRSTS=[['Langpo','September 1909. Langpo, by A.\u00a0M.\u00a0Kellas: the earliest ascent in the archive.',2.8],
 ['Jongsang','1930. Jongsang, by Hermann Hoerlin and Erwin Schneider.',1.1],['Kabru North','1935. Kabru North, by C.\u00a0R.\u00a0Cooke, who finished alone.',.7],['Kirat Chuli','1939. Kirat Chuli, by Ernst Grob, Herbert Paidar and Ludwig Schmaderer.',.7],
 ['Annapurna I','1950. Annapurna, by Maurice Herzog and Louis Lachenal.',1.4],['Everest','1953. Everest, by Edmund Hillary and Tenzing Norgay.',1.5],['Cho Oyu','1954. Cho Oyu, by Herbert Tichy, Sepp Jöchler and Pasang Dawa Lama.',1],['Makalu','1955. Makalu, by Jean Couzy and Lionel Terray.',1],['Kangchenjunga','1955. Kangchenjunga, by George Band and Joe Brown.',1],['Manaslu','1956. Manaslu, by Toshio Imanishi and Gyaltsen Norbu Sherpa.',1],['Lhotse','1956. Lhotse, by Fritz Luchsinger and Ernst Reiss.',1],
 ['Dhaulagiri I','1960. Dhaulagiri, by six climbers, among them Nima Dorje Sherpa and Nawang Dorje Sherpa.',1.1],['Ama Dablam','1961. Ama Dablam, by Mike Gill, Wally Romanes, Barry Bishop and Michael Ward.',.9],['Jannu','1962. Jannu, by René Desmaison, Paul Keller, Robert Paragot and Gyalzen Mitchung Sherpa.',.9],['Gyachung Kang','1964. Gyachung Kang, by Yukihiko Kato, Kiyoto Sakaizawa and Pasang Phutar Sherpa.',.8],
 ['Annapurna South','1964. Annapurna South, by Shoichiro Uyeo and Mingma Tsering Sherpa.',.7],['Roc Noir','1969. Roc Noir, by Reinhold Obster, Pit Schubert and Karl Winkler.',.8],['Lhotse Shar','1970. Lhotse Shar, by Josef Mayerl and Rolf Walter.',.8],['Yalung Kang','1973. Yalung Kang, by Yutaka Ageta and Takao Matsuda.',.8],['Annapurna I East','1974. Annapurna East, by José Manuel Anglada, Jorge Pons and Emilio Civis.',.8],
 ['Kangchenjunga South','1978. Kangchenjunga South, by Eugeniusz Chrobak and Wojciech Wróż.',.9],['Kangchenjunga Central','1978. Kangchenjunga Central, by Wojciech Brański, Zygmunt Heinrich and Kazimierz Olech.',.7],['Gaurishankar','1979. Gaurishankar, by John Roskelley and Dorje Sherpa.',1],['Annapurna I Middle','1980. Annapurna Middle, by Udo Böning, Ludwig Greissl and Heinz Oberrauch.',.8],['Ngojumba Kang I','1982. Ngojumba Kang I, by Kim Young-Han, Ang Tshering Sherpa and Dorje Sherpa.',.8],
 ['Pasang Lhamu Chuli','1986. Pasang Lhamu Chuli, by Katsushi Emura, Yukitoshi Endo, Katsuo Matsuki and Yoshihiro Shikoda.',.8],['Cheo Himal','1991. Cheo Himal, by Shigeki Imoto, Dambar Bahadur Gurung, Ful Bahadur Rai and Pasang Tshering Sherpa.',.7],['Gimmigela Chuli','1994. Gimmigela Chuli, by a Japanese expedition.',.7],['Bobaye','1996. Bobaye, by Tomaž Humar, alone.',.9],
 ['Lhotse Middle','2001. Lhotse Middle, by Evgeni Vinogradski, Sergei Timofeev, Alexei Bolotov and Piotr Kouznetsov.',1],['Nuptse East I','2003. Nuptse East I, by Valeri Babanov and Yuri Koshelenko.',.9],['Janak Chuli','2006. Janak Chuli, by Andrej Štremfelj and Rok Žalokar.',.8],['Dome Kang','2009. Dome Kang, by Carlos Soria, Emilio Lagunilla, Chhang Dawa Sherpa, Karma Gyalzen Sherpa and Halung Dorchi Sherpa.',.8],
 ['Himjung','2012. Himjung, by Kim Chang-Ho and An Chi-Young.',.8],['Thulagi','2015. Thulagi, by Alexander Gukov, Ivan Dozhdev, Ruslan Kirichenko and Valeri Shamalo.',.8],['Nangpai Gosum I','2017. Nangpai Gosum I, by Jost Kobusch, alone.',.8],['Lunag Ri','2018. Lunag Ri, by David Lama, alone.',1.1],['Chumbu','2022. Chumbu, by Zdeněk Hák, Jaroslav Bánský, Radoslav Groh and Petr Kejklíček.',.8],
 ['Jannu East','2025. Jannu East, by Benjamin Védrines and Nicolas Jean.',5]].concat([['Shishapangma','1964. Shishapangma, by a Chinese party of ten led by Xu Jing.',.9],
 ['Kamet','1931. Kamet, by Frank Smythe, Eric Shipton, R.\u00a0L.\u00a0Holdsworth and Lewa Sherpa.',1.1],['Nanda Devi','1936. Nanda Devi, by Bill Tilman and Noel Odell.',1.1],['Nanga Parbat','1953. Nanga Parbat, by Hermann Buhl, alone.',1.3],['K2','1954. K2, by Achille Compagnoni and Lino Lacedelli.',1.6],['Gasherbrum II','1956. Gasherbrum II, by Fritz Moravec, Josef Larch and Hans Willenpart.',1],['Broad Peak','1957. Broad Peak, by Marcus Schmuck, Fritz Wintersteller, Kurt Diemberger and Hermann Buhl.',1],['Gasherbrum I','1958. Gasherbrum I, by Pete Schoening and Andy Kauffman.',1],['Rakaposhi','1958. Rakaposhi, by Mike Banks and Tom Patey.',.8],['Masherbrum','1960. Masherbrum, by George Bell and Willi Unsoeld.',.9],
 ['Saser Kangri I','1973. Saser Kangri I, by Dawa Norbu, Da Tenzing, Nima Tenzing and Thondup.',1],['Gasherbrum III','1975. Gasherbrum III, by Wanda Rutkiewicz, Alison Chadwick-Onyszkiewicz, Janusz Onyszkiewicz and Krzysztof Zdzitowiecki.',1.1],['Batura Sar','1976. Batura Sar, by Hubert Bleicher and Herbert Oberhofer.',.8],['Baintha Brakk','1977. Baintha Brakk, the Ogre, by Doug Scott and Chris Bonington.',1],['Ultar','1996. Ultar, by Akito Yamazaki and Kiyoshi Matsuoka.',.9],['Saser Kangri II East','2011. Saser Kangri II East, by Mark Richey, Steve Swenson and Freddie Wilkinson.',1.2]]).map(([n,t,h])=>{const i=PK.findIndex(p=>p[0]===n);return{i,h,t:i<0?t:t.replace(/(: |, )/,(_,a)=>', '+PK[i][1].toLocaleString('en-US')+'\u00a0m'+a)}}).filter(m=>m.i>=0||console.error('missing summit')).sort((a,b)=>tick(a.i)-tick(b.i)),LASTN=PK.findIndex(p=>p[0]==='Jannu East');
// a name stays a few seconds while the years run, and as long as its years are near when they are stopped
const fresh=m=>{const f=first(m.i);return mine(m.i)&&TY>=f&&(tplay?age[m.i]<(TY<1949?9:3.4)||m.i===newest():TY-f<4.5)},newest=()=>{let r=-1;for(const m of FIRSTS)if(mine(m.i)&&TY>=first(m.i)&&TY-first(m.i)<6)r=m.i;return r},mile=()=>{const n=newest();return n<0||TY>=T1?null:FIRSTS.find(m=>m.i===n)};
const age=new Float32Array(PK.length),settle=()=>{for(let c=0;c<PK.length;c++)age[c]=yr(c)>=first(c)?9:0};
function years(dt){ // the years run; they slow to a stop on each great first
  for(let c=0;c<PK.length;c++)if(yr(c)>=first(c))age[c]+=dt;
  if(intro){if(trip||moving)return;if(hold<0){intro=false;hold=0;fly(VIEW(CHP[ci][0]))}}
  // upright screens are too narrow for the whole range: the view drifts to where the light is
  const near1=cam.aspect<1||CHP[ci][0];if(!follow&&!intro&&near1&&!pt.size&&performance.now()-touched>3000){follow=true;if(G.D<260||CHP[ci][0])fly({...VIEW(CHP[ci][0]),x:G.x,z:G.z})} // after a touch, the view goes back to the lights
  if(follow&&!intro&&!trip&&near1){const m=mile(),w=CHP[ci][0]?1:.6;if(m){if(m.i===LASTN)G.D+=(150-G.D)*(1-Math.exp(-dt*1.1));const p=byI[m.i].p,k=1-Math.exp(-dt*1.9);G.x+=(p[0]-G.x)*k;G.z+=(p[2]*w-G.z)*k;if(hold>0&&Math.abs(p[0]-G.x)>70)return}}
  if(hold>0){if(trip)return;hold-=dt;if(hold<=0&&intro)hold=-1;return}
  said='';const a=CL,was=ci,next=ci<3?CHP[ci+1][3]:CE;let c=Math.min(next,CL+dt*RATE(TY));for(const m of FIRSTS){const f=tick(m.i);if(f>a&&f<=c){c=f+.001;hold=m.h;break}}setClock(c);
  if(ci!==was){settle2();hold=1.6;said=CHP[ci][0]?(ci===1?'Further west, the same years again: the Karakoram and its neighbours.':'Further west once more, from 1971.'):'Back in Nepal, from 1971.';if(trip)trip=null;fly(VIEW(CHP[ci][0]));follow=true}
  if(TY>=T1){tplay=false;icon(false);fly(ARC());follow=false}}
const settle2=()=>{ptr=null;last=''},KARA=()=>cam.aspect<1?{x:-960,z:-480,D:330,p:.72,y:.5}:{x:-965,z:-470,D:270,p:.5,y:0},VIEW=w=>{if(!w)return WHOLE();const m=mile()||FIRSTS.find(m=>side(m.i)&&tick(m.i)>=CL),p=m?byI[m.i].p:[-960,0,-500];return cam.aspect<1?{x:p[0],z:p[2],D:150,p:.55,y:.35}:{x:p[0],z:p[2],D:125,p:.42,y:0}},ARC=()=>last_=cam.aspect<1?{x:-330,z:-190,D:1500,p:.5,y:-1.0}:{x:-345,z:-190,D:1150,p:.47,y:-.22};
const WHOLE=()=>cam.aspect<1?(tmode?{x:330,z:-10,D:400,p:.8,y:1.05}:{x:60,z:0,D:560,p:.8,y:1.1}):{x:18,z:-8,D:640,p:.5,y:0};
function lightsAt(){let S=0,N=0,W=0;for(let c=0;c<PK.length;c++){const f=first(c),a=age[c],Y=yr(c),n=Y>=f?Math.max(1,upTo(c,Y)):0;if(Y>=f){if(out(c))W+=side(c);else{S++;N+=n}}glow[c*4]=n?Math.round(clamp(ss(clamp(a/.6))*((out(c)?ALPEN:glare(n))*(n?fade(c,Y):1)+(PK[c][5]?.75*Math.exp(-a/.7):0)),0,2)*127):0;glow[c*4+3]=PK[c][5]&&a>0&&a<1.6?Math.round(230*Math.sin(Math.PI*Math.sqrt(a/1.6))):0;glow[c*4+2]=!ring(c)?0:Math.round(COLD*127*ss(clamp((TY-2026.2)/.7)))}return[S,N,W]}
let tot=[0,0],dk=0;const COLD=.62;let rm=0; // rm: 0 in the film, 1 in the free flight
function lights(){film.sun(free?END:sec);HM.uniforms.uRm.value=rm;HM.uniforms.uAs.value=mix(.4,clamp(innerWidth/innerHeight*1.2-.75),rm);MM.uniforms.uMk.value.set(dark||!free?0:1,tmode?clamp((TY-2026.2)/.7):1);if(free&&tmode){tot=lightsAt();return}for(let c=0;c<PK.length;c++){glow[c*4]=Math.round(clamp(mix(film.lamp(c,sec),level[c],rm)*(1-dk),0,2)*127);glow[c*4+3]=0;glow[c*4+2]=!ring(c)?0:Math.round(rm*(COLD+.3*dk)*127)}glowT.needsUpdate=true;HM.uniforms.uRm.value=rm}
let last='';const capE=$("cap"),capS=capE.querySelector("span"),capP=capE.querySelector("p");
const GLY=h=>['','<svg viewBox="0 0 14 6"><path d="M2 5l5-4 5 4"/></svg>','<svg viewBox="0 0 14 11"><path d="M2 10l5-4 5 4M2 5l5-4 5 4"/></svg>'][TIER(h)];
function words(){$('skip').hidden=free||sec>=END-.05;document.body.classList.toggle('time',free&&tmode);document.body.classList.toggle('dark',free&&dark);
  film.draw(sec);if(free&&tmode){$('end').hidden=$('say').hidden=true;const Y=Math.min(2026,Math.floor(TY)),n=sel&&yr(sel.i)>=first(sel.i)?Math.max(1,Math.floor(upTo(sel.i,yr(sel.i)))):0,ml=mile(),west=TY<T1&&CHP[ci][0],k='t'+Y+'|'+tot+said+'|'+(sel?sel.n:'')+n+(ml?ml.i:'');if(k!==last){last=k;$('nm').textContent=Y;capS.textContent=west?tot[2]+(tot[2]===1?' summit':' summits')+' climbed further west or east':tot[0]+(tot[0]===1?' summit climbed in Nepal':' summits climbed in Nepal'+(TY>=T1?', '+MORE+' beyond':''));capP.textContent=said||(ml?ml.t:west?'Above 7,200 m, first ascents only':Math.floor(tot[1]).toLocaleString('en-US')+' ascents there so far');capP.className='';$('cbs').hidden=true;$('fact').textContent=sel?out(sel.i)?sel.n+': '+(PK[sel.i][6]?'first climbed in '+sel.y:sel.q.toLowerCase())+'. Beyond Nepal, ascents are not counted.':sel.n+(n?': '+n.toLocaleString('en-US')+(n===1?' ascent':' ascents'):': no recorded ascent'+(sel.c<0?'':' yet')):''}capE.style.opacity=1;if(document.activeElement!==$('ty')||tplay)$('ty').value=CL;$('labels').style.opacity=1;map();return}
  if(free){const k=sel?sel.n:'';if(k!==last){last=k;flt=-1;dirty=true;if(sel){$('nm').textContent=sel.n;capS.innerHTML=GLY(sel.h);capS.append(sel.h.toLocaleString('en-US')+' m, '+(SEC.has(sel.i)?topOf(sel.i)+', ':'')+sel.w+landOf(sel.i));capP.textContent=sel.q;capP.className=sel.c<0?'cold':'';$('fact').textContent=sel.t+(UNC.has(sel.i)?' Position uncertain.':'')}else if(dark){$('nm').textContent=capS.textContent=capP.textContent=$('fact').textContent=''}$('cbs').hidden=!(dark||sel&&sel.c<0)}capE.style.opacity=sel||dark?1:0;$('end').hidden=$('say').hidden=true;$('labels').style.opacity=1;$('hud').style.visibility='visible';document.body.classList.add('free');map();return}document.body.classList.remove('free');$('cbs').hidden=true;$('nm').textContent=$('fact').textContent='';capP.className='';
  capE.style.opacity=0;$('hud').style.visibility='hidden';  const e=sec>=END-.05&&!playing&&!free;$('end').hidden=!e;$('labels').style.opacity=e?0:1;$('say').hidden=e;if(!e)film.words(sec)}

/* ---------- summit names ---------- */
const RK=p=>p[1]+(p[0]==='Machhapuchhare'?3000:p[0]==='Ama Dablam'?1200:0);
const names=PK.map(p=>({n:p[0]==='Machhapuchhare'?'Machapuchare':p[0]==='Annapurna I'?'Annapurna':p[0],p:[p[2],p[4]/1000,p[3]],c:p[6]||ODD.has(p.i)?p.i:-1,h:p[1],t:p[7],q:p[9],w:p[10],i:p.i,m:p[0]==='Machhapuchhare',y:p[5]?Math.floor(p[5]):0,k:RK(p)})).filter(s=>!GONE.has(s.i)).sort((a,b)=>b.k-a.k);
const pool=[...Array(small?8:14)].map(()=>{const e=document.createElement('div');e.className='lb';e.append(document.createElement('i'),document.createTextNode(''),document.createElement('span'));$('labels').append(e);return e}),pv=new T.Vector3();
const curv=(x,z)=>((x-eye[0])**2+(z-eye[2])**2)*CURV;
const saw=new Map();function seen(p){const s=saw.get(p),k=frame;if(s&&k-s[0]<s[2]&&Math.hypot(eye[0]-s[3],eye[1]-s[4],eye[2]-s[5])<.02*Math.hypot(eye[0]-p[0],eye[2]-p[2]))return s[1];const v=clear(p);saw.set(p,[k,v,10+Math.random()*10|0,...eye]);return v}
let frame=0;function clear(p){const n=50;for(let i=2;i<n;i++){const t=i/n;const x=mix(eye[0],p[0],t),z=mix(eye[2],p[2],t);if(Math.hypot(x-p[0],z-p[2])<1.1)break;if(Math.hypot(x-eye[0],z-eye[2])<.6)continue;if(ground(x,z)-curv(x,z)>mix(eye[1],p[1]-curv(p[0],p[2]),t)+.05)return false}return true}
const FAR=(small?['Everest','Annapurna I','Kangchenjunga','Dhaulagiri I','Api Main','K2','Nanga Parbat','Nanda Devi','Gangkhar Puensum','Namcha Barwa']:['Everest','Kangchenjunga','Annapurna I','Dhaulagiri I','Manaslu','Api Main','Saipal','Kanjiroba Main','Makalu','Cho Oyu','Ganesh I','Putha Hiunchuli','Gaurishankar','Shishapangma','K2','Nanga Parbat','Nanda Devi','Gangkhar Puensum','Namcha Barwa','Rakaposhi','Masherbrum','Kamet','Saser Kangri I']).map(n=>PK.findIndex(p=>p[0]===n)).filter(i=>i>=0),COLDS=names.filter(s=>s.c<0).map(s=>s.i);const SPAN=['Everest','K2','Annapurna I','Jannu East','Nanga Parbat','Dhaulagiri I','Nanda Devi','Api Main'].map(n=>PK.findIndex(p=>p[0]===n));const byI=[];for(const s of names)byI[s.i]=s;let ptr=null,sel=null,vis=[],used=[];
const project=s=>{pv.set(s.p[0],s.p[1]-curv(s.p[0],s.p[2]),s.p[2]).project(cam);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight,pv.z]};
function tag(k,s,x,y,up=0,xl=x){const e=pool[k],no=s.c<0;e.style.setProperty('--s',16+up+'px');e.style.setProperty('--dx',(x-xl).toFixed(1)+'px');used.push([xl,y-up]);if(e._n!==s.n+free+tmode+dark){e._n=s.n+free+tmode+dark;e.firstChild.innerHTML=GLY(s.h);e.childNodes[1].data=s.n;e.lastChild.textContent=no?(free&&dark?s.h.toLocaleString('en-US')+' m':out(s.i)?'no known ascent':'no recorded ascent'):s.h.toLocaleString('en-US')+' m'+(s.y?', '+s.y:ODD.has(s.i)?', first ascent disputed':'')}e._s=s;e.className='lb'+(no?' no':'')+(free&&s===sel&&!tmode?' on':'')+(tmode&&TY<T1&&(s.i!==FAR[0]||age[s.i]<5)?' new':'');e.style.display='';e.style.transform=`translate(${xl.toFixed(1)}px,${(y-4).toFixed(1)}px) translate(-50%,-100%)`}
function names2d(){let k=0;used=[];vis=[];const w=innerWidth,h=innerHeight,lo=free?floor()-8:h*.86,sky0=free?(small?(tmode?92:158):h*.12+20):h*.12,room=(x,y)=>!used.some(u=>Math.abs(u[0]-x)<136&&Math.abs(u[1]-y)<(free?68:50)),fit=(x,y)=>Math.abs(x/w*2-1)<=(small?.66:.86)&&y>Math.max(h*.13,free?(small?(tmode?110:194):112):0)&&y<lo;
  // from far away, the great summits are named first, on longer stems where they crowd together
  const LAST=LASTN,lit=s=>free?dark?s.c<0:!tmode||yr(s.i)>=first(s.i):true,wideTags=()=>{for(const i of !free?film.far(sec)?small?SPAN.slice(0,4):SPAN:[]:dark?COLDS:tmode?[...(TY>=T1?arc?small?SPAN.slice(0,4):SPAN:[FAR[0],LAST,...FAR.slice(1)]:[...FIRSTS.filter(fresh).reverse().map(m=>m.i),FAR[0]])]:FAR){const s=byI[i];if(used.some((u,j)=>pool[j]._s===s))continue;if(k>=pool.length||!lit(s)||s===sel&&!tmode)continue;const[x,y,z]=project(s),xl=small?clamp(x,s.n.length*5.4+12,w-s.n.length*5.4-12):clamp(x,80,w-80);if(z>1||Math.abs(x/w*2-1)>(small?.98:.95)||y>lo||!seen(s.p))continue;for(const up of[0,44,88,132])if(y-up>(free?sky0+(small?36:0):Math.max(sky0+(small?66:0),128))&&room(xl,y-up)){tag(k++,s,x,y,up,xl);break}}};
  if(!free)wideTags();
  else{ // every summit in sight can be pointed at; a few carry their name, and some places are kept for the unclimbed
    const far=Math.max(110,C.D*1.6);for(const s of names){if(dark&&s.c>=0)continue;if(Math.hypot(s.p[0]-eye[0],s.p[2]-eye[2])>far)continue;const[x,y,z]=project(s);if(z>1||x<0||x>w||y<0||y>h||!seen(s.p))continue;vis.push([s,x,y])}
    const pick=(ox,oy,b)=>{let r=null;for(const[s,x,y]of vis){const d=Math.hypot(x-ox,y-oy);if(d<b){b=d;r=s}}return r};
    if(aim&&(tmode||Math.hypot(G.x-aim.p[0],G.z-aim.p[2])>.5))aim=null;sel=ptr?pick(ptr[0],ptr[1],70):aim;if(show&&(ptr||aim||tmode||Math.hypot(G.x-show.x,G.z-show.z)>2))show=null;if(show&&!sel)sel=show.s;if(!sel&&tmode)sel=CHP[ci][0]&&TY<T1?null:byI[FAR[0]];if(!sel&&tmode){}else if(!sel){const[x,y]=project({p:[C.x,C.h,C.z]});sel=pick(x,y,Math.min(w,h)*.42)}
    const S=vis.find(v=>v[0]===sel);if(S&&!(tmode&&C.D>110)&&S[2]<lo&&(!small||S[2]>150)&&(!tmode||lit(S[0])))tag(k++,...S);if(!tmode&&C.D<=110){const v=vis.find(v=>v[0].i===LAST);if(v&&v[0]!==sel&&lit(v[0]))for(const up of[0,44,88])if(fit(v[1],v[2]-up)&&room(v[1],v[2]-up)){tag(k++,...v,up);break}}if(C.D>110)wideTags();const cold=tmode?0:dark?99:small?2:3;let n=0;for(const v of vis)if(k<pool.length&&v[0].c<0&&n<cold&&!used.some((u,i)=>pool[i]._s===v[0])&&v[0]!==sel&&fit(v[1],v[2])&&room(v[1],v[2])){tag(k++,...v);n++}
    if(!(tmode&&(TY<T1||arc)&&C.D>110))for(const v of vis){if(k>=pool.length)break;if(v[0].c>=0&&lit(v[0])&&v[0]!==sel&&!used.some((u,i)=>pool[i]._s===v[0])&&fit(v[1],v[2])&&room(v[1],v[2]))tag(k++,...v)}}
  for(let c=0;c<PK.length;c++)glow[c*4+1]=255;for(let i=0;i<k;i++)glow[pool[i]._s.i*4+1]=0;for(;k<pool.length;k++)pool[k].style.display='none'}

let flo=0,flt=-1;function floor(){if(performance.now()-flt>250){flt=performance.now();flo=$('hud').getBoundingClientRect().top}return flo||innerHeight*.65}

/* ---------- small map ---------- */
const mc=$('mc'),mx=mc.getContext('2d'),MW=small?186:280,MS=MW/2240,MH=Math.round(660*MS)+16,md=Math.min(2,devicePixelRatio||1);mc.width=MW*md;mc.height=MH*md;mc.style.width=MW+'px';mc.style.height=MH+'px';
const to=(x,z)=>[MW/2+(x+128)*MS,12+(z+585)*MS],fromMap=(u,v)=>[(u-MW/2)/MS-128,(v-12)/MS-585];
// the whole arc is always there; the part in view is bright, the rest is dimmer
const PARTS=[['Karakoram',-1235,-745,-600,-330,()=>KARA()],['Garhwal',-690,-430,-160,60],['Nepal',-440,440,-115,95,()=>WHOLE()],['East',440,985,-600,-30,()=>cam.aspect<1?{x:690,z:-300,D:420,p:.8,y:-.5}:{x:690,z:-300,D:520,p:.62,y:0}]];
const chart=(()=>{const mb=document.createElement('canvas');mb.width=mc.width;mb.height=mc.height;const c=mb.getContext('2d'),im=c.createImageData(mb.width,mb.height),e=6;for(let j=0;j<mb.height;j++)for(let i=0;i<mb.width;i++){const[x,z]=fromMap(i/md,j/md),k=(j*mb.width+i)*4,ed=Math.min(i/md,j/md,MW-i/md,MH-j/md),h=Math.max(0,gWide(x,z)),l=clamp(.5+(gWide(x+e,z-e)-gWide(x-e,z+e))*-.2,0,1),v=clamp((h-2)/4);im.data.set([24+l*70*v+8*v,34+l*76*v+10*v,58+l*84*v+14*v,235*clamp(ed/8)],k)}c.putImageData(im,0,0);
  c.scale(md,md);for(const p of[...PK].sort((a,b)=>a[6]-b[6]||a[1]-b[1])){if(GONE.has(p.i)||!out(p.i)&&p[1]<7000&&p[6])continue;const[u,v]=to(p[2],p[3]),b=TIER(p[1])===2;c.beginPath();c.arc(u,v,b?1.7:p[6]?.8:.75,0,7);c.fillStyle=p[6]?b?'#ffe2b8':'#fccf86d0':ODD.has(p.i)?'#c9ced8':'#8fc6ff';c.fill()}
  c.save();c.translate(MW-9,10);c.rotate(NORTH);c.strokeStyle='#fccf86';c.lineWidth=1.4;c.beginPath();c.moveTo(0,6);c.lineTo(0,-5);c.moveTo(-3,-1.5);c.lineTo(0,-5.5);c.lineTo(3,-1.5);c.stroke();c.restore();c.font='500 13px "Instrument Sans",system-ui,sans-serif';c.textAlign='center';c.fillStyle='#fccf86';c.fillText('N',MW-22,14);return mb})();
let show=null;const REP={Karakoram:'K2',Nepal:'Everest',East:'Gangkhar Puensum'};const RB=PARTS.filter(p=>p[5]).map(p=>{const b=document.createElement('button');b.textContent=p[0];b.title='Fly to '+(p[0]==='East'?'the eastern end of the range':p[0]);b.onclick=()=>{ptr=null;tplay=false;if(tmode)mode(false,false);icon(false);const o=p[5]();fly(o);show={s:names.find(s=>s.n===REP[p[0]]),x:G.x,z:G.z}};$('rg').append(b);return[p[0],b]});let part='';
function map(){const[X,Z]=[C.x,C.z],P=C.D>450?null:PARTS.find(p=>X>p[1]&&X<p[2]&&Z>p[3]-60&&Z<p[4]+60),nm=P?P[0]:'';if(nm!==part){part=nm;for(const[n,b]of RB)b.setAttribute('aria-pressed',n===nm)}
  mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,mc.width,mc.height);mx.globalAlpha=P?.6:1;mx.drawImage(chart,0,0);mx.globalAlpha=1;mx.setTransform(md,0,0,md,0,0);
  if(P){const[a,b]=to(P[1],P[3]),[c,d]=to(P[2],P[4]);mx.save();mx.beginPath();mx.roundRect(a,b,c-a,d-b,4);mx.clip();mx.drawImage(chart,0,0,MW,MH);mx.restore();mx.strokeStyle='#fccf8699';mx.lineWidth=1;mx.stroke()}
  let[u,v]=to(eye[0],eye[2]);u=clamp(u,6,MW-6);v=clamp(v,6,MH-6);const a=yaw,f=Math.atan(Math.tan(cam.fov*D2R/2)*Math.max(.8,cam.aspect)),r=clamp(C.D*1.5*MS,22,50),g=mx.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,'#ffffffe6');g.addColorStop(1,'#ffffff00');
  mx.fillStyle=g;mx.beginPath();mx.moveTo(u,v);mx.arc(u,v,r,a-f-Math.PI/2,a+f-Math.PI/2);mx.fill();mx.fillStyle='#fff';mx.strokeStyle='#070b14';mx.lineWidth=1.5;mx.beginPath();mx.arc(u,v,3,0,7);mx.fill();mx.stroke();
  $('ndl').style.transform=`rotate(${((NORTH-yaw)/D2R).toFixed(1)}deg)`;if(document.activeElement!==$('tilt'))$('tilt').value=C.p/D2R;if(document.activeElement!==$('turn'))$('turn').value=near(yaw-NORTH,0)/D2R}

/* ---------- interface ---------- */
const IC={p:'<svg viewBox="0 0 18 18"><path d="M4 2l12 7-12 7z"/></svg>',s:'<svg viewBox="0 0 18 18"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>'};
const icon=b=>{$('play').innerHTML=b?IC.s:IC.p;$('play').setAttribute('aria-label',b?'Pause':'Play');$('play').title=free&&!tmode?'Play the film':''};
function mode(t,d){tmode=t;dark=d;last='';flt=-1;$('tt').setAttribute('aria-pressed',t);$('sh').setAttribute('aria-pressed',d);dirty=true}
function setTime(b){mode(b,false);tplay=b;intro=false;hold=0;if(b){setClock(0);settle();const s=byI[FIRSTS[0].i];fly({x:s.p[0],z:s.p[2],D:34,p:.36,y:cam.aspect<1?.1:-.2});intro=follow=true;ptr=null}icon(b)}
let been=[];function surprise(){ // somewhere else, among the summits with something to tell
  if(tmode)mode(false,false);const L=names.filter(s=>(dark?s.c<0:true)&&!been.includes(s.i)&&Math.hypot(s.p[0]-C.x,s.p[2]-C.z)>25);const s=L[Math.floor(Math.random()*L.length)];if(!s){been=[];return}been.push(s.i);if(been.length>60)been.shift();
  tplay=false;icon(false);ptr=null;fly({x:s.p[0],z:s.p[2],D:crisp(s)?15:27,p:(crisp(s)?20:24)*D2R,y:G.y+(Math.random()-.5)*1.6},s)}
function setDark(b){const o=!free;mode(false,b);tplay=false;icon(false);ptr=null;if(b&&(o||C.D<200))fly(WHOLE())}
function setPlay(b){playing=b;$('play').innerHTML=b?IC.s:IC.p;$('play').setAttribute('aria-label',b?'Pause':'Play');dirty=true}
const replay=()=>{free=false;tplay=false;mode(false,false);oy=op=0;if(sec>=END-.05)sec=0;if(!reduced&&SHAPE()!==shape){record().then(()=>film.size(true));$('wait').classList.add('on');roll.then(()=>{$('wait').classList.remove('on');setPlay(true)})}else setPlay(true)};
$('play').onclick=()=>{if(free&&tmode){if(TY>=T1){setClock(0);settle();follow=true;fly(WHOLE())}hold=0;intro=false;tplay=!tplay;icon(tplay);dirty=true}else if(playing)setPlay(false);else replay()};
$('tt').onclick=()=>setTime(!tmode);$('sh').onclick=()=>setDark(!dark);$('rnd').onclick=surprise;$('key').onclick=()=>{const b=document.body.classList.toggle('key');$('key').setAttribute('aria-expanded',b)};$('ty').max=CE;$('ty').oninput=e=>{const w=ci,z=TY>=T1;setClock(+e.target.value>CE-.06?CE:+e.target.value);settle();said='';tplay=false;intro=false;hold=0;icon(false);const m=mile();arc=false;if(cam.aspect<1||CHP[ci][0]&&TY<T1){trip=null;if(m){const p=byI[m.i].p,b=CHP[ci][0];Object.assign(G,VIEW(b));G.x=p[0];G.z=p[2]*(b?1:.6);G.y=near(G.y,C.y);if(m.i===LASTN)G.D=150}else {const o=TY>=T1?ARC():VIEW(CHP[ci][0]);Object.assign(G,o);arc=o===last_}lim()} /* an upright screen shows the latest first */else if(TY>=T1!==z||CHP[w][0]!==CHP[ci][0])fly(TY>=T1?ARC():VIEW(CHP[ci][0]));dirty=true};$('ty').onchange=()=>$('ty').blur();
const skipFilm=()=>{sec=END;free=false;oy=op=0;setPlay(false);$('roam').focus()};$('skip').onclick=skipFilm;
$('wtt').onclick=()=>setTime(true);$('wsh').onclick=()=>setDark(true);$('wfs').onclick=()=>$('fs').click();$('again').onclick=()=>{sec=0;replay()};$('roam').onclick=()=>{const s=byI[PK.findIndex(p=>p[0]==='Everest')];fly({x:s.p[0],z:s.p[2],D:26,p:20*D2R,y:.25},s);$('tt').focus()};$('intro').onclick=$('intro2').onclick=()=>{document.body.classList.remove('key');$('key').setAttribute('aria-expanded',false);sec=0;replay()};
$('tm').max=END;$('tm').oninput=e=>{sec=+e.target.value;free=false;rm=film.away(sec);oy=op=0;setPlay(false)};
$('tilt').oninput=e=>{trip=null;G.p=+e.target.value*D2R;lim();dirty=true};$('tilt').onchange=()=>$('tilt').blur();$('turn').oninput=e=>{trip=null;arc=false;G.y=near(NORTH+e.target.value*D2R,G.y);lim();dirty=true;tip(false)};$('turn').onchange=()=>$('turn').blur();
// said once, when the visitor first flies free with a mouse
let told=0;const tip=b=>{if(b&&told)return;told=1;$('tip').classList.toggle('on',b);if(b)setTimeout(()=>tip(false),9000)};$('nb').onclick=()=>fly({y:NORTH});
mc.onclick=e=>{const b=mc.getBoundingClientRect(),[x,z]=fromMap(e.clientX-b.left,e.clientY-b.top);let n=null,d0=40;for(const s of names){const d=Math.hypot(s.p[0]-x,s.p[2]-z)-(s.h>=8000?24:0);if(d<d0){d0=d;n=s}}ptr=null;fly({x:n?n.p[0]:x,z:n?n.p[2]:z,D:clamp(C.D,18,45),p:clamp(C.p,16*D2R,40*D2R)})};
// an open panel is one step in the history, so that the phone's back button closes it instead of leaving the site
let stepped=false;const opened=()=>document.querySelector('dialog[open]'),panel=d=>{if(!stepped)try{history.pushState({panel:1},'');stepped=true}catch(e){}d.showModal()};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>setTimeout(()=>{if(stepped&&!opened()){stepped=false;history.back()}},0)));
addEventListener('popstate',()=>{if(stepped){stepped=false;document.querySelectorAll('dialog[open]').forEach(d=>d.close())}});
const about=()=>{if(!free)setPlay(false);panel($('about'))},who=()=>{about();$('who').scrollIntoView();$('who').focus({preventScroll:true})};$('info').onclick=()=>{about();$('about').firstElementChild.scrollTop=0};$('by').onclick=who;document.querySelectorAll('.vz-signature').forEach(b=>b.onclick=who);$('close').onclick=()=>$('about').close();$('about').onclick=e=>{if(e.target===$('about'))$('about').close()};
// the summits still in shadow: why, and which ones
const COLDL=fetch('cold.json').then(q=>q.json()).catch(()=>null),M_=n=>n.toLocaleString('en-US')+' m';let tried=1;const FARL={'Gangkhar Puensum':'The highest summit on Earth with no known ascent. Bhutan closed its high peaks in 1994, and all mountaineering in 2003.','Labuche Kang III':'In Tibet, where access is limited. Tried in 2016 and 2018.',Tongshanjiabu:'On a disputed stretch of the border between Bhutan and China.'};
async function listing(){const L=await COLDL,o=$('rows');o.textContent='';if(L){const n=L.filter(c=>c[1]).length;$('lt1').textContent=`Tried, never climbed (${n})`;$('lt0').textContent=`No attempt on record (${L.length-n})`}if(!L){o.textContent='The list could not be loaded.';return}
  $('lt1').setAttribute('aria-pressed',tried===1);$('lt0').setAttribute('aria-pressed',tried===0);$('lt2').setAttribute('aria-pressed',tried===2);$('ltn').hidden=tried!==2;
  for(const[i,go,t,hp,why,off]of tried===2?names.filter(s=>s.c<0&&out(s.i)).map(s=>[s.i,0,FARL[s.n]||'']):L)if(tried===2||+!!go===tried){const s=byI[i],b=document.createElement('button'),add=(k,x)=>{const e=document.createElement(k);e.textContent=x;b.append(e);return e};b.className='row';add('b',s.n);add('span',M_(s.h));
    const d=[t,hp?'Best: '+M_(hp)+', '+(s.h-hp).toLocaleString('en-US')+' m short.':'',why,off?'Not on the official climbing list.':''].filter(Boolean).join(' ');add('small',(SEC.has(i)?cap1(topOf(i))+'. ':'')+s.w+(d?'. '+d:''));b.onclick=()=>{$('list').close();ptr=null;if(!dark)mode(false,true);const c=crisp(s);fly({x:s.p[0],z:s.p[2],D:c?15:27,p:(c?20:24)*D2R},s)};o.append(b)}$('rows').parentNode.scrollTop=0}
const pane=(id,f)=>{$(id).onclick=e=>{if(e.target===$(id))$(id).close()};$(id).querySelector('.x').onclick=()=>$(id).close();return()=>{if(f)f();panel($(id));$(id).firstElementChild.scrollTop=0}},openWhy=pane('why'),openList=pane('list',listing);
$('whb').onclick=$('whl').onclick=()=>{$('list').close();openWhy()};$('lsb').onclick=$('lsw').onclick=()=>{$('why').close();openList()};$('lt1').onclick=()=>{tried=1;listing()};$('lt0').onclick=()=>{tried=0;listing()};$('lt2').onclick=()=>{tried=2;listing()};
const cv=$('gl'),pt=new Map();let pin=null,moved=0,turnBy=false;
const unit=()=>C.D*2*Math.tan(cam.fov*D2R/2)/innerHeight; // km under one pixel, at the point in view
function slide(r,f){G.x+=Math.cos(G.y)*r+Math.sin(G.y)*f;G.z+=Math.sin(G.y)*r-Math.cos(G.y)*f;lim();trip=null;dirty=true}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{document.body.classList.remove('key');$('key').setAttribute('aria-expanded',false);follow=false;if(intro){intro=false;hold=0}cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pin=null;if(pt.size===1){moved=0;turnBy=e.shiftKey||e.button===2||e.altKey||e.ctrlKey}else moved=99};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p){if(free&&e.pointerType==='mouse'){ptr=[e.clientX,e.clientY];dirty=true}return}const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<5)return;
  if(pt.size===1){if(covered())return;if(!free){const k=cam.fov*D2R/innerHeight;oy-=dx*k;op=clamp(op+dy*k,-1.2,1.2)}else{ptr=null;trip=null;if(turnBy){tip(false);G.y+=dx*.005;G.p+=dy*.004;lim()}else{const u=unit();slide(-dx*u,dy*u/Math.max(.3,Math.sin(C.p)))}}dirty=true}
  else if(pt.size===2){freeze();arc=false;const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]),m=(a[1]+b[1])/2;if(pin){trip=null;G.D*=pin.d/Math.max(d,1);G.y-=near(t-pin.t,0);G.p+=(m-pin.m)*.005;lim();dirty=true}pin={d,t,m}}};
cv.onpointerup=e=>{touched=performance.now();pt.delete(e.pointerId);pin=null;if(free&&moved<5){ptr=[e.clientX,e.clientY];render();const s=sel,v=vis.find(v=>v[0]===s);if(v&&Math.hypot(v[1]-ptr[0],v[2]-ptr[1])<70){ptr=null;fly({x:s.p[0],z:s.p[2],D:clamp(C.D,9,20),p:clamp(C.p,12*D2R,30*D2R)},s)}}};cv.onpointercancel=e=>{touched=performance.now();pt.delete(e.pointerId);pin=null};cv.onpointerleave=()=>{if(ptr&&!pt.size){ptr=null;dirty=true}};
// two fingers on a trackpad: up and down to get closer or further, sideways to turn; pinch works too
cv.addEventListener('wheel',e=>{e.preventDefault();freeze();trip=null;arc=false;const m=e.deltaMode===1?32:e.deltaMode===2?400:1,x=clamp(e.deltaX*m,-120,120),y=clamp(e.deltaY*m,-120,120);if(e.ctrlKey)G.D*=Math.exp(y*.011);else if(Math.abs(x)>Math.abs(y)*1.4)G.y+=x*.0022;else G.D*=Math.exp(y*.0024);lim();dirty=true},{passive:false});
const held=new Set();let shift=false;
// find a summit by name, old spellings included; #name in the address opens on it
const plain=t=>slug(t).replace(/-/g,''),loose=t=>t.replace(/[1-4]$/,d=>['','i','ii','iii','iv'][d]).replace(/h/g,'').replace(/(.)\1+/g,(m,c)=>c==='i'?m:c),FIND=names.map(s=>{const o=ALT.names[s.i]||'';return{s,o,k:[PK[s.i][0],s.n,...o.split(', ')].filter(Boolean).map(plain)}});
function goTo(s){ptr=null;tplay=false;if(tmode||dark&&s.c>=0)mode(false,false);const c=crisp(s);fly({x:s.p[0],z:s.p[2],D:c?15:27,p:(c?20:24)*D2R},s)}
function found(){const t=plain($('q').value),o=$('hits');o.textContent='';let L=FIND;if(t)L=FIND.map(f=>[Math.min(...f.k.map(k=>k===t?0:k.startsWith(t)?1:k.includes(t)?2:loose(k).startsWith(loose(t))?3:9)),f]).filter(a=>a[0]<9).sort((a,b)=>a[0]-b[0]||b[1].s.h-a[1].s.h).map(a=>a[1]);else L=[...FIND].sort((a,b)=>b.s.h-a.s.h);
  $('hn').textContent=t?L.length?L.length+(L.length===1?' summit':' summits'):'No summit by that name.':'The highest first. Type a name, or part of it.';
  for(const{s,o:alt}of L.slice(0,t?40:16)){const b=document.createElement('button'),add=(k,x)=>{const e=document.createElement(k);e.textContent=x;b.append(e)};b.className='row';add('b',s.n);add('span',M_(s.h));add('small',(SEC.has(s.i)?cap1(topOf(s.i))+'. ':'')+s.w+landOf(s.i)+'. '+(out(s.i)?s.q+'. Beyond Nepal.':s.c<0?'No recorded ascent.':s.y?'First climbed in '+s.y+'.':'Climbed, date unknown.')+(alt?' Also: '+alt+'.':''));b.onclick=()=>{$('find').close();goTo(s)};o.append(b)}$('hits').parentNode.scrollTop=0}
const openFind=pane('find',()=>{$('q').value='';found()});$('fs').onclick=()=>{openFind();$('q').focus()};$('q').oninput=found;$('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const b=$('hits').firstElementChild;if(b)b.click()}};
let here_='',since=0;const address=h=>{if(asked()!==h){here_=h;try{location.replace('#'+h)}catch(e){}}};
function follows(now){if(opened()||stepped)return;const h=free&&!tmode&&sel?slug(PK[sel.i][0]):!free&&playing?'':here_;if(h!==here_){if(!since)since=now;else if(now-since>900){since=0;address(here_=h)}}else since=0} // the address keeps up with the summit on screen
const byHash=()=>{const h=asked();return h&&names.find(s=>slug(PK[s.i][0])===h||slug(s.n)===h)};
addEventListener('hashchange',()=>{const s=byHash();if(s&&asked()!==here_){here_=asked();stepped=false;document.querySelectorAll('dialog[open]').forEach(d=>d.close());goTo(s)}});
$('lk').hidden=(()=>{try{return self!==window.top}catch(e){return true}})();$('lk').onclick=async()=>{address(here_=sel?slug(PK[sel.i][0]):'');try{await navigator.clipboard.writeText(location.href);$('lk').textContent='Copied'}catch(e){$('lk').textContent='Copy the address above'}setTimeout(()=>$('lk').textContent='Copy link',1800)};
addEventListener('keydown',e=>{if(e.key==='/'&&free&&!tmode&&!document.querySelector('dialog[open]')&&e.target.tagName!=='INPUT'){e.preventDefault();$('fs').click();return}shift=e.shiftKey;if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const k={'+':'in','=':'in','-':'out','_':'out',PageUp:'in',PageDown:'out'}[e.key]||(e.key.startsWith('Arrow')?e.key:'');if(k){e.preventDefault();freeze();ptr=null;trip=null;arc=false;held.add(k)}else if(e.key==='Escape'&&!free&&sec<END-.05)skipFilm();else if(e.key==='n'||e.key==='N')fly({y:NORTH});else if(e.key===' '&&e.target===document.body&&(!free||tmode))$('play').click()});
addEventListener('keyup',e=>{shift=e.shiftKey;if(e.key.startsWith('Arrow'))held.delete(e.key);else if(e.key!=='Shift'){held.delete('in');held.delete('out')}});addEventListener('blur',()=>held.clear());
function keys(dt){const h=k=>held.has(k)?1:0,r=h('ArrowRight')-h('ArrowLeft'),f=h('ArrowUp')-h('ArrowDown'),z=h('out')-h('in');if(shift){G.y+=r*.95*dt;G.p-=f*.6*dt}else if(r||f)slide(r*C.D*.8*dt,f*C.D*.8*dt);G.D*=Math.exp(z*1.3*dt);lim();dirty=true}
let fine=false,quiet=0,top=9;const MAXP=low?2.6e6:small?2.6e6:7e6;
const rest=()=>Math.max(dpr,Math.min((devicePixelRatio||1)*1.5,2.5,Math.sqrt(MAXP/(innerWidth*innerHeight))));
function size(){R.setPixelRatio(fine?rest():dpr);R.setSize(innerWidth,innerHeight,false);HM.uniforms.uPx.value=innerHeight*R.getPixelRatio();MM.uniforms.uS.value=44*R.getPixelRatio();film.size();dirty=true}addEventListener('resize',()=>{if(roll&&shape&&SHAPE()!==shape&&covered())record().then(()=>{film.size(true);dirty=true});size()});

const fr=new T.Frustum(),m4=new T.Matrix4();let q=low?.65:small?.8:1.25;const q0=q;
const bend=(t,d)=>{t.s.center.y=5.5-d*d*CURV;return t.s};
let veiled=false;
function render(){setCam();screen_();if(covered()){if(!veiled){veiled=true;for(const e of pool)e.style.display='none'}frame++;words();$('tm').value=sec;return}veiled=false;lights();fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const f of[wide,base,...patches,...cores]){const on=f===base||f===wide||f.ok&&f.a>0,w=f===wide,b=w||f===base||!(f.k in CO),L=w?[120,380,900]:b?[32,75,160]:[6,14,30];
    for(const B of f.big){const D=Math.max(0,Math.hypot(B.x-eye[0],B.z-eye[2])-B.r),far=D>L[2]*q,see=on&&fr.intersectsSphere(bend(B,D));B.m.visible=see&&far;if(see&&far){B.m.geometry=D>L[2]*q*3?LOD[2]:LOD[1];B.m.renderOrder=D+(w?1600:b?800:0)}
      for(const t of B.kids){if(!see||far){t.m.visible=false;continue}const d=Math.max(0,Math.hypot(t.x-eye[0],t.z-eye[2])-t.r);t.m.visible=fr.intersectsSphere(bend(t,d));if(t.m.visible){t.m.geometry=!b&&f.hi&&d<(low?1.2:2.2)*q?FINE:LOD[d<L[0]*q?0:d<L[1]*q?1:d<L[2]*q?2:3];t.m.renderOrder=d+(w?1600:b?800:0)}}}}
  frame++;names2d();nearest();glowT.needsUpdate=true;R.setRenderTarget(null);R.state.buffers.depth.setMask(true);R.clear();R.render(scene,cam);words();$('tm').value=sec}
const gh=$('gh'),gx2=gh.getContext('2d');function ghost(){if(reduced)return;const c=R.domElement;gh.width=c.width;gh.height=c.height;render();gx2.drawImage(c,0,0);gh.style.transition='none';gh.style.opacity=1;gh.offsetWidth;gh.style.transition='opacity .35s';gh.style.opacity=0}
let waits=false,moving=false,prev=0,sl=0,cn=0,skip=0,stop=false,shown=0;
function loop(now){if(stop)return;requestAnimationFrame(loop);const raw=(now-prev)/1000;prev=now;if(document.hidden)return;const dt=Math.min(raw,.1);const rt=free?1:film.away(sec);if(!free&&rm!==rt&&(playing||rt<rm)){rm=rt;dirty=true}else if(rm!==rt){rm=rt>rm?Math.min(1,rm+dt/1.4):Math.max(0,rm-dt/.6);dirty=true}
  const dt1=dark?1:0;if(free&&dk!==dt1){dk=dt1>dk?Math.min(1,dk+dt/.8):Math.max(0,dk-dt/.8);dirty=true}
  if(tplay&&free){years(dt);dirty=true}
  bare();if(covered()){if(playing){if(vid.paused&&!(vid.ended&&sec>vid.duration-.3)){if(Math.abs(vid.currentTime-sec)>.08)vid.currentTime=sec;vid.play().catch(e=>{if(e.name!=='AbortError'){rec=false;film.size(true);dirty=true}})}}else{if(!vid.paused)vid.pause();if(!playing&&!vid.seeking&&Math.abs(vid.currentTime-sec)>.03)vid.currentTime=Math.min(sec,vid.duration-.03)}}else if(!vid.paused)vid.pause();
  if(playing){sec=Math.min(sec+pace(dt),END);if(sec>=END)setPlay(false);dirty=true}
  if(free){if(held.size)keys(dt);if(dirty||trip||moving)moving=step(dt);if(moving)dirty=true}
  const w=cores.find(f=>!f.ok&&f.jobs.length)||patches.find(f=>!f.ok&&f.jobs.length);if(w&&!busyFilm()){w.run(1);if(!w.jobs.length){w.on();w.ok=true;dirty=true}}for(const f of[...cores,...patches])if(f.gone){f.set(Math.max(0,f.a-dt/.7));dirty=true;if(!f.a){const g=f.gone;f.gone=null;f.ok=false;g()}}else if(f.ok&&f.a<1){f.set(Math.min(1,f.a+dt/1.1));dirty=true}
  follows(now);reliefs(now);if(free&&!tmode&&!told&&!trip)tip(true);const wt=free&&C.D<150&&(busy.size>0||[...cores,...patches].some(f=>!f.ok));if(wt!==waits){waits=wt;$('wait').classList.toggle('on',wt)}
  if(!dirty){if(covered()){screen_();return}quiet+=Math.min(raw,.05);if(!fine&&!pt.size&&quiet>(LITE?.7:.25)){ghost();fine=true;size();dirty=false;render()}return}
  if(fine){fine=false;size();skip=3}quiet=0;if(covered()&&playing&&now-shown<25)return;shown=now;dirty=false;render();if(covered()){sl=cn=0;return}
  if(skip>0){skip--;return}if(raw<.5){sl+=raw;if(++cn===30){const m=sl/30;if(m>.036&&dpr>.6){top=dpr;dpr=Math.max(.6,dpr*.85);size()}else if(m<.020&&dpr*1.12<Math.min(top*.97,dmax)){dpr*=1.12;size()}sl=cn=0}}}
// sound: follows the choice made before the film; without that choice (link to a summit, reduced motion), it starts by itself or at the first click or touch
const sound=import('./sound.js').then(m=>{const day=i=>PK[i][6]&&PK[i][5],turn=new Set([byI.findIndex(s=>s&&s.n==='Everest'),LASTN]),named=new Set(FIRSTS.map(f=>f.i));
  return m.mountSound({button:$('snd'),context:()=>ear,peaks:[...PK.map(p=>({alt:p[1],x:p[2],z:p[3]})),...film.bells],
    at:{film:[...film.notes,...film.bells.map(b=>b.t)],time:PK.map((p,i)=>day(i)?tick(i):Infinity)},
    kinds:{film:i=>i<PK.length?0:film.bells[i-PK.length].kind,time:i=>turn.has(i)?2:named.has(i)?1:0},
    state:()=>({mode:!free?'film':tmode?'time':'free',clock:free?CL:sec,run:free?tplay:playing,h:free?eye[1]:Math.min(eye[1],62),x:eye[0],z:eye[2],yaw:yaw+oy})})}).catch(e=>{console.error(e);$('snd').remove();return null});
size();render();
// Reliefs come when the view needs them, in the order of the film or by distance, and the one left furthest behind goes.
let MAXC=4,MAXP2=2,look0=0;const busy=new Set(),pre=new Map(),at=()=>free?[(trip?G:C).x,(trip?G:C).z]:[eye[0]+Math.sin(yaw)*50,eye[2]-Math.cos(yaw)*50],
 gap=(k,x,z)=>k in CO?Math.hypot(CO[k][0]-x,CO[k][1]-z):Math.hypot(Math.max(0,Math.abs(PA[k][2]-x)-PA[k][0]*.07),Math.max(0,Math.abs(PA[k][3]-z)-PA[k][1]*.07)),here2=k=>cores.some(f=>f.k===k)||patches.some(f=>f.k===k);
const fetched=k=>{if(!pre.has(k)){const p=load(dir(k),k in CO&&!LITE,true);p.catch(()=>pre.delete(k));pre.set(k,p)}return pre.get(k)};
// while the recording plays, nothing is unpacked nor sent to the graphics card, so that a modest computer keeps all its strength for it
const calm=()=>new Promise(r=>{const f=()=>begun&&busyFilm()?setTimeout(f,200):r();f()}),stash=k=>Promise.all(['relief.json','ground.webp','snow.webp','sky.webp'].map(f=>{const u=dir(k)+f;if(!kept.has(u))kept.set(u,bytes(u,{count:true}).catch(()=>null));return kept.get(u)}));
async function bring(k,keep=[]){if(busy.has(k)||here2(k))return;busy.add(k);try{await calm();const core=k in CO,im=await fetched(k);await calm();const L=core?cores:patches,M=core?MAXC:MAXP2;pre.delete(k);while(L.length>=M){const[x,z]=at(),f=L.filter(f=>f.ok&&!keep.includes(f.k)).sort((a,b)=>gap(b.k,x,z)-gap(a.k,x,z))[0]||L[0];if(f.ok&&f.a>0&&!stop)await new Promise(r=>{f.gone=r});f.off();drop(f);L.splice(L.indexOf(f),1)}(core?add:piece140)(k,im);dirty=true}catch(e){console.error(e)}busy.delete(k)}
function reliefs(now){if(now-look0<300)return;look0=now;if(busy.size)return;
  if(busyFilm())return;if(!free){if(!playing&&sec>=END-.05&&!covered())return;const k=SHOW.find(k=>!here2(k));if(k)bring(k,SHOW);return}
  if(C.D>190)return;const[x,z]=at(),near=O=>Object.keys(O).map(k=>[gap(k,x,z),k]).sort((a,b)=>a[0]-b[0]),[pd,p]=near(PA)[0];if(pd<40&&!here2(p)){bring(p);return}if(tmode&&C.D>110)return;
  // the massif in view first, then its neighbour; a relief is only given up for one that is clearly nearer
  const worst=cores.length<MAXC?1e9:Math.max(...cores.map(f=>gap(f.k,x,z)));for(const[d,k]of near(CO).slice(0,3))if(d<34&&!here2(k)&&d<worst-12){bring(k);return}}
const pace=dt=>{if(!rec)return dt;if(vid.ended&&sec>vid.duration-.3)return dt;if(vid.seeking||vid.readyState<3||vid.paused)return 0;const d=vid.currentTime-sec;return Math.abs(d)>.1?d:Math.max(0,dt+d*.12)};
// what the visitor sees first is ready before the wait ends; on a very slow line, the film starts after a while with what has come
const full=f=>{f.on();f.ok=true;f.set(1)},nap=()=>new Promise(r=>setTimeout(r,0));
let begun=false,film0;const rolled=new Promise(r=>film0=r);const more=(async()=>{const L=ORD;if(FIRST){await roll;if(rec){film.size(true);film0();await Promise.all(L.map(stash))}}if(!rec)await Promise.all(L.map(k=>fetched(k).catch(()=>{})));for(const k of L){await bring(k);const f=[...cores,...patches].find(f=>f.k===k);if(f&&!f.ok&&!begun){while(f.jobs.length&&!begun){f.run(1);await nap()}if(!f.jobs.length)full(f)}goal=Math.min(.98,Math.max(goal,.86)+.12/L.length);if(!begun)fill(goal)}})();
// the light reaches the top, then the film begins
await Promise.race([more,rolled,new Promise(r=>setTimeout(r,45000))]);await topped();
let want;if(GATE){want=await chosen;const s=want&&await sound;if(s)await Promise.race([s.prepare(),new Promise(r=>setTimeout(r,4000))]);ungate()}
begun=true;ld.style.opacity=0;ld.style.pointerEvents='none';setTimeout(()=>ld.remove(),1100);const s0=byHash();if(back&&back.free){sec=END;render();here_=asked();fly(back.G);if(back.tmode||back.dark)mode(back.tmode,back.dark);if(back.tmode){setClock(back.CL);settle()}Object.assign(C,G);trip=null;icon(false)}
else if(back){sec=back.sec;setPlay(back.playing)}else if(s0){sec=END;render();here_=asked();goTo(s0)}else setPlay(GATE||playing);sound.then(s=>s&&s.begin(want));requestAnimationFrame(t=>{prev=t;requestAnimationFrame(loop)});
if(/[?&]diag/.test(location.search))import('./diag.js').then(m=>m.diag({vid,gl,state:()=>({file:rec?file:'live',sec,free})}));

};
start().catch(e=>{console.error(e);if(gated)ungate();$('lt').style.cssText='position:static;width:auto;height:auto;clip-path:none';$('lt').textContent='The 3D view could not start on this device ('+e.message+').'});
