const {chromium}=require('playwright')
const test=require('node:test')
const assert=require('node:assert/strict')
const url=process.env.GAME_URL || 'http://127.0.0.1:8181/'

test('Partidas completas em telas de celular',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
  t.after(()=>browser.close())
  for(const difficulty of ['facil','medio','dificil']){
    for(const [width,height] of [[390,844],[844,390]]){
      await t.test(difficulty+' '+width+'x'+height,async t=>{
        const page=await browser.newPage({viewport:{width,height},hasTouch:true})
        t.after(()=>page.close())
        page.setDefaultTimeout(6000)
        const errors=[]
        page.on('pageerror',e=>errors.push(e.message))
        await page.route('https://**/api/ranking**',route=>route.abort())
        await page.clock.install()
        await page.goto(url,{waitUntil:'domcontentloaded'})
        const action=name=>page.locator('[data-action="'+name+'"]').first().tap()
        const read=()=>page.evaluate(()=>({life:game.life,goal:game.goal,phase:game.phase,
          ms:game.ms,used:state.used,done:state.done,bonus:state.bonus,score:game.score}))
        const choose=async correct=>{
          const target=await page.evaluate(correct=>{
            const [a,b]=Array.from(document.querySelectorAll('#board .card'),
              lens=>Array.from(lens.children,item=>item.dataset.id))
            return a.find(id=>b.includes(id)===correct)
          },correct)
          await page.locator('.item[data-id="'+target+'"]').first().dispatchEvent('click')
          await page.clock.fastForward(450)
        }
        await action('level-'+difficulty)
        await action('sound')
        await page.locator('[data-option=music]').uncheck()
        await page.locator('[data-option=effects]').uncheck()
        await action('close')
        await action('play')
        let bonus=0
        for(let i=0;i<5;i++){
          await action('mission')
          await action('start')
          const initial=await read()
          assert.equal(initial.life,3+i)
          assert.equal(initial.goal,difficulty==='facil'?10:12)
          const seconds=(90-i*10)*(difficulty==='facil'?2:1)+bonus
          assert.ok(Math.abs(initial.ms-seconds*1000)<1500)
          assert.ok(initial.ms<=seconds*1000)
          if(i===0){
            await action('pause')
            const paused=await read()
            await page.clock.fastForward(6000)
            assert.equal((await read()).ms,paused.ms)
            await action('resume')
            for(let life=2;life>=0;life--){
              await choose(false)
              assert.equal((await read()).life,life)
            }
            assert.equal((await read()).phase,'ended')
            await action('start')
            await page.clock.fastForward(seconds*1000+500)
            assert.equal((await read()).phase,'ended')
            await action('start')
          }else{
            const n=i-1
            await action('use'+n)
            await action('resume')
            assert.ok(!(await read()).used.includes(n))
            await action('use'+n)
            const before=await read()
            await action('confirm'+n)
            const after=await read()
            assert.equal(after.used.length,i)
            assert.equal(await page.locator('[data-action="use'+n+'"]').count(),0)
            if(n===0)assert.equal(await page.locator('.item.hint').count(),2)
            if(n===1)assert.ok(after.ms-before.ms>9000)
            if(n===2)assert.equal(after.goal,initial.goal-2)
            if(n===3)assert.equal(after.life,initial.life+2)
          }
          const goal=(await read()).goal
          for(let j=0;j<goal;j++)await choose(true)
          if(i<4){
            const won=await read()
            assert.ok(won.ms<=(seconds+(i===2?10:0))*1000)
            assert.equal(won.done,i+1)
            bonus=won.bonus
            assert.ok(bonus>0)
            assert.equal(bonus,Math.ceil(won.ms/1000))
            if(i===1){
              await page.reload({waitUntil:'domcontentloaded'})
              assert.deepEqual(await page.evaluate(()=>[state.done,state.used,level]),[2,[0],difficulty])
              await action('play')
            }else await action('map')
          }
        }
        assert.equal(await page.evaluate(()=>mode),'win')
        assert.equal(await page.evaluate(()=>state.done),5)
        const data=await page.evaluate(()=>({name:RankingDev.names[0],...state.result,stages:state.stages}))
        assert.ok(require('./ranking-dev.js').valid(difficulty,data))
        await page.locator('#nick').selectOption(data.name)
        await page.locator('#entry button').tap()
        await page.waitForFunction(()=>state.result.id && document.querySelector('#ranking table'))
        assert.equal(await page.locator('#ranking tbody tr.mine td').nth(1).textContent(),data.name)
        assert.deepEqual(errors,[])
      })
    }
  }
})
