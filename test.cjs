const assert=require('node:assert/strict')
const {day,plan}=require('./planner')
const log={}
for(let d=0;d<70;d++){
  const items=plan(log,d)
  assert.equal(items.length,d===0?8:d===1?0:4)
  if(d>1) assert(items.every(x=>x.g===d%2))
  log[d]=Object.fromEntries(items.map(x=>[x.id,1]))
}
for(let mask=0;mask<256;mask++){
  const records={}
  for(let d=0;d<16;d++){
    const items=plan(records,d)
    for(let i=0;i<8;i++){
      const x=items.find(e=>e.id===i)
      if(records[d-1]?.[i]) assert(!x)
      else if(!records[d-2]?.[i]) assert(x)
    }
    records[d]=Object.fromEntries(items.filter(x=>d===0?(mask>>x.id)&1:d!==5 && (x.id+d)%7).map(x=>[x.id,10]))
    assert.deepEqual(plan(records,d).map(x=>x.id),items.map(x=>x.id))
  }
}
assert.equal(plan({1:{7:42}},10).at(-1).last,42)
assert.equal(day(new Date(2026,0,1))-day(new Date(2025,11,31)),1)
console.log('Planner passed')
const mixed=[3,2,2,3,0,0,0,0]
const allDone={0:log[0]}
assert.deepEqual(plan(allDone,1,mixed),[])
assert.deepEqual(plan(allDone,2,mixed).map(x=>x.id),[1,2,4,6])
assert.equal(plan(allDone,3,mixed).length,8)
assert.equal(plan({...allDone,2:{0:true}},2,mixed)[0].value,true)
assert.deepEqual(plan(allDone,2,Array(8).fill(3)),[])
