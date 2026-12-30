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
const fs=require('node:fs')
const {chromium}=require('playwright')
const {criarMetricas}=require('./metricas.js')
test('Janela limitada, p95 e avisos sem dados de jogador',()=>{
 const notes=[],m=criarMetricas(null,'dev',r=>notes.push(r.alerts))
 for(let i=0;i<105;i++)m.record(200,i)
 assert.equal(m.report().p95,99)
 m.record('client');m.record(200,900);m.record(429)
 assert.equal(m.report().samples.length,100)
 assert.equal(m.report().errors,1)
 assert.ok(notes.flat().includes('limite de requisições'))
})
test('Orçamento de transferência de uma cópia completa do DEV',()=>{
 const size=fs.readdirSync('.').filter(f=>/\.(js|css|mp3|webp|svg|ttf|png|mp4|html)$/.test(f))
  .reduce((sum,file)=>sum+fs.statSync(file).size,0)
 if(size>=20*1024**2)console.log('::warning::DEV atingiu 80% do limite de 25 MiB')
 assert.ok(size<25*1024**2)
})
test('Alerta, partida durante queda e recuperação em instância isolada',async t=>{
 const alerts=[],s=start(8182,{notify:r=>alerts.push(r)})
 await once(s,'listening')
 t.after(()=>s.close())
 const root='http://127.0.0.1:8182',path='/api/ranking?level=medio'
 const data=sample(),options={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}
 assert.equal((await fetch(root+path,options)).status,201)
 const before=await (await fetch(root+path)).json()
 assert.equal(before.total,1)
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
 t.after(()=>browser.close())
 const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
 await page.clock.install()
 await page.goto(root)
 const tap=name=>page.locator('[data-action="'+name+'"]').first().tap({timeout:5000})
 const begin=performance.now()
 s.outage=true
 assert.equal(await page.evaluate(async()=> (await RankingDev.request('medio')).status),503)
 assert.ok(alerts.some(r=>r.alerts.includes('indisponível')))
 const report=await (await fetch(root+'/api/metricas')).text()
 for(const field of [data.name,data.run,'127.0.0.1','nickname'])assert.ok(!report.includes(field))
 await tap('play');await tap('mission');await tap('start')
 await page.evaluate(()=>{
  const items=[...document.querySelectorAll('#board .item')]
  items.slice(0,8).find(a=>items.slice(8).some(b=>a.dataset.id===b.dataset.id)).click()
 })
 await page.clock.fastForward(450)
 assert.equal(await page.evaluate(()=>game.score),1)
 const restored=start(0,{restore:s.snapshot,notify:()=>{}})
 await once(restored,'listening')
 t.after(()=>restored.close())
 const url='http://127.0.0.1:'+restored.address().port+path
 const after=await (await fetch(url)).json()
 assert.deepEqual(after,before)
 const result={date:new Date().toISOString(),rtoMs:Math.ceil(performance.now()-begin),lost:before.total-after.total,recovered:after.total}
 assert.equal((await fetch(url,options)).status,409)
 console.log(result)
 if(process.env.SRE_REPORT)fs.writeFileSync(process.env.SRE_REPORT,JSON.stringify(result)+'\n')
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
  '### DEV · 503 com alerta e acerto durante a queda\nRTO '+result.rtoMs+' ms • RPO 0 gravações confirmadas perdidas • 1 recuperada.\n')
})
