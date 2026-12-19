const pages='https://maycofabricio.github.io'
const validRun=value=>typeof value==='string'&&/^[a-f0-9-]{36}$/.test(value)
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/api/ranking'){
   if(env.ASSETS)return env.ASSETS.fetch(request)
   return new Response('Página não encontrada',{status:404})
  }
  const origin=request.headers.get('origin')
  const headers={'Cache-Control':'no-store','Vary':'Origin'}
  if(origin===pages){
   headers['Access-Control-Allow-Origin']=pages
   headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS'
   headers['Access-Control-Allow-Headers']='Content-Type'
  }
  const json=(body,status=200)=>Response.json(body,{status,headers})
  if(request.method==='OPTIONS')return origin===pages?new Response(null,{status:204,headers}):json({},403)
  try{
   const db=env.DB
   const level=url.searchParams.get('level')??'medio'
   if(!['facil','medio','dificil'].includes(level))return json({},400)
   if(request.method==='POST'){
    if(origin&&origin!==pages&&origin!==url.origin)return json({},403)
    if(!request.headers.get('content-type')?.startsWith('application/json'))return json({},415)
    const raw=await request.text()
    if(raw.length>512)return json({},413)
    let input
    try{input=JSON.parse(raw)}catch{return json({},400)}
    const {name,run,seconds}=input||{}
    const nickname=typeof name==='string'?name.normalize('NFC').trim().replace(/\s+/gu,' '):''
    if(!validRun(run)||!Number.isInteger(seconds)||seconds<1||seconds>(level==='facil'?710:360)||!/^[-\p{L}\p{M}\p{N} ._'’]{1,24}$/u.test(nickname)||!/[\p{L}\p{N}]/u.test(nickname))return json({},400)
    const saved=await db.batch([
     db.prepare('INSERT INTO scores (run,nickname,seconds,extra_seconds,difficulty,easy_bonus) VALUES (?,?,?,?,?,?) ON CONFLICT(run) DO NOTHING').bind(run,nickname,Math.min(310,seconds),Math.min(50,Math.max(0,seconds-310)),level,Math.max(0,seconds-360)),
     db.prepare('SELECT id,nickname,seconds+extra_seconds+easy_bonus AS seconds FROM scores WHERE run=? AND difficulty=?').bind(run,level)
    ])
    const row=saved[1].results[0]
    if(!row||row.seconds!==seconds)return json({},409)
    return json(row)
   }
   if(request.method!=='GET')return json({},405)
   const page=Number(url.searchParams.get('page')||1)
   if(!Number.isSafeInteger(page)||page<1||page>1000000)return json({},400)
   const [rows,count]=await db.batch([
    db.prepare('SELECT id,nickname,seconds+extra_seconds+easy_bonus AS seconds,RANK() OVER (ORDER BY (seconds+extra_seconds+easy_bonus) DESC) AS place FROM scores WHERE difficulty=? ORDER BY (seconds+extra_seconds+easy_bonus) DESC,id ASC LIMIT 10 OFFSET ?').bind(level,(page-1)*10),
    db.prepare('SELECT count(*) AS total FROM scores WHERE difficulty=?').bind(level)
   ])
   return json({rows:rows.results,total:count.results[0].total})
  }catch(err){console.error('Ranking unavailable',err.message);return json({},503)}
 }
}
