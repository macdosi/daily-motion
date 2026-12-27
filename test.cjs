const assert=require('node:assert/strict')
const {day,plan}=require('./planner')
const log={}
for(let d=0;d<70;d++){
  const items=plan(log,d)
  assert.equal(items.length,d===0?9:d===1?0:d%2?5:4)
  if(d>1) assert(items.every(x=>x.g===d%2))
  log[d]=Object.fromEntries(items.map(x=>[x.id,1]))
}
for(let mask=0;mask<512;mask++){
  const records={}
  for(let d=0;d<16;d++){
    const items=plan(records,d)
    for(let i=0;i<9;i++){
      const x=items.find(e=>e.id===i)
      if(records[d-1]?.[i]) assert(!x)
      else if(!records[d-2]?.[i]) assert(x)
    }
    records[d]=Object.fromEntries(items.filter(x=>d===0?(mask>>x.id)&1:d!==5 && (x.id+d)%7).map(x=>[x.id,10]))
    assert.deepEqual(plan(records,d).map(x=>x.id).sort(),items.map(x=>x.id).sort())
  }
}
assert.equal(plan({1:{7:42}},10).find(x=>x.id===7).last,42)
assert.equal(day(new Date(2026,0,1))-day(new Date(2025,11,31)),1)
assert.equal(plan({1:{8:25}},4).find(x=>x.id===8).last,25)
const mixed=[3,2,2,3,0,0,0,0]
const allDone={0:log[0]}
assert.deepEqual(plan(allDone,1,mixed),[])
assert.deepEqual(plan(allDone,2,mixed).map(x=>x.id),[1,2,4,6])
assert.equal(plan(allDone,3,mixed).length,9)
assert.equal(plan({...allDone,2:{0:true}},2,mixed).find(x=>x.id===0).value,true)
assert.deepEqual(plan(allDone,2,Array(9).fill(3)),[])
const schedule={1:{8:15},2:{5:12},3:{4:10}}
const everyTwo=Array(9).fill(2)
assert.deepEqual(plan(schedule,5,everyTwo).slice(0,2).map(x=>[x.id,x.late]),[[8,2],[5,1]])
assert.equal(plan(schedule,5,everyTwo).find(x=>x.id===4).late,0)
const after=plan({...schedule,5:{8:20}},5,everyTwo)
assert.equal(after[0].id,5)
assert.equal(after.at(-1).id,8)
assert.equal(plan(schedule,5,Array(9).fill(3)).find(x=>x.id===5).late,0)
assert.equal(plan({1:{0:true}},3)[0].last,undefined)
assert.equal(plan({1:{0:true}},2).some(x=>x.id===0),false)
assert.equal(plan({1:{0:true},3:{0:24}},5)[0].last,24)
console.log('Planner passed')
