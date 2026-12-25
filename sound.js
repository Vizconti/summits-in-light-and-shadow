// Sound for "Summits in Light and Shadow", version 2. Everything is computed in the browser: no audio file, no rights to clear.
// Wind comes in gusts and falls back to near silence. One quiet note when a summit lights up, none for an unclimbed one.
// Gusts and notes are computed once, while the page loads; playing them then costs the device almost nothing,
// and they are placed on the audio clock, so a picture that stutters does not make the sound stutter.
// Entry point: mountSound(), at the end.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>t*t*(3-2*t);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const slow=(t,k)=>{const i=Math.floor(t);return mix(hash(i+k*57),hash(i+1+k*57),ss(t-i))}; // smooth random curve, 0 to 1

// How present the wind is for a camera at h km: full among the summits, thin above them, nothing from space.
const AIR=[[0,.4],[3,.5],[6,1],[9.8,1],[14,.66],[22,.48],[45,.26],[90,.10],[180,.02],[300,0]];
export const air=h=>{let i=1;while(i<AIR.length-1&&h>AIR[i][0])i++;const[a,b]=AIR[i-1],[c,d]=AIR[i];return mix(b,d,clamp((h-a)/(c-a)))};

const STEP=[6050,6200,6350,6500,6700,6900,7150,7500,8000],SC=[0,2,7,9,12,14,19,21,24,26]; // higher summits ring higher, on five notes that never clash
const GUST=[9,11,13],BED=12,NOTE=4.6,LOW=8;
const offline=n=>{for(const r of[22050,44100])try{return new OfflineAudioContext(2,Math.ceil(n*r),r)}catch(e){}throw Error('no audio')};
const node=c=>({G:(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},F:(type,f,q,to)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b},P:(p,to)=>{const n=c.createStereoPanner();n.pan.value=p;n.connect(to);return n}});
const slice=(b,a,n)=>{const r=b.sampleRate,i=Math.round(a*r),o=new AudioBuffer({numberOfChannels:2,length:Math.round(n*r),sampleRate:r});for(let c=0;c<2;c++)o.copyToChannel(b.getChannelData(c).subarray(i,i+o.length),c);return o};

// three gusts, each rising, wavering and falling, then a breath of air that loops
export async function makeWind(){
  const X=1.5,ends=[];let T=0;for(const g of GUST){ends.push([T,g]);T+=g}const c=offline(T+BED+X),{G,F,P}=node(c),SR=c.sampleRate,R=rng(1953);
  const pink=s=>{const n=Math.round(SR*s),b=c.createBuffer(1,n,SR),d=b.getChannelData(0);let a=0,e=0,k=0;for(let i=0;i<n;i++){const v=R()*2-1;a=.99765*a+v*.099046;e=.963*e+v*.2965164;k=.57*k+v*1.0526913;d[i]=(a+e+k+v*.1848)*.12}const q=c.createBufferSource();q.buffer=b;q.loop=true;q.start();return q};
  const soft=F('lowpass',1700,.3,c.destination),cut=F('highpass',90,.4,soft); // no hiss, no pressure on the ears
  [[-1,pink(11.3)],[1,pink(13.7)]].forEach(([side,n],j)=>{
    const p=P(side*.6,cut),L=(type,f,q)=>{const g=G(0,p),b=F(type,f,q,g);n.connect(b);return[b.frequency,g.gain]};
    const b1=L('bandpass',300,1),b2=L('bandpass',600,1.8),w=L('bandpass',760,13);
    const curve=(P,f)=>{const v=new Float32Array(Math.ceil((T+BED+X)*20));for(let i=0;i<v.length;i++)v[i]=f(i/20);P.setValueCurveAtTime(v,0,T+BED+X-.01)};
    const env=t=>{for(const[a,g]of ends)if(t<a+g){const u=(t-a)/g;return[ss(clamp(u/.36))*ss(clamp((1-u)/.55)),t]}return[-1,t]};
    const at=t=>{const[e]=env(t);if(e<0)return[.16,.16];const g=e*(.72+.28*slow(t*.45,1)),q=e*(.55+.45*slow(t*.6+9,4+j));return[g,q]},bed=t=>env(t)[0]<0;
    curve(b1[0],t=>230+250*at(t)[0]);curve(b1[1],t=>bed(t)?.10:1.5*at(t)[0]**1.4);
    curve(b2[0],t=>400+480*at(t)[1]);curve(b2[1],t=>bed(t)?.022:1.15*at(t)[1]**2);
    curve(w[0],t=>560+330*at(t)[0]);curve(w[1],t=>bed(t)?0:.55*at(t)[0]**4)});
  const b=await c.startRendering(),gusts=ends.map(([a,g])=>slice(b,a,g)),bed=slice(b,T,BED+X),n=Math.round(BED*SR),x=Math.round(X*SR),loop=new AudioBuffer({numberOfChannels:2,length:n,sampleRate:SR});
  for(let k=0;k<2;k++){const s=bed.getChannelData(k),d=loop.getChannelData(k);for(let i=0;i<n;i++)d[i]=i<x?s[i]*Math.sqrt(i/x)+s[n+i]*Math.sqrt(1-i/x):s[i]} // closes on itself without a click
  return{gusts,bed:loop}}

