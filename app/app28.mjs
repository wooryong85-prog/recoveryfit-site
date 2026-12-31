import {fmt,time,minutes,day,dow,blocks,overlap,active,check,late,defaultRate,ptProduct,paused} from './rules.mjs'
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal')
let S,I,page='',token=sessionStorage.pt3||'',info,month='',date='',picked=0,filter='',room=0,focus=0,oldId=0,selected=0,count=1,slot=-1,view='',watcher,gen=0,dialogAction,after,toastTimer,reply=0,week=false
let urls=new Map()
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icons={
 ticket:'M3 5h18v4a3 3 0 000 6v4H3v-4a3 3 0 000-6zM15 6v2m0 3v2m0 3v2',
 board:'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
 people:'M16 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4a4 4 0 010 7M22 21v-2a5 5 0 00-4-5',
 coach:'M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12M1 12h2m18 0h2',
 cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2',
 money:'M3 19V5m0 14h18M7 15l4-5 4 2 6-7m-5 0h5v5',
 wallet:'M20 8H5a2 2 0 010-4h13v4M3 6v12q0 2 2 2h15V8m0 4h-6v4h6',
 chat:'M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4M8 12h.1m4 0h.1m4 0h.1',
 settings:'M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0',
 check:'M5 12l4 4L19 6',plus:'M12 5v14M5 12h14',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',arrow:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12M18 6L6 18',
 swap:'M3 7h17l-4-4m5 14H4l4 4',clock:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7v5l3 2',
 exit:'M10 4H4v16h6m-1-8h12l-4-4m4 4-4 4',user:'M16 8a4 4 0 11-8 0 4 4 0 018 0M4 21a8 7 0 0116 0',
 home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0m-2 5 6 6',
 bell:'M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 20q2 3 4 0',
 done:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M8 12l3 3 5-6',menu:'M4 6h16M4 12h16M4 18h16',
 send:'M3 4l18 8-18 8 3-8zM6 12h15',photo:'M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 7M8 8h.1',
 edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',cup:'M3 9h14v5a6 6 0 01-6 6H9a6 6 0 01-6-6zm14 1h2a3 3 0 010 6h-2M7 3v2m4-2v2',
 trend:'M3 17l7-7 4 4 7-8m-6 0h6v6'}
const ic=(n,s=18)=>n?'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[n]+'"/></svg>':''
const btn=(txt,act,arg='',cl='',icon='',disabled=false)=>`<button type="button" class="${cl}" data-act="${act}" data-arg="${e(arg)}" ${disabled?'disabled':''} aria-label="${e(txt||({close:'닫기',prev:'이전',next:'다음',exit:'로그아웃',bell:'문의 확인',menu:'메뉴',send:'전송',swap:'계정 전환'})[icon]||act)}">${ic(icon)}${e(txt)}</button>`
const go=(label,key,cl='',icon='')=>btn(label,'go',key,cl,icon)
const logo=`<div class="logo" role="img" aria-label="PT3">
<svg viewBox="0 0 280 108" aria-hidden="true"><defs>
<linearGradient id="arc" x1="0" x2="1" y1=".55" y2=".45"><stop stop-color="#ff780e"/><stop offset=".17" stop-color="#ffb438"/><stop offset=".46" stop-color="#ff4166"/><stop offset=".68" stop-color="#fe19fb"/><stop offset=".85" stop-color="#ab36ff"/><stop offset="1" stop-color="#3b68ff"/></linearGradient>
<linearGradient id="core"><stop stop-color="#fff6c4"/><stop offset=".3" stop-color="#ffcc90"/><stop offset=".6" stop-color="#ffe3fd"/><stop offset="1" stop-color="#a49bff"/></linearGradient>
<linearGradient id="textshine" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".7" stop-color="#fffefa"/><stop offset="1" stop-color="#ffe4bf"/></linearGradient>
<filter id="glow" x="-45%" y="-100%" width="190%" height="300%"><feGaussianBlur stdDeviation="4.2"/></filter>
<path id="band" d="M52 91C-24 77 95 21 171 14C288 3 290 58 182 85C100 106 3 100 17 70C8 111 180 96 238 56C295 16 204 3 129 23C47 46 -6 84 81 94Z"/>
<path id="letters" fill-rule="evenodd" d="M0 0H45C70 0 68 32 43 32H17V45H0ZM17 11V21H41Q51 21 49 15Q49 11 42 11ZM64 0H122L114 12H98V45H81V12H64ZM124 0H165C181 0 184 16 173 22C183 30 175 45 159 45H116L123 34H156C165 34 165 28 158 28H133L139 17H159C168 17 168 11 162 11H117Z"/>
</defs>
<g transform="rotate(-1 140 54)" fill="none" stroke="url(#arc)"><use href="#band" stroke-width="6" filter="url(#glow)"/><use href="#band" stroke-width="2.5"/>
<path stroke="url(#core)" stroke-width="1.3" d="M61 96C-49 80 96 22 171 14C288 3 290 58 182 85C110 103 16 102 17 73"/></g>
<g transform="translate(66 32) skewX(-20) scale(.925 1)"><use href="#letters" fill="#6b3b15" y="2.8"/><use href="#letters" fill="url(#textshine)"/></g></svg></div>`
const wordmark='<div class="signature">'+logo+'<em>WHY PAY MORE?</em></div>'
const shot=kind=>'<span class="shot '+kind+'" aria-hidden="true"></span>'

const roles={desk:'직원',manager:'점장',admin:'관리자',trainer:'트레이너',member:'회원'},menus={
 admin:[['dash','대시보드','board'],['members','회원','people'],['coaches','트레이너','coach'],['schedule','전체 시간표','cal'],['finance','매출·비용','money'],['pay','급여 정산','wallet'],['chat','문의','chat'],['settings','설정','settings']],
 trainer:[['schedule','일정','cal'],['today','오늘','home'],['members','담당 회원','people'],['chat','메시지','chat'],['pay','급여','wallet']],
 member:[['home','홈','home'],['records','기록','coach'],['chat','메시지','chat'],['profile','내 정보','user']]}
menus.manager=menus.desk=[['schedule','전체 시간표','cal'],['members','회원','people']]
const limited=()=>['desk','manager'].includes(I?.role), owner=()=>I?.role==='admin',lead=()=>owner()||I?.role==='manager'
const offerPrice=()=>S.cfg.sale&&S.cfg.saleBegin<=S.now.date&&S.now.date<=S.cfg.saleEnd?S.cfg.price-S.cfg.sale:S.cfg.price
const admin=()=>owner()||limited(),member=()=>I.role==='member',trainer=()=>I.role==='trainer'
const working=t=>!!t&&(!t.employment||t.employment==='재직')
const onDuty=()=>users('trainer').filter(working)
const needsHelp=id=>!working(find(id))||S.safety.some(v=>v.peer===id)
const activationCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('')
let firstKey=''
function showCode(code){
 open('본인 확인 후 전달',row('일회용 활성화 코드','발급 후 24시간 동안 유효합니다.')+'<div class="activationCode">'+e(code)+'</div><p>이 창에서만 표시됩니다. 본인에게만 직접 알려 주세요. 분실 시 기존 코드를 폐기하고 재발급할 수 있습니다.</p>'+btn('확인','close','','primary wide'))
}
function resetAccess(id){
 const v=find(id),coach=v.role==='trainer',code=activationCode()
 open('로그인 재설정',row(name(id),e(v.login))+'<p>모든 기기에서 로그아웃됩니다. 본인 확인 후 코드를 전달해 주세요.</p>'+(coach?tempField():row('초기 비밀번호','111111'))+area('재발급 사유','reason','',true),async(o,_,key)=>{
  await send('resetAccess',{...o,code,id},key);await refresh();showCode(code);return false
 },'재발급')
}
const tempField=()=>field('새 임시 비밀번호','pw','','password','required minlength="8" maxlength="128" autocomplete="new-password"')
const users=r=>S.users.filter(v=>v.role===r),find=id=>S.users.find(v=>v.id===+id),name=id=>e(find(id)?.name||'이전 회원'),ps=m=>S.passes.filter(p=>p.member===m),pt=m=>ps(m).filter(p=>p.duration)
const byId=id=>S.bookings.find(x=>x.id===+id),won=n=>n.toLocaleString('ko-KR')+'원',sum=(a,fn)=>a.reduce((v,x)=>v+fn(x),0)
const weekday=d=>'일월화수목금토'[dow(d)],label=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(8))+'일 ('+weekday(d)+')',full=d=>d.slice(0,4)+'년 '+label(d)
const badge=(s,cl='')=>'<span class="badge '+cl+'">'+e(s)+'</span>',empty=s=>'<div class="empty">'+e(s)+'</div>',card=(title,html,end='',cl='')=>`<section class="card ${cl}">${title?'<header><h2>'+title+'</h2>'+end+'</header>':''}${html}</section>`
const row=(title,desc='',end='',act='',arg='')=>`<div class="row ${act?'link':''}" ${act?'role="button" tabindex="0" data-act="'+act+'" data-arg="'+e(arg)+'"':''}><div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${end}</div>`
const face=(id,i=id)=>'<span class="avatar c'+(i%4)+'">'+name(id).slice(0,1)+'</span>'
const field=(title,key,val='',type='text',extra='')=>`<label>${title}<input name="${key}" type="${type}" value="${e(val)}" ${extra}></label>`
const num=(title,key,v,min=0)=>field(title,key,v,'number','required min="'+min+'"')
const opts=(arr,v)=>arr.map(o=>{let [k,l]=Array.isArray(o)?o:[o,o];return '<option value="'+e(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+e(l)+'</option>'}).join('')
const select=(title,key,arr,v='',extra='')=>`<label>${title}<select name="${key}" ${extra}>${opts(arr,v)}</select></label>`
const box=(label,key,v)=>`<label class="box"><input type="checkbox" name="${key}" ${v?'checked':''}>${label}</label>`
const area=(label,key,v='',req=false)=>`<label>${label}<textarea name="${key}" rows="3" ${req?'required':''}>${e(v)}</textarea></label>`
const duo=(...arr)=>'<div class="duo">'+arr.join('')+'</div>',actions=(...arr)=>'<div class="actions">'+arr.join('')+'</div>',req='required'
const toast=msg=>{clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').className='show';toastTimer=setTimeout(()=>$('#toast').className='',3100)}
async function api(path,x,auth=token,signal){
 let r=await fetch('https://cbxltnyccjzptqkmtsqf.supabase.co/functions/v1/pt3-center',{method:'POST',headers:{apikey:'sb_publishable_jDZmnxr0T23ubpMI72BLGA_grGTXqIY','x-pt3-token':auth||'','content-type':'application/json'},body:JSON.stringify({path,x:x||{}}),signal,cache:'no-store'})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error(info?.linkedPhone?'연결이 만료되었습니다. PC에서 새 QR을 열어 주세요.':'서버에 연결할 수 없습니다. 잠시 뒤 다시 시도하세요.')
 let o=await r.json()
 if(!r.ok){if(r.status===401&&token&&token===auth&&path!=='/login')exit();throw new Error(o.error||"서버 응답을 확인해 주세요.")}
 return o
}
const requestKey=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const send=async(action,data={},key=requestKey())=>api('/api',{...data,action,key})
function clearPics(){urls.clear()}
async function photos(){
 for(let el of document.querySelectorAll('img[data-pic]')){
  let id=el.dataset.pic,t=token
  if(!urls.has(id)){try{let o=await api('/photo/'+id);if(t!==token)return;urls.set(id,o.data)}catch{el.alt='사진을 불러올 수 없습니다';continue}}
  el.src=urls.get(id)
 }
}
function pic(id){return id?'<img class="photo" alt="첨부 사진" data-act="photo" data-pic="'+id+'" data-arg="'+id+'">':''}
async function upload(f){
 if(!f?.size)return null
 if(f.size>4194304)throw Error('4MB 이하의 사진을 선택하세요.')
 return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})
}
// Never select an editor on navigation. A live update must not restart an IME.
function displayShell(markup,live){
 const field=document.activeElement
 const pin=$('.rcForm[data-dirty]')||field?.closest('.tdQuick,form.rcForm')||(field?.id==='draft'?field.closest('#compose'):field)
 if(!live||!app.contains(pin)||!pin.matches('.tdQuick,form.rcForm')&&!['draft','search','threadFind'].includes(field?.id)){
  app.innerHTML=markup
  return
 }
 const fresh=document.createElement('template')
 fresh.innerHTML=markup
 const next=fresh.content.querySelector('#'+pin.id)
 if(!next||pin.dataset.room!==next.dataset.room){app.replaceChildren(fresh.content);return}
 // Update siblings without moving the native editor or its selection.
 const chain=[]
 let a=pin,b=next
 while(a!==app&&b!==fresh.content){
  if(!a||!b||a.tagName!==b.tagName){app.replaceChildren(fresh.content);return}
  chain.push([a,b])
  a=a.parentNode;b=b.parentNode
 }
 if(a!==app||b!==fresh.content){app.replaceChildren(fresh.content);return}
 for(const [kept,replacement] of chain){
  const siblings=Array.from(replacement.parentNode.childNodes),index=siblings.indexOf(replacement)
  while(kept.previousSibling)kept.previousSibling.remove()
  while(kept.nextSibling)kept.nextSibling.remove()
  kept.before(...siblings.slice(0,index))
  kept.after(...siblings.slice(index+1))
 }
}
const isEditor=el=>el?.matches('textarea,input:not([type=file],[type=checkbox],[type=radio],[type=hidden],[type=button],[type=submit],[type=range])')
const viewport=window.visualViewport
let viewportFrame=0,fullHeight=innerHeight
function updateKeyboardSpace(){
 viewportFrame=0
 const field=document.activeElement
 const root=document.documentElement
 const writing=isEditor(field)&&!field.readOnly
 const h=viewport?.height||innerHeight,top=viewport?.offsetTop||0
 if(!writing&&Math.abs(innerHeight-h)<90)fullHeight=innerHeight
 const raised=writing&&(!viewport||viewport.scale<=1.05)&&Math.max(fullHeight,innerHeight)-h>95
 const composing=raised&&field.id==='draft'
 const wasComposing=root.classList.contains('writingChat')
 root.classList.toggle('writingChat',composing)
 root.classList.toggle('writingDialog',!!raised&&modal.contains(field))
 if(raised){
  root.style.setProperty('--visibleH',Math.floor(h)+'px')
  root.style.setProperty('--visibleTop',Math.ceil(top)+'px')
  if(composing&&!wasComposing){
   const list=$('.bubbles')
   if(list)list.scrollTop=list.scrollHeight
  }else if(!composing){
   const r=field.getBoundingClientRect()
   if(r.bottom>top+h-16||r.top<top+8)field.scrollIntoView({block:'center',behavior:'instant'})
  }
 }
}
function keyboardSpace(){
 if(!viewportFrame)viewportFrame=requestAnimationFrame(updateKeyboardSpace)
}
viewport?.addEventListener('resize',keyboardSpace)
viewport?.addEventListener('scroll',keyboardSpace)
window.addEventListener('resize',keyboardSpace)
window.addEventListener('orientationchange',()=>{fullHeight=0;keyboardSpace()})
document.addEventListener('focusin',keyboardSpace)
document.addEventListener('focusout',keyboardSpace)
document.addEventListener('click',ev=>{
 const field=document.activeElement
 if(isEditor(field)&&ev.target!==field&&!ev.target.closest('input,select,textarea,label,[contenteditable]'))field.blur()
},true)
// Native validation otherwise opens a software keyboard on the first invalid field.
let invalidShown=false
document.addEventListener('invalid',ev=>{
 const field=ev.target
 if(!isEditor(field)||!(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches))return
 ev.preventDefault()
 if(invalidShown)return
 invalidShown=true
 queueMicrotask(()=>{invalidShown=false})
 const label=field.labels?.[0]?.textContent.trim()||field.placeholder||'입력 항목'
 const message='입력값을 확인해 주세요. ('+label+')'
 const hint=modal.open?$('#error'):$('#activationError')
 if(hint)hint.textContent=message
 toast(message)
 field.setAttribute('aria-invalid','true')
 field.addEventListener('input',()=>{field.removeAttribute('aria-invalid');if(hint?.textContent===message)hint.textContent=''}, {once:true})
 field.scrollIntoView({block:'center'})
},true)

function open(title,html,fn,save='저장'){
 if(isEditor(document.activeElement))document.activeElement.blur()
 dialogAction=fn
 modal.innerHTML='<form id="edit"><header><h2>'+e(title)+'</h2>'+btn('','close','','plain','close')+'</header><div class="form">'+html+'</div><div id="error" role="alert"></div>'+(fn?'<button class="primary wide" type="submit">'+e(save)+'</button>':'')+'</form>'
 if(!modal.open)modal.showModal()
 modal.setAttribute('aria-label',title)
 modal.scrollTop=0;chipsInForm();photos();if(fn)speedyForm();readableFields(modal)
}
function err(ex){let msg=ex.message==='Failed to fetch'?'연결을 확인하고 다시 시도해 주세요.':ex.message;if(modal.open&&$('#error')){$('#error').textContent=msg;$('#error').scrollIntoView({block:'center'})}else toast(msg)}
modal.onclose=()=>{if(!modal.open){modal.replaceChildren();dialogAction=null}}
modal.onsubmit=async ev=>{
 ev.preventDefault();const form=ev.target,b=form.querySelector('[type=submit]')
 if(!dialogAction||!b||b.disabled)return
 let v=b.textContent;b.disabled=true;b.textContent='저장 중…'
 try{
  const data=new FormData(form),o=Object.fromEntries(data)
  for(let el of form.querySelectorAll('input[type=number]'))o[el.name]=el.value===''?null:+el.value
  for(let el of form.querySelectorAll('input[type=checkbox]'))o[el.name]=el.checked
  if(o.photo)o.photo=o.photo.size&&form.querySelector('[name=at]')?(await prepareMeal(o.photo,o.date,false,kst(Date.now()))).photo:await upload(o.photo)
  let key=form.dataset.key||=requestKey()
  let result=await dialogAction(o,data,key)
  if(result===false)return
  if(form.isConnected)modal.close()
  await refresh();toast(typeof result==='string'?result:'저장했습니다.')
 }catch(ex){err(ex)}finally{b.disabled=false;b.textContent=v}
}
async function refresh(force=true,prepared=null){
 let k=++gen,old=S?.revision
 const data=prepared||await api('/state'+(month?'?m='+month:''))
 if(k!==gen||!token)return
 if(!force&&old===data.revision&&data.now.at===S.now.at)return
 if(S&&data.now.date!==S.now.date&&date===S.now.date)date=data.now.date
 if(S&&data.now.date.slice(0,7)!==S.now.date.slice(0,7)&&month===S.now.date.slice(0,7)){month=data.now.date.slice(0,7);return refresh()}
 if(data.maintenance){
  clearPics();modal.close();S=data;I=data.me;page=month=date=view=filter='';room=focus=reply=oldId=0
  app.innerHTML='<div class="login"><section>'+logo+'<h1>센터 점검 중</h1><p>점검이 끝나면 자동으로 연결됩니다.</p>'+actions(btn('다시 확인','statusCheck'),btn('로그아웃','logout'),info.demo?btn('계정 전환','switch'):'')+'</section></div>'
  return
 }
 if(S?.maintenance){S=null;I=null;modal.close()}
 if(observing&&view==='observe'&&page==='chat'){
  const prev=observing
  const cur=data.threads.find(r=>r.member===prev.member&&r.trainer===prev.trainer)
  if(!cur){observing=null;view='threads'}
  else if(cur.last!==prev.items.at(-1)?.id){
   const r=await api('/conversation',{member:cur.member,trainer:cur.trainer})
   if(k!==gen||!token)return
   if(observing===prev)prev.items=r.items
  }
 }
 if(I&&I.role==='member'&&(data.me.trainer!==I.trainer||data.users.find(v=>v.id===I.trainer)?.employment!==find(I.trainer)?.employment)){
   if($('#draft'))$('#draft').value='';if($('#attach'))$('#attach').value=''
   modal.close();room=reply=0;slot=-1;oldId=0;view=''
   toast('담당 트레이너가 변경되었습니다.')
  }
 if(I?.role==='trainer'&&(JSON.stringify(data.safety)!==JSON.stringify(S.safety)||S.users.some(v=>!data.users.some(w=>w.id===v.id)))){modal.close();room=reply=focus=0}
 if(I?.role==='trainer'&&((room&&!data.users.some(v=>v.id===room))||(focus&&!data.users.some(v=>v.id===focus)))){modal.close();room=reply=focus=0}
 if(I?.role==='trainer'&&S.logs?.some(l=>!data.logs.some(v=>v.id===l.id))){modal.close();reply=0}
 if(old!==data.revision)clearPics()
 S=data;I=S.me;if(S.demo&&owner())info.accounts=S.users.filter(v=>v.id<=5&&working(v)).map(({id,name,role})=>({id,name,role}));month=S.month;date||=S.now.date;page||=menus[I.role][0][0]
 render(true)
 const panel=modal.open&&$('.trainerDiary')
 if(panel&&trainer()&&old!==data.revision){
  const m=Number(panel.dataset.member),y=modal.scrollTop
  if(find(m)?.trainer!==I.id||needsHelp(m))modal.close()
  else{const entries=diaryLogs(m);panel.innerHTML=entries.map(diaryRecord).join('')||empty('아직 저장된 운동일지가 없습니다.');modal.scrollTop=y;photos()}
 }
}
async function watch(){
 watcher?.abort();let ctl=watcher=new AbortController(),t=token,last=Date.now()
 while(t&&t===token&&!ctl.signal.aborted){
  await new Promise(r=>setTimeout(r,10000))
  if(document.hidden||ctl.signal.aborted||!S)continue
  try{let r=await api('/watch',{},t,ctl.signal)
    if(!ctl.signal.aborted&&(r.revision!==S?.revision||Date.now()-last>55000)){await refresh(false);last=Date.now()}
  }catch{}
 }
}
function exit(redraw=true){
 mealJobs.clear();mealDrafts.clear()
 spanDays=0;jumpMinute=null;monthObserver?.disconnect()
 observing=null
 periodFilter=-1;collapsed=false
 clearTimeout(toastTimer);$('#toast').className='';watcher?.abort();gen++;token='';sessionStorage.removeItem('pt3');sessionStorage.out='1';clearPics();S=null;I=null;page=month=date=view=filter='';focus=oldId=room=selected=reply=picked=0;count=1;week=false;slot=-1;modal.close();modal.replaceChildren();dialogAction=null;if(redraw)loginView()
}
async function login(data){
 if(token){await api('/logout',{});exit()}
 const result=await api('/login',data)
 if(result.first){firstKey=data.pw;firstAccess(data.login);return}
 firstKey=''
 token=result.token;sessionStorage.pt3=token;sessionStorage.removeItem('out')
 await refresh();watch();if(!S.maintenance&&!S.demo&&!admin()&&!I.policy)houseRules()
}
function demos(){return info.accounts.map(a=>btn(roles[a.role]+' · '+a.name+(a.id===I?.id?' · 현재':''),'demo',a.id,a.id===I?.id?'currentDemo':'',a.role==='admin'?'board':a.role==='member'?'user':'coach')).join('')}
let switching=false
async function switchDemo(id){
 if(!info.demo||switching)return
 if(!token)return login({demoId:id})
 if(I?.id===id){modal.close();return navigate(menus[I.role][0][0])}
 const old=token,box=modal.querySelector('.demoPicker')
 if(!box)return
 switching=true
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8500)
 const status=box.querySelector('p')
 status.textContent='선택한 계정으로 전환 중…'
 box.querySelectorAll('button').forEach(b=>b.disabled=true)
 let next=''
 try{
  const result=await api('/login',{demoId:id},'',controller.signal)
  next=result.token
  const state=await api('/state',undefined,next,controller.signal)
  if(!state.demo||state.me?.id!==id)throw Error('계정 정보를 다시 확인해 주세요.')
  if(token!==old||!box.isConnected||!modal.open)return
  exit(false)
  token=next;sessionStorage.pt3=token;sessionStorage.removeItem('out')
  await refresh(true,state)
  watch();window.scrollTo(0,0)
  toast(I.name+' · '+roles[I.role]+' 계정으로 전환했습니다.')
  api('/logout',{},old).catch(()=>{})
 }catch(ex){
  status.textContent=ex.name==='AbortError'||ex.name==='TypeError'?'연결을 확인한 뒤 계정을 다시 눌러 주세요.':ex.message
  if(!box.isConnected)err(ex)
 }finally{
  if(next&&next!==token)api('/logout',{},next).catch(()=>{})
  clearTimeout(timeout);switching=false
  box.querySelectorAll('button').forEach(b=>b.disabled=false)
 }
}
let installRequest=null
const appMode=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
const appButton=()=>info?.hosted&&!appMode()?btn('홈 화면에 추가','installApp','','soft wide'):''
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installRequest=event})
window.addEventListener('appinstalled',()=>{installRequest=null;toast('설치가 완료되었습니다.')})
async function installApp(){
 if(!info?.hosted)return
 if(installRequest){
  const request=installRequest;installRequest=null
  try{await request.prompt();await request.userChoice;return}catch{}
 }
 open('PT3를 홈 화면에 추가',row('iPhone · Safari','공유 버튼 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가')+row('Android · Chrome','오른쪽 위 메뉴에서 홈 화면에 추가 또는 앱 설치를 선택하세요.')+row('PC · Chrome 또는 Edge','주소창의 설치 아이콘 또는 브라우저의 앱 설치 메뉴를 사용하세요.')+'<p>이미 설치했다면 PT3 아이콘을 여세요. 설치한 앱과 웹은 같은 계정으로 로그인합니다.</p>')
}
const deviceTools=()=>info.linkedPC?'<a class="deviceLink" href="/connect" target="_blank" rel="noopener noreferrer">휴대폰 연결 · QR</a>':info.hosted?actions(I.role==='admin'?btn('회원·트레이너 접속 QR','joinQR','','soft'):'',appButton(),btn('업데이트 확인','updateCheck')):''
function joinQR(){
 if(!info.hosted||I?.role!=='admin')return
 open('회원·트레이너 공용 접속', (info.hasQR?'<img class="joinQR" alt="PT3 로그인 QR" src="./join.svg">':'')+'<p class="joinURL">'+e(location.origin+'/app/')+'</p><p>누구나 로그인 화면을 열 수 있습니다. 회원과 트레이너는 각자 본인 계정으로 로그인하세요. 최초 활성화 코드는 개별 전달하세요.</p>'+btn('접속 주소 복사','copyURL','','primary wide'))
}
function announceUpdate(){
 if($('#appUpdate'))return
 const n=document.createElement('div');n.id='appUpdate';n.setAttribute('role','status')
 n.innerHTML='<span>PT3 새 버전이 있습니다. 작성 중인 내용을 저장한 뒤 적용하세요.</span>'+btn('적용','applyUpdate')+btn('나중에','laterUpdate')
 document.body.append(n)
}
let postponed=false
async function checkUpdate(manual=false){
 if(!info?.hosted||document.hidden||!manual&&postponed)return
 try{
  const newest=await api('/info',undefined,'')
  if(!newest.hosted||!newest.release)return
  if(newest.release!==info.release)announceUpdate()
  else if(manual)toast('현재 최신 버전입니다.')
 }catch{if(manual)toast('업데이트를 확인할 수 없습니다. 연결을 확인해 주세요.')}
}
window.addEventListener('focus',()=>checkUpdate())
setInterval(()=>checkUpdate(),120000)


