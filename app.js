const $=s=>document.querySelector(s)
const svg=(path,box=24)=>`<svg aria-hidden="true" viewBox="0 0 ${box} ${box}"><path d="${path}"/></svg>`
const tick=svg('M5 12l5 5L20 6')
const tabs=[
 ['היום','M3 10l9-7 9 7v11h-7v-7h-4v7H3Z'],
 ['היסטוריה','M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2'],
 ['הגדרות','M3 7h5m4 0h9M3 17h11m4 0h3M8 4v6h4V4ZM14 14v6h4v-6Z']
]
const poses=[
 [20,8,'M20 14v9M9 21l3-6 8 2 8-2 3 6M20 23l-10 1-3 9H4m16-10 10 1 3 9h3'],
 [20,28,'M20 22V13L14 4m6 9 7-10M20 21l-7 2-2 11H7m13-13 7 2 2 11h4'],
 [20,31,'M20 24V13L15 4m5 9 5-9M20 24l-6 1-5 9h6m5-10 6 1 5 9h-6'],
 [32,17,'M26 19L15 20 4 15m19 5-6 10h5m4-11-1 11h4M8 34h24'],
 [33,18,'M27 20 15 24 5 29v3M26 21l-4 5 5 6h4M3 34h34'],
 [20,13,'M4 5h32M10 5l2 12 8 2 8-2 2-12M20 19v8l-5 8m5-8 4 8'],
 [19,8,'M19 14l2 11-6 8h-5m9-18-7 2-2 8m9-10 8 2 2 8M5 25h9m12 0h9M8 25v10m24-10v10'],
 [20,15,'M4 5h32M11 5l4 15 5 1 5-1 4-15M20 21v6l-3 9m3-9 3 9'],
 [13,7,'M13 13v13h22l1-4M13 14 8 31h4m1-17 5 17h4M4 34h21']
]
function pose(id){
 const [x,y,p]=poses[id]
 return svg(`M${x-3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0-6 0 ${p}`,40)
}
let log={},today=day(),page=0,chosen,selected,limit=30
const key='motion.v1'
const warn=msg=>$('#error').textContent=msg
try{log=JSON.parse(localStorage.getItem(key)||'{}')}catch{warn('אין גישה להיסטוריה במכשיר.')}
const dateOf=d=>new Date(d*86400000)
const format=(d,opts)=>dateOf(d).toLocaleDateString('he-IL',{timeZone:'UTC',...opts})
const dates=()=>Object.keys(log).map(Number).filter(d=>Object.keys(log[d]).length).sort((a,b)=>b-a)
function go(n,d){
 page=n;chosen=d;limit=30;render();$('#scroll').scrollTo(0,0)
}
function render(){
 $('#date').textContent=format(today,{weekday:'long',day:'numeric',month:'long'})
 $('nav').innerHTML=tabs.map(([name,path],i)=>`<button class="${page===i?'on':''}" onclick="go(${i})">${svg(path)}${name}</button>`).join('')
 $('main').innerHTML=[home,historyView,settings][page]()
}
const intervalKey='motion.intervals.v1'
const expandIntervals=a=>Array.isArray(a)&&a.length===8?[...a,0]:a
const validIntervals=a=>Array.isArray(a)&&a.length===exercises.length&&a.every(v=>[0,2,3].includes(v))
let intervals=exercises.map(()=>0),previewOpen=false
try{
 const saved=expandIntervals(JSON.parse(localStorage.getItem(intervalKey)))
 if(validIntervals(saved))intervals=saved
}catch{warn('לא ניתן לקרוא את הגדרות התדירות.')}
function saveIntervals(next){
 try{localStorage.setItem(intervalKey,JSON.stringify(next));intervals=next;warn('');return true}
 catch{warn('שמירת התדירות נכשלה.');return false}
}
function changeInterval(id,select){
 const next=intervals.slice()
 next[id]=Number(select.value)
 if(!saveIntervals(next))select.value=intervals[id]
}
function preview(items){
 const tomorrow=plan(log,today+1,intervals)
 const pending=items.filter(x=>!x.value)
 const fixed=tomorrow.filter(x=>!pending.some(y=>y.id===x.id))
 return `<details ${previewOpen?'open':''} ontoggle="previewOpen=this.open">
 <summary>הצצה למחר <small>${format(today+1,{weekday:'long',day:'numeric',month:'long'})}</small></summary>
 <p><b>${pending.length?'אם תסיים את האימון היום':'האימון המתוכנן'}</b></p>
 ${fixed.length?fixed.map(x=>x.name).join(' · '):'יום מנוחה'}
 ${pending.length?`<p><b>רק אם לא תבצע היום</b><br>${pending.map(x=>x.name).join(' · ')}</p>`:''}
 </details>`
}
function home(){
 const items=plan(log,today,intervals),n=items.length,count=items.filter(x=>x.value).length
 const groups=new Set(items.map(x=>x.g))
 const title=!n?'יום מנוחה':n===count?'האימון הושלם!':groups.size===2?(dates().some(d=>d<today)?'אימון משולב':'אימון פתיחה'):items[0].g?'משיכה וליבה':'דחיפה ויציבות'
 const start=today-dateOf(today).getUTCDay()
 const week=Array.from('אבגדהוש',(c,i)=>{
  const d=start+i
  return `<button class="${d===today?'on':''} ${Object.keys(log[d]||{}).length?'logged':''}" ${d>today?'disabled':''} onclick="go(${d===today?0:1},${d})">${c}<b>${dateOf(d).getUTCDate()}</b><i></i></button>`
 }).join('')
 const status=!n?'בקצב שלך':count===n?'כל הכבוד, סיימת להיום':count?'יפה, ממשיכים בקצב שלך':'בקצב שלך'
 return `<div class="week">${week}</div><section class="hero" aria-live="polite"><span class="tag">${status}</span><h1>${title}</h1>
 ${n?`<div><b>${count} מתוך ${n}</b> תרגילים</div><div class="track">${items.map((_,i)=>`<i class="${i<count?'full':''}"></i>`).join('')}</div>`:'זמן להתאושש'}</section>
 ${preview(items)}
 ${!n?'<div class="card">היום אין תרגילים לפי זמני הביצוע והתדירות שבחרת.</div>':
 `<div class="line"><h2>התרגילים שלי</h2><small>${n-count? 'נותרו '+(n-count):'הכול בוצע ✓'}</small></div>`+
 items.map(({name,id,g,unit,value,last,late})=>{
 let label=value?(unit&&value!==true?value+' '+unit:'בוצע'):(unit?(last?'בפעם הקודמת '+last+' '+unit:'הזנת '+(unit==='שניות'?'זמן בשניות':'חזרות')):'סימון ביצוע')
 if(unit==='שניות'&&!value)label=last?'סטופר · בפעם הקודמת '+last+' שניות':'פתיחת סטופר'
 return `<button class="row ${value?'done':''}" onclick="edit(${id})" aria-pressed="${!!value}"><span class="tile ${g?'alt':''}">${pose(id)}</span><span><strong>${name}</strong>${late?'<small class="priority">בעדיפות · איחור של '+(late===1?'יום':late===2?'יומיים':late+' ימים')+'</small>':''}<small>${label}</small></span>${unit&&!value?'<span class="count">'+(unit==='שניות'?svg('M3 14a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 2h4m-2 0v3m7 2 2-2m-9 9 3-4'):'＋')+'</span>':'<span class="check">'+(value?tick:'')+'</span>'}</button>`
 }).join('')}`
}
function refresh(){
 if(day()===today)return false
 today=day();$('#editor').close();go(0);return true
}
let timer,started
function setWatch(mode){
 clearInterval(timer)
 const running=mode==='running', manual=mode==='manual', stopped=mode==='stopped'
 const timed=selected.unit==="שניות"
 $('#editor').classList.toggle('timing',!manual)
 $('#watch').hidden=!timed
 $('#qty').readOnly=!manual
 $('#toggle').hidden=stopped
 $('#toggle').textContent=running?'עצירה':'התחלה'
 $('#toggle').classList.toggle('stop',running)
 $('#resetWatch').hidden=!stopped
 $('#manual').hidden=running||manual
 $('#submitEntry').hidden=!manual&&!stopped
 $('#submitEntry').disabled=running||(!manual&&!Number($('#qty').value))
 $('#undo').hidden=!selected.value||running
}
function resetWatch(){
 $('#qty').value=0
 setWatch('ready')
}
function updateSeconds(){
 $('#qty').value=Math.max(0,Math.floor((Date.now()-started)/1000))
}
$('#toggle').onclick=()=>{
 if(refresh())return
 if($('#toggle').classList.contains('stop')){
   updateSeconds()
   setWatch('stopped')
 }else{
   started=Date.now()
   setWatch('running')
   updateSeconds()
   timer=setInterval(updateSeconds,100)
 }
}
$('#resetWatch').onclick=resetWatch
$('#manual').onclick=()=>{
 setWatch('manual')
 if(!Number($('#qty').value))$('#qty').value=selected.value||selected.last||''
 $('#qty').focus();$('#qty').select()
}
$('#editor').onclose=()=>clearInterval(timer)
function edit(id){
 if(refresh())return
 selected=plan(log,today,intervals).find(x=>x.id===id)
 const {name,unit,value,last}=selected
 if(!unit)return save(value?null:true)
 $('#exercise').textContent=name
 $('#prev').textContent=last?'בפעם הקודמת '+last+' '+unit+' · אפשר לשמור על אותו קצב':(unit==='חזרות'?'הזן את מספר החזרות שביצעת':'מדידת זמן בשניות')
 $('#unit').textContent=unit
 $('#qty').value=value===true?'':value||last||''
 if(unit==='שניות')resetWatch()
 else setWatch('manual')
 $('#editor').showModal()
 if(unit!=='שניות'){$('#qty').focus();$('#qty').select()}
}
function persist(next){
 try{localStorage.setItem(key,JSON.stringify(next));log=next;warn('');render();return true}
 catch{warn('השמירה נכשלה. בדוק שיש מקום פנוי ואפשרות לשמור נתונים במכשיר.');return false}
}
function save(v){
 if(refresh())return
 const row={...log[today]}
 if(v)row[selected.id]=v
 else delete row[selected.id]
 const next={...log,[today]:row}
 if(!Object.keys(row).length)delete next[today]
 $('#editor').close()
 if(persist(next)&&v&&plan(log,today,intervals).every(x=>x.value))$('#scroll').scrollTo({top:0,behavior:'smooth'})
}
$('#entry').onsubmit=e=>{e.preventDefault();if(!$('#submitEntry').disabled)save($('#qty').valueAsNumber)}
$('#undo').onclick=()=>save(null)
function historyView(){
 const all=dates(),days=chosen==null?all.slice(0,limit):[chosen]
 return `<div class="line"><h2>היסטוריית אימונים</h2>${chosen!=null?'<button onclick="go(1)">לכל הימים</button>':all.length+' ימי פעילות'}</div>`+
 (days.map(d=>`<section class="card"><b>${format(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b>
 ${Object.entries(log[d]||{}).map(([id,v])=>{
 const [name,,unit]=exercises[id],last=log[all.find(k=>k<d&&log[k][id])]?.[id]
 const diff=typeof v==='number'&&typeof last==='number'?v-last:0
 return `<div class="record flex">${name}<span>${unit&&v!==true?v+' '+unit:v===true&&unit?'בוצע':tick}</span>${diff?'<small dir="ltr">'+(diff>0?'+':'')+diff+'</small>':''}</div>`
 }).join('')||'<p>לא נרשמו תרגילים ביום הזה.</p>'}</section>`).join('')||'<div class="card">כאן יופיעו התרגילים שסימנת, עם השינוי מהפעם הקודמת.</div>')+
 (chosen==null&&limit<all.length?'<button class="secondary" onclick="limit+=30;render()">ימים נוספים</button>':'')
}
function settings(){
 return `<h2>הגדרות</h2>
 <section class="card"><h2>תדירות התרגילים</h2>
 <p>במצב אוטומטי התרגיל חוזר כל יומיים או שלושה לפי הקבוצה שלו. אפשר לבחור מרווח קבוע מהביצוע האחרון. השינויים נשמרים מיד.</p>
 ${exercises.map(([name],id)=>`<label class="frequency">${name}<select onchange="changeInterval(${id},this)">${[[0,'אוטומטי'],[2,'כל יומיים'],[3,'כל 3 ימים']].map(([v,label])=>`<option value="${v}" ${intervals[id]===v?'selected':''}>${label}</option>`).join('')}</select></label>`).join('')}
 </section><section class="card"><h2>תזכורת יומית</h2><p>באיזו שעה נוח לך להתאמן?</p>
 <input type="time" id="time" value="18:00" aria-label="שעת תזכורת"><button class="primary" onclick="calendar()">הורדת תזכורת ליומן</button>
 <p>פתח את קובץ היומן והוסף את האירוע החוזר. בדוק שההתראה פעילה. כדי לשנות או לבטל, ערוך את הסדרה ביומן. התזכורת תופיע גם בימי מנוחה.</p></section>
 <section class="card"><h2>הנתונים שלך</h2><p>האימונים נשמרים רק כאן במכשיר. כדאי לגבות לפני מעבר לטלפון חדש או מחיקת נתוני האתר.</p>
 <button class="secondary" onclick="backup()">שמירת גיבוי</button><button class="secondary" onclick="$('#file').click()">שחזור מגיבוי</button><input hidden id="file" type="file" accept=".json,application/json" onchange="restore(this.files[0])"></section>
 <section class="card"><h2>איך נקבע האימון?</h2><p>מתחילים עם כל התרגילים. תרגיל שבוצע אתמול נח היום. כשהגיע הזמן לתרגיל הוא נשאר ברשימה עד שתסמן שבוצע. אם דילגת על תרגילים, ייתכן אימון משולב.</p><p>לחיצה חוזרת מאפשרת לתקן את הסימון של היום.</p></section>`
}
function download(data,type,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function calendar(){
 const time=$('#time').value
 if(!time)return $('#time').focus()
 const d=today+(time<=new Date().toTimeString().slice(0,5)?1:0)
 const start=dateOf(d).toISOString().slice(0,10).replaceAll('-','')+'T'+time.replace(':','')+'00'
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daily Motion//HE','BEGIN:VEVENT','UID:daily-motion-'+start+'@macdosi.github.io','DTSTAMP:'+stamp,'DTSTART:'+start,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:תנועה יומית','DESCRIPTION:זמן לפתוח את תנועה ממסך הבית','URL:https://macdosi.github.io/daily-motion/','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:תנועה יומית','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8','motion.ics')
}
function backup(){download(JSON.stringify({version:1,log,intervals}),'application/json','motion-'+today+'.json')}
async function restore(file){
 if(!file)return
 try{
 const data=JSON.parse(await file.text())
 data.intervals=expandIntervals(data.intervals)
 if(data.intervals!==undefined&&!validIntervals(data.intervals))throw Error()
 if(data.version!==1||!data.log||data.log.constructor!==Object)throw Error()
 for(const [d,row] of Object.entries(data.log)){
 if(!/^[1-9]\d{4}$/.test(d)||+d>today||row.constructor!==Object)throw Error()
 for(const [id,v] of Object.entries(row)){
 if(!/^\d$/.test(id)||+id>=exercises.length||data.log[d-1]?.[id]||(v===true?+id>3:!exercises[id][2]||!Number.isInteger(v)||v<1||v>99999))throw Error()
 }
 }
 if(confirm('לשחזר '+Object.keys(data.log).length+' ימי אימון במקום ההיסטוריה הקיימת?'+(data.intervals?' גם הגדרות התדירות יוחלפו.':''))&&persist(data.log)){if(data.intervals)saveIntervals(data.intervals);go(1)}
 }catch{alert('קובץ הגיבוי אינו תקין.')}
}
window.addEventListener('storage',e=>{if(e.key===intervalKey){const next=expandIntervals(JSON.parse(e.newValue));if(validIntervals(next)){intervals=next;render()}}
 if(e.key===key){$('#editor').close();log=JSON.parse(e.newValue||'{}');render()}})
document.addEventListener('visibilitychange',refresh)
window.addEventListener('pageshow',refresh)
setInterval(refresh,15000)
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>warn('מצב לא מקוון עדיין לא זמין. נסה לפתוח שוב עם חיבור לרשת.'))

// Keep the app upright on phones that report rotation but decline a native lock.
function alignPhone(){
 const root=document.documentElement
 const angle=((window.orientation ?? screen.orientation?.angle ?? 0)+360)%360
 const sideways=(angle===90||angle===270) && navigator.maxTouchPoints>0 && Math.min(screen.width,screen.height)<600
 root.classList.toggle('turn',sideways)
 if(!sideways)return
 const left=angle===90
 root.style.setProperty('--correction',left?'-90deg':'90deg')
 root.style.setProperty('--top',left?'env(safe-area-inset-left)':'env(safe-area-inset-right)')
 root.style.setProperty('--bottom',left?'env(safe-area-inset-right)':'env(safe-area-inset-left)')
}
window.addEventListener('orientationchange',alignPhone)
window.addEventListener('resize',alignPhone)
window.addEventListener('pageshow',alignPhone)
screen.orientation?.addEventListener('change',alignPhone)
alignPhone()
if(navigator.maxTouchPoints && Math.min(screen.width,screen.height)<600){
 screen.orientation?.lock?.('portrait-primary').catch(()=>{})
}
