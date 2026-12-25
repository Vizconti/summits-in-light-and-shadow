// ?diag : how smoothly the opening film plays on this computer. Nothing is sent anywhere.
export function diag({vid,gl,state}){
  const box=document.createElement('pre');box.style.cssText='position:fixed;left:8px;top:90px;z-index:99;margin:0;padding:10px 12px;background:#000c;color:#fff;font:13px/1.45 monospace;border-radius:8px;white-space:pre-wrap;max-width:min(92vw,560px);user-select:text';document.body.append(box);
  const x=gl.getExtension('WEBGL_debug_renderer_info'),gpu=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'unknown',shots=[['Everest',0,5.4],['K2',5.5,9.4],['Summits light up',9.5,32.6],['Machapuchare',32.7,40.4],['Whole range',40.5,49.5]].map(([n,a,b])=>({n,a,b,s:0,f:0,d:0,lost:0,late:0,worst:0}));
  let p=0,lost=0,cap='';const lostNow=()=>vid.getVideoPlaybackQuality?.().droppedVideoFrames??0;
  navigator.mediaCapabilities?.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="avc1.64002a"',width:1920,height:1080,bitrate:4e6,framerate:60}}).then(i=>cap=`smooth ${i.smooth}, by the graphics chip ${i.powerEfficient}`).catch(()=>{});
  const at=()=>{const{sec,free}=state();return free||vid.paused?null:shots.find(s=>sec>=s.a&&sec<s.b)};
  const page=t=>{requestAnimationFrame(page);const s=at(),e=t-p;p=t;const l=lostNow();if(s&&e<2000){s.s+=e;s.f++;if(e>50)s.late++;s.worst=Math.max(s.worst,e);s.lost+=l-lost}lost=l};requestAnimationFrame(page);
  if(vid.requestVideoFrameCallback){const f=()=>{const s=at();if(s)s.d++;vid.requestVideoFrameCallback(f)};vid.requestVideoFrameCallback(f)}
  setInterval(()=>{const{file}=state();box.textContent=`Film: ${file}  ${vid.videoWidth}x${vid.videoHeight}\nScreen: ${innerWidth}x${innerHeight} at ${devicePixelRatio}\nGraphics: ${gpu}\n60 images a second: ${cap}\n\n`+shots.filter(s=>s.s>300).map(s=>`${s.n}: film ${(s.d/s.s*1000).toFixed(0)}/s, page ${(s.f/s.s*1000).toFixed(0)}/s, lost ${s.lost}, late ${s.late}, worst ${s.worst.toFixed(0)} ms`).join('\n')},500)}
