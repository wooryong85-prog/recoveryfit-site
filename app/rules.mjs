export const defaultRate=15000
export const ptProduct=Object.freeze({duration:30,qty:30,price:990000,valid:90,holdLimit:20})
export const paused=(p,d)=>p.hold?.status==='승인'&&p.hold.begin<=d&&p.hold.end>=d
export const fmt=n=>String(n).padStart(2,'0')
export const time=n=>fmt(Math.floor(n/60))+':'+fmt(n%60)
export const minutes=s=>{let [h,m]=s.split(':').map(Number);return h*60+m}
export const day=(d,i=0)=>new Date(Date.parse(d+'T00:00Z')+i*86400000).toISOString().slice(0,10)
export const dow=d=>new Date(d+'T00:00Z').getUTCDay()
export const overlap=(s,e,a,b)=>s<b&&a<e
export const active=b=>b.status==='예약'||b.status==='완료'||b.status==='노쇼'
export function blocks(c,t,d){
 let w=dow(d),l=t.plan
 if(c.closed.includes(d)||c.off.includes(w)||l.off.includes(w)||l.closed.includes(d))return [[0,1440,'휴무']]
 let weekend=[0,6].includes(dow(d));let start=Math.max(weekend?c.weekendStart??c.start:c.start,l.start),end=Math.min(weekend?c.weekendEnd??c.end:c.end,l.end)
 let a=[[0,start,'근무 외'],[end,1440,'근무 외']]
 if(l.days.includes(w)&&!l.except.includes(d))a.push([l.lunch,l.until,'식사'])
 return a
}
export function clash(c,t,d,s,e,busy,member,skip){
 let bad=blocks(c,t,d).find(([a,b])=>overlap(s,e,a,b))
 if(bad)return bad[2]+' 시간입니다.'
 if(busy.some(b=>(skip==null||b.id!==skip)&&active(b)&&b.date===d&&(b.trainer===t.id||b.member===member)&&overlap(s,e,b.start,b.end)))return '이미 예약된 시간입니다.'
}
export function check(c,t,p,d,s,n,busy,now,old){
 if(!p||!t||p.duration!==ptProduct.duration)return '담당자와 PT 수업권을 확인하세요.'
 if(t.employment&&t.employment!=='재직'||t.blocked)return '담당 변경이 필요합니다. 센터에 문의하세요.'
 if(paused(p,d))return '휴회 기간에는 예약할 수 없습니다.'
 if(n<1||n>c.max||n>p.left+(old?.pass===p.id?old.n:0))return '예약 가능한 횟수가 부족합니다.'
 if(d<p.begin||d>p.expires)return '수업권 유효기간을 확인하세요.'
 if(d<now.date||(d===now.date&&s<now.min)||d>day(now.date,c.window))return '예약 가능 기간이 아닙니다.'
 let e=s+n*p.duration
 if(s<0||e>1440||s%10)return '시작 시간을 확인하세요.'
 return clash(c,t,d,s,e,busy,p.member,old?.id)
}
export function late(b,now){
 return Date.parse(b.date+'T00:00Z')+60000*b.start-(Date.parse(now.date+'T00:00Z')+60000*now.min)<b.cut*60000
}
