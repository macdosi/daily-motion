const exercises = [
  ['שיקו',0,'חזרות'], ['עמידת ידיים',0], ['עמידת ראש',1], ['ריחוף',1],
  ['שכיבות סמיכה',0,'חזרות'], ['מתח',1,'חזרות'], ['מקבילים',0,'חזרות'], ['תלייה',1,'שניות'],
  ['אל סיט',1,'שניות']
]
function day(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000)
}
function plan(log, today, intervals=[]) {
  const dates = Object.keys(log).map(Number).filter(d=>d<=today && Object.keys(log[d]).length).sort((a,b)=>b-a)
  const first = dates.at(-1) ?? today
  return exercises.flatMap(([name,g,unit],id)=>{
    const previous = dates.find(d=>d<today && log[d][id])
    const value = log[today]?.[id]
    const interval=intervals[id] || ((previous-first)%2===g ? 2 : 3)
    const late=previous==null ? 0 : today-previous-interval
    if (previous===today-1) return []
    if (!value && late<0) return []
    return [{id,name,g,unit,value,previous,last:typeof log[previous]?.[id]==='number'?log[previous][id]:undefined,late:value?0:late}]
  }).sort((a,b)=>Number(!!a.value)-Number(!!b.value)||b.late-a.late)
}
if(typeof module!=='undefined') module.exports={day,plan}
