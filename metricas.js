'use strict'
// Só recebe categorias fechadas e durações. Nunca recebe o objeto de erro ou a requisição.
function criarMetricas(storage,key='sre',notify=()=>{}){
 const limit=100
 let history=[]
 try{
  const records=JSON.parse(storage?.getItem(key))
  if(Array.isArray(records)) history=records.filter(r=>Array.isArray(r)&&r.length===3&&
    r.every(Number.isSafeInteger)&&r[0]>Date.now()-86400000&&r[1]>=0&&r[1]<=4&&r[2]>=0).slice(-limit)
 }catch{}
 function report(){
  history=history.filter(r=>r[0]>Date.now()-86400000)
  const queries=history.filter(r=>r[1]!==3)
  const n=queries.length, failures=queries.filter(r=>r[1]===1).length
  const times=queries.map(r=>r[2]).sort((a,b)=>a-b)
  const p95=times[Math.ceil(n*.95)-1]??null
  const state=queries.at(-1)?.[1]
  const errors=history.filter(r=>r[1]===3).length
  const throttled=queries.filter(r=>r[1]===2).length
  const alerts=[]
  if(state===1)alerts.push('indisponível')
  if(state===2)alerts.push('limite de requisições')
  if(p95>500)alerts.push('latência alta')
  if(n && failures/n>.01)alerts.push('falhas acima de 1%')
  if(errors)alerts.push('erro no cliente')
  return {n,failures,p95,errors,throttled,availability:n?100*(n-failures)/n:null,alerts,
   samples:history.map(r=>r[1])}
 }
 function record(status,ms=0){
  const code=status==='client'?3:status===429?2:!Number.isInteger(status)||status<200||status>=500?1:status>=400?4:0
  history=history.filter(r=>r[0]>Date.now()-86400000)
  history.push([Date.now(),code,Math.min(60000,Math.max(0,Math.ceil(ms)||0))])
  history=history.slice(-limit)
  try{storage?.setItem(key,JSON.stringify(history))}catch{}
  if(code===1||code===2||code===3||ms>500)notify(report())
 }
 return {record,report}
}
if(typeof module!=='undefined')module.exports={criarMetricas}
else{
 let store
 try{store=window.localStorage}catch{}
 const key='sre04.'+location.pathname.replace(/[^/]*$/,'')
 window.sre=criarMetricas(store,key)
 window.addEventListener('error',()=>sre.record('client'))
 window.addEventListener('unhandledrejection',()=>sre.record('client'))
}
