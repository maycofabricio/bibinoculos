const test=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {start}=require('./servidor-dev.cjs')
const {valid,names}=require('./ranking-dev.js')
const {readFileSync}=require('node:fs')

function sample(){
  const stages=Array.from({length:5},(_,i)=>({
    left:(90-10*i)*1000,powers:[],
    rounds:Array.from({length:12},(_,n)=>({
      cards:[[n,12,13,14,15,16,17,18],[19,20,21,22,23,24,25,n]],taps:[n]
    }))
  }))
  return {name:names[0],run:crypto.randomUUID(),seconds:50,stages}
}
async function api(t){
  const server=start(0)
  t.after(()=>server.close())
  await once(server,'listening')
  const root='http://127.0.0.1:'+server.address().port+'/api/ranking?level='
  const post=(input,headers={})=>fetch(root+'medio',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(input)})
  return {post,get:(level='medio')=>fetch(root+level)}
}
test('Somente apelidos permitidos, UUID e tempo íntegro',()=>{
  for(const fields of [{name:'João Silva'},{name:'<img>'},{name:'11999999999'},{name:' '},{run:'-'.repeat(36)},{seconds:51},{seconds:-1},{seconds:1.3},{stages:null}]){
    assert.ok(!valid('medio',{...sample(),...fields}))
  }
})
test('Rejeita provas incompletas, ambíguas, sem vidas ou com poderes indevidos',()=>{
  for(const change of [s=>s.pop(),s=>s[0].left=90001,s=>s[1].powers=[1],s=>s[2].powers=[0,0],
    s=>s[0].rounds.pop(),s=>s[0].rounds[0].cards[1][0]=12,s=>s[0].rounds[0].cards[0][1]=55,
    s=>s[0].rounds[0].taps=[12,12,12,0],s=>s[0].rounds[0].taps=[1],s=>s[1].rounds[1]=s[1].rounds[0]]){
    const data=sample()
    change(data.stages)
    assert.equal(valid('medio',data),false)
  }
})
test('Duas gravações simultâneas produzem um único registro e conflito HTTP',async t=>{
  const {post,get}=await api(t),data=sample()
  assert.deepEqual((await Promise.all([post(data),post(data)])).map(r=>r.status).sort(),[201,409])
  const result=await (await get()).json()
  assert.equal(result.total,1)
  assert.deepEqual(Object.keys(result.rows[0]).sort(),['id','nickname','place','seconds'])
  assert.equal((await (await get('facil')).json()).total,0)
  assert.equal((await (await (await api(t)).get()).json()).total,0)
})
test('HTTP bloqueia origem externa, corpo excessivo e saldo impossível',async t=>{
  const {post,get}=await api(t)
  assert.equal((await post(sample(),{Origin:'https://example.org'})).status,403)
  assert.equal((await post(sample(),{'Content-Type':'text/plain'})).status,415)
  assert.equal((await post('x'.repeat(17000))).status,413)
  assert.equal((await post({...sample(),seconds:360})).status,400)
  assert.equal((await get('outro')).status,400)
  assert.equal((await (await get()).json()).total,0)
})
test('Limite de escrita por minuto não impede leitura',async t=>{
  const {post,get}=await api(t)
  for(let i=0;i<6;i++)assert.equal((await post({})).status,400)
  const blocked=await post(sample())
  assert.equal(blocked.status,429)
  assert.equal(blocked.headers.get('retry-after'),'60')
  assert.equal((await get()).status,200)
})
test('Cliente DEV sem endereço de produção',()=>{
  for(const file of ['game.js','ranking-dev.js','index.html','servidor-dev.cjs']){
    assert.doesNotMatch(readFileSync(file,'utf8'),/chatgpt\.site|sablepeach512/)
  }
})
