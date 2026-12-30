'use strict'

// Política comum ao servidor de ensaio e ao simulador do Pages.
const RankingDev = (() => {
  const names = ['Arara','Capivara','Onça','Tucano','Garça','Lontra','Coruja','Cutia']
    .flatMap(animal => ['Azul','Verde','Dourado','Lilás','Rosa','Laranja'].map(color => animal+' '+color))
  const levels = ['facil','medio','dificil']
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
  const item = id => Number.isInteger(id) && id >= 0 && id < 55
  function valid(level, data) {
    if (!levels.includes(level) || !data || !names.includes(data.name) ||
        typeof data.run !== 'string' || !uuid.test(data.run) ||
        !Array.isArray(data.stages) || data.stages.length !== 5) return false
    let bonus = 0
    const used = new Set()
    for (const [i,stage] of data.stages.entries()) {
      if (!stage || !Array.isArray(stage.powers) || !Array.isArray(stage.rounds)) return false
      const {powers,rounds,left} = stage
      for (const p of powers) {
        if (!Number.isInteger(p) || p < 0 || p >= i || used.has(p)) return false
        used.add(p)
      }
      const limit = bonus + (90-10*i)*(level==='facil'?2:1) + (powers.includes(1)?10:0)
      if (!Number.isInteger(left) || left < 1 || left > limit*1000) return false
      bonus = Math.ceil(left/1000)
      let lives = 3+i+(powers.includes(3)?2:0)
      const target = (level==='facil'?10:12)-(powers.includes(2)?2:0)
      // É permitido ativar a redução após ultrapassar a nova meta em um acerto.
      if (rounds.length < target || rounds.length > target+Number(powers.includes(2))) return false
      const answers = new Set()
      for (const round of rounds) {
        if (!round || !Array.isArray(round.cards) || round.cards.length !== 2) return false
        const [a,b] = round.cards
        if (![a,b].every(lens => Array.isArray(lens) && lens.length===8 &&
          lens.every(item) && new Set(lens).size===8)) return false
        const common = a.filter(id => b.includes(id))
        if (common.length!==1 || answers.has(common[0])) return false
        answers.add(common[0])
        const taps = round.taps
        if (!Array.isArray(taps) || taps.at(-1)!==common[0]) return false
        for (const id of taps.slice(0,-1)) {
          if (id===common[0] || !(a.includes(id)||b.includes(id)) || --lives<=0) return false
        }
      }
    }
    return bonus === data.seconds
  }
  function local(level, page, data) {
    const key = storagePrefix+'ranking.v2.'+level
    const now = Date.now()
    const rows = JSON.parse(localStorage.getItem(key)||'[]').filter(r =>
      r.expires>now && names.includes(r.nickname) && Number.isInteger(r.seconds))
    if (data) {
      const rateKey = key+'.rate'
      const hits = JSON.parse(localStorage.getItem(rateKey)||'[]').filter(at=>at>now-60000)
      if (hits.length>=6) return Response.json({}, {status:429})
      localStorage.setItem(rateKey, JSON.stringify([...hits,now]))
      if (!valid(level,data)) return Response.json({}, {status:400})
      if (rows.some(r=>r.id===data.run)) return Response.json({}, {status:409})
      rows.unshift({nickname:data.name,id:data.run,seconds:data.seconds,expires:now+86400000})
    }
    rows.sort((a,b)=>b.seconds-a.seconds)
    localStorage.setItem(key,JSON.stringify(rows))
    if (data) return Response.json(rows.find(r=>r.id===data.run))
    const offset = (page-1)*10
    return Response.json({total:rows.length,rows:rows.slice(offset,offset+10)
      .map(r=>({...r,place:1+rows.findIndex(x=>x.seconds===r.seconds)}))})
  }
  const server = typeof location!=='undefined' && location.hostname==='127.0.0.1' && location.port==='8182'
  const notice = server ? 'Ranking de teste em memória até encerrar o servidor.' :
    'Apelido e tempo visíveis neste navegador por até 24 h. Limpe os dados do site para apagar antes.'
  async function send(level,page=1,data) {
    if (!levels.includes(level)) throw Error('Nível inválido')
    if (server) {
      const config=data?
        {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'}
      const controller=new AbortController()
      const timer=setTimeout(()=>controller.abort(),4000)
      try{
        const response=await fetch('/api/ranking?level='+level+'&page='+page,{...config,signal:controller.signal})
        return Response.json(await response.json(),{status:response.status})
      }finally{clearTimeout(timer)}
    }
    return local(level,page,data)
  }
  async function request(...args){
    const started=performance.now()
    let status=0
    try{
      const response=await send(...args)
      status=response.status
      return response
    }finally{globalThis.sre?.record(status,performance.now()-started)}
  }
  return {names,levels,valid,request,notice}
})()
if (typeof module !== 'undefined') module.exports = RankingDev