function loginView(){
 firstKey=''
 const credentials='<form class="form" id="login">'+field('전화번호 또는 아이디','login','','text','autocomplete="username" required')+field('비밀번호','pw','','password','autocomplete="current-password" required')+'<button class="primary">로그인</button></form>'
 if(!info.demo){
  app.innerHTML='<div class="login"><section>'+logo+'<h1>센터 로그인</h1>'+credentials+appButton()+policyLinks()+'</section></div>'
  if(info.hosted){
   $('#login button').insertAdjacentHTML('beforebegin','<label class="ownerOpt"><input type="checkbox" name="admin" '+(location.hash==='#admin'?'checked':'')+'>센터 대표 계정으로 로그인</label><p>회원·트레이너는 등록한 전화번호를 입력하세요. 첫 로그인에는 센터에서 받은 활성화 코드가 필요합니다.</p>')
  }
  return
 }
 const featured=[4,2,1].map(id=>info.accounts.find(x=>x.id===id)).filter(Boolean)
 const extra=info.accounts.filter(v=>!featured.includes(v))
 const titles={member:'회원으로 체험',trainer:'트레이너로 체험',admin:'관리자로 체험'}
 const descriptions={member:'수업 확인 · 운동 기록',trainer:'수업 관리 · 급여 확인',admin:'회원 관리 · 매출 정산'}
 const symbols={member:'user',trainer:'coach',admin:'board'}
 const choices=featured.map(v=>`<button class="rolecard ${v.role}" type="button" data-act="demo" data-arg="${v.id}">${shot(v.role)}<span class="roleinfo"><span class="roleperson">${ic(symbols[v.role],16)} ${e(v.name)}</span><b>${titles[v.role]}</b><small>${descriptions[v.role]}</small><span class="roleopen">${ic('next',20)}</span></span></button>`).join('')
 app.innerHTML=`<div class="login choose"><section><div class="brand">${wordmark}</div><h1>어떤 역할로 시작할까요?</h1><p>비밀번호 없이 체험하고, 언제든 상단에서 역할을 바꿀 수 있어요.</p><div class="rolelist">${choices}</div><div class="moreusers"><span>다른 계정</span><div class="demos">${extra.map(v=>btn(roles[v.role]+' · '+v.name,'demo',v.id,'small',symbols[v.role])).join('')}</div></div><details class="manual"><summary>등록한 가상 계정으로 로그인</summary>${credentials}</details></section></div>`
}

