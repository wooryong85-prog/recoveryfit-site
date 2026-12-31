import {ImageClassifier} from './vision/vision_bundle.mjs'
let active
async function checked(name,count,hash){
 const url=new URL('./vision/'+hash,import.meta.url).href
 const bag=await globalThis.caches?.open('pt3-vision-v1').catch(()=>null)
 const known=await bag?.match(url).catch(()=>null)
 let b
 if(known)b=await known.arrayBuffer()
 else{
  const parts=[]
  const next=async()=>{while(queue.length){const i=queue.shift()
   const r=await fetch(new URL('./vision/'+name+'-'+i+'.bin',import.meta.url),{credentials:'omit',signal:globalThis.AbortSignal?.timeout?.(60000)})
   if(!r.ok)throw Error('인식 파일을 불러오지 못했습니다.')
   parts[i]=await r.arrayBuffer()
  }}
  const queue=Array.from({length:count},(_,i)=>i)
  await Promise.all([next(),next(),next()])
  b=await new Blob(parts).arrayBuffer()
 }
 const v=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('')
 if(v!==hash){await bag?.delete(url);throw Error('인식 파일을 확인하지 못했습니다.')}
 if(!known)await bag?.put(url,new Response(b)).catch(()=>{})
 return b
}
async function start(){
 const [model,wasm]=await Promise.all([
  checked('aiy',11,'03dd6d9129501f97be00775d9e17b5d9ad13be730149352adb8f4ca953b7a650'),
  checked('mp',6,'cb3ec20026a9aecc2a81a93c25630ceb5389297ddb7a5f0bd61dd09cde606b9b')
 ])
 const wasmBinaryPath=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}))
 try{return await ImageClassifier.createFromOptions({wasmLoaderPath:new URL('./vision/vision_wasm_internal.js',import.meta.url).href,wasmBinaryPath},{baseOptions:{modelAssetBuffer:new Uint8Array(model),delegate:'CPU'},displayNamesLocale:'en',maxResults:5,runningMode:'IMAGE'})}
 finally{URL.revokeObjectURL(wasmBinaryPath)}
}
export async function classify(image){
 const model=await(active??=start().catch(e=>{active=null;throw e}))
 return model.classify(image).classifications[0].categories
}

const names={4:'망고 찹쌀밥',30:'카레라이스',107:'찹쌀떡',111:'가지튀김',205:'도시락',208:'미소된장국',210:'주먹밥',212:'튀김',213:'떡',231:'치즈버거',233:'사과파이',234:'우동',239:'오믈렛',242:'프렌치토스트',246:'김치',254:'클럽 샌드위치',258:'핫도그',260:'미트볼',262:'감자 샐러드',267:'와플',268:'팬케이크',273:'부리토',281:'로스트 비프',283:'프라이드 치킨',309:'프로즌 요거트',317:'파운드케이크',348:'부대찌개',363:'미역국',368:'볶음우동',386:'카야 토스트',442:'핫도그',445:'만두',450:'치킨 너겟',451:'불고기',454:'으깬 감자',467:'브라우니',469:'중화면',471:'볶음밥',472:'시카고 피자',475:'야키소바',477:'치즈케이크',485:'해장국',491:'치킨 카레',517:'웨지감자',533:'꼬리곰탕',543:'프라이드 치킨',568:'우육면',572:'흰쌀밥',588:'버터 치킨',635:'탄두리 치킨',639:'구운 감자',650:'호떡',678:'참치 샌드위치',685:'순두부찌개',688:'나박김치',691:'백김치',707:'육회',710:'비빔밥',714:'치킨 샌드위치',731:'치즈 감자튀김',763:'컵케이크',813:'그릭 샐러드',833:'레드벨벳 케이크',855:'국',861:'갈비찜',862:'아귀찜',874:'김밥',894:'된장찌개',931:'닭갈비',956:'콥 샐러드',997:'냉면',1076:'갈비탕',1085:'만둣국',1088:'오리탕',1147:'마카로니 샐러드',1154:'하이라이스',1170:'카프레제 샐러드',1177:'김치볶음밥',1193:'김치찌개',1234:'초밥',1252:'삼계탕',1262:'가츠동',1287:'떡국',1349:'막국수',1369:'잡채',1427:'채소 샐러드',1431:'오므라이스',1445:'라면',1457:'설렁탕',1471:'찌개',1473:'떡',1516:'계란찜',1555:'매운탕',1666:'김치전',1699:'감자탕',1748:'돈가스',1862:'파스타 샐러드',1940:'소시지',1948:'샌드위치',1961:'닭볶음탕'}
const common={'dongchimi':'동치미','kal-guksu':'칼국수','janchi-guksu':'잔치국수','banchan':'반찬','muffin':'머핀','bagel':'베이글','chow mein':'볶음면','yakitori':'닭꼬치','enchilada':'엔칠라다','hot pot':'전골','doughnut':'도넛','churro':'추로스','macaron':'마카롱','tiramisu':'티라미수','croissant':'크루아상','taco':'타코','sundae':'선데 아이스크림','onion ring':'양파링','poutine':'푸틴','lasagne':'라자냐','french fries':'감자튀김','risotto':'리소토','tortilla':'토르티야','pad thai':'팟타이','pho':'쌀국수','fish and chips':'피시 앤 칩스','spring roll':'춘권','takoyaki':'타코야키','okonomiyaki':'오코노미야키','oatmeal':'오트밀','congee':'죽','sashimi':'회','ice cream':'아이스크림','baked beans':'베이크드 빈','brownie':'브라우니','paella':'파에야','spaghetti':'스파게티','carbonara':'카르보나라'}
const generic={'pizza':'피자','burger':'버거','sandwich':'샌드위치','salad':'샐러드','spaghetti':'스파게티','pasta':'파스타','chicken':'닭고기 요리','fried rice':'볶음밥','noodle':'면 요리','cake':'케이크','omelet':'오믈렛','steak':'스테이크','hot dog':'핫도그','toast':'토스트','curry':'카레','dumpling':'만두','soup':'수프','yogurt':'요거트','chocolate':'초콜릿','bread':'빵','sausage':'소시지','shrimp':'새우 요리','beef':'소고기 요리','rice':'밥 요리','porridge':'죽','potato':'감자 요리','cookie':'쿠키','kebab':'케밥','pie':'파이','egg':'달걀 요리','stew':'스튜'}
function localName(c){
 const s=(c.displayName||'').trim(),name=s.toLowerCase()
 if(!c.index||!name||name.startsWith('/')||name.includes('background'))return ''
 if(names[c.index]||common[name])return names[c.index]||common[name]
 for(const [term,k] of Object.entries(generic))if(new RegExp('\\b'+term+'s?\\b').test(name))return k
 return s.length<=70?s:''
}
export function decide(results){
 const choices=Array.from(new Set(results.filter(x=>x.score>=0.05).map(localName).filter(Boolean))).slice(0,3)
 const best=results[0],lead=best?.score-(results[1]?.score||0)
 return {food:best?.score>=.32&&lead>=.1?localName(best):'',choices}
}
