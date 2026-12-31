let worker,last=0,cleanup,waiting=new Map()
function stop(reason){
 worker?.terminate();worker=null
 for(const record of waiting.values()){clearTimeout(record.timer);record.reject(Error(reason))}
 waiting.clear()
}
export async function classify(img){
 clearTimeout(cleanup)
 if(!worker){
  worker=new Worker(new URL('./scan/worker.mjs?v=270',import.meta.url),{type:'module'})
  worker.onerror=()=>stop('사진 인식 실행 오류')
  worker.onmessage=({data})=>{
   const rec=waiting.get(data.id)
   if(!rec)return
   clearTimeout(rec.timer);waiting.delete(data.id)
   if(data.error){rec.reject(Error(data.error));stop('사진 인식 파일 오류');return}
   rec.resolve(data.regions)
   if(!waiting.size)cleanup=setTimeout(()=>stop('idle'),75000)
  }
 }
 const canvas=document.createElement('canvas'),ratio=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight))
 const width=canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio)),height=canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
 const ctx=canvas.getContext('2d')
 ctx.drawImage(img,0,0,width,height)
 const pixels=ctx.getImageData(0,0,width,height).data.buffer,id=++last
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>stop('분석 시간이 초과됐습니다.'),150000)
  waiting.set(id,{resolve,reject,timer})
  worker.postMessage({id,pixels,width,height},[pixels])
 })
}