const unread=id=>S.msgs.filter(m=>m.dst===I.id&&!m.seen&&(!id||m.src===id)).length
function navigate(p,category=''){
 if(member()&&p==='book')p='home'
 recordDay=false
 if(p==='schedule'){spanDays=0;jumpMinute=null}
 observing=null
 periodFilter=-1;page=p;view=category;filter='';date=S.now.date;focus=room=oldId=reply=selected=picked=0;slot=-1;count=1;week=false;modal.close();window.scrollTo(0,0)
 if(month!==S.now.date.slice(0,7)){month='';refresh().catch(err)}else {render();if(admin()&&p==='settings')refresh().catch(err)}
}
let periodFilter=-1,miniMonth='',collapsed=false
function topSearch(){
 const title=member()?'메뉴, 수업, 운동 기록 검색':'메뉴, 회원, 수업 검색'
 return '<button type="button" class="searchTrigger" data-act="find" aria-label="검색"><span>'+title+'</span><kbd>/</kbd><b>'+ic('search',20)+'</b></button>'
}
function openSearch(shortcut=false){
 open('검색','<div class="search findbox">'+ic('search',20)+'<input type="search" id="globalSearch" placeholder="'+(member()?'수업, 운동명, 메뉴':'회원명, 수업, 메뉴')+'" autocomplete="off"></div><div id="matches"></div>')
 const q=$('#globalSearch');if(shortcut)q.focus();q.oninput=()=>renderMatches(q.value);renderMatches('')
 q.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();$('#matches button')?.click()}}
}
function renderMatches(raw){
 const query=raw.toLowerCase().replace(/[\s-]/g,'')
 const match=v=>String(v).toLowerCase().replace(/[\s-]/g,'').includes(query)
 const synonyms={profile:'잔여 횟수 내 수업권 휴회 신발장 가격',records:'인바디 운동 식단 측정 기록',chat:'대화 상담 문의 채팅',schedule:'스케줄 일정 예약 식사 휴무 수업',members:'회원권 회원 등록 회원검색',pay:'급여 정산 월급 수당 단가',finance:'지출 손익 환불 결제 수익 매출',coaches:'트레이너 코치 강사',settings:'운영 설정 휴무 가격 정책'}
 const button=(title,desc,a,arg,icon)=>'<button type="button" class="match" data-act="'+a+'" data-arg="'+e(arg)+'">'+ic(icon)+'<span>'+e(title)+'<small>'+e(desc)+'</small></span>'+ic('next')+'</button>'
 const section=(title,items)=>items.length?'<h3>'+title+'</h3>'+items.join(''):''
 const shortcuts=menus[I.role].filter(([p,l])=>match(l+' '+(synonyms[p]||''))).map(([p,l,i])=>button(l,'메뉴','go',p,i))
 let result=section('바로가기',shortcuts)
 if(query){
  if(!member())result+=section('회원',users('member').filter(m=>match(m.name+' '+(m.login||''))).slice(0,10).map(m=>button(m.name,admin()?m.login:'담당 회원','member',m.id,'user')))
  const all=S.bookings.filter(b=>match([b.date,time(b.start),find(b.member)?.name,find(b.trainer)?.name,b.status].join(' '))).sort((a,b)=>(b.status==='예약')-(a.status==='예약')||b.date.localeCompare(a.date))
  result+=section('수업',all.slice(0,8).map(b=>button(b.date+' · '+time(b.start)+'–'+time(b.end),(find(member()?b.trainer:b.member)?.name||'이전 회원')+' · '+b.status,'booking',b.id,'cal')))
  if(member())result+=section('내 기록',S.logs.filter(v=>match([v.kind,v.date,diaryTitle(v),v.details.memo].join(' '))).slice(0,8).map(v=>button(diaryTitle(v),v.date+' · '+v.kind,'findlog',v.id,'coach')))
 }
 $('#matches').innerHTML=result||empty('검색 결과가 없습니다.')
}
function render(live=false){
 if(!S||S.maintenance)return
 let saved={}
 const sameRoom=room&&+$('#compose')?.dataset.room===room
 for(let el of app.querySelectorAll('#draft,#search,#threadFind'))if(el.id!=='draft'||sameRoom)saved[el.id]=el.value
 const board=$('.tcScroll'),dayList=$('.tdList')
 const previous=dayList?{dataset:dayList.dataset,top:dayList.scrollTop}:null
 const names=live&&dayList?[...dayList.querySelectorAll('input')].filter(f=>f.value).map(f=>[f.id,f.value]):[]
 let file=$('#attach')?.files,scroll=$('.timeline')?.scrollTop,xscroll=$('.timeline')?.scrollLeft,prev=$('.periods')?.scrollTop,stamp=$('.periods')?.dataset.key
 let list=menus[I.role],entry=list.find(m=>m[0]===page),desk=admin()
 let nav=list.map(([p,l,i])=>go(l,p,(page===p?'on ':'')+(p==='chat'&&unread()?'dot':''),i)).join('')
 let tools=actions(info.demo?btn('계정 전환','switch','','soft','swap'):'',limited()?'':btn('','inbox','',unread()?'dot icon':'icon','bell'),!desk?btn('','logout','','icon','exit'):'')
 let body=({dash:dashboard,schedule:schedulePage,members:membersPage,coaches:coachesPage,settings:settingsPage,finance:financePage,pay:payPage,chat:chatPage,home:homePage,book:bookPage,profile:profilePage,today:todayPage,records:recordsPage})[page]()
 if(page==='pay'&&!admin()||page==='dash'&&info.linkedPC)body=deviceTools()+body
 let heading=page==='chat'&&desk?'문의 및 대화':page==='home'?e(I.name)+'님, 안녕하세요':page==='today'?e(I.name)+' 트레이너':entry?.[1]||'대리 예약'
 let dateStamp=['home','today','dash'].includes(page)?'<span class="stamp">'+full(S.now.date)+'</span>':''
 const home=list[0][0]
 displayShell(`<div class="shell ${desk?'desk':'phone'} ${I.role} ${collapsed?'mini':''}" data-screen="${page}"><aside><div class="caption">${roles[I.role]} 메뉴</div><nav>${nav}</nav><div class="account">${face(I.id)}<div><b>${e(I.name)}</b><small>${roles[I.role]}</small></div>${btn('','logout','','plain','exit')}</div></aside><main><div class="top"><div class="title">${btn('','menu','','mobile','menu')}<button type="button" class="brandHome" data-act="go" data-arg="${home}" aria-label="PT3 홈">${logo}</button></div>${topSearch()}${tools}</div><div class="content">${body}</div></main></div>`,live)
 const header=document.createElement('div')
 header.className='pageTitle'
 header.innerHTML='<h1>'+heading+'</h1>'+dateStamp
 const notice=$('.notice')
 if(notice){
  let infoBtn=notice.querySelector('button')
  infoBtn.title=notice.querySelector('span').textContent
  infoBtn.innerHTML='<span>?</span>';infoBtn.setAttribute('aria-label','체험판 사용법')
  $('.top>.actions').prepend(infoBtn)
  if(infoBtn.title.startsWith('임시 데모')){
   notice.innerHTML='<span>임시 데모 · 창을 닫으면 기록이 사라집니다.</span>'
   notice.className='tempNotice'
  }else notice.remove()
 }
 if(trainer()&&page==='schedule'){
  header.insertAdjacentHTML('beforeend',actions(
   '<div class="tcModes">'+[0,1,2,7].map(n=>btn(n===0?'월간':n===7?'주간':n+'일','span',n,n===spanDays?'selected':'')).join('')+'</div>',
   btn('','plan',I.id,'icon','settings'),btn('수업 추가','addClass','','primary','plus')))
  header.querySelector('[data-act=plan]').setAttribute('aria-label','근무·식사 설정')
  header.querySelector('[data-act=plan]').title='근무·식사 설정'
  for(const button of header.querySelectorAll('[data-act=span]'))button.setAttribute('aria-pressed',String(+button.dataset.arg===spanDays))
  setupBoard(board?.scrollTop,board?.dataset.width===String(spanDays)?board.scrollLeft:0)
 }
 if(member()&&page==='records'){
  header.insertAdjacentHTML('beforeend','<div class="tcModes">'+categories.map(k=>btn(recordLabels[k],'view',k,(view||'운동')===k?'selected':'')).join('')+'</div>')
  for(const b of header.querySelectorAll('[data-act=view]'))b.setAttribute('aria-pressed',String(b.classList.contains('selected')))
 }
 $('.content').prepend(header)
 if(['home','today','schedule','dash'].includes(page)&&!focus)header.insertAdjacentHTML('afterend',centerNotices())
 setupMonth()
 if($('.tdList')){
  setupDay(previous)
  for(const [id,v] of names){
   const input=document.getElementById(id)
   if(!input)continue
   if(input.value!==v)input.value=v
   showMatches(input.form)
  }
 }
 if(page==='dash'){
  header.append($('.dashhead>.actions'))
  $('.dashhead').remove()
 }
 $('nav .on')?.setAttribute('aria-current','page')
 readableFields(app)
 if($('.rail')){
  let strip=$('.rail'),chosen=strip.querySelector('.picked')
  if(chosen)strip.scrollLeft=chosen.offsetLeft-(strip.clientWidth-chosen.offsetWidth)/2
 }
 for(const el of app.querySelectorAll('.periodTabs button,.recordTabs button,.timegrid button'))el.setAttribute('aria-pressed',String(el.matches('.dark,.chosen')))
 


 for(let [id,value] of Object.entries(saved))if($('#'+id)&&$('#'+id).value!==value)$('#'+id).value=value
 if(sameRoom&&file?.length&&$('#attach')&&$('#attach').files!==file)$('#attach').files=file
 if($('#filename'))$('#filename').textContent=$('#attach')?.files[0]?.name||''
 keyboardSpace()
 if($('#search'))search()
 if($('#threadFind'))filterThreads()
 if($('.timeline')){
  let el=$('.timeline')
  el.scrollTop=scroll??(date===S.now.date&&S.now.min>=S.cfg.start&&S.now.min<S.cfg.end?(Math.floor(S.now.min/60)*60-+el.dataset.from-120)*2.2:0)
 }
 if($('.periods')){
  const el=$('.periods'),key=[selected,date,count,periodFilter].join(':')
  el.dataset.key=key
  if(stamp===key)el.scrollTop=prev||0
  else if(el.querySelector('.chosen'))el.scrollTop=el.querySelector('.chosen').offsetTop-55
 }
 if($('.timeline'))$('.timeline').scrollLeft=xscroll||0
 if($('.bubbles'))$('.bubbles').scrollTop=1e6
 photos()
 if(page==='chat'&&room&&unread(room)&&!document.hidden)send('read',{dst:room,last:S.msgs.at(-1).id}).catch(err)
}
const finance=()=>{
 let items=S.ledger.filter(x=>x.date.startsWith(month)),total=t=>sum(items.filter(x=>x.type===t),x=>x.amount)
 let sales=total('결제'),refund=total('환불'),cost=total('지출'),salary=sum(S.pay,x=>x.amount)
 let unset=S.pay.some(r=>r.unset||S.cfg.durations.some(d=>!S.rates.some(x=>x.trainer===r.trainer&&x.duration===d&&x.begin<=month+'-31')))
 return {items,sales,refund,cost,salary,profit:sales-refund-cost-salary,unset}
}
const pending=()=>users('member').filter(v=>S.msgs.filter(m=>[m.src,m.dst].includes(v.id)).at(-1)?.src===v.id)
const expiring=()=>S.passes.filter(p=>p.expires>=S.now.date&&p.expires<=day(S.now.date,7)).sort((a,b)=>a.expires.localeCompare(b.expires))
function dashboard(){
 let today=S.now.date,bs=S.bookings.filter(b=>b.date===today&&active(b)),done=bs.filter(b=>b.status==='완료'),f=finance()
 let series=Array.from({length:7},(_,i)=>day(today,i-6))
 function metric(label,value,sub,icon,action,series,index){
  let min=Math.min(...series,0),max=Math.max(...series,1),points=series.map((n,i)=>i*16+','+(32-(n-min)/(max-min)*26)).join(' ')
  return `<button class="metric m${index}" data-act="metric" data-arg="${action}"><div class="metricTitle"><span>${ic(icon,17)}</span>${label}</div><div class="metricVal">${value}</div><small>${sub}</small><svg class="spark" viewBox="0 0 98 40" aria-label="최근 7일 추이"><defs><linearGradient id="g${index}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon points="0,40 ${points} 96,40" fill="url(#g${index})"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
 }
 const agg=(d,t)=>sum(S.ledger.filter(l=>l.date===d&&l.type===t),l=>l.amount)
 let stats=metric('오늘 수업',bs.length+'<em>건</em>','예약 '+bs.filter(b=>b.status==='예약').length+'건','cal','schedule',series.map(d=>S.bookings.filter(b=>active(b)&&b.date===d).length),0)
 +metric('완료 수업',done.length+'<em>건</em>','오늘 '+sum(done,b=>b.done)+'회 진행','done','done',series.map(d=>S.bookings.filter(b=>b.status==='완료'&&b.date===d).length),1)
 +metric('이번 달 매출',won(f.sales).replace('원','<em>원</em>'),'결제 합계','wallet','결제',series.map(d=>agg(d,'결제')),2)
 +metric('예상 순이익',won(f.profit).replace('원','<em>원</em>'),f.unset?'잠정 · 단가 미설정':'이번 달 기준','trend','profit',series.map(d=>agg(d,'결제')-agg(d,'환불')-agg(d,'지출')-sum(S.bookings.filter(b=>b.date===d),b=>b.paid*b.rate)),3)
 let ends=expiring(),qs=pending(),requests=S.passes.filter(p=>p.hold?.status==='신청')
 return '<div class="dashhead"><div><h2>센터 현황</h2><span class="live">실시간</span></div>'+actions(btn('대리 예약','qProxy','','','cal'),btn('회원 등록','register','','primary','plus'))+'</div><div class="metrics">'+stats+'</div>'+adminInbox()+quickActions()+(requests.length?card('휴회 신청 '+badge(requests.length+'건'),requests.map(p=>row(name(p.member),p.hold.begin+' ~ '+p.hold.end,btn('신청 검토','reviewHold',p.id))).join('')):'')+timeline(true)+
 '<div class="split">'+card('이번 달 손익',row('환불',null,won(f.refund),'metric','환불')+row('급여 외 비용',null,won(f.cost),'metric','지출')+row('트레이너 급여',null,won(f.salary),'go','pay'),go('전체 보기','finance','plain'))+
 card('만료 예정 '+badge(ends.length+'건'),ends.map(p=>row(name(p.member),p.kind+' · '+p.expires,badge('D-'+Math.round((Date.parse(p.expires)-Date.parse(today))/86400000),'orange'),'member',p.member)).join('')||empty('7일 내 만료 없음'),btn('7일 이내','expiring','','plain'))+
 card('미답변 문의 '+badge(qs.length+'건'),qs.map(v=>row(name(v.id),e(S.msgs.filter(m=>m.src===v.id).at(-1).body),ic('next'),'room',v.id)).join('')||empty('미답변 문의 없음'),go('전체 보기','chat','plain'))+'</div>'
}
const dayPhase=s=>s<720?0:s<1080?1:2
const phaseNames=['오전','오후','저녁']
function offsetMonth(d,i){
 let x=new Date(d.slice(0,7)+'-01T00:00Z')
 x.setUTCMonth(x.getUTCMonth()+i)
 return x.toISOString().slice(0,10)
}
function selectedPass(){
 const m=admin()?focus:I.id
 return pt(m).find(v=>v.id===selected)
}
function daysFor(p){
 const first=page==='book'?S.now.date:'2000-01-01'
 const last=page==='book'?day(S.now.date,S.cfg.window):page==='records'?S.now.date:'2099-12-31'
 return {first,last}
}
function dayStatus(d,p){
 const {first,last}=daysFor(p)
 if(d<first||d>last)return -1
 if(page==='book'&&p){
  if(d<p.begin||d>p.expires||paused(p,d))return -1
  return slots(p,d,count,byId(oldId),true).length?1:0
 }
 if(page==='records')return +S.logs.some(l=>l.date===d&&l.kind===(view||'운동'))
 return +S.bookings.some(b=>b.date===d&&active(b)&&(!picked||b.trainer===picked))
}
function dayButton(d,p,compact=false){
 const val=dayStatus(d,p)
 const first=d===S.now.date?'오늘':d===day(S.now.date,1)?'내일':d===day(S.now.date,-1)?'어제':weekday(d)
 let tip=page==='book'?(val===1?'예약 가능':val===0?'빈 시간 없음':'예약 불가'):val===1?(page==='records'?'기록 있음':'수업 있음'):''
 const text=full(d)+' '+tip
 return `<button type="button" data-act="date" data-arg="${d}" aria-label="${text}" title="${text}" aria-pressed="${d===date}" class="dayButton ${d===date?'picked':''} ${val===1?'hasContent':''} ${d===S.now.date?'isToday':''} ${val===0&&page==='book'?'sold':''}" ${val===-1?'disabled':''}>${compact?'':'<span>'+first+'</span>'}<b>${!compact&&d.slice(-2)==='01'?+d.slice(5,7)+'/':''}${+d.slice(-2)}</b><i></i></button>`
}
function monthGrid(first,p){
 let calendar='<div class="monthGrid">'+daysText.map(d=>'<small>'+d+'</small>').join('')
 for(let j=0;j<dow(first);j++)calendar+='<span></span>'
 for(let j=0;j<31;j++){
  let d=day(first,j)
  if(d.slice(0,7)!==first.slice(0,7))break
  calendar+=dayButton(d,p,true)
 }
 return calendar+'</div>'
}
function calendarPicker(){
 let p=selectedPass(),{first,last}=daysFor(p),d=miniMonth
 const cutoff=last.slice(0,7),base=first.slice(0,7)
 open('날짜 선택','<div class="calTitle">'+btn('','monthTurn',-1,'icon','prev',d.slice(0,7)<=base)+'<h2>'+d.slice(0,4)+'년 '+Number(d.slice(5,7))+'월</h2>'+btn('','monthTurn',1,'icon','next',d.slice(0,7)>=cutoff)+'</div>'+monthGrid(d,p)+'<div class="calFoot"><span class="dotText">'+(page==='book'?'예약 가능':page==='records'?'기록 있음':'수업 있음')+'</span>'+btn('오늘','day',0,'small')+'</div>')
}
function dateNav(showStrip=true){
 let p=selectedPass(),{first,last}=daysFor(p)
 const labelText=date.slice(0,4)+'년 '+(+date.slice(5,7))+'월'
 let controls='<div class="dateControls"><button type="button" class="monthSelect" data-act="calendar" aria-label="월간 달력 열기">'+ic('cal')+labelText+'<span>'+ic('next',15)+'</span></button>'+
 actions(btn('오늘','day',0,'small'),btn('','day',-1,'icon','prev',date<=first),btn('','day',1,'icon','next',page==='records'?date.slice(0,7)>=last.slice(0,7):date>=last))+'</div>'
 if(!showStrip)return controls
 let begin=day(date,-10)<first?first:day(date,-10),end=day(date,14)>last?last:day(date,14)
 let dates=''
 for(let d=begin;d<=end;d=day(d,1))dates+=dayButton(d,p)
 return '<div class="datePicker">'+controls+'<div class="rail" aria-label="날짜 선택">'+dates+'</div></div>'
}
function monthControl(){
 const d=month+'-01',isNow=month===S.now.date.slice(0,7)
 return actions(btn('','period',-1,'icon','prev'),'<input id="month" aria-label="조회 월" type="month" value="'+month+'">',btn('','period',1,'icon','next'),btn('이번 달','period',0,'small','',isNow))
}
function chipsInForm(){
 for(const select of modal.querySelectorAll('select:not([hidden])')){
  if(!['method','reason','result','done','status','kind','outcome','trainer','amount','preferred'].includes(select.name)||select.length<2||select.length>5)continue
  const wrapper=document.createElement('div');wrapper.className='optionGroup'
  const label=select.closest('label')
  if(label.parentElement.classList.contains('duo')){
   const group=document.createElement('div')
   group.className='choiceField'
   label.before(group);group.append(label,wrapper)
  }else label.after(wrapper)
  wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label',label.firstChild.textContent)
  const paint=()=>{
   wrapper.classList.toggle('outcomes',select.name==='outcome');wrapper.innerHTML=Array.from(select.options).map((o,i)=>'<button type="button" aria-pressed="'+(i===select.selectedIndex)+'" class="'+(i===select.selectedIndex?'dark':'')+'">'+e(o.text)+'</button>').join('')
  }
  paint()
  select.hidden=true
  wrapper.onclick=ev=>{
   if(ev.target.tagName!=='BUTTON')return
   select.selectedIndex=Array.from(wrapper.children).indexOf(ev.target)
   select.dispatchEvent(new Event('change',{bubbles:true}))
   const idx=select.selectedIndex;paint();wrapper.children[idx]?.focus({preventScroll:true})
  }
 }
}
function chooseDay(d){
 if(modal.open)modal.close()
 if(d===date)return
 date=d;slot=-1
 render()
}
function changeMonthView(delta){
 const d=offsetMonth(date,delta)
 if(page==='records'&&(d>S.now.date||d<'2000-01-01'))return
 date=d.slice(0,7)===S.now.date.slice(0,7)?S.now.date:d
 render()
}

function timeline(dash=false){
 let ts=admin()?users('trainer').filter(t=>picked?t.id===picked:working(t)||t.employment==='정지'||S.bookings.some(b=>b.trainer===t.id&&b.date===date&&active(b))):[I]
 let c=S.cfg,from=Math.floor(c.start/60)*60,to=Math.ceil(c.end/60)*60
 let y=n=>(n-from)*2.2
 let axis='',days=week?Array.from({length:7},(_,i)=>day(date,i)): [date]
 for(let j=from;j<to;j+=60)axis+='<span style="top:'+y(j)+'px">'+time(j)+'</span>'
 let heads='',lanes=''
 days.forEach(d=>ts.forEach((t,i)=>{
  let k=users('trainer').findIndex(a=>a.id===t.id)
  let bs=S.bookings.filter(b=>active(b)&&b.trainer===t.id&&b.date===d)
  heads+='<div>'+(!week?face(t.id,k)+name(t.id)+'<small>'+(working(t)?'트레이너':e(t.employment))+'</small>':label(d))+'</div>'
  let lane=''
  for(let [a,b,l] of (working(t)?blocks(c,t,d):[[0,1440,'배정 불가']])){
   let h=y(Math.min(to,b))-y(Math.max(from,a))
   if(h>0)lane+='<div class="block" style="top:'+y(Math.max(from,a))+'px;height:'+h+'px">'+ic(l==='식사'?'cup':'clock',16)+l+(h>40&&l==='식사'?' '+time(a)+' – '+time(b):'')+'</div>'
  }
  for(let b of bs){
   lane+=`<button class="event c${k%4} ${b.end-b.start<30?'tiny':''}" data-act="booking" title="${name(b.member)} · ${time(b.start)}–${time(b.end)} · ${b.n}회 · ${b.status}" data-arg="${b.id}" style="top:${y(b.start)+2}px;height:${y(b.end)-y(b.start)-4}px"><b>${name(b.member)} <span>· PT ${b.n}회</span></b><small>${time(b.start)} – ${time(b.end)}</small><i>${b.status==='완료'?ic('done',14):''}${b.status}</i></button>`
  }
  if(d===S.now.date&&S.now.min>=from&&S.now.min<to)lane+='<div class="now" style="top:'+y(S.now.min)+'px"></div>'
  lanes+='<div class="lane" data-lane="'+t.id+'">'+lane+'</div>'
 }))
 let cols=days.length*ts.length
 let grid=`<div class="timeline ${dash?'compact':''}" data-from="${from}"><div class="grid" style="--cols:${cols};min-width:${cols*(admin()?204:190)+64}px"><div class="heads"><div>시간</div>${heads}</div><div class="lanes" style="height:${y(to)}px"><div class="axis">${axis}</div>${lanes}</div></div></div>`
 let header=dash?(date===S.now.date?'오늘의 시간표':label(date)+' 시간표'):'수업 일정'
 return card(header,'<div class="scheduleTools">'+dateNav()+actions(admin()?select('','teacher',[[0,'전체 트레이너'],...users('trainer').map(v=>[v.id,v.name])],picked):'',week?'':'<span class="legend">빈칸은 예약 가능 시간</span>')+'</div>'+(cols?grid:empty('트레이너를 먼저 등록하세요.')),dash?go('전체 시간표','schedule','plain','cal'):admin()?btn('대리 예약','reserve','','primary','plus'):btn('근무·식사 설정','plan',I.id,'','settings'),'board')
}
let spanDays=0, jumpMinute=null
const ended=b=>b.date<S.now.date||b.date===S.now.date&&b.end<=S.now.min
const started=b=>b.date<S.now.date||b.date===S.now.date&&b.start<=S.now.min
const awaiting=b=>b.status==='예약'&&ended(b)
const statusText=b=>awaiting(b)?member()?'완료 대기':'회원 확인 대기':b.status==='예약'&&started(b)?'수업 중':b.status

// The month shows one marker per booking. A date opens its half-hour sheet.
let monthObserver
function trainerMonth(){
 const bookings=new Map()
 for(const b of S.bookings){
  if(b.trainer!==I.id||!active(b))continue
  if(!bookings.has(b.date))bookings.set(b.date,[])
  bookings.get(b.date).push(b)
 }
 return calendarBoard(bookings,b=>'<span class="tmTag c'+b.member%4+'" title="'+time(b.start)+' '+name(b.member)+'"><time>'+time(b.start)+'</time>'+name(b.member)+'</span>')
}
function calendarBoard(grouped,tag,kind=''){
 const first=date.slice(0,8)+'01',next=offsetMonth(first,1)
 const begin=day(first,-dow(first)),weeks=Math.ceil((dow(first)+Number(day(next,-1).slice(-2)))/7)
 let cells=''
 for(let i=0;i<weeks*7;i++){
  const d=day(begin,i),list=grouped.get(d)||[],today=d===S.now.date
  const off=kind&&(d>S.now.date||d<'2000-01-01')
  cells+='<button type="button" class="tmCell'+(d<first||d>=next?' tmOut':'')+'" data-act="openDay" data-arg="'+d+'" aria-label="'+full(d)+' · '+(kind||'수업')+' '+list.length+'건" '+(today?'aria-current="date" ':'')+(off?'disabled':'')+'><b>'+Number(d.slice(-2))+'</b><span class="tmEvents">'+list.map(tag).join('')+'<span class="tmMore" hidden></span></span></button>'
 }
 return '<section class="tcBoard tmBoard"><div class="tcTools">'+dateNav(false)+'</div><div class="tmWeek">'+daysText.map(w=>'<span>'+w+'</span>').join('')+'</div><div class="tmGrid" style="--weeks:'+weeks+'">'+cells+'</div></section>'
}
function fitMonth(){
 const grid=$('.tmGrid')
 if(!grid)return
 const rows=grid.querySelectorAll('.tmEvents'),height=rows[0].clientHeight
 const size=parseFloat(getComputedStyle(grid).getPropertyValue('--tagHeight'))
 const limit=Math.max(1,Math.floor((height+2)/(size+2)))
 for(const row of rows){
  const more=row.lastElementChild,n=row.childElementCount-1,visible=n>limit?limit-1:n
  for(let i=0;i<n;i++)row.children[i].hidden=i>=visible
  more.hidden=visible===n
  if(!more.hidden)more.textContent=visible?'+'+(n-visible):n+'건'
 }
}
function setupMonth(){
 monthObserver?.disconnect()
 const grid=$('.tmGrid')
 if(!grid)return
 fitMonth()
 monthObserver=new ResizeObserver(fitMonth)
 monthObserver.observe(grid)
 let touch
 grid.addEventListener('touchstart',ev=>{touch=ev.touches.length===1?ev.touches[0]:null},{passive:true})
 grid.addEventListener('touchend',ev=>{
  if(!touch||ev.touches.length)return
  const dx=ev.changedTouches[0].clientX-touch.clientX,dy=ev.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))changeMonthView(dx<0?1:-1)
 },{passive:true})
}

function trainerDay(){
 const c=S.cfg,d=date,weekend=[0,6].includes(dow(d)),rest=blocks(c,I,d)
 const lessons=S.bookings.filter(b=>b.trainer===I.id&&b.date===d&&active(b))
 const from=30*Math.floor(Math.min(weekend?c.weekendStart??c.start:c.start,...lessons.map(b=>b.start))/30)
 const to=30*Math.ceil(Math.max(weekend?c.weekendEnd??c.end:c.end,...lessons.map(b=>b.end))/30)
 const isToday=d===S.now.date
 let rows=''
 for(let s=from;s<to;s+=30){
  const busy=lessons.filter(b=>overlap(s,s+30,b.start,b.end))
  const block=rest.find(([a,b])=>overlap(s,s+30,a,b))
  const locked=!c.booking?'접수 중지':d<S.now.date||isToday&&s<S.now.min?'지난 시간':d>day(S.now.date,c.window)?'예약 기간 전':''
  let cell=''
  if(busy.length){
   cell=busy.map(b=>{
    const joined=b.start%30===0&&b.end-b.start===60
    if(joined&&s>b.start)return ''
    return '<button type="button" class="tdClass c'+b.member%4+(joined?' tdDouble':'')+'" data-act="booking" data-arg="'+b.id+'"><b>'+name(b.member)+'</b><small>'+time(b.start)+' – '+time(b.end)+'</small><span>'+statusText(b)+'</span></button>'
   }).join('')
  }else if(block||locked){
   cell='<span class="tdClosed">'+(block?block[2]:locked)+'</span>'
  }else{
   cell='<form class="tdQuick" id="slot-'+d+'-'+s+'" data-day="'+d+'" data-minute="'+s+'"><input id="person-'+d+'-'+s+'" aria-label="'+time(s)+' 담당 회원 이름" placeholder="회원 이름" enterkeyhint="done" autocomplete="off" maxlength="30"><button type="submit" aria-label="'+time(s)+' 수업 등록">'+ic('plus',16)+'등록</button><div class="tdMatches" aria-live="polite"></div></form>'
  }
  rows+='<div class="tdRow'+(isToday&&s<=S.now.min&&s+30>S.now.min?' tdCurrent':'')+'" data-time="'+s+'"><time>'+time(s)+'</time><div>'+cell+'</div></div>'
 }
 const tools=actions(btn('오늘','day',0,'small'),btn('','day',-1,'icon','prev'),btn('','day',1,'icon','next'))
 return '<section class="tcBoard tdBoard"><div class="dateControls"><button type="button" class="monthSelect" data-act="span" data-arg="0" aria-label="월간 일정으로 돌아가기">'+ic('prev')+label(d)+'</button>'+tools+'</div><div class="tdList" data-day="'+d+'">'+rows+'</div></section>'
}
function setupDay(previous){
 const list=$('.tdList')
 if(!list)return
 if(previous?.dataset.day===date&&jumpMinute==null)list.scrollTop=previous.top
 else{
  const target=jumpMinute??(date===S.now.date?S.now.min-60:0)
  const row=Array.from(list.children).find(r=>+r.dataset.time>=target)||list.lastElementChild
  if(row)list.scrollTop=row.querySelector('button,input,.tdClosed')?row.offsetTop:row.previousElementSibling?.offsetTop||0
 }
 jumpMinute=null
}
const cleanName=value=>value.trim().normalize('NFC').replace(/\s/g,'')
function matchingTickets(form){
 const q=cleanName(form.querySelector('input').value),s=+form.dataset.minute,d=form.dataset.day
 if(!q||!S.cfg.booking)return []
 return S.passes.filter(p=>{
  const user=find(p.member)
  return user?.trainer===I.id&&cleanName(user.name).includes(q)&&!needsHelp(p.member)&&
   !check(S.cfg,I,p,d,s,1,S.bookings,S.now)
 }).sort((a,b)=>a.expires.localeCompare(b.expires)||a.id-b.id)
}
function showMatches(form){
 const box=form.querySelector('.tdMatches'),q=cleanName(form.querySelector('input').value)
 if(!q){box.replaceChildren();return}
 const matches=matchingTickets(form)
 box.innerHTML=matches.length?matches.map(p=>'<button type="button" data-ticket="'+p.id+'"><b>'+name(p.member)+'</b><small>회원 #'+p.member+' · 수업권 #'+p.id+' · '+p.left+'회</small>'+ic('plus',16)+'</button>').join(''):'<small>예약 가능한 담당 회원이 없습니다. 이름과 수업권을 확인하세요.</small>'
}
async function saveSlot(form,ticket){
 if(!trainer()||form.dataset.saving||form.dataset.day!==date)return
 const input=form.querySelector('input'),q=cleanName(input.value)
 if(!q){input.focus();return}
 const matches=matchingTickets(form).filter(p=>ticket?p.id===ticket:cleanName(find(p.member).name)===q)
 if(matches.length!==1){
  showMatches(form)
  toast(matches.length?'사용할 회원과 수업권을 선택하세요.':'담당 회원의 전체 이름을 입력하거나 목록에서 선택하세요.')
  return
 }
 const p=matches[0],s=+form.dataset.minute,d=form.dataset.day,who=find(p.member).name,session=token
 form.dataset.saving='1';input.readOnly=true
 try{
  await send('book',{id:0,member:p.member,expectedTrainer:I.id,pass:p.id,date:d,start:s,n:1},form.dataset.key||=requestKey())
  if(session!==token)return
  input.blur()
  form.reset()
  await refresh()
  toast(time(s)+' '+who+' 회원 수업을 등록했습니다.')
 }catch(ex){err(ex)}
 finally{delete form.dataset.saving;input.readOnly=false}
}
app.addEventListener('click',ev=>{
 const choice=ev.target.closest('.tdMatches [data-ticket]')
 if(choice)saveSlot(choice.form,+choice.dataset.ticket)
})


function trainerBoard(){
 if(spanDays===0)return trainerMonth()
 if(spanDays===1)return trainerDay()
 const days=Array.from({length:spanDays},(_,i)=>day(date,i)),c=S.cfg
 const classes=S.bookings.filter(b=>days.includes(b.date)&&b.trainer===I.id)
 const shown=classes.filter(active)
 const from=60*Math.floor(Math.min(c.start,c.weekendStart??c.start,...shown.map(b=>b.start))/60)
 const to=60*Math.ceil(Math.max(c.end,c.weekendEnd??c.end,...shown.map(b=>b.end))/60)
 const pos=m=>(m-from)*2
 const layout=(a,b)=>'top:'+pos(a)+'px;height:'+(b-a)*2+'px'
 let heads='',lanes='',times=''
 for(let m=from;m<to;m+=60)times+='<time style="top:'+pos(m)+'px">'+time(m)+'</time>'
 for(const d of days){
  const today=d===S.now.date,bs=shown.filter(b=>b.date===d)
  heads+='<div class="tcDay '+(today?'tcToday':'')+'" aria-label="'+full(d)+'"><span>'+weekday(d)+'</span><b>'+(d.slice(-2)==='01'?+d.slice(5,7)+'/':'')+Number(d.slice(-2))+'</b></div>'
  const breaks=blocks(c,I,d)
  let lane=''
  for(let m=from;m<to;m+=30){
   if(!c.booking||d<S.now.date||d>day(S.now.date,c.window)||today&&m+30<=S.now.min)continue
   if(breaks.some(([a,b])=>a<=m&&b>=m+30)||bs.some(b=>b.start<=m&&b.end>=m+30))continue
   lane+='<button type="button" class="tcSlot" data-act="addClass" data-arg="'+d+','+m+'" aria-label="'+label(d)+' '+time(m)+' 수업 추가" style="'+layout(m,m+30)+'"></button>'
  }
  for(const [a,b,l] of breaks){
   const start=Math.max(from,a),end=Math.min(to,b)
   if(end>start)lane+='<div class="tcBlock" style="'+layout(start,end)+'"><span>'+ic(l==='식사'?'cup':'clock',15)+l+'</span></div>'
  }
  for(const b of bs){
   const state=awaiting(b)?'확인 대기':statusText(b),range=time(b.start)+' – '+time(b.end)
   const title=name(b.member)+' · '+range+' · '+statusText(b)
   lane+='<button type="button" class="tcEvent c'+(b.member%4)+'" data-act="booking" data-arg="'+b.id+'" title="'+title+'" aria-label="'+title+'" style="'+layout(b.start+1,b.end-1)+'"><b>'+name(b.member)+'</b><small>'+range+'</small>'+(state==='예약'?'':'<i>'+state+'</i>')+'</button>'
  }
  if(today&&S.now.min>=from&&S.now.min<to)lane+='<div class="tcNow" style="top:'+pos(S.now.min)+'px"></div>'
  lanes+='<div class="tcLane">'+lane+'</div>'
 }
 const controls='<div class="tcTools">'+dateNav(false)+'</div>'
 const grid='<div class="tcScroll" data-start="'+from+'" data-width="'+spanDays+'"><div class="tcGrid" style="--days:'+spanDays+';height:'+(pos(to)+55)+'px"><div class="tcCorner">시간</div>'+heads+'<div class="tcScale">'+times+'</div>'+lanes+'</div></div>'
 const history=classes.filter(b=>!filter||filter===b.status)
 return '<section class="tcBoard">'+controls+grid+'</section>'+card('수업 내역',bookingRows(history),select('','status',[['','전체 상태'],'예약','완료','노쇼','취소','지각 취소'],filter))
}
function setupBoard(scroll,xscroll){
 const el=$('.tcScroll')
 if(!el)return
 const start=+el.dataset.start
 const target=jumpMinute??(date===S.now.date?Math.floor(S.now.min/60)*60-66:S.cfg.start)
 el.scrollTop=jumpMinute===null&&scroll!=null?scroll:(target-start)*2
 el.scrollLeft=xscroll||0
 jumpMinute=null
 if(spanDays===7)return
 let first
 el.addEventListener('touchstart',ev=>{first=ev.touches.length===1?ev.touches[0]:null},{passive:true})
 el.addEventListener('touchend',ev=>{
  if(!first||ev.touches.length)return
  const dx=ev.changedTouches[0].clientX-first.clientX,dy=ev.changedTouches[0].clientY-first.clientY
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2)chooseDay(day(date,dx<0?spanDays:-spanDays))
 },{passive:true})
}

function classForm(d,start,old){
 if(!trainer()||!S.cfg.booking)return toast('예약 접수가 일시 중지되었습니다.')
 const last=day(S.now.date,S.cfg.window)
 const passes=S.passes.filter(p=>p.duration===30&&find(p.member)?.trainer===I.id&&!needsHelp(p.member)&&
  (old?p.id===old.pass:p.left>0&&p.expires>=S.now.date&&p.begin<=last)).sort((a,b)=>name(a.member).localeCompare(name(b.member),'ko'))
 if(!passes.length)return open('수업 추가',empty('예약 가능한 담당 회원의 PT 수업권이 없습니다.'))
 if(d<S.now.date||d>last)d=S.now.date
 const choices=passes.map(p=>[p.id,find(p.member).name+' · '+(p.left+(old?.n||0))+'회 가능 · #'+p.id])
 const lengths=Array.from({length:S.cfg.max},(_,i)=>[i+1,(i+1)*30+'분 · '+(i+1)+'회'])
 open(old?'예약 변경':'수업 추가',
  select('담당 회원 · 수업권','ticket',old?choices:[['','회원을 선택하세요'],...choices],old?.pass||'','required')+
  field('수업 날짜','date',d,'date','required min="'+S.now.date+'" max="'+last+'"')+
  duo(select('시작 시간','start',[],'','required'),select('수업 시간','lengthChoice',lengths,old?.n||1))+
  '<div id="classPreview" aria-live="polite"></div>',
  async(o,_,key)=>{
   const p=passes.find(p=>p.id===+o.ticket),n=+o.lengthChoice,s=+o.start
   if(!p||!o.start||!slots(p,o.date,n,old).includes(s))throw Error('예약 가능한 시간을 다시 선택하세요.')
   await send('book',{member:p.member,expectedTrainer:I.id,pass:p.id,date:o.date,start:s,n,id:old?.id||0,version:old?.version},key)
   if(o.date<date||o.date>=day(date,spanDays))date=o.date
   jumpMinute=spanDays?s-60:null;filter=''
   return label(o.date)+' '+time(s)+' 수업을 저장했습니다.'
  },old?'변경 확정':'수업 등록')
 const f=$('#edit'),fields=f.elements,clock=fields.start,submit=f.querySelector('[type=submit]')
 let preferred=start
 function update(ev){
  if(ev?.target===clock)preferred=clock.value===''?-1:+clock.value
  const p=passes.find(p=>p.id===+fields.ticket.value),n=+fields.lengthChoice.value,when=fields.date.value
  const times=p&&when&&fields.date.validity.valid?slots(p,when,n,old).filter(m=>m%30===0||old?.start===m):[]
  const pick=preferred??times[0]
  const available=times.includes(pick)
  const hint=!p?'회원 선택 후 확인':!times.length?'가능 시간 없음':'시간 선택'
  clock.innerHTML=opts([['',hint],...times.map(s=>[s,time(s)])],available?pick:'')
  clock.disabled=!times.length;submit.disabled=!available;readableFields(f)
  $('#classPreview').innerHTML=available?row(label(when)+' · '+time(pick)+'–'+time(pick+n*30),name(p.member)+' 회원 · 예약 후 '+(p.left+(old?.n||0)-n)+'회 남음'):
   '<p>'+(!p?(preferred!=null?time(preferred)+' 수업을 배정할 회원을 선택하세요.':'수업을 배정할 회원을 선택하세요.'):!times.length?'이 날짜에 예약 가능한 시간이 없습니다. 날짜와 수업권을 확인하세요.':'선택한 시각은 예약할 수 없습니다. 다른 시작 시간을 선택하세요.')+'</p>'
 }
 f.onchange=update
 update()
}


function schedulePage(){
 if(trainer())return trainerBoard()
 let bs=S.bookings.filter(b=>b.date===date&&(!picked||picked===b.trainer)&&(!filter||filter===b.status))
 return timeline()+card('수업 내역',bookingRows(bs),select('','status', [['','전체 상태'],'예약','완료','노쇼','취소','지각 취소'],filter))
}
function bookingRows(bs){return bs.map(b=>row(label(b.date)+' · '+time(b.start)+'–'+time(b.end),name(member()?b.trainer:b.member)+' · '+b.n+'회'+(b.status==='완료'?' 중 '+b.done+'회 완료':'')+(b.note?' · '+e(b.note):''),actions(badge(admin()?b.status:statusText(b),b.status==='예약'?'blue':''),ic('next')),'booking',b.id)).join('')||empty('수업 내역이 없습니다.')}
function booking(id){
 let b=byId(id),reserved=b.status==='예약',l=late(b,S.now),cfg=b.policy
 let intro=row(label(b.date)+' '+time(b.start)+'–'+time(b.end),name(b.member)+' · '+name(b.trainer)+' 트레이너 · '+b.n+'회',badge(admin()?b.status:statusText(b)))
 let policy='<p>시작 '+b.cut+'분 전까지 변경·무료 취소 가능<br>지각 취소 '+(cfg.lateUse?'회차 차감':'회차 반환')+' · 노쇼 '+(cfg.absUse?'회차 차감':'회차 반환')+'</p>'
 if(reserved){
  let tools=''
  if(admin())tools=(owner()?btn('수업 완료 · 노쇼','finish',id,'primary','check'):'')+actions(btn('예약 변경','change',id,'','edit',l),btn('예약 취소','cancel',id,'danger'),owner()?btn('센터 사정 취소','waive',id):'')
  if(member())tools=memberTools(b)
  if(trainer())tools=started(b)?'':actions(btn('예약 변경','moveClass',id,'','edit',l),btn('예약 취소','cancel',id,'danger'))
  open('예약 상세',intro+diaryLink(b.member)+(ended(b)&&!admin()?'':policy)+tools+(!member()&&find(b.member)?btn('회원 상세','member',b.member):''))
 }else open('수업 내역',intro+row('사용 '+b.used+'회',e(b.note||b.reason))+(owner()&&['완료','노쇼'].includes(b.status)?btn('완료 정정','finish',id):''))
}
function coachesPage(){
 const ts=users('trainer')
 const group=(list,title)=>card(title+' '+list.length+'명',list.map(t=>{
  const count=users('member').filter(m=>m.trainer===t.id).length,open=S.bookings.filter(b=>b.trainer===t.id&&b.status==='예약').length
  return '<article class="staffItem"><div class="staffHead">'+face(t.id)+'<div><b>'+name(t.id)+' '+badge(t.employment||'재직',working(t)?'blue':'orange')+'</b><small>'+e(t.login)+' · '+time(t.plan.start)+'–'+time(t.plan.end)+'</small></div></div><div class="staffHead"><b>담당 '+count+'명 · 예약 '+open+'건</b><small>'+e(t.changed||'')+'</small></div>'+actions(working(t)?btn('근무·식사','plan',t.id):'',btn('급여 단가','rate',t.id),working(t)&&!S.demo?btn('코드 재발급','resetAccess',t.id):'',btn('인사 관리','staff',t.id,'primary'))+'</article>'
 }).join('')||empty('등록한 트레이너가 없습니다.'),title==='재직'?btn('트레이너 등록','trainer','','primary','plus'):'')
 const inactive=ts.filter(t=>!working(t))
 return group(ts.filter(working),'재직')+(inactive.length?group(inactive,'정지·퇴직'):'')
}
function staff(id){
 const t=find(id),former=['퇴사','해고'].includes(t.employment)
 const ms=users('member').filter(m=>m.trainer===id),bs=S.bookings.filter(b=>b.trainer===id&&b.status==='예약')
 const pay=S.pay.find(r=>r.trainer===id)
 const option=(v,title)=>btn(title,'staffEdit',id+','+v,v==='정지'||v==='해고'?'danger':'')
 open(t.name+' · 인사 관리',row('현재 상태',e(t.employment||'재직')+' · '+e(t.login))+row(month+' 급여',won(pay.amount)+' · '+pay.status,go('정산 보기','pay'))+
 '<p>접근 정지는 로그인과 신규 예약을 즉시 막고 기존 예약을 유지합니다. 퇴사·해고 시 예정 수업을 새 담당자에게 넘기고 기존 급여 기록은 보존합니다.</p>'+
 actions(working(t)?option('정지','접근 정지'):option('재직',former?'재입사':'복귀'),former?'':option('퇴사','퇴사'),former?'':option('해고','해고'))+
 row('담당 '+ms.length+'명','미처리 수업 '+bs.length+'건')+ms.map(m=>row(name(m.id),bs.filter(b=>b.member===m.id).length+'건',btn('개별 이관','assign',m.id))).join('')+bookingRows(bs))
}
function staffEdit(arg){
 const [i,status]=arg.split(','),id=+i,t=find(id),ms=users('member').filter(m=>m.trainer===id),leaving=['퇴사','해고'].includes(status),back=status==='재직'
 const list=onDuty().filter(t=>t.id!==id).map(t=>[t.id,t.name])
 if(leaving&&ms.length&&!list.length)return open('대체 담당자가 필요합니다','<p>먼저 접근을 정지하고 새 트레이너를 등록하세요. 기존 수업은 유지됩니다.</p>'+actions(working(t)?btn('접근 정지','staffEdit',id+',정지','danger'):'',btn('트레이너 등록','trainer')))
 const code=back&&!S.demo?activationCode():null
 const fields=leaving&&ms.length?select('일괄 이관할 트레이너','target',list)+'<details><summary>회원별로 다르게 배정</summary>'+ms.map(m=>select(name(m.id)+' 회원','m'+m.id,[[0,'일괄 선택 적용'],...list])).join('')+'</details>':''
 open(t.name+' · '+status,fields+(back?tempField()+'<p>기존 계정의 본인만 복귀시켜 주세요. 예전 담당 회원은 자동으로 재배정되지 않습니다.</p>':'')+area('처리 사유 · 관리자만 확인','reason','',true),async o=>{
  const data={id,status,reason:o.reason,target:+o.target||0,targets:Object.fromEntries(ms.map(m=>[m.id,+o['m'+m.id]||0]))}
  const res=await send('employment',data)
  const summary=leaving?ms.map(m=>row(name(m.id),name(id)+' → '+name(data.targets[m.id]||data.target))).join(''):''
  open('인사 변경 확인',row(name(id),e(t.employment||'재직')+' → '+status)+row('담당 '+res.members+'명 · 예약 '+res.bookings+'건',leaving?'예정 수업과 회원을 함께 이관합니다.':back?'로그인을 다시 허용합니다.':'모든 기기에서 접근을 차단합니다.')+row('사유',e(o.reason))+summary,async(_,__,key)=>{
   await send('employment',{...data,code,pw:o.pw,snapshot:res.snapshot,confirm:true},key)
   if(code){await refresh();showCode(code);return false}
   return '인사 변경을 완료했습니다.'
  },status+' 확정')
  return false
 },leaving?'이관 일정 검토':'변경 검토')
}
function membersPage(){
 let us=users('member')
 if(focus&&find(focus))return memberInfo(focus)
 return (owner()?btn('트레이너 교체 내역','transferHistory','','','swap'):'')+card('회원 '+us.length+'명','<div class="search">'+ic('search')+'<input id="search" placeholder="이름'+(lead()?' 또는 연락처':'')+' 검색"></div><div id="results"></div>',lead()?btn('회원 등록','register','','primary','plus'):'')
}
function search(){
 let q=$('#search').value.trim().replaceAll('-','')
 $('#results').innerHTML=users('member').filter(m=>(m.name+(m.login||'')).includes(q)).map(m=>row(actions(face(m.id),name(m.id)),(admin()?(lead()?e(m.login)+' · ':'')+name(m.trainer)+' 트레이너 · ':'')+'예약 가능 '+sum(pt(m.id).filter(p=>p.expires>=S.now.date),p=>p.left)+'회',ic('next'),'member',m.id)).join('')||empty('검색 결과가 없습니다.')
}
function transferRowsIfAny(id){const rows=S.transfers.filter(v=>v.member===id);return rows.length?card('교체 신청 내역',transferRows(rows)):''}
function memberInfo(id){
 let m=find(id)
 return actions(btn('회원 목록','go','members','','prev'),owner()?btn('회원 프로필','editProfile',id,'','user'):'',admin()?btn('대리 예약','reserve',id,'primary','cal'):btn('메시지','room',id,'primary','chat'))+
 (admin()?transferRowsIfAny(id):'')+card(name(id)+' 회원',row('담당 '+name(m.trainer),e(m.login),lead()?actions(btn('담당 변경','assign',id),!owner()||S.demo?'':btn('코드 재발급','resetAccess',id)):'')+passRows(id),lead()?btn('이용권 추가','issue',id,'','plus'):'')+
 (trainer()?diaryLink(id)+card('최근 운동 · 식단 · 인바디',logs(id))+bodyChart(id):'')+card('수업 이력',bookingRows(S.bookings.filter(b=>b.member===id).reverse()))+
 (owner()?card('결제 · 환불 내역',ledgerRows(S.ledger.filter(x=>x.member===id))):'')
}
const passName=p=>p.kind+(p.duration?' '+p.duration+'분':'')+(p.locker?' '+p.locker:'')
function passRows(id){
 return ps(id).map(p=>row(e(passName(p))+' '+badge(p.expires<S.now.date?'만료':p.begin>S.now.date?'시작 전':paused(p,S.now.date)?'휴회 중':p.duration?(member()?'잔여 ':'예약 가능 ')+p.left+'회':p.extended?'연장됨':'미연장'),p.begin+' ~ '+p.expires+(p.duration?'<br>전체 '+(p.qty+p.delta)+'회 · 사용 '+p.used+'회 · '+(member()?'수업 예정 ':'예약 중 ')+p.held+'회':''),lead()?btn('연장·조정','pass',p.id):'')+holdRow(p)).join('')||empty('등록한 이용권이 없습니다.')
}
function pricePanel(){
 const c=S.cfg
 return '<div class="pricing"><div class="pt3line"><b>PT3</b> <i>WHY PAY MORE?</i></div><div class="offer"><strong>30분 PT <span>'+c.qty+'회</span></strong><div>'+won(offerPrice())+' <small>VAT 포함</small></div><p>'+(c.max===2?'2회 연속 사용 시 60분 PT':'1회 30분 PT')+'</p></div><h3>이용 안내</h3><p>시작일 포함 '+c.valid+'일'+(c.valid===c.qty*3?' · 1회당 3일':'')+'<br>기간 경과 시 잔여 회차 소멸<br>휴회 1회 최대 '+S.cfg.holdLimit+'일 · 신청 필수</p><h3>별도 이용료</h3><p>센터 이용료 월 '+won(c.membership)+'<br>신발장 월 '+won(c.locker)+'</p>'+(c.policyText?'<h3>이용·환불 안내</h3><p>'+e(c.policyText)+'</p>':'')+'</div>'
}
function holdRow(p){
 if(!p.duration)return ''
 let h=p.hold,description=h?h.begin+' ~ '+h.end+' · '+h.days+'일':'1회 최대 '+S.cfg.holdLimit+'일 · 신청 필수'
 let request=!trainer()&&p.expires>=S.now.date&&p.left+p.held>0&&(!h||h.status==='반려')
 if(!h&&!request)return ''
 return row('휴회'+(h?' · '+h.status:''),description,request?btn('휴회 신청','hold',p.id,'small'):lead()&&h?.status==='신청'?btn('신청 검토','reviewHold',p.id,'small'):'')
}
function requestHold(id){
 const p=S.passes.find(p=>p.id===id)
 open('PT 휴회 신청',row(e(passName(p)),p.begin+' ~ '+p.expires)+field('휴회 시작일','begin',p.begin>S.now.date?p.begin:S.now.date,'date','required min="'+(p.begin>S.now.date?p.begin:S.now.date)+'" max="'+p.expires+'"')+
 field('휴회 일수','days',1,'number','required min="1" max="'+S.cfg.holdLimit+'"')+'<p>수업권당 1회, 최대 '+S.cfg.holdLimit+'일입니다. 승인된 기간에는 예약할 수 없으며 만료일이 그만큼 연장됩니다. 휴회 신청이 없으면 원래 만료일에 소멸합니다.</p>',(o,_,key)=>send('hold',{id,...o},key),'신청하기')
}
function reviewHold(id){
 const p=S.passes.find(p=>p.id===id),h=p.hold
 open('휴회 검토',row(name(p.member),h.begin+' ~ '+h.end+' · '+h.days+'일')+row('승인 시 만료일',p.expires+' → '+day(p.expires,h.days))+select('처리','result',['승인','반려'])+area('관리자 메모','reason'),(o,_,key)=>send('reviewHold',{id,holdId:h.id,approve:o.result==='승인',reason:o.reason},key),'처리 확정')
}
// Pick the product and payment method together. The server still validates each field.
function productPicker(canSkip){
 const grid=['PT','센터 이용권','신발장'].map(kind=>'<div class="productRow"><strong>'+kind+'</strong>'+['카드','이체','현금','기타','미결제'].map(method=>'<button type="button" aria-label="'+kind+' '+method+'" data-kind="'+kind+'" data-method="'+method+'">'+method+'</button>').join('')+'</div>').join('')
 return '<section class="productPick" aria-label="상품과 결제 수단"><h3>상품과 결제 수단</h3><input type="hidden" name="kind"><input type="hidden" name="method">'+grid+(canSkip?'<button type="button" data-kind="" data-method="">상품은 나중에 등록</button>':'')+'</section><div id="product" class="form"></div>'
}
function bindProduct(skip=false){
 const pick=$('.productPick'),kind=pick.querySelector('[name=kind]'),method=pick.querySelector('[name=method]')
 function choose(button){
  const k=button.dataset.kind,m=button.dataset.method,unpaid=m==='미결제',changed=kind.value!==k
  if(changed)productFields(k)
  kind.value=k;method.value=m
  for(const el of pick.querySelectorAll('button')){
   el.classList.toggle('dark',el===button);el.setAttribute('aria-pressed',String(el===button))
  }
  if(!k)return
  const amount=$('#product [name=amount]'),when=$('#product [name=date]')
  if(!changed&&!amount.readOnly&&+amount.value>0)amount.dataset.price=amount.value
  if(!amount.dataset.price)amount.dataset.price=amount.value
  amount.readOnly=unpaid||k==='PT'
  amount.value=unpaid?'0':amount.dataset.price
  when.closest('label').hidden=unpaid
  if(k==='PT')$('#ptAmount').textContent=unpaid?'미결제 · 0원':won(+amount.value)+' · VAT 포함'
  else amount.min=0
 }
 pick.onclick=ev=>{let button=ev.target.closest('button[data-kind]');if(button)choose(button)}
 choose(pick.querySelector(skip?'button[data-kind=""]':'button'))
}
function salesList(){
 let people=[{id:0,name:'회원 선택 안 함',login:''},...users('member')]
 const rows=people.map(m=>'<div class="salesPerson" data-person="'+m.id+'"><b>'+e(m.name)+' '+e(m.login)+'</b><div>'+['PT','센터 이용권','신발장','기타'].map(k=>'<button aria-label="'+e(m.name)+' '+k+'" type="button" data-kind="'+k+'">'+k+'</button>').join('')+'</div></div>').join('')
 return '<div class="salesPick"><h3>회원과 결제 상품</h3><input type="hidden" name="member"><input type="hidden" name="kind"><input class="whoSearch" type="search" aria-label="결제 회원 검색" placeholder="이름 또는 연락처로 찾기"><div class="salesGrid">'+rows+'<p hidden>검색 결과가 없습니다.</p></div><strong class="salesSelected" aria-live="polite"></strong></div>'
}
function bindSales(){
 const root=$('.salesPick'),people=Array.from(root.querySelectorAll('.salesPerson'))
 function choose(button){
  const owner=button.closest('.salesPerson'),kind=button.dataset.kind
  root.querySelector('[name=member]').value=owner.dataset.person
  root.querySelector('[name=kind]').value=kind
  root.querySelector('.salesSelected').textContent=owner.querySelector('b').textContent.trim()+' · '+kind
  modal.querySelector('[name=amount]').value=({PT:offerPrice(),'센터 이용권':S.cfg.membership,'신발장':S.cfg.locker})[kind]??''
  for(let el of root.querySelectorAll('button')){
   el.classList.toggle('dark',el===button);el.setAttribute('aria-pressed',String(el===button))
  }
 }
 root.querySelector('.whoSearch').oninput=ev=>{
  const q=ev.target.value.replace(/[\s-]/g,'')
  for(let el of people)el.hidden=!el.querySelector('b').textContent.replace(/[\s-]/g,'').includes(q)
  root.querySelector('p').hidden=people.some(el=>!el.hidden)
 }
 root.onclick=ev=>{let b=ev.target.closest('button[data-kind]');if(b)choose(b)}
 choose(root.querySelector('button'))
}

const profileSources=['네이버 검색','네이버 지도','구글 검색','인스타그램','당근','지인 소개','지나가다','전단지·광고','기타']
const fitnessGoals=['지방 감소','근육 탄력','체력 증진','기타']
// Keep the printed card's order for the 12 answers and 7 questions.
const historyItems=['심장 진단','당뇨병','골절','빈혈','관절염','정맥류','요통','갑상선 질환','골다공증','천식','디스크 질환','최근 수술']
const screeningItems=[
 '의사로부터 심장 문제로 운동을 제한해야 한다는 말을 들은 적이 있습니까?',
 '운동이나 신체 활동을 할 때 가슴에 통증을 느끼십니까?',
 '의식을 잃거나 어지럼증 때문에 넘어진 적이 있습니까?',
 '최근 운동하지 않을 때 가슴에 통증을 느낀 적이 있습니까?',
 '운동하면 악화되는 뼈나 관절 문제가 있습니까?',
 '혈압이나 심장 문제로 최근 약을 처방받았습니까?',
 '그 밖에 운동을 제한해야 하는 이유가 있습니까?'
]
function answerPair(key,label,value){
 return '<div class="pcAnswer" role="group" aria-label="'+e(label)+'">'+['예','아니요'].map(v=>'<button type="button" data-response="'+v+'" aria-pressed="'+(v===value)+'">'+v+'</button>').join('')+'<input type="hidden" name="pc_'+key+'" value="'+e(value)+'"></div>'
}
function profileFields(p={}){
 const medical=p.medical
 const goals=fitnessGoals.map((g,i)=>box(g,'pc_goal'+i,p.goals?.includes(g))).join('')
 const history=historyItems.map((label,i)=>'<div class="pcCondition"><span>'+label+'</span>'+answerPair('history'+i,label,medical?.history[i])+'</div>').join('')
 const screen=screeningItems.map((q,i)=>'<section class="pcQuestion"><strong>'+(i+1)+'. '+q+'</strong>'+answerPair('answer'+i,q,medical?.screen[i].answer)+
  '<input name="pc_note'+i+'" aria-label="'+(i+1)+'번 추가 설명" value="'+e(medical?.screen[i].note)+'" placeholder="추가 설명 (선택)" maxlength="300" autocomplete="off"></section>').join('')
 return '<div class="pcFields">'+duo(select('성별','pc_sex',[['','미응답'],'남','여'],p.sex),field('연령 (만 나이)','pc_age',p.age,'number','min="0" max="150" step="1" inputmode="numeric" placeholder="세"'))+
  field('주소','pc_address',p.address,'text','maxlength="200" autocomplete="off" placeholder="시·구·동 또는 상세 주소"')+
  '<div class="pcSource"><h3>방문 경로</h3>'+select('어떻게 저희 센터를 알게 되셨나요?','pc_source',[['','선택해 주세요'],...profileSources],p.source)+
  field('방문 경로 상세','pc_sourceDetail',p.sourceDetail,'text','maxlength="120" autocomplete="off" placeholder="소개자, 검색어, 기타 경로 등 (선택)"')+'</div>'+
  '<details class="pcGroup"><summary>운동 목표와 관심사</summary><div class="pcStack">'+
  '<div class="pcGoals">'+goals+'</div>'+field('기타 운동 목표','pc_otherGoal',p.otherGoal,'text','maxlength="150"')+
  field('집중 관심사','pc_interest',p.interest,'text','maxlength="300" placeholder="특히 집중하고 싶은 부위나 운동"')+
  '<label>비고<textarea name="pc_memo" maxlength="1000" rows="3" placeholder="상담 메모 (병력은 아래 문진에 입력)">'+e(p.memo)+'</textarea></label></div></details>'+
  '<details class="pcGroup pcHealth"><summary>신체 활동 및 병력 · 운동 문진</summary><div class="pcStack">'+
  '<p>운동 상담을 위해 병력과 운동 제한 사항을 저장합니다. 관리자만 조회하며 센터가 삭제할 때까지 보관합니다. 동의하지 않아도 회원 등록이 가능합니다.</p>'+
  '<a class="policyLink" href="./privacy.html#profile" target="_blank" rel="noopener noreferrer">프로필 정보 처리 안내</a>'+
  box('회원에게 건강정보 수집·이용에 대한 별도 동의를 받았습니다.','pc_consent',!!medical)+
  (medical?'<small>동의 확인일 '+e(medical.consentAt.slice(0,10))+'</small>':'')+
  '<fieldset class="pcMedical"><h3>신체 활동 및 병력</h3><small>답하지 않은 항목은 비워 두세요. 선택한 답을 다시 누르면 해제됩니다.</small>'+
  '<div class="pcHistory">'+history+'</div><h3>운동 저해 요인 질문</h3>'+screen+'</fieldset>'+
  (medical?'<div class="pcClear" hidden>'+box('저장할 때 기존 병력과 문진 답변을 삭제합니다.','pc_clear',false)+'</div>':'')+
  '</div></details></div>'
}
function bindProfile(){
 const root=modal.querySelector('.pcFields')
 if(!root)return
 const f=$('#edit').elements
 function sync(){
  const other=f.pc_goal3.checked,medical=f.pc_consent.checked
  f.pc_otherGoal.closest('label').hidden=!other
  f.pc_otherGoal.required=other
  f.pc_sourceDetail.required=f.pc_source.value==='기타'
  f.pc_sourceDetail.placeholder=f.pc_sourceDetail.required?'방문 경로를 입력하세요':'소개자, 검색어 등 (선택)'
  const fields=root.querySelector('.pcMedical')
  fields.disabled=fields.hidden=!medical
  if(f.pc_clear){
   f.pc_clear.closest('.pcClear').hidden=medical
   if(medical)f.pc_clear.checked=false
  }
 }
 root.addEventListener('change',sync)
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-response]')
  if(!b)return
  const group=b.closest('.pcAnswer'),choice=b.getAttribute('aria-pressed')==='true'?'':b.dataset.response
  group.querySelector('input').value=choice
  for(const option of group.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option.dataset.response===choice))
 })
 root.addEventListener('invalid',ev=>{const section=ev.target.closest('details');if(section)section.open=true},true)
 sync()
}
function collectProfile(o,version=0){
 const p={version,sex:o.pc_sex,age:o.pc_age,address:o.pc_address,source:o.pc_source,sourceDetail:o.pc_sourceDetail,
  goals:fitnessGoals.filter((_,i)=>o['pc_goal'+i]),otherGoal:o.pc_otherGoal,interest:o.pc_interest,memo:o.pc_memo}
 if(o.pc_consent)p.medical={consent:true,history:historyItems.map((_,i)=>o['pc_history'+i]),
  screen:screeningItems.map((_,i)=>({answer:o['pc_answer'+i],note:o['pc_note'+i]}))}
 else if('pc_clear' in o){
  if(!o.pc_clear)throw Error('기존 병력과 문진을 삭제하려면 문진 항목에서 삭제를 확인하세요.')
  p.clearMedical=true
 }
 for(const k of Object.keys(o))if(k.startsWith('pc_'))delete o[k]
 return p
}
async function editProfile(id){
 if(!owner())return
 const session=token
 open('회원 프로필',empty('프로필을 불러오는 중입니다.'))
 const pending=$('#edit')
 const p=await api('/member-profile',{id})
 if(!pending.isConnected||token!==session||!owner()||!modal.open)return
 const m=find(id)
 open(m.name+' · 회원 프로필',row(name(id)+' 회원',e(m.login)+' · 담당 '+name(m.trainer),p.updatedAt?badge(p.updatedAt.slice(0,10)):'')+
  profileFields(p),async(o,_,key)=>{
   await send('saveMemberProfile',{id,profile:collectProfile(o,p.version)},key)
   return '회원 프로필을 저장했습니다.'
  },'프로필 저장')
 bindProfile()
}


function register(mode,m){
 const intake=mode==='register'&&owner()
 const account=field('이름','name','','text',req+' maxlength="30" autocomplete="off"')+field(mode==='trainer'?'연락처 · 로그인 ID':'회원 전화번호 · 로그인 ID','login','','tel','required maxlength="32" autocomplete="off" placeholder="010-0000-0000"')+
 (mode==='trainer'?field('초기 비밀번호','pw','','password','required minlength="8" autocomplete="new-password"'):'<div class="firstHint"><span>회원 초기 비밀번호</span><b>111111</b><small>전화번호로 로그인한 뒤 첫 접속 시 새 비밀번호를 설정합니다.</small></div>')
 const code=mode==='issue'||S.demo?null:activationCode()
 let product=productPicker(mode==='register')
 let t=select('담당 트레이너','trainer',onDuty().map(t=>[t.id,t.name]))
 if(mode==='register'&&!onDuty().length)return open('트레이너가 필요합니다.',btn('트레이너 등록','trainer'))
 open(mode==='register'?'회원 등록':mode==='issue'?find(m).name+' · 이용권 추가':'트레이너 등록',(mode==='issue'?'':account)+(mode==='register'?t:'')+(intake?profileFields():'')+(mode==='trainer'?'':product),async(o,_,key)=>{
  if(o.kind==='PT'){o.duration=ptProduct.duration;o.qty=S.cfg.qty;o.amount=+o.amount}
  if('trainer' in o)o.trainer=+o.trainer
  if(intake)o.profile=collectProfile(o)
  let r=await send(mode,{...o,member:m,code},key)
  if(mode==='register'){page='members';focus=r.id}
  if(code){await refresh();showCode(code);return false}
 },'등록하기')
 if(intake)bindProfile()
 if(mode!=='trainer')bindProduct(intake)
}
function expiry(d,pt){
 if(pt)return day(d,S.cfg.valid-1)
 let next=new Date(d.slice(0,8)+'01T00:00Z')
 next.setUTCMonth(next.getUTCMonth()+1)
 let end=new Date(next);end.setUTCMonth(end.getUTCMonth()+1);end.setUTCDate(0)
 let last=end.getUTCDate(),n=+d.slice(-2)
 return n>last?end.toISOString().slice(0,10):day(next.toISOString().slice(0,10),n-2)
}
function productFields(kind){
 let c=S.cfg,pt=kind==='PT',d=S.now.date
 $('#product').innerHTML=kind?(pt?row('30분 PT · '+c.qty+'회','시작일 포함 '+c.valid+'일'):kind==='신발장'?field('신발장 번호','locker','','text',req):'')+
 duo(field('시작일','begin',d,'date',req),field('만료일','expires',expiry(d,pt),'date',pt?'readonly':req))+
 (pt?'<input name="amount" type="hidden" value="'+offerPrice()+'"><strong id="ptAmount"></strong>':num('결제액(원)','amount',kind==='신발장'?c.locker:c.membership))+field('결제일','date',d,'date'):''
 chipsInForm();speedyForm();readableFields(modal)
 let start=$('#product [name=begin]')
 if(start)start.onchange=()=>{if(start.value)$('#product [name=expires]').value=expiry(start.value,pt)}
}
const daysText=['일','월','화','수','목','금','토']
function weekBoxes(title,key,vals){return '<div><div class="weekTitle"><span>'+title+'</span>'+actions(...[['평일','12345'],['주말','06'],['매일','0123456'],['해제','-']].map(([text,nums])=>btn(text,'qDays',key+','+nums,'small')) )+'</div><div class="checks">' +daysText.map((d,i)=>box(d,key+i,vals.includes(i))).join('')+'</div></div>'}
function plan(id){
 let t=find(id),c=t?t.plan:S.cfg
 let dates=(l,k)=>field(l+' · 쉼표로 구분',k,c[k].join(', '),'text','placeholder="YYYY-MM-DD"')
 let times=(l,k)=>field(l,k,time(c[k]),'time',req)
 let html=duo(times(t?'근무 시작':'영업 시작','start'),times(t?'근무 종료':'영업 종료','end'))+weekBoxes('정기 휴무','off',c.off)+dates('추가 휴무일','closed')
 if(t)html+=duo(times('식사 시작','lunch'),times('식사 종료','until'))+weekBoxes('식사 반복','days',c.days)+dates('식사 제외일','except')
 else html+=duo(times('주말 시작','weekendStart'),times('주말 종료','weekendEnd'))+row('30분 PT '+c.qty+'회 · VAT 포함',won(offerPrice()))+field('최대 연속 회차','max',c.max,'number','required min="1" max="2"')+duo(num('월 이용권(원)','membership',c.membership),num('월 신발장(원)','locker',c.locker))+duo(num('예약 가능 일수','window',c.window,1),num('PT 유효일','valid',c.valid,1))+num('취소 마감(시작 전 분)','cut',c.cut)+duo(box('지각 취소 차감','lateUse',c.lateUse),box('급여 인정','latePay',c.latePay))+duo(box('노쇼 차감','absUse',c.absUse),box('급여 인정','absPay',c.absPay))
 open(t?t.name+' 근무·식사':'운영 설정',html,async(o,_,key)=>{
  for(let k of ['start','end','weekendStart','weekendEnd','lunch','until'])if(k in o)o[k]=minutes(o[k])
  for(let k of ['closed','except','durations'])if(k in o)o[k]=o[k].split(',').map(v=>v.trim()).filter(Boolean).map(v=>k==='durations'?+v:v)
  for(let k of ['off','days'])o[k]=daysText.map((_,i)=>i).filter(i=>o[k+i])
  await send(t?'plan':'config',{...o,id},key)
 })
}
function centerNotices(){
 const c=S.cfg,stops=[!c.booking&&'예약·휴회 접수',!c.recording&&'운동 기록 입력',!c.chat&&'트레이너 메시지'].filter(Boolean)
 const lines=[c.branch!=='PT3 본점'?e(c.branch):'',c.maintenance?'점검 중입니다. 대표 외 계정은 이용이 제한됩니다.':'',stops.length?stops.join(' · ')+' 중지 중':'',c.announcement?e(c.announcement):'',offerPrice()!==c.price?e(c.event)+' · '+won(offerPrice())+' ('+c.saleEnd+'까지)':''].filter(Boolean)
 return lines.length?'<section class="news">'+lines.join('<br>')+'</section>':''
}
function operationPanel(){
 const c=S.cfg
 return card('센터 관리',row(e(c.branch),c.maintenance?'점검 중':'운영 중',btn('상품·공지·점검','operations','','primary'))+
 row('운영 계정','대표 · 점장 · 직원',btn('권한 관리','officeList'))+
 row('자료 내보내기','선택 월 기준 · 엑셀용 CSV',btn('다운로드','exports'))+
 row('자동 백업',S.backupStatus?e(S.backupStatus.label):'Supabase 백업 설정 별도 확인')+
 (S.lastFault?row('최근 오류',e(S.lastFault.at)+' · '+e(S.lastFault.message)):''))
}
function operations(){
 const c=S.cfg,previous=Object.fromEntries(Object.keys({branch:1,price:1,qty:1,holdLimit:1,announcement:1,event:1,sale:1,saleBegin:1,saleEnd:1,policyText:1,extraWarning:1,booking:1,recording:1,chat:1,maintenance:1}).map(k=>[k,c[k]]))
 open('상품·공지·점검',field('센터 표시 이름','branch',c.branch,'text','required maxlength="32"')+
 '<h3>30분 PT 판매 설정</h3>'+duo(num('상품 횟수','qty',c.qty,1),num('판매 금액 · 원','price',c.price,1))+num('휴회 최대 일수','holdLimit',c.holdLimit,1)+
 '<p>가격과 횟수는 다음 판매부터 적용합니다. 휴회 한도는 새 신청에 적용합니다.</p>'+
 '<h3>기간 할인</h3>'+field('이벤트명','event',c.event)+num('할인액 · 원 (0은 할인 없음)','sale',c.sale)+duo(field('첫날','saleBegin',c.saleBegin,'date'),field('마지막 날','saleEnd',c.saleEnd,'date'))+
 area('홈 공지','announcement',c.announcement)+area('이용·환불 안내','policyText',c.policyText)+area('대화방 추가 안내','extraWarning',c.extraWarning)+
 '<h3>서비스 제어</h3>'+box('예약과 휴회 신청 허용','booking',c.booking)+box('운동·식단·인바디 입력 허용','recording',c.recording)+box('회원·트레이너 메시지 허용','chat',c.chat)+
 box('긴급 점검 · 대표 외 이용 제한','maintenance',c.maintenance),async(o,_,key)=>{
 if(o.maintenance&&!c.maintenance&&!confirm('대표 외 모든 계정의 이용을 중지할까요?'))return false
 await send('operations',{...o,previous},key)
 })
}
function officeList(){
 const list=S.users.filter(v=>['manager','desk'].includes(v.role))
 open('운영 계정',row('대표 · '+name(I.id),'인사, 정산, 정책, 대화 열람을 포함한 전체 관리')+
 row('점장','예약, 회원 등록과 이용권 관리, 담당 변경')+row('직원','시간표, 대리 예약과 취소, 연락처를 제외한 회원 조회')+
 btn('계정 추가','officeEdit',0,'primary','plus')+list.map(v=>row(name(v.id),roles[v.role]+' · '+e(v.login)+' · '+e(v.employment),btn('변경','officeEdit',v.id))).join(''))
}
function officeEdit(id){
 const v=find(id),code=activationCode(),needPw=!v||!working(v)
 open(v?'운영 권한 변경':'운영 계정 추가',(v?row(name(id),e(v.login))+select('상태','employment',['재직','정지'],v.employment):field('이름','name','','text',req)+field('전화번호','login','','tel',req))+
 select('권한','role',[['desk','직원'],['manager','점장']],v?.role||'desk')+
 (needPw?tempField():'')+(v?area('변경 사유','reason','',true):''),async(o,_,key)=>{
 await send(v?'officeAccess':'office',{...o,id,version:v?.epoch,code},key)
 await refresh()
 if(!S.demo&&needPw&&o.employment!=='정지')showCode(code);else officeList()
 return false
 })
}
function downloadTable(which){
 const n=id=>find(id)?.name||''
 const labels=['회원','매출비용','급여']
 const data=which===0?[['회원번호','이름','전화번호','담당','PT 미사용','예약중'],...users('member').map(v=>[v.id,v.name,v.login,n(v.trainer),sum(pt(v.id),x=>x.left),sum(pt(v.id),x=>x.held)])]:which===1?[['거래번호','거래일','거래','상품','금액','수단','회원','비고'],...S.ledger.filter(v=>v.date.startsWith(month)).map(v=>[v.id,v.date,v.type,v.kind,v.amount,v.method,n(v.member),v.memo])]:[['정산월','트레이너','상태','기본급여','수당','조정','합계'],...S.pay.map(v=>[month,n(v.trainer),v.status,v.base,v.bonus,v.adjust,v.amount])]
 const csv=data.map(row=>row.map(v=>{
  let text=String(v??'')
  if(typeof v==='string'&&(/^\s*[=+@-]/.test(text)||/^0\d/.test(text)))text="'"+text
  return '"'+text.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='PT3-'+labels[which]+'-'+month+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function settingsPage(){
 let c=S.cfg
 return deviceTools()+operationPanel()+card('운영 정책',row('30분 PT '+c.qty+'회 · VAT 포함',won(offerPrice())+' · 휴회 1회 최대 '+S.cfg.holdLimit+'일',btn('가격표','prices'))+row('주말 영업시간',time(c.weekendStart)+'–'+time(c.weekendEnd))+row('평일 영업시간',time(c.start)+'–'+time(c.end)+' · '+(c.off.map(i=>daysText[i]).join(', ')||'정기 휴무 없음'))+row('예약',c.durations.join('분 / ')+'분 · 연속 '+c.max+'회 · '+c.window+'일 이내 · PT 유효기간 '+c.valid+'일')+row('취소',c.cut+'분 전까지 무료 · 기존 예약에는 등록 시 정책 적용')+row('월 이용료',won(c.membership)+' · 신발장 '+won(c.locker))+(S.demo?'<p>데모에서는 실제 청구가 발생하지 않습니다.</p>':''),btn('설정 변경','config','','primary','edit'))+
 card('변경 이력',S.audit.map(a=>row(e(a.kind)+' #'+a.target+' · '+e(a.reason),a.at+' · '+name(a.actor)+'<br>'+e(a.before)+' → '+e(a.after))).join('')||empty('변경 이력이 없습니다.'))
}
const period=()=>monthControl()
function ledgerRows(items){return items.map(x=>row(e(x.kind)+' · '+x.type+(x.member?' · '+name(x.member):''),x.date+' · '+e(x.method)+' '+e(x.memo),actions('<b>'+(x.type==='결제'?'':'−')+won(x.amount)+'</b>',x.type==='결제'?btn('환불','refund',x.id,'small'):''))).join('')||empty('등록된 내역이 없습니다.')}
function financePage(){
 let f=finance()
 return actions(period(),btn('결제 등록','ledger','결제','primary','plus'),btn('지출 등록','ledger','지출','','plus'))+
 card('예상 순이익 '+won(f.profit),row('결제 합계',null,won(f.sales),'filter','결제')+row('환불',null,won(f.refund),'filter','환불')+row('급여 외 비용',null,won(f.cost),'filter','지출')+row('수업 발생월 급여',null,won(f.salary),'go','pay')+
 '<p>조회 월 결제액 − 환불일 기준 환불 − 지출 − 급여(확정 우선, 미확정은 예상액)'+(f.unset?'<br>단가 미설정 · 일부 급여가 제외될 수 있는 잠정치입니다.':'')+'</p>')+
 card('거래 내역',ledgerRows(f.items.filter(v=>!filter||filter===v.type)),select('','status',[['','전체'],'결제','환불','지출'],filter))
}
function ledger(type,id){
 let orig=S.ledger.find(x=>x.id===id),refund=type==='환불'
 open(type+' 등록',(refund?row((orig.member?name(orig.member)+' · ':'')+e(orig.kind),orig.date+' · '+won(orig.amount)):type==='결제'?salesList():select('구분','kind',['임대료','관리비','광고비','기타']))+
 num('금액(원)','amount',type==='결제'?offerPrice():'',1)+duo(field(type+'일','date',S.now.date,'date',req),select('수단','method',['카드','현금','이체','기타']))+area('메모','memo'),(o,_,key)=>send('ledger',{...o,type,reference:id,member:+o.member||null},key))
 if(type==='결제')bindSales()
}
function rate(id){
 let rates=S.rates.filter(r=>r.trainer===id)
 open('상품별 단가 · '+find(id).name,rates.map(r=>row(r.duration+'분 · '+won(r.amount),r.begin+'부터')).join('')+
 select('수업 시간(분)','duration',S.cfg.durations)+num('회당 급여(원)','amount',rates.find(r=>r.begin<=S.now.date)?.amount??defaultRate)+field('적용 시작일','begin',S.now.date,'date',req)+'<p>이미 단가가 적용된 수업은 유지됩니다. 미설정 건은 적용일에 따라 채워집니다.</p>',(o,_,key)=>send('rate',{...o,trainer:id,duration:+o.duration},key))
}
function payPage(){
 return actions(period())+S.pay.map(r=>{
  let bs=S.bookings.filter(b=>b.trainer===r.trainer&&b.date.startsWith(month)),done=bs.filter(b=>b.paid||b.done),pending=bs.filter(b=>b.status==='예약')
  let rates=S.cfg.durations.map(d=>{let p=S.rates.find(x=>x.trainer===r.trainer&&x.duration===d&&x.begin<=month+'-31');return d+'분 '+(p?won(p.amount):'미설정')}).join(' · ')
  return card(name(r.trainer)+' 트레이너 '+(!working(find(r.trainer))?badge(find(r.trainer).employment)+' ':'')+badge(r.status),
  '<details><summary><small>'+month+' · '+(r.total===null?'예상 급여':'확정 지급액')+(r.unset?' · 단가 미설정':'')+'</small><strong class="amount">'+won(r.amount)+' '+ic('next')+'</strong>완료 '+sum(done,b=>b.done)+'회 · 인정 '+sum(done,b=>b.paid)+'회</summary>'+
  (done.map(b=>row(b.date+' '+time(b.start)+' · '+name(b.member),b.paid+'회 × '+(b.rate===null?'미설정':won(b.rate)),b.rate===null?'—':won(b.paid*b.rate))).join('')||empty('정산 대상 수업이 없습니다.'))+'</details>'+
  row('적용 단가',rates,admin()?btn('단가 설정','rate',r.trainer):'')+row('수업 급여',null,won(r.base))+row('수당 / 조정액',null,won(r.bonus)+' / '+won(r.adjust))+
  row('확정 지급액',null,r.total===null?'미확정':won(r.total))+'<details><summary>예정 수업 '+pending.length+'건</summary>'+bookingRows(pending)+'</details>',admin()?btn('정산 관리','settle',r.trainer,'dark'):'')
 }).join('')
}
function settle(t){
 let r=S.pay.find(x=>x.trainer===t)
 open(month+' 정산 · '+find(t).name,duo(num('수당','bonus',r.bonus),num('조정액','adjust',r.adjust,-1e10))+select('처리 단계','status',r.status==='검토'?['검토','확정']:r.status==='확정'?['지급 완료','검토']:['검토'])+area('변경 사유 · 검토로 되돌릴 때 필수','reason')+'<p>확정 전 해당 월의 예약을 모두 처리하세요. 확정 후 수정은 검토로 되돌려 진행합니다.</p>',(o,_,key)=>send('pay',{...o,trainer:t,month},key))
}
const upcoming=id=>S.bookings.filter(b=>b.status==='예약'&&(!id||b.member===id))
function slots(p,d,n,old,firstOnly=false){
 if(!p)return []
 let t=find(find(p.member)?.trainer),arr=[],busy=[...S.bookings,...S.busy]
 if(!S.cfg.booking||!working(t)||S.safety.some(r=>r.peer===(trainer()?p.member:t.id)))return []
 const weekend=[0,6].includes(dow(d)),begin=weekend?S.cfg.weekendStart??S.cfg.start:S.cfg.start,end=weekend?S.cfg.weekendEnd??S.cfg.end:S.cfg.end
 for(let s=Math.ceil(begin/10)*10;s<end;s+=10)if(!check(S.cfg,t,p,d,s,n,busy,S.now,old)){arr.push(s);if(firstOnly)break}
 return arr
}

function hero(tag,title,sub,button){
 return '<div class="hero">'+shot('weights')+'<div class="heroContent"><span>'+ic('clock',17)+tag+'</span><h2>'+title+'</h2><p>'+sub+'</p>'+button+'</div></div>'
}
function shortcuts(){
 const entries=member()?[['운동일지','recordKind','운동','coach'],['식단 기록','recordKind','식단','cup'],['인바디','recordKind','인바디','trend'],['메시지','go','chat','chat']]:[['오늘 일정','go','schedule','cal'],['식사 설정','plan',I.id,'cup'],['담당 회원','go','members','people'],['이번 달 급여','go','pay','wallet'],['메시지','go','chat','chat']]
 return '<div class="shortcuts">'+entries.map(([text,a,v,i])=>btn(text,a,v,'shortcut',i)).join('')+'</div>'
}
function memberTools(b){
 if(ended(b))return btn('수업 완료','confirmClass',b.id,'primary','done')
 if(started(b))return '<p>수업 종료 후 완료를 확인해 주세요.</p>'
 return actions(btn('변경 문의','room',I.trainer,'','chat'),btn('예약 취소','cancel',b.id,'danger'))
}
function confirmClass(b){
 if(!member()||!b||b.member!==I.id||!awaiting(b))return toast('수업 종료 후 확인할 수 있습니다.')
 open('수업 완료 확인',row(full(b.date),time(b.start)+'–'+time(b.end)+' · '+name(b.trainer)+' 트레이너')+
  '<p>이 수업을 모두 받으셨나요? 완료하면 예약한 '+b.n+'회가 사용 처리됩니다. 실제 수업과 다르면 센터에 문의해 주세요.</p>',async(_,__,key)=>{
   await send('confirmClass',{id:b.id,version:b.version},key)
   return '수업 완료를 확인했습니다.'
  },'수업 완료')
}
function homePage(){
 const p=pt(I.id),due=upcoming().filter(awaiting),b=due.at(-1)||upcoming()[0]
 const n=sum(p.filter(x=>x.begin<=S.now.date&&x.expires>=S.now.date),x=>x.left)
 const help=needsHelp(I.trainer)
 const title=b?label(b.date)+' '+time(b.start):!p.length?'수업권이 없습니다':p.every(x=>x.expires<S.now.date)?'수업권이 만료됐어요':!n?'남은 회차가 없습니다':'예정된 수업이 없습니다'
 const action=due.length?btn('수업 완료','confirmClass',b.id,'primary','done'):b?btn('수업 상세','booking',b.id,'primary','cal'):help?btn('센터 문의','room',users('admin')[0].id,'primary','chat'):btn('트레이너에게 문의','room',I.trainer,'primary','chat')
 return (help?card('담당 조정이 필요합니다','기존 예약은 유지됩니다. 수업 전 센터에 문의해 주세요.',btn('센터 문의','room',users('admin')[0].id)):'')+hero(due.length?'수업 완료 확인':b?started(b)?'수업 중':'다음 수업':'수업 안내',title,name(b?.trainer??I.trainer)+' 트레이너 · '+(due.length?b.n+'회':'잔여 '+n+'회'),action)+
 transferStrip()+shortcuts()+quickActions()+card('나의 이용권',passRows(I.id),btn('가격표 · 이용 안내','prices','','plain'))
}
function profilePage(){return transferStrip()+deviceTools()+btn('계정 및 개인정보','accountData')+btn('교체 신청 내역','transferHistory','','','cal')+btn('PT3 가격표 · 이용 안내','prices','','','wallet')+card(e(I.name)+' 회원',row(e(I.login),'담당 '+name(I.trainer)+' 트레이너',btn('센터 문의','room',users('admin')[0].id))+passRows(I.id),btn('로그아웃','logout','','','exit'))+card('이용 내역',bookingRows([...S.bookings].reverse()))}
function todayPage(){
 let due=upcoming().filter(b=>b.date<S.now.date||b.date===S.now.date&&b.end<=S.now.min),left=upcoming().filter(b=>b.date===S.now.date&&b.end>S.now.min),b=left[0]||upcoming().find(b=>b.date>S.now.date)
 return hero('다음 수업',b?(b.date!==S.now.date?label(b.date)+' ':'')+time(b.start)+'–'+time(b.end):'남은 수업이 없습니다',b?name(b.member)+' 회원 · '+b.n+'회':'오늘 일정이 비어 있습니다.',b?btn('수업 상세','booking',b.id,'primary','arrow'):go('일정 보기','schedule','primary','cal'))+
 (b?diaryLink(b.member):'')+(due.length?card('회원 확인 대기 '+due.length+'건',bookingRows(due)): '')+shortcuts()+quickActions()+pendingDiaries()+'<div class="homegrid">'+card('오늘 남은 수업 '+left.length+'건',bookingRows(left),go('일정','schedule','plain'))+card('오늘 완료',bookingRows(S.bookings.filter(b=>b.date===S.now.date&&b.status==='완료')))+'</div>'
}
function bookPage(){
 if(!admin())return homePage()
 let m=admin()?focus:I.id,p=pt(m),old=byId(oldId)
 if(!p.length)return card('이용 가능한 PT 수업권이 없습니다.',admin()?btn('회원 선택','reserve'):btn('센터 문의','room',users('admin')[0].id))+card('예약 내역',bookingRows(S.bookings.filter(b=>b.member===m)))
 let pass=p.find(x=>x.id===selected)||p.find(x=>x.left&&x.expires>=S.now.date)||p[0]
 selected=pass.id
 let n=pass.left+(old?.pass===pass.id?old.n:0),a=slots(pass,date,count,old)
 if(!a.includes(slot))slot=-1
 if(periodFilter>=0&&!a.some(s=>dayPhase(s)===periodFilter))periodFilter=-1
 const t=find(m).trainer, who=name(t),selectedTime=slot>=0?time(slot)+'–'+time(slot+count*pass.duration):''
 const dur=Array.from({length:S.cfg.max},(_,i)=>{
  const value=i+1
  return '<button type="button" data-act="count" aria-pressed="'+(count===value)+'" class="lengthOpt '+(count===value?'chosen':'')+'" data-arg="'+value+'" '+(n<value?'disabled':'')+'><b>'+value*pass.duration+'분</b><span>'+(value===1?'1회':'연속 '+value+'회')+'</span>'+ic('done',18)+'</button>'
 }).join('')
 const chips=[-1,0,1,2].map(i=>btn(i<0?'전체':phaseNames[i],'phase',i,periodFilter===i?'dark':'','',i!==-1&&!a.some(s=>dayPhase(s)===i))).join('')
 const buttons=phaseNames.map((label,i)=>{
  const times=a.filter(s=>dayPhase(s)===i)
  if(!times.length||periodFilter!==-1&&periodFilter!==i)return ''
  return '<div class="timepart"><h3>'+label+' <small>'+times.length+'개</small></h3><div class="timegrid">'+times.map(s=>btn(time(s),'slot',s,s===slot?'chosen':'')).join('')+'</div></div>'
 }).join('')
 const reason=paused(pass,date)?'휴회 기간입니다. 다른 날짜를 선택하세요.':date>pass.expires?'만료된 수업권입니다.':date<pass.begin?'이용 시작 전입니다.':n<count?'예약 가능 회차가 부족합니다.':'이 날짜에 가능한 시간이 없습니다.'
 let next=''
 if(!a.length&&n>=count){
  for(let d=day(date,1);d<=day(S.now.date,S.cfg.window)&&d<=pass.expires;d=day(d,1)){
   const times=slots(pass,d,count,old)
   if(times.length){next=btn(label(d)+' '+time(times[0])+' 선택','earliest',d+','+times[0],'small','clock');break}
  }
 }
 const upcomingM=S.bookings.filter(b=>b.member===m&&b.status==='예약')
 const chosenDate=label(date)
 const actionBar='<div aria-live="polite" class="bookSummary '+(slot<0?'unpicked':'')+'"><div><strong>'+chosenDate+(selectedTime?' · '+selectedTime:'')+'</strong><small>'+(count===2?'연속 2회':'1회')+' · '+(n>=count?'예약 후 '+(n-count)+'회 남음':'회차 부족')+'</small></div>'+btn(slot<0?'시간 선택':old?'변경 확인':'예약 확인','confirm','','primary','',slot<0)+'</div>'
 const ticket=p.length===1?'<div class="oneTicket">'+ic('ticket',16)+e(passName(pass))+' · '+pass.expires+'까지</div>':select('수업권','pass',p.map(v=>[v.id,passName(v)+' · '+(v.expires<S.now.date?'만료':v.left+'회 가능 · '+v.expires+'까지')]),selected)
 const trainerLine='<div class="coachLine">'+face(t)+'<div><strong>'+who+' 트레이너</strong><small>'+name(m)+' 회원 · '+(pass.expires<S.now.date?'만료':n+'회 예약 가능')+'</small></div>'+btn('내역 '+upcomingM.length,'history','','small','cal')+'</div>'
 return (admin()?btn('시간표로 돌아가기','go','schedule','backSchedule','prev'):'')+
 '<div class="bookingLayout"><div class="bookingChoice">'+card(old?'예약 변경':admin()?name(m)+' 대리 예약':'수업 선택',trainerLine+ticket+'<div class="durations">'+dur+'</div>',old?btn('변경 취소','go',admin()?'schedule':'book'):'','ticketCard')+
 card('날짜 선택',dateNav(),'<span class="dotText">예약 가능</span>','pickDate')+'</div>'+
 card('시작 시간','<div class="periodTabs">'+chips+'</div>'+(a.length?'<div class="periods">'+buttons+'</div>':empty(reason)+'<div class="nextfree">'+next+(member()&&date>pass.expires?btn('센터 문의','room',users('admin')[0].id):'')+'</div>')+actionBar,'<small>'+chosenDate+'</small>','bookTimes')+'</div>'+
 card('예약 내역',bookingRows(S.bookings.filter(b=>b.member===m).reverse()),'','bookingHistory')
}

function confirmBook(){
 let p=S.passes.find(x=>x.id===selected),old=byId(oldId),left=p.left+(old?.pass===p.id?old.n:0),c=S.cfg
 let data={id:oldId,version:old?.version,pass:p.id,member:p.member,expectedTrainer:find(p.member).trainer,date,start:slot,n:count}
 open(old?'예약 변경 확인':'예약 확인',row(label(date)+' · '+time(slot)+'–'+time(slot+p.duration*count),name(find(p.member).trainer)+' 트레이너 · '+(count>1?'연속 ':'')+count+'회')+
 row('예약 가능 '+left+'회 → '+(left-count)+'회')+'<p>수업 시작 '+c.cut+'분 전까지 무료 취소·변경 가능<br>지각 취소 시 '+(c.lateUse?'회차 차감':'반환')+' · 노쇼 시 '+(c.absUse?'회차 차감':'반환')+'</p>',async(o,_,key)=>{await send('book',data,key);page=admin()?'schedule':'book';oldId=0;slot=-1;count=1;return '예약이 확정됐습니다.'},old?'변경 확정':'예약 확정')
}
const categories=['운동','식단','인바디']
const units={sets:'세트',reps:'회',kg:'kg',duration:'분',weight:'kg',muscle:'kg',fat:'%'}
const measure={weight:'체중',muscle:'골격근량',fat:'체지방률'}
// A saved day keeps its original log ID so feedback stays attached.
const liftFields={sets:'세트',reps:'횟수',kg:'중량(kg)'}
function exercisesOf(l){
 const z=l.details
 if(Array.isArray(z.exercises))return z.exercises
 if(!z.title&&z.duration==null&&!Object.keys(liftFields).some(k=>z[k]!=null))return []
 return [{...z,title:z.title||'개인 운동'}]
}
const diaryLogs=(m,d)=>S.logs.filter(l=>l.kind==='운동'&&l.member===m&&(!d||l.date===d))
const diaryTitle=l=>l.kind==='운동'?(exercisesOf(l).map(v=>v.title).join(' · ')||'운동일지'):l.kind==='식단'?[l.details.at,l.details.food||'식단 사진'].filter(Boolean).join(' · '):l.details.title||l.kind
function exerciseRow(z={}){
 const stats=Object.entries(liftFields).map(([n,t])=>field(t,n,z[n],'number','min="0" max="10000" step="any" inputmode="'+(['kg','duration'].includes(n)?'decimal':'numeric')+'" placeholder="–"')).join('')
 return '<section class="liftEntry">'+(z.duration!=null?'<input type="hidden" name="duration" value="'+e(z.duration)+'">':'')+'<div class="liftHead"><b></b><input type="text" name="title" maxlength="80" autocomplete="off" placeholder="운동명 입력" value="'+e(z.title)+'"><button type="button" class="plain" data-remove>삭제</button></div><div class="liftStats">'+stats+'</div><details '+(z.note?'open':'')+'><summary>종목 메모</summary><input aria-label="종목 메모" name="note" maxlength="300" placeholder="예) 마지막 세트는 8회" value="'+e(z.note)+'"></details></section>'
}
function diaryEditor(existing){
 if(!member()||!S.cfg.recording)return toast('기록 입력이 중지되었습니다.')
 if(!S.diary)return open('업데이트가 필요합니다','<p>운동일지를 사용하려면 PC에서 새 버전을 실행한 후 접속하세요. QR 체험을 다시 시작하면 별도의 체험으로 열립니다.</p>')
 const dayKey=existing?.date||(page==='records'?date:S.now.date)
 let log=existing||diaryLogs(I.id,dayKey)[0]
 const z=log?.details||{},items=log?exercisesOf(log):[]
 const recent=[...new Set(diaryLogs(I.id).flatMap(l=>exercisesOf(l).map(v=>v.title)))].slice(0,8)
 const html='<div class="journal">'+
 '<div class="journalDate">'+field('기록일','date',dayKey,'date','required max="'+S.now.date+'"')+box('운동 완료','done',z.done??true)+'</div>'+
 '<div class="journalCount"><strong>운동 목록</strong><span aria-live="polite"></span></div>'+
 '<div class="lifts">'+(items.length?items:[{}]).map(exerciseRow).join('')+'</div>'+
 '<div class="undoLift" hidden>종목을 삭제했습니다.<button type="button" class="small">되돌리기</button></div>'+
 '<button type="button" class="addLift">'+ic('plus')+'운동 추가</button>'+
 (recent.length?'<div class="recentLifts"><small>최근 운동</small>'+recent.map(t=>'<button type="button" class="small" data-title="'+e(t)+'">'+e(t)+'</button>').join('')+'</div>':'')+
 '<label>오늘의 메모<textarea rows="2" maxlength="1000" name="memo" placeholder="컨디션이나 트레이너에게 전할 내용을 남겨 보세요.">'+e(z.memo)+'</textarea></label></div>'
 open('운동일지',html,async(o,_,key)=>{
  const exercises=[]
  for(const [i,el] of Array.from(modal.querySelectorAll('.liftEntry')).entries()){
   const item={}
   for(const input of el.querySelectorAll('input')){
    const val=input.value.trim()
    if(val!=='')item[input.name]=input.type==='number'||input.name==='duration'?Number(val):val
   }
   if(!Object.keys(item).length)continue
   if(!item.title){el.scrollIntoView({block:'center'});throw Error((i+1)+'번째 운동명을 입력해 주세요.')}
   exercises.push(item)
  }
  await send('workout',{id:log?.id,version:log?.details.version||0,date:o.date,exercises,done:o.done,memo:o.memo},key)
  if(page==='records')date=o.date
  return exercises.length?exercises.length+'종목을 운동일지에 저장했습니다.':'운동일지를 저장했습니다.'
 },'일지 저장')
 const root=$('.journal'),list=$('.lifts'),undo=$('.undoLift'),when=root.querySelector('[name=date]')
 const rows=()=>Array.from(list.children)
 let removed,dirty=false
 const renumber=()=>{
  rows().forEach((el,i)=>{
   el.querySelector('b').textContent=String(i+1).padStart(2,'0')
   el.querySelector('[name=title]').setAttribute('aria-label',(i+1)+'번째 운동명')
   el.querySelector('[data-remove]').setAttribute('aria-label',(i+1)+'번째 운동 삭제')
  })
  root.querySelector('.journalCount span').textContent=rows().filter(el=>el.querySelector('[name=title]').value.trim()).length+'종목'
 }
 const changed=()=>{dirty=true;renumber();delete $('#edit').dataset.key}
 const sync=el=>{
  changed();speedyForm();el?.scrollIntoView({block:'nearest'})
  if(el===list.lastElementChild)root.querySelector('.addLift').scrollIntoView({block:'nearest'})
 }
 when.onchange=()=>{
  if(!when.value||when.value===log?.date)return
  const other=diaryLogs(I.id,when.value)[0]
  if(!dirty&&other&&!existing)return diaryEditor(other)
  if(other){when.value=dayKey;return toast('이미 일지가 있는 날짜입니다. 달력에서 해당 날짜를 열어 주세요.')}
  if(!existing&&dirty&&log&&when.value!==log.date){when.value=log.date;return toast('수정 중인 일지를 먼저 저장하세요.')}
  if(!existing&&!dirty){
   log=null;list.innerHTML=exerciseRow();root.querySelector('[name=memo]').value=''
   root.querySelector('[name=done]').checked=true;renumber();speedyForm()
  }
 }
 root.addEventListener('input',ev=>{if(ev.target!==when)changed()})
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-remove')){
   const el=b.closest('.liftEntry')
   removed={el,index:rows().indexOf(el)}
   el.remove();undo.hidden=false;sync(undo);return
  }
  if(undo.contains(b)&&removed){
   list.insertBefore(removed.el,list.children[removed.index]||null)
   undo.hidden=true;sync(removed.el);removed=null;return
  }
  const title=b.dataset.title
  if(title!==undefined||b.classList.contains('addLift')){
   const blank=rows().find(el=>!Array.from(el.querySelectorAll('input')).some(input=>input.value.trim()))
   if(title&&blank){blank.querySelector('[name=title]').value=title;sync(blank);return}
   if(list.children.length>=100)return toast('한 일지에 최대 100종목까지 입력할 수 있습니다.')
   if(list.children.length===99){removed=null;undo.hidden=true}
   list.insertAdjacentHTML('beforeend',exerciseRow({title}))
   sync(list.lastElementChild)
  }
 })
 renumber()
}
function diaryRecord(l){
 const z=l.details,items=exercisesOf(l)
 const state=l.reviewed?badge('확인 완료'):trainer()?badge('확인 전','blue'):''
 const list=items.map((v,i)=>{
  const stats=(trainer()?[...Object.keys(liftFields),'duration']:Object.keys(liftFields)).filter(k=>v[k]!=null).map(k=>v[k]+units[k]).join(' · ')
  return '<li><b>'+String(i+1).padStart(2,'0')+'</b><div><strong>'+e(v.title)+'</strong>'+(stats?'<small>'+stats+'</small>':'')+(v.note?'<small>'+e(v.note)+'</small>':'')+'</div></li>'
 }).join('')
 const tools=member()?btn('수정','editlog',l.id,'small','edit'):actions(l.reviewed?'':btn('확인 완료','reviewWorkout',l.id+','+(z.version||0),'small primary','done'),btn('답장','reply',l.id,'small','chat'))
 return '<article class="diaryRecord record" data-log="'+l.id+'"><div class="journalCount"><strong>'+e(l.date)+' · '+items.length+'종목</strong>'+state+'</div><small>'+(z.done?'운동 완료':'운동 중')+'</small><ol>'+list+'</ol>'+(z.memo?'<p>'+e(z.memo)+'</p>':'')+
 S.msgs.filter(x=>x.log===l.id).map(x=>'<p>코치 · '+e(x.body)+pic(x.photo)+'</p>').join('')+tools+'</article>'
}
function diaryLink(m){
 if(!trainer()||find(m)?.trainer!==I.id||needsHelp(m))return ''
 const list=diaryLogs(m),last=list[0]
 const detail=last?label(last.date)+' · '+exercisesOf(last).length+'종목 · '+(last.reviewed?'확인 완료':'확인 전'):'저장된 운동일지가 없습니다'
 return '<button type="button" class="diaryLink" data-act="diary" data-arg="'+m+'">'+ic('coach')+'<span><strong>'+name(m)+' 회원 운동일지</strong><small>'+detail+'</small></span>'+ic('next')+'</button>'
}
function pendingDiaries(){
 const list=S.logs.filter(l=>l.kind==='운동'&&!l.reviewed)
 if(!list.length)return ''
 const members=[...new Set(list.map(l=>l.member))]
 const rows=members.slice(0,3).map(m=>{
  const l=list.find(x=>x.member===m)
  const items=exercisesOf(l)
  return row(name(m)+' 회원',label(l.date)+' · '+(items.length?e(items[0].title)+(items.length>1?' 외 '+(items.length-1)+'종목':''):'운동 완료 체크'),ic('next'),'diary',m)
 }).join('')
 return card('확인할 운동일지 '+list.length+'건',rows,btn('전체','pending','','small'))
}
function openDiary(m){
 if(!trainer()||find(m)?.trainer!==I.id||needsHelp(m))return toast('현재 열람할 수 없는 운동일지입니다.')
 const list=diaryLogs(m)
 open(name(m)+' 회원 운동일지','<div class="trainerDiary" data-member="'+m+'">'+(list.map(diaryRecord).join('')||empty('아직 저장된 운동일지가 없습니다.'))+'</div>')
}
async function reviewWorkout(arg){
 const [id,version]=arg.split(',').map(Number)
 const panel=$('.trainerDiary')
 const scroll=modal.scrollTop
 try{await send('reviewWorkout',{id,version})}
 catch(ex){await refresh();throw ex}
 await refresh()
 if(panel?.isConnected)modal.scrollTop=scroll
 toast('운동일지를 확인했습니다.')
}

function logs(m,d,k){
 let list=S.logs.filter(l=>l.member===m&&(!d||l.date===d)&&(!k||l.kind===k))
 list.sort((a,b)=>b.date.localeCompare(a.date)||(b.details.at||'').localeCompare(a.details.at||'')||b.id-a.id)
 return list.map(l=>{
  if(l.kind==='운동')return diaryRecord(l)
  let z=l.details,values=Object.keys(units).filter(n=>z[n]!=null).map(n=>(measure[n]||'')+' '+z[n]+units[n])
  let feedback=S.msgs.filter(x=>x.log===l.id)
  if(l.kind==='식단')return mealRecord(l,feedback)
  return '<div class="record">'+row(e(z.title||l.kind)+' '+(z.done?badge('완료'):''),l.date+' · '+l.kind+'<br>'+values.join(' · ')+' '+e(z.memo),member()?btn('수정','editlog',l.id,'small'):btn('답장','reply',l.id,'small','chat'))+pic(l.photo)+feedback.map(x=>'<p>코치 · '+e(x.body)+pic(x.photo)+'</p>').join('')+'</div>'
 }).join('')||empty('등록된 기록이 없습니다.')
}
function bodyChart(m){
 let a=S.logs.filter(l=>l.kind==='인바디'&&l.member===m).reverse()
 if(!a.length)return ''
 return card('인바디 변화',Object.entries(measure).map(([k,l])=>{
  let v=a.map(x=>x.details[k]),cur=v.at(-1),diff=+(cur-v.at(-2)).toFixed(2),min=Math.min(...v),range=Math.max(...v)-min
  let points=v.map((n,i)=>[8+i*284/(v.length-1),62-(n-min)/(range||1)*52])
  return row(l+' '+cur+units[k],a.at(-1).date,v.length>1?badge('직전 대비 '+(diff>0?'+':'')+diff+units[k]):badge('첫 측정'))+(v.length===1?'':'<svg viewBox="0 0 300 75" class="chart"><polyline fill="none" stroke="#65a110" stroke-width="2.5" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#253014"><title>'+a[i].date+' · '+v[i]+'</title></circle>').join('')+'</svg><small>'+a[0].date+' → '+a.at(-1).date+'</small>')
 }).join(''))
}
let recordDay=false
const recordLabels={'운동':'운동일지','식단':'식단 기록','인바디':'인바디'}
// One meal = one dated entry. Raw images and EXIF do not leave the device.
const mealJobs=new Map(),mealDrafts=new Map()
const kst=ms=>new Date(ms+32400000).toISOString().slice(0,16).replace('T',' ')
function mealPhotoClock(buffer){
 try{
  const v=new DataView(buffer)
  if(v.getUint16(0)!==0xffd8)return
  for(let q=2;q+12<v.byteLength;){
   const type=v.getUint16(q),len=v.getUint16(q+2)
   if(type===0xffda||len<2)break
   if(type!==0xffe1||v.getUint32(q+4)!==0x45786966){q+=2+len;continue}
   const base=q+10,le=v.getUint16(base)===0x4949,u=i=>v.getUint16(base+i,le),w=i=>v.getUint32(base+i,le)
   function tag(start,id){for(let i=0;i<Math.min(1024,u(start));i++){let a=start+2+i*12;if(u(a)===id)return w(a+8)}}
   const exif=tag(w(4),0x8769)
   if(!exif)return
   const str=(tagId,n)=>{const pos=tag(exif,tagId);return pos?String.fromCharCode(...new Uint8Array(buffer,base+pos,n)):''}
   const raw=str(0x9003,19),off=str(0x9011,6)
   if(!/^20\d\d:\d\d:\d\d ([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(raw))return
   const ts=Date.parse(raw.slice(0,10).replaceAll(':','-')+'T'+raw.slice(11)+(/^[+-]\d\d:\d\d$/.test(off)?off:'+09:00'))
   if(Number.isFinite(ts))return kst(ts)
  }
 }catch{}
}
async function mealImage(src){
 const img=new Image()
 img.src=src
 try{await img.decode()}catch{throw Error('사진을 읽을 수 없습니다. JPG 또는 PNG 사진을 선택하세요.')}
 return img
}
async function prepareMeal(file,day,camera,now){
 if(!file?.size||file.size>45000000)throw Error('45MB 이하 사진을 선택하세요.')
 const exif=mealPhotoClock(await file.slice(0,262144).arrayBuffer())
 const modified=file.lastModified>0?kst(file.lastModified):''
 const useExif=!!exif,useFile=!useExif&&!camera&&modified.startsWith(day)
 const at=(useExif?exif:useFile?modified:now).slice(-5)
 const source=useExif?'촬영':useFile?'사진':camera?'촬영':'기록'
 const url=URL.createObjectURL(file)
 try{
  const img=await mealImage(url),canvas=document.createElement('canvas')
  const ratio=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
  const photo=canvas.toDataURL('image/jpeg',.85)
  if(!photo.startsWith('data:image/jpeg;base64,')||photo.length>5500000)throw Error('사진을 변환하지 못했습니다. 다른 사진을 선택하세요.')
  return {photo,at,source}
 }finally{URL.revokeObjectURL(url)}
}
function gemPanel(){
 const g=S.gemini
 if(!g?.available)return '<p>이 기기에서 음식과 음료를 분석합니다.</p>'
 if(g.choice===null)return '<section class="gemSelect"><b>사진 분석 방법을 선택하세요</b><p>한 번 선택하면 이 계정에 저장돼요. 선택 전에는 기기에서만 분석합니다.</p>'+actions(btn('Gemini 사용 안내','gemDialog','','primary'),btn('기기만 사용','gemLocal'))+'</section>'
 if(!g.choice)return '<p>이 기기에서 분석 중 · 내 정보에서 변경할 수 있어요.</p>'
 return '<section class="gemSelect"><b>Gemini 분석 켜짐</b><p>음식과 음료만 찍어 주세요. 사람, 주소, 영수증, 의료 정보 등이 보이면 아래에서 기기 분석을 선택하세요.</p>'+btn('사용 중지','gemDialog','','small')+'</section>'
}
function gemDialog(){
 if(!member()||!S.healthConsent||!S.gemini)return
 const g=S.gemini,enabled=g.choice===true
 if(!enabled&&!g.available)return toast('Gemini 연결 준비 중입니다. 지금은 기기에서 분석합니다.')
 const summary=enabled?'<p>동의를 철회하면 이후 식단 사진을 Google로 보내지 않습니다. 저장된 기록은 유지됩니다. 이미 전송된 내용은 회수할 수 없습니다.</p>':
 '<p>새로 찍거나 선택하는 식단 사진을 Google Gemini에 보내 음식과 음료 이름을 추정합니다. 사진은 PT3에도 저장됩니다. 과거 기록은 보내지 않습니다.</p>'+
 '<p>무료 서비스에서는 Google이 입력과 응답을 제품 개선과 학습에 사용하고 사람이 검토할 수 있습니다. 사람, 이름, 주소, 영수증, 건강 정보 등 개인정보나 민감정보가 들어간 사진은 보내지 마세요.</p>'+
 '<p>선택 사항입니다. 동의 없이도 기기 분석과 식단 기록을 사용할 수 있습니다. 내 정보 → 계정 및 개인정보에서 언제든 철회할 수 있습니다.</p>'+
 '<p><a class="policyLink" target="_blank" rel="noreferrer" href="./privacy.html#gemini">사진 처리 안내</a> · <a class="policyLink" target="_blank" rel="noreferrer" href="https://aistudio.google.com/docs/terms#data-use-unpaid">Google 데이터 이용</a></p>'+
 '<label class="gemCheck"><input type="checkbox" name="adult" required>만 18세 이상이며, 개인정보가 없는 음식 사진만 사용하겠습니다.</label>'
 open(enabled?'Gemini 동의 철회':'Gemini 사진 분석 동의',summary,async(o,_,key)=>{
  await send('gemChoice',{revision:g.revision,accepted:!enabled,adult:o.adult,policy:'meal-1'},key)
  return enabled?'이제 기기에서만 분석합니다.':'새 식단 사진에 Gemini 분석을 사용합니다.'
 },enabled?'동의 철회':'동의하고 사용')
}
async function gemLocal(){
 if(!member()||S.gemini?.choice!==null)return
 await send('gemChoice',{revision:S.gemini.revision,accepted:false})
 await refresh()
 toast('이 기기에서만 분석합니다.')
}
function mealBox(){
 const draft=mealDrafts.get(date)
 const pick=(camera,txt)=>'<label class="mealPick'+(camera?' snap':'')+'">'+(camera?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h4l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>':ic('photo'))+txt+'<input type="file" data-meal="'+(camera?'camera':'album')+'" accept="image/*" '+(camera?'capture="environment"':'')+' aria-label="'+txt+'"></label>'
 return '<div class="mealCapture" data-date="'+date+'"><div class="mealHead"><b>사진으로 기록</b>'+btn('직접 입력','log','식단','small','edit')+'</div>'+
 gemPanel()+
 (draft?'<div class="mealDraft" role="status">'+(draft.photo?'<img src="'+draft.photo+'" alt="저장할 식단">':'')+'<div>'+e(draft.error||'식단 저장 중…')+(draft.error?actions(btn('다시 저장','mealRetry',date,'small'),btn('닫기','dropMeal',date,'small')):'')+'</div></div>':'<div class="mealButtons">'+pick(true,'사진 찍기')+pick(false,'앨범 선택')+'</div>')+
 (S.gemini?.available&&S.gemini.choice&&!draft?'<details class="gemOnly"><summary>이번 사진만 기기에서 분석</summary><div class="mealButtons" data-local="1">'+pick(true,'기기 전용 촬영')+pick(false,'기기 전용 앨범')+'</div></details>':'')+
 '<p>선택한 사진과 시각은 바로 저장됩니다. 분석이 어렵거나 한도에 도달하면 기기에서 분석합니다.</p><small>기기 분석을 처음 사용할 때 약 105MB를 내려받아요. Wi-Fi 사용을 권장합니다.</small></div>'
}
function mealStamp(l){
 return '<time class="mealStamp">'+ic('clock',15)+e(l.date.replaceAll('-','.'))+' '+e(l.details.at||'시각 미기록')+'</time>'
}
function mealRecord(l,feedback){
 const z=l.details,j=mealJobs.get(l.id)
 const mine=member(),can=mine&&S.healthConsent&&S.cfg.recording
 const status=j?.working?'음식·음료를 찾고 있어요…':j?.error||'음식 이름을 확인해 주세요'
 const name=z.food||(!l.photo?'식단 메모':mine?status:'식단 사진')
 const retry=can&&l.photo&&!j?.working
 const mark=z.auto?'<span class="mealAuto">AI 추정</span>':''
 const options=retry?'<div class="mealTools">'+btn('음식·음료 확인','mealReview',l.id,'small','check')+btn('다시 분석','mealAnalyze',l.id,'small','search')+'</div>':(z.food&&j?.working?'<p role="status">음식·음료를 다시 찾고 있어요…</p>':'')
 return '<article class="record mealEntry" data-entry="'+l.id+'">'+
 (l.photo?'<div class="mealFrame">'+pic(l.photo)+mealStamp(l)+'</div>':mealStamp(l))+
 '<div class="mealInfo"><div class="mealHead"><div><b>'+e(name)+'</b> '+mark+'</div>'+(mine?btn('수정','editlog',l.id,'small','edit'):btn('답장','reply',l.id,'small','chat'))+'</div>'+
 (z.at?'<small>'+e(({'사진':'파일 시각','기록':'기록 시각','촬영':'촬영 시각','직접':'직접 입력'})[z.source]||'기록 시각')+' · 서울 기준</small>':'')+
 (z.memo?'<p>'+e(z.memo)+'</p>':'')+options+
 feedback.map(x=>'<p class="mealReply">담당 트레이너 · '+e(x.body)+pic(x.photo)+'</p>').join('')+'</div></article>'
}
const mealRepaint=()=>{if(S&&member()&&page==='records'&&view==='식단'&&!modal.open)render(true)}
async function mealSend(action,data,session,key=requestKey()){
 for(let i=0;i<3;i++){
  if(!session||token!==session)throw Error('로그인 상태를 확인하세요.')
  try{return await api('/api',{...data,action,key},session)}
  catch(ex){if(i===2||!ex.message.includes('다른 변경이 먼저'))throw ex;await new Promise(r=>setTimeout(r,240*(i+1)))}
 }
}
async function saveMeal(d,file,camera,local=false){
 if(!member()||!S.healthConsent||!S.cfg.recording)return
 let draft=mealDrafts.get(d)
 if(draft?.saving||file&&draft)return
 const session=token
 if(file){draft={key:requestKey(),file,camera,grant:!local&&S.gemini?.available&&S.gemini.choice?S.gemini.revision:0,now:kst(Date.now())};mealDrafts.set(d,draft)}
 if(!draft)return
 draft.saving=true;draft.error='';mealRepaint()
 try{
  if(!draft.photo)Object.assign(draft,await prepareMeal(draft.file,d,draft.camera,draft.now))
  const {photo,at,source}=draft
  const result=await mealSend('log',{kind:'식단',date:d,photo,grant:draft.grant,details:{at,source,food:'',memo:''}},session,draft.key)
  if(token!==session)return
  mealDrafts.delete(d)
  mealJobs.set(result.id,{working:true})
  toast(d+' '+at+' · 식단 저장 완료')
  await refresh(false).catch(()=>{})
  const l=S?.logs?.find(l=>l.id===result.id)
  if(l&&session===token)await analyzeMeal(l,photo)
  else {mealJobs.delete(result.id);mealRepaint()}
 }catch(ex){
  if(session!==token)return
  draft.error=ex.message==='Failed to fetch'?'연결을 확인한 뒤 다시 저장하세요.':ex.message;draft.saving=false;mealRepaint();toast(draft.error)
 }
}
const splitMeal=s=>Array.from(new Set(String(s||'').split(/[,，·]/).map(s=>s.trim()).filter(Boolean)))
function reviewMeal(l){
 if(!member()||!l?.photo||!S.healthConsent||!S.cfg.recording)return
 const job=mealJobs.get(l.id)||{},z=l.details,session=token
 const saved=splitMeal(z.food),guess=splitMeal(job.guess),chosen=new Set(saved.length?saved:guess)
 const candidates=new Set([...saved,...guess,...job.choices||[]])
 const markup='<p class="scanHelp">사진에서 빠진 음식이나 음료를 누르면 그 부분을 따로 분석해요.</p><div class="focusMeal"><img alt="다시 살펴볼 위치 선택" class="focusPhoto"><span hidden></span></div>'+
 '<p class="scanHelp" role="status" id="scanHint">기록할 음식과 음료를 모두 선택하세요.</p><div id="scanOptions" class="scanOptions"></div>'+
 field('기록할 이름','food',[...chosen].join(', '),'text','maxlength="90" placeholder="예) 현미밥, 닭가슴살, 아이스 커피"')
 open('음식·음료 확인',markup,async({food},_,key)=>{
  if(!food.trim())throw Error('한 가지 이상 선택하거나 이름을 입력하세요.')
  if(session!==token||!S.healthConsent)throw Error('다시 로그인해 주세요.')
  const current=S.logs.find(r=>r.id===l.id)
  if(!current||current.photo!==l.photo||current.details.version!==z.version)throw Error('기록이 변경됐습니다. 닫고 다시 확인하세요.')
  if(!z.food)await mealSend('mealAI',{id:l.id,photo:l.photo,version:z.version||0,food,choice:true},session,key)
  else await mealSend('log',{id:l.id,date:l.date,kind:'식단',details:{food,at:z.at||kst(Date.now()).slice(-5),source:z.source||'직접',memo:z.memo||''},version:z.version||0,foodBefore:true},session,key)
  mealJobs.delete(l.id)
 },'선택한 이름 저장')
 const photo=$('.focusPhoto'),marker=$('.focusMeal span'),hint=$('#scanHint'),list=$('#scanOptions'),input=$('#edit [name=food]')
 let seq=0
 function paint(){
  list.replaceChildren()
  for(let v of candidates){
   const chip=document.createElement('button')
   chip.type='button';chip.textContent=(chosen.has(v)?'✓ ':'+ ')+v
   chip.setAttribute('aria-pressed',String(chosen.has(v)))
   chip.onclick=()=>{chosen.has(v)?chosen.delete(v):chosen.add(v);input.value=[...chosen].join(', ');paint()}
   list.append(chip)
  }
 }
 paint()
 input.oninput=()=>{chosen.clear();splitMeal(input.value).forEach(v=>chosen.add(v));paint()}
 if(urls.has(String(l.photo)))photo.src=urls.get(String(l.photo))
 else api('/photo/'+l.photo).then(o=>{if(session===token&&photo.isConnected)photo.src=o.data}).catch(()=>{hint.textContent='사진을 불러오지 못했습니다.'})
 photo.onclick=async ev=>{
  if(!photo.naturalWidth||token!==session)return
  const hit=++seq,r=photo.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height
  const w=photo.naturalWidth,h=photo.naturalHeight,side=Math.round(Math.min(w,h)*.5)
  const sx=Math.max(0,Math.min(w-side,Math.round(x*w-side/2))),sy=Math.max(0,Math.min(h-side,Math.round(y*h-side/2)))
  marker.hidden=false;Object.assign(marker.style,{left:100*sx/w+'%',top:100*sy/h+'%',width:100*side/w+'%',height:100*side/h+'%'})
  hint.textContent='선택한 부분을 분석하고 있어요…'
  try{
   const c=document.createElement('canvas');c.width=c.height=320
   c.getContext('2d').drawImage(photo,sx,sy,side,side,0,0,320,320)
   const img=await mealImage(c.toDataURL('image/jpeg',.92))
   const model=await import('./dish27.mjs?v=271')
   const regions=await model.classify(img)
   if(hit!==seq||session!==token||!list.isConnected)return
   const picks=model.decide(regions).choices.slice(0,4)
   const prior=[...candidates];candidates.clear()
   ;[...picks,...prior].forEach(v=>candidates.add(v));paint()
   hint.textContent=picks.length?'선택한 부분의 후보를 앞에 놓았어요. 맞는 이름을 눌러 주세요.':'이 부분은 구별이 어려워요. 다른 곳을 누르거나 직접 입력하세요.'
  }catch{if(hit===seq)hint.textContent='부분 분석을 마치지 못했어요. 직접 입력할 수 있습니다.'}
 }
}
async function analyzeMeal(l,photo,review=false){
 if(!member()||!l?.photo||l.kind!=='식단'||!S.healthConsent||!S.cfg.recording)return
 const session=token,job={working:true}
 mealJobs.set(l.id,job);mealRepaint()
 try{
  let out
  if(S.gemini?.available&&S.gemini.choice&&l.details.gemGrant===S.gemini.revision){
   try{
    const result=await api('/gemini-meal',{id:l.id,version:l.details.version,photo:l.photo,grant:l.details.gemGrant},session,AbortSignal.timeout(22000))
    if(!result.local&&result.choices?.length){out=result;job.provider='Gemini'}
   }catch{}
   if(session!==token||!S?.healthConsent||mealJobs.get(l.id)!==job)return
   if(!S.gemini?.choice||l.details.gemGrant!==S.gemini.revision)return
   if(!out)toast('Gemini 분석이 어려워 이 기기에서 분석합니다.')
  }
  if(!out){
   const data=photo||urls.get(String(l.photo))||(await api('/photo/'+l.photo)).data
   const [model,img]=await Promise.all([import('./dish27.mjs?v=271'),mealImage(data)])
   if(session!==token||!S?.healthConsent||mealJobs.get(l.id)!==job)return
   out=model.decide(await model.classify(img))
  }
  if(session!==token||!S?.healthConsent||mealJobs.get(l.id)!==job)return
  const current=S.logs.find(r=>r.id===l.id)
  if(!current||current.photo!==l.photo||current.details.version!==l.details.version)return
  job.choices=out.choices;job.guess=out.food
  if(review||l.details.food){
   job.working=false;mealRepaint()
   if(page==='records'&&recordDay&&date===l.date&&view==='식단'&&!modal.open)reviewMeal(l)
   return
  }
  if(!out.food){job.error=out.choices.length?'음식·음료를 확인해 주세요':'사진의 음식 부분을 선택해 주세요';return}
  const result=await mealSend('mealAI',{id:l.id,photo:l.photo,version:l.details.version||0,food:out.food},session)
  if(session!==token)return
  if(!result.skipped)toast((job.provider||'기기 AI')+' 추정 · '+out.food)
  await refresh(false)
 }catch(ex){job.error='사진 저장됨 · 분석을 마치지 못했어요'}
 finally{job.working=false;if(session===token)mealRepaint()}
}
function recordMonth(k){
 const grouped=new Map()
 for(const l of S.logs){
  if(l.member!==I.id||l.kind!==k)continue
  if(!grouped.has(l.date))grouped.set(l.date,[])
  const tags=grouped.get(l.date),z=l.details
  if(k==='운동'){
   const items=exercisesOf(l)
   if(!items.length)tags.push({text:z.done?'완료':'메모',color:0})
   for(const item of items)tags.push({text:item.title,color:tags.length%4})
  }else if(k==='식단')tags.push({text:z.at||'사진',color:0})
  else tags.push({text:z.weight+'kg',color:2})
 }
 if(k==='식단')for(const list of grouped.values())list.sort((a,b)=>a.text.localeCompare(b.text))
 return calendarBoard(grouped,t=>'<span class="tmTag c'+t.color+'" title="'+e(t.text)+'">'+e(t.text)+'</span>',k)
}
function recordFields(k){
 const file='<label class="rcPhoto">'+ic('plus',16)+'<span>사진 첨부</span><input type="file" name="photo" aria-label="사진 첨부" accept="image/png,image/jpeg,image/webp"></label>'
 if(k==='운동')return '<div class="rcLine"><input name="title" placeholder="운동명 입력" aria-label="운동명" required maxlength="80" autocomplete="off">'+
  '<button type="submit">'+ic('plus',16)+'등록</button></div><div class="rcNumbers">'+
  Object.entries(liftFields).map(([n,t])=>field(t,n,'','number','min="0" max="10000" step="any" inputmode="decimal" placeholder="–"')).join('')+'</div>'
 const submit='<button type="submit" class="primary">'+ic('plus',16)+'등록</button>'
 const memo='<textarea rows="2" name="memo" aria-label="메모" maxlength="1000" placeholder="'+(k==='식단'?'먹은 음식을 입력하세요':'측정 메모 (선택)')+'"></textarea>'
 const tools='<div class="rcActions">'+file+submit+'</div>'
 return '<div class="rcNumbers">'+Object.entries(measure).map(([n,t])=>field(t+'('+units[n]+')',n,'','number','min="0" max="'+(n==='fat'?100:10000)+'" required step="any" inputmode="decimal" placeholder="–"')).join('')+'</div>'+memo+tools
}
function recordsPage(){
 const k=view||'운동'
 if(!recordDay)return recordMonth(k)
 const controls=actions(btn('오늘','day',0,'small'),btn('','day',-1,'icon','prev',date<='2000-01-01'),btn('','day',1,'icon','next',date>=S.now.date))
 const top='<div class="dateControls"><button type="button" class="monthSelect" data-act="recordMonth" aria-label="월간 기록으로 돌아가기">'+ic('prev')+label(date)+'</button>'+controls+'</div>'
 const canWrite=S.cfg.recording&&(!info.hosted||S.healthConsent)
 const form=canWrite?k==='식단'?mealBox():'<form class="rcForm" id="rc'+categories.indexOf(k)+'-'+date+'" data-kind="'+k+'" data-date="'+date+'">'+recordFields(k)+'</form>':
  '<div class="rcForm">'+(S.cfg.recording?btn('건강 기록 이용 동의','healthChoice','','primary'):empty('기록 입력이 일시 중지되었습니다.'))+'</div>'
 const extra=k==='운동'&&canWrite&&!diaryLogs(I.id,date).length?btn('상세 입력','log',k,'small','edit'):''
 return '<section class="tcBoard rcBoard">'+top+form+'</section>'+
  card(recordLabels[k],logs(I.id,date,k),extra)+(k==='인바디'?bodyChart(I.id):'')
}
async function saveRecord(form){
 if(!member()||form.dataset.saving||date!==form.dataset.date)return
 if(!S.cfg.recording||info.hosted&&!S.healthConsent)return toast('기록 권한을 다시 확인하세요.')
 const k=form.dataset.kind,d=form.dataset.date,session=token,data=new FormData(form)
 const submit=form.querySelector('[type=submit]')
 const key=form.dataset.key||=requestKey()
 form.dataset.saving='1';submit.disabled=true
 try{
  if(k==='운동'){
   const title=data.get('title').trim()
   if(!title)throw Error('운동명을 입력하세요.')
   const item={title}
   for(const n of Object.keys(liftFields))if(data.get(n)!=='')item[n]=Number(data.get(n))
   const log=diaryLogs(I.id,d)[0],prior=log?.details
   const exercises=log?[...exercisesOf(log),item]:[item]
   await send('workout',{id:log?.id,version:prior?.version||0,date:d,exercises,done:prior?.done??true,memo:prior?.memo||''},key)
  }else{
   const details={memo:data.get('memo').trim()}
   for(const n of Object.keys(measure))details[n]=Number(data.get(n))
   const photo=await upload(data.get('photo'))
   if(session!==token||!form.isConnected)return
   await send('log',{kind:k,date:d,details,photo},key)
  }
  if(session!==token)return
  form.reset();delete form.dataset.key;delete form.dataset.dirty;document.activeElement?.blur()
  await refresh()
  toast(label(d)+' '+recordLabels[k]+' 저장 완료')
 }catch(ex){err(ex)}
 finally{delete form.dataset.saving;submit.disabled=false}
}


const uploadField=field('사진 · JPG, PNG, WebP (4MB 이하)','photo','','file','accept="image/png,image/jpeg,image/webp"')
function logForm(k,l){
 if(info.hosted&&member()&&!S.healthConsent)return healthChoice(()=>logForm(k,l))
 if(k==='운동')return diaryEditor(l)
 let z=l?.details||{},html=field('기록일','date',l?.date||(page==='records'?date:S.now.date),'date','required max="'+S.now.date+'"')

 if(k==='식단'){
  const orig=z.at||kst(Date.now()).slice(-5)
  html+=field('시각 · 서울 기준','at',orig,'time','required')+field('음식 이름','food',z.food||'','text','maxlength="90" placeholder="예) 닭가슴살, 현미밥, 샐러드"')+area('메모 (선택)','memo',z.memo)
  if(l?.photo)html+=pic(l.photo)
  if(l)html+='<label>사진 교체 (선택)<input type="file" name="photo" accept="image/*"></label>'
  return open(l?'식단 수정':'식단 직접 입력',html,async({date:d,photo,food,memo,at},_,key)=>{
   const replacing=!!photo
   if(replacing&&z.auto&&food===z.food)food=''
   if(!food.trim()&&!memo.trim()&&!photo&&!l?.photo)throw Error('음식 이름 또는 메모를 입력하세요.')
   const session=token
   await mealSend('log',{id:l?.id,kind:k,date:d,version:z.version||0,foodBefore:!!z.food,details:{at,food,memo,source:z.at===at&&d===l?.date?z.source||'직접':'직접'},photo},session,key)
   if(session!==token)return
   if(page==='records')date=d
   if(l)mealJobs.delete(l.id)
   if(replacing&&!food.trim()){
    await refresh(false)
    const current=S?.logs.find(v=>v.id===l.id)
    if(current&&token===session)void analyzeMeal(current,photo)
   }
  })
 }
 if(k==='인바디')html+=Object.entries(measure).map(([n,t])=>field(t+'('+units[n]+')',n,z[n],'number','required min="0" step="any"')).join('')
 open(k+' 기록',html+area('메모','memo',z.memo)+uploadField,async({date:d,photo,...details},_,key)=>{await send('log',{id:l?.id,kind:k,date:d,details,photo},key);if(page==='records')date=d})
}
function firstAccess(loginId){
 app.innerHTML='<div class="login"><section>'+logo+'<h1>새 비밀번호 설정</h1><p>첫 로그인입니다. 앞으로 사용할 비밀번호를 8자 이상으로 정해 주세요.</p><form id="activate" class="form">'+field('전화번호','login',loginId,'tel','readonly autocomplete="username"')+(info.demo?'':field('센터에서 받은 일회용 활성화 코드','code','','text','required maxlength="12" autocomplete="one-time-code"'))+field('새 비밀번호','newPw','','password','required minlength="8" maxlength="128" autocomplete="new-password"')+field('새 비밀번호 확인','repeat','','password','required minlength="8" maxlength="128" autocomplete="new-password"')+'<p id="activationError" role="alert"></p><button class="primary" type="submit">변경하고 로그인</button>'+btn('로그인 화면으로','backLogin','','plain')+'</form></section></div>'
}
const transferBy=id=>S.transfers.find(r=>r.id===id)
const openTransfers=()=>S.transfers.filter(r=>r.status==='대기')
const coachName=id=>id?e(S.trainerOptions.find(t=>t.id===id)?.name||find(id)?.name||'이전 담당자'):'센터 추천'
function transferStrip(){
 const r=S.transfers[0],wait=r?.status==='대기'
 const sub=wait?'교체 신청 중 · '+coachName(r.preferred):r?'최근 신청 · '+e(r.status)+(r.decision?' · '+e(r.decision):''):'현재 담당 트레이너'
 return '<section class="coachStrip">'+face(I.trainer)+'<div><b>'+name(I.trainer)+' 트레이너</b><small>'+sub+'</small></div>'+(wait?btn('신청 확인','transferHistory','','small','cal'):btn('교체 신청','requestTrainer','','small','swap'))+'</section>'
}
function requestTrainer(){
 const options=[[0,'센터 추천'],...S.trainerOptions.filter(t=>t.id!==I.trainer).map(t=>[t.id,t.name])]
 open('트레이너 교체 신청',row('현재 담당',name(I.trainer)+' 트레이너')+select('희망 트레이너','preferred',options,0)+area('신청 사유 · 선택','reason')+'<p>신청 사유는 관리자만 확인합니다. 승인 전에는 현재 담당자와 예약이 유지됩니다. 승인하면 예정 수업은 같은 시간에 새 담당자에게 넘어갑니다.</p>',async(o,_,key)=>{
  await send('requestTrainer',{preferred:+o.preferred,reason:o.reason},key)
  return '교체 신청을 접수했습니다.'
 },'신청하기')
}
function transferRows(rows){
 return rows.map(r=>'<div class="requestEntry"><div class="requestTop"><b>'+(admin()?name(r.member)+' 회원 · ':'')+coachName(r.previous)+' → '+coachName(r.assigned||r.preferred)+'</b>'+badge(r.status,r.status==='대기'?'orange':r.status==='반려'?'blue':'')+'</div><small>'+r.created+' 신청'+(r.processed?' · '+r.processed+' 처리':'')+'</small>'+(r.reason?'<p>'+e(r.reason)+'</p>':'')+(r.decision?'<small>센터 답변 · '+e(r.decision)+'</small>':'')+(r.status==='대기'?(admin()?actions(btn('신청 검토','reviewTrainer',r.id,'primary'),btn('반려','declineTrainer',r.id,'danger')):actions(btn('신청 철회','withdrawTrainer',r.id,'danger'))):'')+'</div>').join('')||empty('교체 신청 내역이 없습니다.')
}
function transferHistory(){
 open('트레이너 교체 내역',transferRows(S.transfers)+(member()&&!openTransfers().length?btn('교체 신청','requestTrainer','','primary','swap'):''))
}
function reviewTrainer(id){
 const r=transferBy(id)
 if(!r||r.status!=='대기')throw Error('이미 처리된 신청입니다.')
 const list=onDuty().filter(t=>t.id!==r.previous)
 if(!list.length)return open('교체 검토',empty('다른 트레이너가 없습니다. 트레이너 등록 후 다시 검토해 주세요.')+btn('반려','declineTrainer',id,'danger'))
 const choice=r.preferred?row('희망 담당자',name(r.preferred)+' 트레이너'):select('새 담당자 선택','trainer',list.map(t=>[t.id,t.name]))
 open('교체 신청 검토',row(name(r.member)+' 회원',name(r.previous)+' 트레이너 · '+r.created)+choice+(r.reason?row('신청 사유',e(r.reason)):'')+area('회원에게 남길 답변 · 선택','decision')+btn('반려하기','declineTrainer',r.id,'danger'),async o=>{
  const data={member:r.member,trainer:r.preferred||+o.trainer,request:r.id,decision:o.decision}
  const result=await send('assign',data)
  open('예정 수업 확인',row(name(r.member)+' 회원',name(r.previous)+' → '+name(data.trainer))+row('이관할 예약 '+result.preview.length+'건',result.preview.join('<br>')||'이관할 예약이 없습니다.')+'<p>지난 수업과 그에 따른 급여는 그대로 유지됩니다.</p>',async(_,__,key)=>{
    await send('assign',{...data,snapshot:result.snapshot,confirm:true},key)
    return '교체를 승인했습니다.'
  },'교체 승인')
  return false
 },'일정 충돌 확인')
}
function adminInbox(){
 const active=openTransfers()
 return reportQueue()+(active.length?card('트레이너 교체 신청 '+badge(active.length+'건','orange'),transferRows(active),btn('전체 내역','transferHistory','','plain')):'')+
 '<div class="adminLinks">'+btn('회원·트레이너 대화','threads','','','chat')+btn('교체 내역','transferHistory','','','swap')+'</div>'
}
function chatTabs(monitor=false){
 return '<div class="chatTabs">'+go('센터 문의','chat',monitor?'':'dark')+btn('회원·트레이너 대화','threads','',monitor?'dark':'')+'</div>'
}
function browseThreads(){
 const rows=S.threads.map(v=>{
  const m=find(v.member),t=find(v.trainer)
  return '<button type="button" class="threadRow" data-act="thread" data-arg="'+v.member+','+v.trainer+'" data-term="'+e(m.name+' '+m.login+' '+t.name)+'">'+face(v.member)+'<span><b>'+e(m.name)+' 회원 · '+e(t.name)+' 트레이너</b><small>'+v.at+' · 메시지 '+v.count+'개 · '+(m.trainer===v.trainer?'현재 담당':'이전 담당')+'</small></span>'+ic('next')+'</button>'
 }).join('')
 return chatTabs(true)+card('대화 열람 '+badge('읽기 전용','blue'),'<p>대화와 첨부 사진을 볼 수 있습니다. 열람 기록이 남으며 당사자의 읽음 상태는 변하지 않습니다.</p><div class="search threadFind">'+ic('search')+'<input id="threadFind" type="search" placeholder="회원명, 연락처 또는 트레이너 검색" aria-label="대화 검색"></div>'+rows+'<p id="noThreads" '+(rows?'hidden':'')+'>표시할 대화가 없습니다.</p>')
}
function filterThreads(){
 const clean=s=>s.replace(/[\s-]/g,'').toLowerCase()
 const q=clean($('#threadFind').value)
 let hit=false
 for(const el of app.querySelectorAll('.threadRow')){
  el.hidden=!clean(el.dataset.term).includes(q)
  if(!el.hidden)hit=true
 }
 $('#noThreads').hidden=hit
}
let observing=null
function threadPage(){
 const {member:m,trainer:t,items}=observing
 return chatTabs(true)+card(name(m)+' 회원 · '+name(t)+' 트레이너','<div class="privacyNote">읽기 전용 · 관리자 열람 기록이 남습니다.</div><div class="bubbles observed">'+items.map(v=>'<div class="bubble '+(v.src===t?'mine':'')+'"><b>'+name(v.src)+(v.src===t?' 트레이너':' 회원')+'</b>'+e(v.body)+pic(v.photo)+'<small>'+e(v.at)+'</small></div>').join('')+'</div>',btn('대화 목록','threads','','','prev'))
}
async function showThread(arg){
 const [member,trainer]=arg.split(',').map(Number),start=token
 const {items}=await api('/conversation',{member,trainer})
 if(start!==token||!admin()||page!=='chat'||view!=='threads')return
 observing={member,trainer,items}
 room=0;view='observe';render();window.scrollTo(0,0)
}
const monitorNotice=()=>'<div class="privacyNote">'+ic('chat',16)+'<span>센터 관리자가 회원과 트레이너의 대화 및 첨부 사진을 열람할 수 있습니다.</span></div>'

function chatWarning(){
 return '<div class="chatWarning" role="note" aria-label="대화방 이용 경고"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M10.3 3.8a2 2 0 013.4 0l8.3 14.1a2 2 0 01-1.7 3H3.7a2 2 0 01-1.7-3Z" fill="currentColor"/><path d="M12 8.5v5" stroke="#301513" stroke-width="2.2" stroke-linecap="round"/><circle fill="#301513" cx="12" cy="17" r="1.2"/></svg><div><strong>운동과 무관한 사적 대화 및 금전 요구를 금지합니다.</strong><p>금전 요구를 받으면 송금하지 말고 센터에 알려 주세요.</p><small>센터 관리자가 대화와 첨부 사진을 열람할 수 있습니다.</small>'+(S.cfg.extraWarning?'<small>'+e(S.cfg.extraWarning)+'</small>':'')+'</div></div>'
}

const policyLinks=()=>[info.hosted?'<a class="policyLink" rel="noopener noreferrer" target="_blank" href="/">PT3 센터 안내</a>':'',info.privacy?'<a class="policyLink" rel="noopener noreferrer" target="_blank" href="'+e(info.privacy)+'">개인정보 처리방침</a>':'',info.deletion?'<a class="policyLink" rel="noopener noreferrer" target="_blank" href="'+e(info.deletion)+'">웹에서 계정 삭제 요청</a>':''].join('')
function healthChoice(next){
 const enabled=S.healthConsent
 open('건강 기록 이용 동의',policyLinks()+
 '<p>운동 지도를 위해 운동일지, 식단, 체중, 골격근량, 체지방률, 사진과 메모를 저장합니다. 본인과 현재 담당 트레이너가 확인하며 담당 변경 시 새 트레이너가 기존 기록을 봅니다.</p>'+
 '<p>선택 사항입니다. 동의하지 않아도 수업 확인과 문의를 이용할 수 있습니다. 철회하면 새 기록 입력과 트레이너 열람이 중단됩니다. 저장한 자료는 본인이 계속 볼 수 있으며 삭제는 별도로 요청하세요. 식단 사진을 선택하면 바로 저장됩니다. Gemini 사진 분석은 별도로 동의한 경우에만 사용합니다. 저장 기간은 개인정보 처리방침에서 확인할 수 있습니다.</p>',
 async(_,__,key)=>{
  await send('healthChoice',{accepted:!enabled},key)
  if(!enabled&&next){await refresh();if(S.healthConsent){next();return false}}
  return enabled?'건강 기록 이용 동의를 철회했습니다.':'건강 기록 이용에 동의했습니다.'
 },enabled?'동의 철회':'동의하고 계속')
}
function accountData(){
 const request=S.reports.find(v=>find(v.dst)?.role==='admin')
 const waiting=request?.status==='접수'
 open('계정 및 개인정보',policyLinks()+(member()&&info.hosted?btn('건강 기록 이용 · '+(S.healthConsent?'동의함':'미동의'),'healthChoice')+(S.healthConsent&&(S.gemini?.available||S.gemini?.choice)?btn('Gemini 사진 분석 · '+(S.gemini.choice?'동의함':'사용 안 함'),'gemDialog'):''):'')+'<p>센터에 계정과 관련 데이터 삭제를 요청합니다. 접수한 뒤 담당자가 본인 확인 및 남은 예약·이용권·정산을 검토합니다. 이 단계에서는 계정이나 자료가 삭제되지 않습니다.</p>'+(request?row(request.status+' · '+request.at,e(request.decision||'담당자가 확인 중입니다.')):''),waiting?null:(_,__,key)=>send('deleteRequest',{},key),'계정 삭제 요청')
}
function houseRules(){
 const needed=!S.demo&&!admin()&&!I.policy
 open('PT3 이용 수칙',policyLinks()+'<p>수업과 운동 지도에 필요한 내용만 공유하세요. 사적인 만남 유도, 금전 요구, 괴롭힘, 성적·폭력적 표현, 차별, 타인의 개인정보나 사진 무단 공유를 금지합니다.</p><p>센터 관리자가 회원과 트레이너의 대화와 첨부 사진을 열람합니다. 운동·식단·인바디 기록은 회원과 현재 담당 트레이너가 확인합니다. 기록에 다른 사람의 정보는 넣지 마세요.</p><p>대화방의 신고·차단을 이용할 수 있습니다. 센터가 신고를 검토하고 이용 정지 또는 담당 변경을 처리합니다. 건강 기록은 운동 관리용이며 진단이나 치료에 사용하지 마세요.</p>'+(needed?btn('동의하지 않고 로그아웃','logout'):''),needed?(_,__,key)=>send('agree',{},key):null,'수칙에 동의하고 시작')
}
function safetyTools(peer){
 const mine=S.safety.some(v=>v.peer===peer&&v.mine)
 const last=S.reports.find(r=>r.dst===peer)
 open('신고 및 차단',row(name(peer),mine?'직접 차단한 상대입니다.':'신고 사유는 관리자에게만 전달됩니다.')+'<p>차단 시 서로 메시지와 수업 피드백을 보낼 수 없으며 트레이너의 운동 기록 열람과 신규 예약이 중지됩니다. 기존 예약은 유지됩니다.</p>'+actions(btn(mine?'차단 해제':'상대 차단','block',peer,mine?'':'danger'),btn('이용 수칙','rules'))+(last?row('신고 '+last.status,e(last.decision||last.at)):'')+(last?.status==='접수'?'':select('신고 대상','msgRef',[[0,'사용자 또는 대화 전반'],...S.msgs.filter(v=>v.src===peer&&v.dst===I.id).reverse().map(v=>[v.id,v.at.slice(5)+' · '+(v.body||'첨부 사진').slice(0,20)])])+area('신고할 내용','reason','',true)),last?.status==='접수'?null:async(o,_,key)=>{await send('report',{dst:peer,message:+o.msgRef,reason:o.reason},key);return '센터에 신고를 접수했습니다.'},'센터에 신고')
}
function reportQueue(){
 const list=S.reports.filter(r=>r.status==='접수')
 return list.length?card('신고·계정 요청 '+list.length+'건',list.map(r=>row(name(r.src)+' → '+name(r.dst),r.at+' · '+e(r.reason),btn('검토','resolve',r.id))).join('')):''
}
function chatPage(){
 if(admin()&&view==='threads')return browseThreads()
 if(admin()&&view==='observe'&&observing)return threadPage()
 let peers=S.users.filter(v=>member()?v.id!==I.id:v.role==='member')
 if(!peers.some(v=>v.id===room))room=0
 const last=id=>S.msgs.filter(m=>m.src===id||m.dst===id).at(-1)
 const title=v=>member()?v.role==='admin'?'센터 관리자에게 문의':'담당 트레이너에게 질문':e(v.name)
 let list=peers.sort((a,b)=>(last(b.id)?.id||0)-(last(a.id)?.id||0)).map(v=>row('<span class="peerTitle">'+face(v.id)+title(v)+'</span>',e(last(v.id)?.body||v.name),unread(v.id)?badge(unread(v.id),'blue'):ic('next'),'room',v.id)).join('')
 if(!room)return (admin()?reportQueue()+chatTabs():monitorNotice())+card('대화방',list||empty('대화 가능한 회원이 없습니다.'),btn('이용 수칙','rules'))+(!admin()?btn('계정 및 개인정보','accountData'):'')
 let msgs=S.msgs.filter(m=>m.src===room||m.dst===room),l=S.logs.find(x=>x.id===reply)
 const pair=trainer()||member()&&find(room)?.role==='trainer',locked=pair&&(!S.cfg.chat||needsHelp(room))
 return card(title(find(room)), (pair?chatWarning():'')+'<div class="bubbles">'+(msgs.map(m=>'<div class="bubble '+(m.src===I.id?'mine':'')+'">'+(m.log?'<small>기록 답장 #'+m.log+'</small>':'')+e(m.body)+pic(m.photo)+'<small>'+m.at.slice(5)+(m.src===I.id&&!m.seen?' · 안 읽음':'')+'</small></div>').join('')||empty('첫 메시지를 보내 보세요.'))+'</div>'+
 (l?row('답장 · '+l.date+' '+l.kind,e(l.details.memo)):'')+
 (locked?'<p class="lockedText">현재 메시지를 주고받을 수 없습니다. 센터에 문의하세요.</p>':'<form id="compose" data-room="'+room+'"><input id="draft" aria-label="메시지 입력" enterkeyhint="send" maxlength="1500" placeholder="메시지 입력" autocomplete="off"><label class="file">'+ic('photo',22)+'<input type="file" aria-label="사진 첨부" id="attach" accept="image/jpeg,image/png,image/webp"></label><button class="primary" aria-label="전송">'+ic('send')+'</button></form><small id="filename"></small>'),actions(pair?btn('신고·차단','safety',room,'small'):'',btn('목록','go','chat','','prev')))
}
function reserve(id,tid){
 let a=users('member').filter(m=>(!tid||m.trainer===tid)&&pt(m.id).length)
 if(id){page='book';focus=id;oldId=selected=0;count=1;periodFilter=-1;modal.close();render();window.scrollTo(0,0);return}
 open('대리 예약',select('회원 선택','member',a.map(m=>[m.id,m.name+' · '+m.login])),({member})=>{if(!member)throw Error('수업권이 있는 회원이 없습니다.');reserve(+member);return false},'시간 선택')
}
function passEdit(id){
 let p=S.passes.find(v=>v.id===id)
 open('이용권 관리',row(e(passName(p)),p.duration?'예약 가능 '+p.left+'회':p.expires+'까지')+
 field('만료일','expires',p.expires,'date',req)+(p.duration?num('회차 증감(차감은 음수)','change',0,-9999):p.locker?field('신발장 번호','locker',p.locker):'')+area('변경 사유','reason','',true),(o,_,key)=>send('pass',{change:0,...o,id},key))
}
function assign(id,target){
 let a=onDuty().filter(t=>t.id!==find(id).trainer)
 open('담당 트레이너 변경',row(name(id)+' 회원','기존 담당 '+name(find(id).trainer))+select('변경할 트레이너','trainer',a.map(t=>[t.id,t.name]),target||'')+area('변경 사유','reason','',true),async o=>{
  if(!o.trainer)throw Error('다른 트레이너가 없습니다.')
  let data={...o,trainer:+o.trainer,member:id}
  let r=await send('assign',data)
  open('일정 확인',row(name(id)+' 회원',e(data.reason))+row(name(data.trainer)+' 트레이너에게 이관',r.preview.join('<br>')||'변경할 미래 예약이 없습니다.'),(_,__,key)=>send('assign',{...data,snapshot:r.snapshot,confirm:true},key),'변경 확정')
  return false
 },'충돌 확인')
}
function fastFinish(id){
 if(!owner())return
 const b=byId(id),fix=b.status!=='예약',policy=b.policy
 const options=[[b.n+'|',b.n+'회 모두 진행'],[0+'|노쇼','전체 노쇼']]
 if(b.n===2)for(let reason of ['반환','노쇼','지각 취소'])options.push(['1|'+reason,'1회 진행 · 남은 1회 '+reason])
 const choice=fix?[b.done,b.reason||''].join('|'):options[0][0]
 open(fix?'완료 정정':'수업 완료',row(name(b.member)+' 회원',label(b.date)+' · '+time(b.start)+'–'+time(b.end)+' · '+b.n+'회')+
 select('진행 결과','outcome',options,choice)+'<div id="effect" aria-live="polite"></div>'+
 (fix?area('정정 사유','why','',true):area('운동 내용','note'))+
 '<p>노쇼 급여 '+(policy.absPay?'인정':'미인정')+' · 지각 취소 급여 '+(policy.latePay?'인정':'미인정')+'</p>',(o,_,key)=>{
  const [done,reason]=o.outcome.split('|')
  return send(fix?'correct':'finish',{done:+done,reason,note:o.note,why:o.why,id,version:b.version},key)
 },fix?'정정 저장':'처리하기')
 const field=$('[name=outcome]')
 field.onchange=()=>{
  const [n,r]=field.value.split('|'),left=b.n-n,prefix=r==='노쇼'?'abs':r==='지각 취소'?'late':''
  const total=k=>+n+(prefix&&policy[prefix+k]?left:0)
  $('#effect').textContent='회원 차감 '+total('Use')+'회 · 급여 인정 '+total('Pay')+'회'
 }
 field.onchange()
}
let resizeTimer
window.addEventListener('resize',()=>{
 clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{readableFields(app);if(modal.open)readableFields(modal)},120)
})
function readableFields(root){
 for(let sel of root.querySelectorAll('select:not([hidden])')){
   const mirror=()=>{let o=sel.options[sel.selectedIndex];if(!o)return
    sel.title=o.text
    const probe=document.createElement('canvas').getContext('2d'),cs=getComputedStyle(sel)
    probe.font=cs.font||cs.fontSize+' '+cs.fontFamily
    const cut=sel.clientWidth>0&&probe.measureText(o.text).width>sel.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)
    let hint=sel.nextElementSibling
    if(!hint?.classList.contains('fullChoice'))hint=null
    if(cut&&!hint){hint=document.createElement('small');hint.className='fullChoice';sel.after(hint)}
    if(hint){hint.hidden=!cut;hint.textContent=o.text}
   }
   if(!sel.dataset.readable){sel.dataset.readable='1';sel.addEventListener('change',mirror)}
   mirror()
 }
}
function speedyForm(){
 const form=$('#edit')
 const inputs=Array.from(form.querySelectorAll('input:not([type=date],[type=time],[type=file],[type=checkbox],[type=hidden],[readonly]),textarea'))
 for(let [i,el] of inputs.entries()){
  if(i<inputs.length-1&&el.tagName==='INPUT')el.enterKeyHint='next'
  el.onkeydown=ev=>{
   if(ev.isComposing||ev.key!=='Enter'||el.tagName==='TEXTAREA')return
   ev.preventDefault()
   if(!el.reportValidity())return
   const next=inputs.slice(i+1).find(node=>!node.disabled&&node.getClientRects().length)||form.querySelector('button[type=submit]')
   next?.focus();next?.select?.()
  }
 }

}
function quickList(title,html,placeholder='이름 또는 날짜 검색',extra=''){
 const searchbar='<div class="search qFilter">'+ic('search')+'<input type="search" placeholder="'+placeholder+'" aria-label="'+placeholder+'"></div>'
 open(title,extra+(html?searchbar+'<div class="qList">'+html+'<p class="noMatch" hidden>일치하는 항목이 없습니다.</p></div>':empty('해당하는 내역이 없습니다.')))
 const inp=$('.qFilter input')
 if(inp)inp.oninput=()=>{
  const clean=t=>t.toLowerCase().replace(/[\s-]/g,'')
  let matches=0
  for(const el of modal.querySelectorAll('.qList>.qItem')){
   el.hidden=!clean(el.dataset.index||el.textContent).includes(clean(inp.value))
   if(!el.hidden)matches++
  }
  $('.noMatch').hidden=matches>0
 }
}
function qi(title,desc,html,tag=''){
 return '<section class="qItem" data-index="'+e(tag)+'"><strong>'+title+'</strong><small>'+desc+'</small><div class="qTools">'+html+'</div></section>'
}
function quickActions(){
 const items=admin()?[['수업 관리','qClasses','cal'],['회원·이용권','qMembers','ticket'],['트레이너 관리','go','user','coaches'],['결제 등록','ledger','wallet','결제'],['지출 등록','ledger','money','지출'],['환불','qRefund','swap'],['급여 정산','go','trend','pay'],['운영 설정','config','settings']]:
 trainer()?[['수업 관리','qClasses','done'],['기록 피드백','qRecords','chat'],['주간 일정','qWeek','cal']]:
 [['기록 수정','qRecords','edit'],['트레이너 질문','room','chat',I.trainer],['센터 문의','room','bell',users('admin')[0]?.id]]
 return '<div class="workKeys">'+items.map(([l,a,i,v])=>btn(l,a,v,'workKey',i)).join('')+'</div>'
}
function fastClasses(){
 let list=S.bookings.filter(b=>b.status==='예약'||(admin()&&['완료','노쇼'].includes(b.status))).sort((a,b)=>(b.status==='예약')-(a.status==='예약')||(a.status==='예약'?1:-1)*(a.date.localeCompare(b.date)||a.start-b.start))
 let html=list.map(b=>{
  let reserved=b.status==='예약',tools=trainer()?btn('수업 상세','booking',b.id,'primary'):btn(reserved?'완료·노쇼':'완료 정정','finish',b.id,reserved?'primary':'')
  if(trainer()&&find(b.member)?.trainer===I.id&&!needsHelp(b.member))tools+=btn('운동일지','diary',b.member,'','coach')
  if(admin()&&reserved){
   tools+=btn('예약 취소','cancel',b.id,'danger')
   const p=S.passes.find(p=>p.id===b.pass)
   if(p&&!late(b,S.now))tools+='<strong class="qSub">변경할 날짜 선택</strong>'+(availableDates(p,b,true)||'<small>변경 가능한 날짜가 없습니다.</small>')
  }
  return qi(name(b.member)+' · '+b.date+' '+time(b.start)+'–'+time(b.end),name(b.trainer)+' 트레이너 · '+b.n+'회 · '+b.status,tools)
 }).join('')
 quickList('수업 관리',html)
}
function fastMembers(){
 let list=users('member').map(m=>{
  let tools=btn('회원 상세','member',m.id)+btn('이용권 추가','issue',m.id)+btn('문의','room',m.id)
  for(let p of ps(m.id)){
   tools+='<div class="qSub">'+e(passName(p))+' · '+p.expires+'까지</div>'+btn('연장·조정','pass',p.id)
   if(p.hold?.status==='신청')tools+=btn('휴회 검토','reviewHold',p.id)
   else if(p.duration&&(!p.hold||p.hold.status==='반려')&&p.left+p.held>0&&p.expires>=S.now.date)tools+=btn('휴회 신청','hold',p.id)
  }
  const others=onDuty().filter(t=>t.id!==m.trainer)
  if(others.length)tools+='<div class="qSub">담당 변경</div>'+others.map(t=>btn(t.name,'qAssign',[m.id,t.id].join(','))).join('')
  return qi(e(m.name)+' · '+e(m.login),'담당 '+name(m.trainer)+' 트레이너',tools,m.name+' '+m.login+' '+find(m.trainer)?.name)
 }).join('')
 quickList('회원·이용권 관리',list,'회원명, 연락처 또는 담당자')
}
function fastRecords(){
 quickList(member()?'기록 수정':'기록 피드백',S.logs.map(l=>qi((trainer()?name(l.member)+' · ':'')+l.date+' · '+e(diaryTitle(l)),e(l.details.memo||l.kind),(trainer()&&l.kind==='운동'?btn('운동일지','diary',l.member):'')+(l.photo?btn('사진','photo',l.photo):'')+(member()?btn('수정','editlog',l.id):btn('답장','reply',l.id,'primary','chat')))).join(''),'날짜, 운동명, 식사 또는 메모')
}
function availableDates(p,old,rail=false){
 let out='',first=p.begin>S.now.date?p.begin:S.now.date,last=day(S.now.date,S.cfg.window),prev='',valid=0
 if(!(p.left+(old?.pass===p.id?old.n:0)))return ''
 for(let d=first;d<=last&&d<=p.expires;d=day(d,1)){
  const yes=slots(p,d,1,old,true).length>0
  if(yes)valid++
  const tag=d===S.now.date?'오늘':d===day(S.now.date,1)?'내일':weekday(d)
  if(!rail&&d.slice(0,7)!==prev){
   if(prev)out+='</div>'
   prev=d.slice(0,7)
   out+='<h3>'+d.slice(0,4)+'년 '+Number(d.slice(5,7))+'월</h3><div class="qCalendar">'+Array.from('일월화수목금토',w=>'<small>'+w+'</small>').join('')+'<span></span>'.repeat(dow(d))
  }
  out+='<button type="button" class="qDate" data-act="qDate" data-arg="'+[p.id,d,old?.id||0,old?.version||0].join(',')+'" aria-label="'+full(d)+(yes?' 선택':' 예약 불가')+'" '+(yes?'':'disabled')+'><b>'+(rail?Number(d.slice(5,7))+'/':'')+Number(d.slice(-2))+'</b><small>'+(rail||tag.length>1?tag:yes?'':'불가')+'</small></button>'
 }
 return valid?(rail?'<div class="qRail" tabindex="0">'+out+'</div>':'<div class="qMonths">'+out+'</div></div>'):''
}

function fastProxy(){
 let html=''
 for(const m of users('member'))for(const p of pt(m.id)){
  if(!p.left||p.expires<S.now.date)continue
  const cal=availableDates(p,null,true)
  if(cal)html+=qi(e(m.name)+' · '+name(m.trainer)+' 트레이너',e(m.login)+' · '+p.left+'회 남음 · '+p.expires+'까지 · #'+p.id,cal,m.name+' '+m.login+' '+find(m.trainer)?.name)
 }
 quickList('대리 예약 · 회원별 날짜',html,'회원명, 연락처 또는 트레이너','<p>회원 아래에서 날짜를 고르세요. 옆으로 밀면 이후 날짜가 나옵니다.</p>'+btn('회원 선택 후 상세 예약','reserve','','small','cal'))
}
function unpack(arg){
 const [pid,d,oid,version,s,n]=arg.split(','),old=byId(oid),p=S.passes.find(v=>v.id===+pid)
 if(!p||(+oid&&(!old||old.status!=='예약'||old.version!==+version||late(old,S.now))))throw Error('변경된 내역입니다. 다시 열어 주세요.')
 return {p,d,old,s:+s,n:+n,left:p.left+(old?.pass===p.id?old.n:0)}
}
function fastTime(arg){
 const {p,d,old,left}=unpack(arg),one=slots(p,d,1,old),two=new Set(S.cfg.max>1?slots(p,d,2,old):[])
 const cell=(s,n)=>'<button type="button" class="qTime" aria-label="'+time(s)+' 시작 '+(30*n)+'분, '+time(s+30*n)+' 종료" data-act="qTime" data-arg="'+arg+','+s+','+n+'"><b>'+time(s)+'</b><span>– '+time(s+30*n)+'</span></button>'
 const pair=S.cfg.max>1&&left>=2
 let grid='',jump=''
 for(let i=0;i<3;i++){
  let times=one.filter(s=>dayPhase(s)===i)
  if(!times.length)continue
  jump+=btn(phaseNames[i],'qJump',i,'small')
  grid+='<h3 id="part'+i+'">'+phaseNames[i]+'</h3>'+times.map(s=>'<div class="qTimes">'+cell(s,1)+(pair?(two.has(s)?cell(s,2):'<span class="unavailable">예약 불가</span>'):'')+'</div>').join('')
 }
 const top='<div class="qPin"><div class="qDay"><b>'+label(d)+'</b>'+actions(jump)+'</div><div class="qTimes"><strong>30분 · 1회</strong>'+(pair?'<strong>60분 · 연속 2회</strong>':'')+'</div></div>'
 open(old?'변경 시간 선택':'수업 시간 선택','<div class="qWho">'+name(p.member)+' 회원 · '+name(find(p.member).trainer)+' 트레이너<small>예약 가능 '+left+'회'+(old?' · 기존 '+label(old.date)+' '+time(old.start):'')+'</small></div>'+(grid?top+'<section class="qSlots">'+grid+'</section>':empty('가능한 시간이 없습니다.'))+btn('날짜 다시 선택','qBack',old?.id||0,'','prev'))
}
function fastConfirm(arg){
 const {p,d,old,left,s,n}=unpack(arg),cfg=S.cfg
 if(!slots(p,d,n,old).includes(s))throw Error('예약할 수 없는 시간입니다. 다시 선택해 주세요.')
 const data={id:old?.id||0,version:old?.version,pass:p.id,member:p.member,expectedTrainer:find(p.member).trainer,date:d,start:s,n}
 open(old?'예약 변경 확인':'예약 확인','<div class="qReceipt"><b>'+label(d)+' · '+time(s)+'–'+time(s+30*n)+'</b><small>'+name(p.member)+' 회원 · '+name(find(p.member).trainer)+' 트레이너</small></div>'+
 (old?row('변경 전',label(old.date)+' · '+time(old.start)+'–'+time(old.end)):'')+
 row(30*n+'분 · '+(n===2?'연속 2회':'1회'),'수업권 #'+p.id+' · '+p.expires+'까지')+
 row('예약 가능 '+left+'회 → '+(left-n)+'회')+'<p>시작 '+cfg.cut+'분 전까지 무료 취소·변경 가능<br>지각 취소 시 '+(cfg.lateUse?'회차 차감':'반환')+' · 노쇼 시 '+(cfg.absUse?'회차 차감':'반환')+'</p>'+btn('시간 다시 선택','qDate',arg.split(',').slice(0,4).join(','),'plain','prev'),async(o,_,key)=>{
   await send('book',data,key)
   date=admin()?d:S.now.date;week=false;picked=0;filter='';periodFilter=-1;count=1;oldId=0;slot=-1;selected=p.id;focus=0
   page=admin()?'schedule':'home';window.scrollTo(0,0)
   return label(d)+' '+time(s)+' 예약이 '+(old?'변경':'확정')+'됐습니다.'
 },old?'변경 확정':'예약 확정')
}



async function act(a,arg){
 const id=+arg
 if(S?.maintenance&&!['statusCheck','logout','switch','demo','close','backLogin'].includes(a))return
 if(S&&!S.maintenance&&!admin()&&!S.demo&&!I.policy&&!['rules','logout'].includes(a))return houseRules()
 switch(a){
 case 'installApp':return installApp()
 case 'joinQR':return joinQR()
 case 'copyURL':try{await navigator.clipboard.writeText(location.origin+'/app/');toast('주소를 복사했습니다.')}catch{throw Error('위 주소를 길게 눌러 복사하세요.')}return
 case 'updateCheck':return checkUpdate(true)
 case 'applyUpdate':
  if(modal.open||$('#draft')?.value||$('#attach')?.files?.length)return toast('작성 중인 내용을 먼저 저장하세요.')
  if(!window.confirm('저장하지 않은 입력은 사라집니다. 새 버전을 열까요?'))return
  return location.reload()
 case 'laterUpdate':postponed=true;$('#appUpdate')?.remove();return
 case 'statusCheck':return refresh()
 case 'operations':return operations()
 case 'officeList':return officeList()
 case 'officeEdit':return officeEdit(id)
 case 'exports':return open('자료 내보내기','<p>회원은 현재 전체 목록, 매출·비용과 급여는 '+month+' 기준입니다. 개인정보가 포함되어 있으니 안전하게 보관하세요.</p>'+actions(...['회원','매출·비용','급여'].map((v,i)=>btn(v+' CSV','downloadTable',i))))
 case 'downloadTable':return downloadTable(id)
 case 'gemDialog':return gemDialog()
 case 'gemLocal':return gemLocal()
 case 'healthChoice':return healthChoice()
 case 'accountData':return accountData()
 case 'rules':return houseRules()
 case 'safety':return safetyTools(id)
 case 'block':{
  const active=!S.safety.some(v=>v.peer===id&&v.mine)
  await send('block',{dst:id,active});modal.close();await refresh();toast(active?'차단했습니다.':'차단을 해제했습니다.');return
 }
 case 'resolve':{
  const r=S.reports.find(v=>v.id===id)
  if(r.dst===I.id)return open('계정 삭제 요청',row(name(r.src),r.at+' · '+e(r.reason))+'<p>별도로 본인 확인과 자료 삭제 절차를 진행하세요. 안내만 기록되며 데이터는 삭제되지 않습니다.</p>'+area('요청자에게 보낼 안내','decision','',true),(o,_,key)=>send('resolve',{id,decision:o.decision},key),'안내 저장')
  return open('신고 검토',row(name(r.src)+' → '+name(r.dst),e(r.reason))+actions(btn('대화 열람','threads'),go('인사 관리','coaches'))+area('신고자에게 보일 처리 결과','decision','',true),(o,_,key)=>send('resolve',{id,decision:o.decision},key),'처리 완료')
 }
 case 'staff':return staff(id)
 case 'staffEdit':return staffEdit(arg)
 case 'editProfile':return editProfile(id)
 case 'resetAccess':return resetAccess(id)
 case 'waive':{
  const b=byId(id)
  return open('센터 사정으로 취소',row(name(b.member)+' · '+b.date,time(b.start)+' 수업 · '+b.n+'회 전액 반환')+'<p>지각 취소 차감과 강사 급여가 발생하지 않습니다.</p>'+area('취소 사유','why','',true),(o,_,key)=>send('cancel',{id,version:b.version,waive:true,why:o.why},key),'회차 반환 및 취소')
 }
 case 'openDay':
  if(page==='records'){if(arg>S.now.date)return;recordDay=true}
  else{spanDays=1;jumpMinute=null}
  date=arg;window.scrollTo(0,0);break
 case 'span':spanDays=id;jumpMinute=null;window.scrollTo(0,0);break
 case 'addClass':{
  const [d,s]=arg?arg.split(','):[date,null]
  return classForm(d,s===null?null:+s)
 }
 case 'moveClass':{const b=byId(id);return classForm(b.date,b.start,b)}
 case 'confirmClass':return confirmClass(byId(id))
 case 'qProxy':return fastProxy()
 case 'qClasses':return fastClasses()
 case 'qDays':{
  const [key,list]=arg.split(',')
  for(let i=0;i<7;i++)modal.querySelector('[name="'+key+i+'"]').checked=list.includes(String(i))
  return
 }
 case 'qMembers':return fastMembers()
 case 'qRecords':return fastRecords()
 case 'qWeek':navigate('schedule');spanDays=7;render();return
 case 'qRefund':return quickList('결제별 환불',S.ledger.filter(v=>v.type==='결제').map(v=>qi((v.member?name(v.member)+' · ':'')+e(v.kind)+' · '+won(v.amount),v.date+' · '+e(v.method)+' · #'+v.id,btn('환불 등록','refund',v.id,'danger'))).join(''))
 case 'qAssign':return assign(...arg.split(',').map(Number))
 case 'qBack':return id?fastClasses():fastProxy()
 case 'qDate':return fastTime(arg)
 case 'qTime':return fastConfirm(arg)
 case 'qJump':{const t=$('#part'+id),pin=$('.qPin');modal.scrollTop+=t.getBoundingClientRect().top-modal.getBoundingClientRect().top-pin.offsetHeight-8;return}
 case 'threads':if(admin()){page='chat';view='threads';observing=null;reply=room=0;modal.close();window.scrollTo(0,0)}break
 case 'thread':return showThread(arg)
 case 'transferHistory':return transferHistory()
 case 'requestTrainer':return requestTrainer()
 case 'reviewTrainer':return reviewTrainer(id)
 case 'withdrawTrainer':return open('신청 철회','<p>교체 신청을 철회할까요? 현재 담당자와 예약은 그대로 유지됩니다.</p>',(_,__,key)=>send('withdrawTrainer',{id},key),'철회하기')
 case 'declineTrainer':return open('교체 신청 반려',row(name(transferBy(id).member)+' 회원',e(transferBy(id).reason))+area('회원에게 안내할 반려 사유','decision','',true),async(o,_,key)=>{await send('declineTrainer',{id,decision:o.decision},key);return '교체 신청을 반려했습니다.'},'반려 확정')
 case 'backLogin':return exit()
 case 'go':return navigate(arg)
 case 'menu':
  if(matchMedia('(min-width:1001px)').matches){collapsed=!collapsed;$('.shell').classList.toggle('mini',collapsed);return}
  return $('aside').classList.toggle('expanded')
 case 'find':return openSearch()
 case 'findlog':{recordDay=true;let l=S.logs.find(v=>v.id===id);modal.close();date=l.date;view=l.kind;page='records';break}
 case 'recordKind':return navigate('records',arg)
 case 'recordMonth':recordDay=false;window.scrollTo(0,0);break
 case 'history':$('.bookingHistory')?.scrollIntoView({behavior:'smooth',block:'start'});return
 case 'calendar':miniMonth=date.slice(0,8)+'01';return calendarPicker()
 case 'monthTurn':miniMonth=offsetMonth(miniMonth,id);return calendarPicker()
 case 'recmonth':return changeMonthView(id)
 case 'period':month=id?offsetMonth(month+'-01',id).slice(0,7):S.now.date.slice(0,7);return refresh()
 case 'phase':periodFilter=id;if(slot>=0&&id!==-1&&dayPhase(slot)!==id)slot=-1;break
 case 'earliest':{let [d,s]=arg.split(',');date=d;slot=+s;periodFilter=-1;break}
 case 'switch':if(!info.demo)return
  open('데모 계정 전환','<div class="demoPicker"><div class="demos">'+demos()+'</div><p role="status">전환할 계정을 선택하세요.</p></div>'+btn('직접 로그인','logout'))
  {const box=modal.querySelector('.demoPicker .demos')
   api('/info').then(fresh=>{if(fresh.demo&&box.isConnected&&!switching&&JSON.stringify(info.accounts)!==JSON.stringify(fresh.accounts)){info=fresh;box.innerHTML=demos()}}).catch(()=>{})}
  return
 case 'logout':try{await api('/logout',{})}finally{exit()}return
 case 'demo':return switchDemo(id)
 case 'close':return modal.close()
 case 'inbox':return navigate('chat')
 case 'metric':
  if(['schedule','done'].includes(arg)){page='schedule';filter=arg==='done'?'완료':'';date=S.now.date;picked=0}
  else{page='finance';filter=arg==='profit'?'':arg}
  break
 case 'expiring':return open('7일 이내 만료',expiring().map(p=>row(name(p.member),p.kind+' '+p.expires,ic('next'),'member',p.member)).join('')||empty('만료 예정 없음'))
 case 'day':
  if(page==='records'&&!recordDay&&id)return changeMonthView(id)
  if(trainer()&&page==='schedule'&&spanDays===0&&id)return changeMonthView(id);if(trainer()&&page==='schedule'&&!id){date=S.now.date;jumpMinute=Math.floor(S.now.min/60)*60-66;modal.close();render();return}return chooseDay(id?day(date,id):S.now.date)
 case 'date':if(page==='records'){recordDay=true;date=arg;modal.close();window.scrollTo(0,0);break}if(trainer()&&page==='schedule'){spanDays=1;date=arg;jumpMinute=null;modal.close();render();return}return chooseDay(arg)
 case 'week':week=!!id;break
 case 'filter':filter=arg;break
 case 'member':focus=id;page='members';modal.close();break
 case 'register':case 'issue':case 'trainer':return register(a,id)
 case 'plan':return plan(id)
 case 'config':return plan(0)
 case 'assign':return assign(id)
 case 'prices':return open('PT3 가격표',pricePanel())
 case 'hold':return requestHold(id)
 case 'reviewHold':return reviewHold(id)
 case 'pass':return passEdit(id)
 case 'reserve':periodFilter=-1;slot=-1;return reserve(id)
 case 'booking':return booking(id)
 case 'finish':return fastFinish(id)
 case 'change':{
  view='detail';periodFilter=-1
  const b=byId(id)
  oldId=id;selected=b.pass;date=b.date;focus=b.member;page='book';count=b.n;slot=b.start;modal.close();break
 }
 case 'cancel':{
  const b=byId(id)
  let l=late(b,S.now)
  return open('예약 취소',row(name(b.member)+' 회원 · '+label(b.date)+' '+time(b.start),l&&b.policy.lateUse?'지각 취소 · '+b.n+'회 차감':b.n+'회 반환'),(_,__,key)=>send('cancel',{id,late:l,version:b.version},key),'취소 확정')
 }
 case 'count':{
  const had=slot>=0;count=id;render()
  if(had&&slot<0)toast('연속으로 예약할 수 없어 시간을 다시 선택해 주세요.')
  return
 }
 case 'slot':{
  slot=id;render()
  const selectedButton=$('.timegrid .chosen'),bar=$('.bookSummary')
  if(selectedButton&&bar&&selectedButton.getBoundingClientRect().bottom>bar.getBoundingClientRect().top-10)selectedButton.scrollIntoView({block:'center'})
  return
 }
 case 'quick':view='detail';periodFilter=-1;page='book';oldId=0;count=1;if(arg){let [p,d,s]=arg.split(',');selected=+p;date=d;slot=+s}break
 case 'confirm':return confirmBook()
 case 'room':case 'reply':
  view='';observing=null;
  reply=a==='reply'?id:0;room=reply?S.logs.find(l=>l.id===id).member:id;page='chat';modal.close();break
 case 'view':view=arg;window.scrollTo(0,0);break
 case 'diary':return openDiary(id)
 case 'pending':if(trainer())return quickList('확인할 운동일지',S.logs.filter(l=>l.kind==='운동'&&!l.reviewed).map(l=>qi(name(l.member)+' · '+l.date,e(diaryTitle(l)),btn('운동일지','diary',l.member))).join(''),'회원 이름 또는 운동명')
  return
 case 'reviewWorkout':return reviewWorkout(arg)
 case 'mealRetry':return saveMeal(arg)
 case 'dropMeal':mealDrafts.delete(arg);break
 case 'mealAnalyze':return analyzeMeal(S.logs.find(l=>l.id===id),null,true)
 case 'mealReview':return reviewMeal(S.logs.find(l=>l.id===id))
 case 'log':if(!S.cfg.recording)return toast('기록 입력을 일시 중지했습니다.');return logForm(arg)
 case 'editlog':{let l=S.logs.find(v=>v.id===id);return logForm(l.kind,l)}
 case 'photo':{const m=S.logs.find(l=>l.kind==='식단'&&l.photo===id);open(m?.details.food||'첨부 사진',m?'<div class="mealFrame">'+pic(id)+mealStamp(m)+'</div>':pic(id));return photos()}
 case 'ledger':return ledger(arg)
 case 'refund':return ledger('환불',id)
 case 'settle':return settle(id)
 case 'rate':return rate(id)
 case 'retry':return location.reload()
 }
 render()
 if(['member','room','change','reply','metric','quick','findlog'].includes(a))window.scrollTo(0,0)
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-act]')
 if(el){if(el.disabled)return;let a=el.dataset.act;if(a!=='menu')$('aside')?.classList.remove('expanded');act(a,el.dataset.arg).catch(err);return}
 if(I&&admin()&&ev.target.matches('.lane')){
  let lane=ev.target
  slot=Math.floor((ev.clientY-lane.getBoundingClientRect().top)/22)*10+ +$('.timeline').dataset.from
  if(!working(find(+lane.dataset.lane)))return toast('배정할 수 없는 트레이너입니다.')
  reserve(0,+lane.dataset.lane)
 }
 if(!ev.target.closest('aside'))$('aside')?.classList.remove('expanded')
})
document.onkeydown=ev=>{
 if(ev.key==='/'&&!modal.open&&S&&!ev.target.closest('input,textarea,select')){ev.preventDefault();openSearch(true);return}
 if(ev.key==='Escape'&&!modal.open)$('aside')?.classList.remove('expanded')
 if(ev.key==='Enter'&&ev.target.matches('[role=button]'))ev.target.click()}
app.onchange=async ev=>{
 let t=ev.target,v=t.value
 if(t.matches('[data-meal]')){const file=t.files?.[0],d=t.closest('.mealCapture').dataset.date;t.value='';if(file)await saveMeal(d,file,t.dataset.meal==='camera',!!t.closest('[data-local]'));return}
 if(t.matches('.rcPhoto input')){t.previousElementSibling.textContent=t.files[0]?.name||'사진 첨부';return}
 if(t.id==='attach'){$('#filename').textContent=t.files[0]?.name||'';return}
 if(t.id==='month'&&v){month=v;return refresh().catch(err)}
 if(t.id==='day'&&v){date=v;slot=-1}
 else if(t.name==='teacher')picked=+v
 else if(t.name==='status')filter=v
 else if(t.name==='pass'){selected=+v;count=1;slot=-1;periodFilter=-1}
 else return
 render()
}
app.oninput=ev=>{if(ev.target.closest('form.rcForm')){const f=ev.target.form;f.dataset.dirty='1';delete f.dataset.key;return}if(ev.target.closest('.tdQuick')){delete ev.target.form.dataset.key;showMatches(ev.target.form);return}if(ev.target.id==='search')search();if(ev.target.id==='threadFind')filterThreads()}
app.onsubmit=async ev=>{
 ev.preventDefault();if(ev.target.matches('form.rcForm'))return saveRecord(ev.target)
 if(ev.target.matches('.tdQuick'))return saveSlot(ev.target)
 let f=ev.target,btn=f.querySelector('button');if(btn.disabled)return;btn.disabled=true
 try{
  if(f.id==='activate'){
    const {login:account,newPw,repeat,code}=Object.fromEntries(new FormData(f))
    if(newPw!==repeat||newPw.trim().length<8){$('#activationError').textContent='같은 비밀번호를 8자 이상으로 두 번 입력하세요.';return}
    try{await login({login:account,pw:firstKey,newPw,code})}catch(ex){if($('#activationError'))$('#activationError').textContent=ex.message;else throw ex}
   }
   if(f.id==='login')await login(Object.fromEntries(new FormData(f)))
  if(f.id==='compose'){
   let dst=room,log=reply,t=token,body=$('#draft').value,photo=await upload($('#attach').files[0])
   if(!f.isConnected||room!==dst||token!==t)throw Error('대화방이 변경되었습니다. 다시 확인하세요.')
   await send('msg',{dst,body,photo,log},f.dataset.key||=requestKey())
   if(dst!==room||t!==token)return;delete f.dataset.key;reply=0;if($('#draft')){$('#draft').value='';$('#attach').value=''}
   await refresh()
  }
 }catch(ex){err(ex)}finally{btn.disabled=false}
}
document.addEventListener('visibilitychange',()=>{if(token&&!document.hidden)refresh().catch(err)})
async function init(){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 info=await api('/info')
 if(info.demo&&(info.linkedPC||info.linkedPhone)){
  const chosen=location.hash.slice(1)
  if(['member','trainer','admin'].includes(chosen)){
   history.replaceState(null,'','/')
   const account=info.accounts.find(v=>v.role===chosen)
   if(!account)return loginView()
   return login({demoId:account.id})
  }
 }
 if(token){try{await refresh();watch();if(!S.maintenance&&!S.demo&&!admin()&&!I.policy)houseRules()}catch(ex){exit();err(ex)}}
 else if(info.demo&&!sessionStorage.out)await login({demoId:info.linkedPC?1:info.linkedPhone||matchMedia('(max-width:700px)').matches?4:1})
 else loginView()
}
window.addEventListener('offline',()=>document.documentElement.classList.add('disconnected'))
window.addEventListener('online',()=>{
 document.documentElement.classList.remove('disconnected')
 if(!info)return location.reload()
 if(token)refresh().catch(err)
})
window.addEventListener('pageshow',ev=>{if(ev.persisted&&info?.hosted)location.reload()})
init().catch(ex=>{if(!app.innerHTML)app.innerHTML=card('연결할 수 없습니다.',btn('다시 시도','retry'));err(ex)})





