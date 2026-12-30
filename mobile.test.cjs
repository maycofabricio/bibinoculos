const {chromium}=require('playwright')
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')

test('Pacote local sem rede • tela, preferências, rotação e interrupção',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
 t.after(()=>browser.close())
 for(const [width,height] of [[360,740],[390,844],[768,1024],[820,1180]]){
  await t.test(width+'×'+height,async t=>{
   const page=await browser.newPage({viewport:{width,height},hasTouch:true})
   t.after(()=>page.close())
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(5000)
   await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    const file=path.join('www',path.basename(u.pathname)||'index.html')
    if(u.origin!=='https://localhost'||!fs.existsSync(file)){
     errors.push(u.href)
     return route.abort()
    }
    return route.fulfill({path:file})
   })
   await page.context().setOffline(true)
   const tap=name=>page.locator('[data-action="'+name+'"]').first().tap()
   const picture=async name=>{
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+name+'.png'})
   }
   await page.clock.install()
   await page.goto('https://localhost/')
   await page.locator('.cover .bibi').evaluate(e=>e.decode())
   await picture('capa')
   assert.ok(await page.locator('[data-action=play]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
   await tap('sound')
   await page.locator('[data-option=music]').uncheck()
   assert.ok(await page.locator('[data-option=effects]').isChecked())
   await page.locator('[data-option=reduce]').check()
   await tap('close')
   await page.reload()
   assert.equal(await page.locator('.cover .bibi').getAttribute('src'),'bibi.svg')
   await tap('level-dificil')
   await tap('play')
   await picture('mapa')
   await tap('mission')
   await tap('start')
   const cards=page.locator('#board .card')
   const check=async()=>{
    assert.equal(await page.locator('.item').count(),16)
    assert.equal(await cards.first().evaluate(e=>getComputedStyle(e).animationName),'none')
    assert.ok(await cards.evaluateAll(nodes=>nodes.every(el=>{
     const r=el.getBoundingClientRect()
     return r.left>=-1 && r.top>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
    })))
   }
   await picture('jogo')
   await check()
   const ids=()=>page.locator('.item').evaluateAll(el=>el.map(e=>e.dataset.id))
   const before=await ids()
   await page.setViewportSize({width:height,height:width})
   await page.locator('[data-action=resume]').waitFor()
   await tap('resume')
   await picture('girado')
   await check()
   assert.deepEqual(await ids(),before)
   await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
   await page.locator('[data-action=resume]').waitFor()
   await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
   await tap('resume')
   assert.deepEqual(await ids(),before)
   if(width===390){
    for(let phase=0;phase<5;phase++){
     if(phase){await tap('map');await tap('mission');await tap('start')}
     for(let n=0;n<12;n++){
      const list=await ids()
      const answer=list.slice(0,8).find(x=>list.slice(8).includes(x))
      await page.locator('.item[data-id="'+answer+'"]').first().dispatchEvent('click')
      await page.clock.fastForward(450)
     }
    }
    await page.locator('.win #entry').waitFor()
    await page.reload()
    await tap('play')
    await page.locator('[data-action=win]').waitFor()
   }
   assert.deepEqual(errors,[])
  })
 }
})