// the notes, with the large space around them
export async function makeNotes(){
  const N=SC.length,T=N*NOTE+LOW,c=offline(T),{G}=node(c),SR=c.sampleRate,R=rng(1909),len=Math.round(SR*3.4),ir=c.createBuffer(2,len,SR);
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<len;i++){const u=i/len;lp+=mix(.6,.1,Math.sqrt(u))*((R()*2-1)-lp);d[i]=lp*Math.pow(1-u,2.8)*Math.min(1,i/(SR*.03))}}
  const hall=c.createConvolver();hall.buffer=ir;hall.connect(c.destination);const bus=G(1,c.destination);bus.connect(G(1.1,hall));
  const ring=(t,f,v,d,up,parts)=>{for(const[m,a,k]of parts){const o=c.createOscillator(),g=G(0,bus);o.frequency.value=f*m;o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+up);g.gain.setTargetAtTime(0,t+up,d*k/4);o.start(t);o.stop(t+d*1.1)}};
  SC.forEach((s,i)=>ring(i*NOTE,146.83*2**(s/12+1),.045,2.4,.025,[[1,1,1],[2.01,.28,.5],[3.98,.08,.25]]));
  ring(N*NOTE,146.83,.11,5.5,.09,[[1,1,1],[2,.55,.8],[3,.30,.55],[4.02,.12,.35],[1.003,.5,1]]);
  const b=await c.startRendering(),cutAt=(a,n)=>{const o=slice(b,a,n),m=Math.round(.5*o.sampleRate);for(let k=0;k<2;k++){const d=o.getChannelData(k);for(let i=0;i<m;i++)d[d.length-1-i]*=i/m}return o};
  return{small:SC.map((_,i)=>cutAt(i*NOTE,NOTE)),low:cutAt(N*NOTE,LOW)}}

// Wind by situation: how loud a gust is, how long the calm lasts after it (s), how much air stays in between.
const MODES={film:{gust:.65,calm:[6,11],bed:1,least:0},time:{gust:.42,calm:[16,28],bed:.6,least:.22},free:{gust:.5,calm:[22,45],bed:.6,least:.12}};
export function soundscape(ctx){
  const{G,P}=node(ctx),out=G(1,ctx.destination);out.disconnect();const bus=G(0,out),bedG=G(0,bus),R=rng(Math.floor(ctx.sampleRate));let W=null,N=null,t0=-1,next=0,end=-99,high=true,lastV=-1,slot=-9;
  function gust(t,v){let i;do i=Math.floor(R()*W.gusts.length);while(i===lastV);lastV=i;const q=ctx.createBufferSource(),r=.9+.16*R();q.buffer=W.gusts[i];q.playbackRate.value=r;q.connect(P((R()-.5)*.5,G(v,bus)));q.start(t);end=t+q.buffer.duration/r}
  return{out,
    wind(w){W=w;const q=ctx.createBufferSource();q.buffer=w.bed;q.loop=true;q.connect(bedG);q.start()},
    notes(n){N=n},
    // about ten times a second: the time, the height of the camera in km, the situation
    tick(t,h,mode='film'){const M=MODES[mode],A=Math.max(M.least,air(h));bus.gain.setTargetAtTime(A,t,.35);if(!W)return;if(t0<0){t0=t;next=t}bedG.gain.setTargetAtTime(M.bed,t,1);
      const tired=mix(1,.6,clamp((t-t0-40)/140)); // the longer one listens, the softer it blows
      if(h>13)high=true;else if(h<10.8&&high){high=false;if(t>end+5)next=Math.min(next,t)} // coming down to the ridges wakes the wind
      const longest=end+M.calm[1];if(next>longest&&t0<t)next=longest;
      if(t>=next&&A>.08){gust(t,M.gust*tired);next=end+mix(...M.calm,R())}},
    // a note at time t on the audio clock. Small ones keep an even pace; one that would come too late is dropped.
    light(t,{alt=7000,pan=0,kind=0,gap=.24}={}){if(!N)return null;if(kind===3);else if(kind)slot=Math.max(slot,t+(kind===2?.45:.1));else{const s=Math.max(t,slot+gap);if(s-t>.6)return null;t=slot=s}
      const q=ctx.createBufferSource();q.buffer=kind===2?N.low:N.small[STEP.filter(h=>alt>=h).length];q.connect(P(clamp(pan,-.8,.8),G(kind?kind===3?1.25:1.5:1,out)));q.start(t);return t}}}

const ON='<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M2 6.5h3L9 3v12l-4-3.5H2z" fill="currentColor"/><path d="M11.5 6.3a4 4 0 010 5.4M13.7 4a7 7 0 010 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
 OFF='<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M2 6.5h3L9 3v12l-4-3.5H2z" fill="currentColor"/><path d="M12 7l4 4M16 7l-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

