// Reads a relief: 9/7 wavelet coefficients, rounded, then gzipped, then written as text. Gives heights in quarters of a metre, high byte then low byte.
// Runs in a worker, so the picture never freezes; app.js also imports it when workers are refused.
export async function decode(gz,half){
  // the file is a JSON list of base64 lines: every host serves and reviews it as plain text
  const parts=JSON.parse(new TextDecoder().decode(gz)).map(t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
  const buf=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [W,H,L,ne]=new Int32Array(buf,0,4),st=new Float32Array(buf,16,3*L);let o=16+12*L;const es=new Uint16Array(buf,o,ne);o+=(ne+(ne&1))*2;const B=new Uint8Array(buf);
  let w=W>>L,h=H>>L,n=w*h,a=new Float32Array(n);
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){const u=B[o+k]|B[o+k+n]<<8,d=u&1?-(u+1>>1):u>>1;a[k]=x?a[k-1]+d:y?a[k-w]+d:d}
  for(let k=0;k<n;k++)a[k]*=16;o+=2*n;
  // offsets of the bands, finest first in the file
  const off=[],eo=[];{let q=o,e=0;for(let i=0;i<L;i++){const m=(W>>i+1)*(H>>i+1);off.push(q);eo.push(e);for(let k=q;k<q+3*m;k++)if(B[k]===255)e++;q+=3*m}}
  const a1=-1.586134342,a2=-.05298011854,a3=.8829110762,a4=.4435068522,K=1.149604398;
  for(let i=L-1;i>=0;i--){
    const w2=w*2,h2=h*2,m=w*h,out=new Float32Array(w2*h2),s=new Float32Array(w),d=new Float32Array(w);let e=eo[i];
    const band=[new Float32Array(m),new Float32Array(m),new Float32Array(m)];
    for(let j=0;j<3;j++){const t=st[i*3+j],b=band[j],q=off[i]+j*m;for(let k=0;k<m;k++){let v=B[q+k];if(v===0)continue;if(v===255)v=es[e++];b[k]=(v&1?-(v+1>>1):v>>1)*t}}
    const row=(A,D,k,y)=>{ // one line, sideways, written on row y
      for(let x=0;x<w;x++){s[x]=A[k+x]/K;d[x]=D[k+x]*K}
      let p=d[0];for(let x=0;x<w;x++){s[x]-=a4*(d[x]+p);p=d[x]}
      for(let x=0;x<w-1;x++)d[x]-=a3*(s[x]+s[x+1]);d[w-1]-=a3*2*s[w-1];
      p=d[0];for(let x=0;x<w;x++){s[x]-=a2*(d[x]+p);p=d[x]}
      for(let x=0;x<w-1;x++)d[x]-=a1*(s[x]+s[x+1]);d[w-1]-=a1*2*s[w-1];
      for(let x=0,q=y*w2;x<w;x++){out[q++]=s[x];out[q++]=d[x]}};
    for(let y=0;y<h;y++){row(a,band[0],y*w,2*y);row(band[1],band[2],y*w,2*y+1)}
    for(let y=0;y<h2;y++){const f=y&1?K:1/K;for(let k=y*w2,z=k+w2;k<z;k++)out[k]*=f}
    // the same steps, up and down: even rows from their odd neighbours, then the reverse
    const lift=(y0,c)=>{for(let y=y0;y<h2;y+=2){let u=y-1,v=y+1;if(u<0)u=1;if(v>=h2)v=h2-2;const q=y*w2,U=u*w2,V=v*w2;for(let x=0;x<w2;x++)out[q+x]-=c*(out[U+x]+out[V+x])}};
    lift(0,a4);lift(1,a3);lift(0,a2);lift(1,a1);a=out;w=w2;h=h2}
  const pack=(f,n)=>{const r=new Uint8Array(n*2);for(let k=0;k<n;k++){let v=f(k)*4+.5|0;if(v<0)v=0;r[2*k]=v>>8;r[2*k+1]=v&255}return r};
  const res={w:W,h:H,full:pack(k=>a[k],W*H)};
  if(half){const x2=W>>1;res.half=pack(k=>{const q=(k/x2|0)*2*W+(k%x2)*2;return(a[q]+a[q+1]+a[q+W]+a[q+W+1])*.25},x2*(H>>1))}
  return res}
if(typeof document==='undefined'&&typeof self!=='undefined'&&self.postMessage)self.onmessage=async e=>{const{id,gz,half}=e.data;try{const r=await decode(gz,half);self.postMessage({id,r},[r.full.buffer,...(r.half?[r.half.buffer]:[])])}catch(x){self.postMessage({id,err:String(x)})}};