// Compare independent views. CLIP similarity is not a probability.
const skip=new Set(['기타','식기','식사','아침 식사','@음료 용기','@음료'])
const meals=new Set(['한식','도시락'])
const vessel=new Set(['cup','bottle','wine'])
const cocoa={apple:'사과',banana:'바나나',orange:'오렌지·귤',carrot:'당근',broccoli:'브로콜리',sandwich:'샌드위치',hotdog:'핫도그',pizza:'피자',cake:'케이크',donut:'도넛'}
const broad=[
 [['삶은 달걀','달걀프라이','스크램블 에그','달걀말이','오믈렛','달걀찜'],'달걀'],
 [['김치찌개','된장찌개','부대찌개','순두부찌개','국·찌개'],'국·찌개'],
 [['@카페라테','@블랙커피','@아이스 커피'],'@커피'],
 [['삼겹살','돼지고기','보쌈','족발','제육볶음'],'돼지고기'],
 [['닭가슴살','닭구이','치킨'],'닭고기'],
 [['김치','깍두기'],'김치'],
 [['샌드위치','햄버거'],'샌드위치·버거']
]
const clean=s=>s.replace(/^@/,'')
const beverage=n=>n?.startsWith('@')
const uncertain=new Set(['참치','닭가슴살','보쌈','삼겹살','족발','@소주','@두유','@단백질 음료','@에너지 음료','@맥주','@와인','햄','@블랙커피'])
export function decide(regions){
 if(!regions?.length)return {food:'',choices:[]}
 const whole=regions[0],winner=whole.scores[0][0]
 const dishes=new Map(),options=new Map()
 function candidate(n,s){
  if(!n||skip.has(n)||meals.has(n))return
  const key=clean(n)
  options.set(key,Math.max(options.get(key)||0,s))
 }
 function add(n,s){
  if(!n||skip.has(n))return
  dishes.set(n,Math.max(dishes.get(n)||0,s))
 }
 const support=(n,margin=.009)=>regions.slice(1).filter(b=>b.scores[0][0]===n&&b.scores[0][1]-b.scores[1][1]>=margin).length
 const group=([a,b])=>broad.find(([set])=>set.includes(a[0])&&set.includes(b[0]))?.[1]
 const [first,second]=whole.scores,lead=first[1]-second[1]
 const agree=support(winner),general=group(whole.scores)
 const safe=first[1]>=.278&&lead>=.014&&(agree>=1||lead>=.032)&&(!uncertain.has(winner)||lead>=.022||beverage(winner)&&agree>=3&&lead>.017)
 if(!skip.has(winner)){
  if(general&&lead<.021&&first[1]>=.286&&(general!=='돼지고기'||lead>=.012&&agree>=2)&&(general!=='@커피'||!whole.scores.some(([n,s])=>n==='@차'&&first[1]-s<.012)))add(general,2)
  else if(safe||first[1]>=.3&&lead>=.022&&!uncertain.has(winner)||first[1]>=.282&&lead>=.008&&agree>=3&&!uncertain.has(winner))add(winner,2)
  else if(meals.has(winner)&&first[1]>.338)add(winner,1)
  for(const [n,s] of whole.scores.slice(0,4))if(s>.258&&first[1]-s<.032)candidate(n,s+.07)
 }
 for(const b of regions.slice(1)){
  const [[n,s],[n2,s2]]=b.scores,gap=s-s2
  const vesselHit=vessel.has(b.type),bowl=b.type==='bowl',obj=vesselHit||bowl
  const area=b.w*b.h
  const detected=cocoa[b.type]
  const drink=beverage(n)
  const same=support(n)
  const grouped=group(b.scores)
  if(vesselHit&&b.prob>.35){
   const best=b.scores.find(([v])=>beverage(v)&&!skip.has(v))
   if(best&&best[1]>=s-.027&&best[1]>.272)candidate(best[0],best[1]+.065)
  }
  if(detected&&b.prob>.42&&b.scores.slice(0,4).some(([v,p])=>v===detected&&s-p<.026))candidate(detected,s+.038)
  if(skip.has(n)||meals.has(n)||s<.266)continue
  const confirmed=detected===n||detected==='샌드위치'&&n==='햄버거'
  const extra=b.type==='zone'
  if(detected&&!confirmed&&(area<.045||regions.filter(o=>o.type===b.type).length>=3))continue
  if(detected&&area<.12&&regions.some(o=>o.type==='bowl'&&o.prob>.62&&o.w*o.h>.28&&b.x+b.w/2>o.x&&b.x+b.w/2<o.x+o.w&&b.y+b.h/2>o.y&&b.y+b.h/2<o.y+o.h))continue
  if(vesselHit&&!drink)continue
  if(bowl&&drink&&!beverage(winner)&&support(n,0)<2)continue
  if(gap>.005||obj||same>=2)candidate(n,s+Math.min(gap,.04)+(obj ? .023:0))
  if(gap<.016&&obj&&s2>.275&&beverage(n2)===drink)candidate(n2,s2+.01)
  if(dishes.has(n))continue
  if(n===winner){
   if(confirmed&&s>=.292&&b.prob>.4&&same>=1||vesselHit&&drink&&b.prob>.52&&s>=.297&&gap>=.016||bowl&&drink&&same>=2&&s>=.308&&gap>.013)add(n,1.5)
   continue
  }
  if(area>.9)continue
  if(grouped&&dishes.has(grouped))continue
  const votes=same>=2&&gap>.016&&s>.30
  const lift=s-(whole.scores.find(([v])=>v===n)?.[1]||.25)
  const solid=b.prob>.48&&s>.305&&gap>=.016&&lift>.019
  if(drink){
   if(vesselHit){
    // JPEG compression can move close drink scores. Require agreement across
    // vessel, wider view and full image before accepting a narrow margin.
    const corroborated=b.prob>.77&&s>=.30&&gap>0&&!uncertain.has(n)&&
     whole.scores.slice(0,4).some(([label,v])=>label===n&&v>=.265)&&
     regions.some(r=>r!==b&&!vessel.has(r.type)&&r.type!=='whole'&&r.scores[0][0]===n&&r.scores[0][1]>.30&&r.scores[0][1]-r.scores[1][1]>.005)
    if(!corroborated&&(b.prob<.43||s<.291||gap<.011&&(b.prob<.72||support(n,0)<2)||gap<.007))continue
    if(beverage(winner)&&dishes.has(winner)&&!regions.some(a=>a!==b&&vessel.has(a.type)&&a.prob>.44&&a.scores[0][0]===winner)&&lead>.016)continue
   }else if(bowl){
    if(support(n,0)<2||s<.30||gap<.012)continue
   }else if(!extra||gap<.025||s<.31||same<2)continue
   if(uncertain.has(n)&&gap<.025&&same<2)continue
  }else if(confirmed){
   if(b.prob<.36||gap<.012||s<.283||area<.07&&gap<.024)continue
  }else if(bowl){
   if(!(solid||votes&&b.prob>.32||same>=2&&gap>.01&&s>.292))continue
  }else if(extra){
   if(!(s>=.284&&gap>.016&&same>=2||s>.309&&gap>.029&&lift>.02))continue
  }else if(detected){
   if(!(same>=2&&gap>.013&&s>.286&&area>.13||b.prob>.65&&gap>.029&&s>.3&&area>.13||b.type==='broccoli'&&n==='샐러드'&&gap>.04&&s>.32))continue
  }else{
   if(!votes||lift<.024||s<.319||gap<.023||!['한식','아침 식사','도시락','식사','과일'].includes(winner))continue
  }
  if(uncertain.has(n)&&gap<.023)continue
  if(!drink&&area<.042&&same<2)continue
  if(n==='소스'||n==='식사')continue
  add(n,s+gap+(obj ? .12:0))
 }
 let accepted=Array.from(dishes.keys()).sort((a,b)=>dishes.get(b)-dishes.get(a))
 if(accepted.some(n=>!meals.has(n)&&!beverage(n)))accepted=accepted.filter(n=>!meals.has(n))
 // Avoid double counting varying levels of detail for the same visual item.
 for(const [set,parent] of broad)if(accepted.includes(parent))accepted=accepted.filter(n=>n===parent||!set.includes(n))
 if(accepted.includes('@오렌지 주스'))accepted=accepted.filter(n=>n!=='오렌지·귤')
 if(accepted.includes('@커피')&&accepted.includes('@카페라테')&&accepted.includes('@블랙커피'))accepted=accepted.filter(n=>n!=='@커피')
 if(winner==='@음료 용기')accepted=accepted.filter(n=>!beverage(n))
 accepted=accepted.sort((a,b)=>Number(beverage(a))-Number(beverage(b))).slice(0,5).map(clean)
 const picks=Array.from(options.keys()).filter(n=>!accepted.includes(n)).sort((a,b)=>options.get(b)-options.get(a))
 return {food:accepted.join(', '),choices:[...accepted,...picks.slice(0,6)]}
}
