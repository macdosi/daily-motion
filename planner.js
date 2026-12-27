const exercises = [
  ['שיקו',0], ['עמידת ידיים',0], ['עמידת ראש',1], ['ריחוף',1],
  ['שכיבות סמיכה',0,'חזרות'], ['מתח',1,'חזרות'], ['מקבילים',0,'חזרות'], ['תלייה',1,'שניות'],
  ['אל סיט',1,'שניות']
]
function day(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000)
}
function plan(log, today, intervals=[]) {
  const dates = Object.keys(log).map(Number).filter(d=>d<=today && Object.keys(log[d]).length).sort((a,b)=>b-a)
  const first = dates.at(-1) ?? today
  const group = (today-first)%2
  return exercises.flatMap(([name,g,unit],id)=>{
    const previous = dates.find(d=>d<today && log[d][id])
    const value = log[today]?.[id]
    if (previous===today-1) return []
    if (!value && previous===today-2 && (intervals[id]===3 || (!intervals[id] && g!==group))) return []
    return [{id,name,g,unit,value,previous,last:log[previous]?.[id],due:previous!=null && today-previous>=3}]
  })
}
if(typeof module!=='undefined') module.exports={day,plan}