// button: an empty <button>. peaks: [{alt (m), x, z (km)}]. at: {film:[...],time:[...]}, for each peak the value of the clock at which it lights up, Infinity for never.
// kinds: {film:i=>0|1|2|3, time:...}: a small note, a louder one, the low note, a note kept exactly on its time. state(): {mode:'film'|'time'|'free', clock, run (is that clock running), h, x, z (camera, km), yaw}.
export function mountSound({button,context,peaks,at,kinds,state,volume=1}){
  // context: the audio opened by the visitor's click before the film, if any
  let ctx=null,S=null,master=null,made=null,on=false,timer=0,pulse=0,off=0,was=null,head=0,lt=0;
  // on: what is wanted; heard: what the browser really plays. The button only ever shows the second.
  const heard=()=>on&&!!ctx&&ctx.state==='running',KEY='summits-sound',refused=()=>{try{return localStorage.getItem(KEY)==='off'}catch(e){return false}},keep=b=>{try{localStorage.setItem(KEY,b?'on':'off')}catch(e){}};
  const make=()=>made||(made=makeWind().then(async w=>({w,n:await makeNotes()})));
  const show=()=>{const on=heard();button.innerHTML=on?ON:OFF;button.setAttribute('aria-pressed',on);button.setAttribute('aria-label','Sound');button.title=on?'Turn the sound off':'Turn the sound on'};
  const order={};for(const m in at)order[m]=at[m].map((v,i)=>[v,i]).filter(a=>Number.isFinite(a[0])).sort((a,b)=>a[0]-b[0]);
  const RATE={film:1.1,time:13},AHEAD={film:.2,time:0}; // how fast each clock can run, per second: anything faster is a jump along the slider, without notes. AHEAD: notes placed a little early, to ride out a slow frame
  function beat(){
    if(!ctx||ctx.state!=='running')return;const s=state(),t=ctx.currentTime+.04,m=s.mode;s.t=performance.now()/1000;if(t-lt>.1||t<lt){lt=t;S.tick(t,s.h,m)}
    if(at[m]&&s.run&&was&&was.mode===m){const d=s.clock-was.clock;if(d<0||d>RATE[m]*Math.min(3,s.t-was.t)+.15)head=s.clock;else{
      const to=s.clock+AHEAD[m];if(to>head){const due=order[m].filter(a=>a[0]>head&&a[0]<=to).map(a=>[kinds[m](a[1]),a[1],a[0]]).sort((a,b)=>b[0]-a[0]);head=to; // the ones that matter first
        for(const[k,i,c]of due){const p=peaks[i];S.light(t+(m==='film'?Math.max(0,c-s.clock):0),{gap:m==='film'?.135:.24,alt:p.alt,kind:k,pan:Math.sin(Math.atan2(p.x-s.x,s.z-p.z)-s.yaw)*.9})}}}}
    else head=s.clock;
    was=s}
  const frame=()=>{timer=requestAnimationFrame(frame);beat()};
  const fade=(v,k)=>{master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v,ctx.currentTime,k)};
  function set(b,soft=.5){
    on=b;show();clearTimeout(off);
    if(b){
      if(!ctx){const A=window.AudioContext||window.webkitAudioContext;ctx=context&&context()||new A({latencyHint:'playback'});S=soundscape(ctx);master=ctx.createGain();master.gain.value=0;ctx.onstatechange=show;S.out.connect(master).connect(ctx.destination);
        make().then(({w,n})=>{S.wind(w);S.notes(n)}).catch(e=>console.error(e))}
      ctx.resume().then(show,()=>{});was=null;fade(volume,soft);if(!timer){timer=requestAnimationFrame(frame);pulse=setInterval(beat,100)}}
    else if(ctx){fade(0,.15);off=setTimeout(()=>{cancelAnimationFrame(timer);clearInterval(pulse);timer=0;ctx.suspend()},900)}}
  button.onclick=()=>{const b=!heard();disarm();keep(b);try{set(b)}catch(e){console.error(e);button.hidden=true}};
  // Browsers refuse sound before the first click, touch or key: then it starts there, softly.
  const GO=['pointerup','click','keydown'],first=e=>{if(button.contains(e.target))return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;disarm();try{set(true,1.2)}catch(e){console.error(e)}},disarm=()=>GO.forEach(k=>removeEventListener(k,first,true));
  // want: the visitor's answer before the film, true or false; undefined where nothing was asked
  function begin(want){if(want!==undefined)keep(want);if(on||(want===undefined?refused():!want))return;try{set(true,want?.25:1.2)}catch(e){console.error(e);return}setTimeout(()=>{if(on&&!heard())GO.forEach(k=>addEventListener(k,first,true))},250)}
  if(!refused())make().catch(e=>console.error(e));
  document.addEventListener('visibilitychange',()=>{if(!ctx||!on)return;was=null;if(document.hidden)ctx.suspend();else ctx.resume().catch(()=>{})});
  show();return{set,begin,prepare:()=>make().catch(()=>{}),get on(){return on},get ctx(){return ctx},get out(){return master}}}
