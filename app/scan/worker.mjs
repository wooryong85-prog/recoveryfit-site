// PT3 2.7. All inference runs in a dedicated worker. Only static model files are fetched.
import * as ort from './ort.wasm.min.mjs'
let session,detector,labels,dict
const files={"clip":[24,"583fd1110a514667812fee7d684952aaf82a99b959760c8d7dca7e0ab9839299"],"ort":[3,"71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4"],"locate":[1,"c789161ed43c8269fcd4e67c67eeeb4e80c622da2eb296a20bc6007bd18a0b7d"]}
async function asset(name){
 const [parts,expected]=files[name],bag=await globalThis.caches?.open('pt3-scan-v1').catch(()=>null)
 const key=new URL('./'+expected,import.meta.url).href
 const cache=await bag?.match(key).catch(()=>null)
 let body
 if(cache)body=await cache.arrayBuffer()
 else {
  const segments=[],q=Array.from({length:parts},(_,i)=>i)
  async function get(){while(q.length){
   const i=q.shift(),r=await fetch(new URL('./'+name+'-'+i+'.bin',import.meta.url),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(75000)})
   if(!r.ok)throw Error('model download')
   segments[i]=await r.arrayBuffer()
  }}
  await Promise.all([get(),get(),get()])
  body=await new Blob(segments).arrayBuffer()
 }
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),n=>n.toString(16).padStart(2,'0')).join('')
 if(sum!==expected){await bag?.delete(key);throw Error('model checksum')}
 if(!cache)await bag?.put(key,new Response(body)).catch(()=>{})
 return new Uint8Array(body)
}
async function setup(){
 ort.env.wasm.numThreads=1
 ort.env.wasm.proxy=false
 ort.env.wasm.wasmBinary=await asset('ort')
 ort.env.wasm.wasmPaths={mjs:new URL('./ort-wasm-simd-threaded.mjs',import.meta.url).href}
 const opts={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false}
 detector=await ort.InferenceSession.create(await asset('locate'),opts)
 session=await ort.InferenceSession.create(await asset('clip'),opts)
 labels=await(await fetch(new URL('./names.json?v=270',import.meta.url))).json()
 dict=new Float32Array(await(await fetch(new URL('./embeddings.bin?v=270',import.meta.url))).arrayBuffer())
 if(dict.length!==labels.length*512)throw Error('label mismatch')
}
function overlap(a,b){
 const cross=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
 return cross/(a.w*a.h+b.w*b.h-cross||1)
}
const targets={39:'bottle',40:'wine',41:'cup',45:'bowl',46:'banana',47:'apple',48:'sandwich',49:'orange',50:'broccoli',51:'carrot',52:'hotdog',53:'pizza',54:'donut',55:'cake'}
const canvas=new OffscreenCanvas(416,416),ctx=canvas.getContext('2d',{willReadFrequently:true})
async function locate(img){
 const N=416,P=N*N,scale=N/Math.max(img.width,img.height),dw=img.width*scale,dh=img.height*scale
 ctx.fillStyle='#727272';ctx.fillRect(0,0,N,N);ctx.drawImage(img,0,0,dw,dh)
 const data=ctx.getImageData(0,0,N,N).data,x=new Float32Array(3*P)
 for(let i=0;i<P;i++){x[i]=data[4*i+2];x[i+P]=data[4*i+1];x[i+2*P]=data[4*i]}
 const pred=(await detector.run({images:new ort.Tensor('float32',x,[1,3,N,N])})).output.data
 const boxes=[]
 let off=0
 for(const stride of [8,16,32])for(let j=0;j<N/stride;j++)for(let i=0;i<N/stride;i++,off+=85){
  if(pred[off+4]<.15)continue
  let cls=0
  for(let c=1;c<80;c++)if(pred[off+5+c]>pred[off+5+cls])cls=c
  const prob=pred[off+4]*pred[off+5+cls],type=targets[cls]
  if(!type||prob<.18)continue
  const cx=(pred[off]+i)*stride/dw,cy=(pred[off+1]+j)*stride/dh
  const w=Math.exp(pred[off+2])*stride/dw,h=Math.exp(pred[off+3])*stride/dh
  const left=Math.max(0,cx-w/2),top=Math.max(0,cy-h/2)
  const b={x:left,y:top,w:Math.min(1,cx+w/2)-left,h:Math.min(1,cy+h/2)-top,type,prob}
  if(b.w>.045&&b.h>.045&&b.w*b.h>.009)boxes.push(b)
 }
 const objects=[]
 for(const b of boxes.sort((a,b)=>b.prob-a.prob))if(!objects.some(o=>overlap(o,b)>.4))objects.push(b)
 return objects.slice(0,7)
}
function expand(b,margin){
 const x=Math.max(0,b.x-b.w*margin),y=Math.max(0,b.y-b.h*margin)
 return {...b,x,y,w:Math.min(1,b.x+b.w*(1+margin))-x,h:Math.min(1,b.y+b.h*(1+margin))-y}
}
async function encode(img,b){
 const N=224,P=N*N,iw=img.width,ih=img.height
 const ratio=b.w*iw/(b.h*ih),w=N*Math.min(1,ratio*1.4),h=N*Math.min(1,1.4/ratio)
 ctx.fillStyle='#7b7568';ctx.fillRect(0,0,N,N);ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,b.x*iw,b.y*ih,b.w*iw,b.h*ih,(N-w)/2,(N-h)/2,w,h)
 const px=ctx.getImageData(0,0,N,N).data,x=new Float32Array(P*3)
 for(let i=0;i<P;i++){
  x[i]=(px[4*i]/255-.48145466)/.26862954
  x[i+P]=(px[4*i+1]/255-.4578275)/.26130258
  x[i+2*P]=(px[4*i+2]/255-.40821073)/.27577711
 }
 const emb=(await session.run({pixel_values:new ort.Tensor('float32',x,[1,3,224,224])})).image_embeds.data
 const norm=Math.hypot(...emb)||1
 const scores=labels.map((name,i)=>{
  let dot=0
  for(let j=0;j<512;j++)dot+=dict[i*512+j]*emb[j]
  return [name,dot/norm]
 }).sort((a,b)=>b[1]-a[1])
 return {...b,scores:scores.slice(0,14)}
}
async function scan(img){
 const objects=await locate(img)
 const areas=[{x:0,y:0,w:1,h:1,type:'whole'},...objects.map(b=>expand(b,.1))]
 const full=await encode(img,areas[0])
 const aspect=img.width/img.height
 // Cover areas with no detector box, including a second plate or glass at the edge.
 if(aspect>=1.18||aspect<=.85){
  const horizontal=aspect>=1,count=Math.max(aspect,1/aspect)>1.95?3:2
  for(let i=0;i<count;i++){
   const a=Math.max(0,i/count-.035),b=Math.min(1,(i+1)/count+.035)
   const box=horizontal?{x:a,y:0,w:b-a,h:1}:{x:0,y:a,w:1,h:b-a}
   if(!areas.some(o=>overlap(o,box)>.74))areas.push({...box,type:'zone'})
  }
 }
 const multi=['식사','한식','아침 식사','도시락','과일'].includes(full.scores[0][0])
 if(multi||objects.length<3){
  for(const y of [0,.46])for(const x of [0,.46]){
   const b={x,y,w:.54,h:.54,type:'tile'}
   if(!areas.some(a=>overlap(b,a)>.65))areas.push(b)
  }
 }
 if(!objects.length||multi)areas.push({x:.15,y:.15,w:.7,h:.7,type:'center'})
 const all=[full]
 for(const b of areas.slice(1,13))all.push(await encode(img,b))
 return all
}
let init,chain=Promise.resolve()
self.onmessage=({data:{id,pixels,width,height}})=>{
 chain=chain.then(async()=>{
  try{
   await (init??=setup())
   const c=new OffscreenCanvas(width,height)
   c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels),width,height),0,0)
   self.postMessage({id,regions:await scan(c)})
  }catch(e){self.postMessage({id,error:String(e.message).slice(0,160)})}
 })
}

