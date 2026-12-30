'use strict'
const {createServer} = require('node:http')
const {DatabaseSync} = require('node:sqlite')
const {readFile} = require('node:fs/promises')
const {join,extname} = require('node:path')
const {valid,levels} = require('./ranking-dev.js')

const {criarMetricas}=require('./metricas.js')
const fs=require('node:fs')
const os=require('node:os')
function start(port=8182,{restore,notify}={}) {
  // Processo exclusivo de teste. Sem credenciais ou proxy externo.
  const db = new DatabaseSync(':memory:')
  db.exec('CREATE TABLE scores(id INTEGER PRIMARY KEY,run TEXT UNIQUE,level TEXT,nickname TEXT,seconds INTEGER)')
  // Diretório privado, exclusivo desta instância. Nunca está na raiz do site.
  const dir=fs.mkdtempSync(join(os.tmpdir(),'bibi-dev-'))
  const snapshot=join(dir,'scores.sqlite')
  const metrics=criarMetricas(null,'api',notify||((r)=>console.warn('ALERTA DEV',r.alerts.join(', '))))
  if(restore){
    const source=new DatabaseSync(restore,{readOnly:true})
    try{
      if(source.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Cópia inválida')
      for(const row of source.prepare('SELECT id,run,level,nickname,seconds FROM scores').all())
        db.prepare('INSERT INTO scores VALUES(?,?,?,?,?)').run(row.id,row.run,row.level,row.nickname,row.seconds)
    }finally{source.close()}
  }
  function backup(){
    const file=snapshot+'.tmp'
    db.prepare('VACUUM INTO ?').run(file)
    fs.renameSync(file,snapshot)
  }
  if(restore)backup()
  const writes=[], reads=[]
  const server = createServer(async (req,res)=>{
    function send(status,value={}) {
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(value))
    }
    try {
      const origin = 'http://127.0.0.1:'+server.address().port
      if (req.headers.host!==origin.slice(7) || (req.headers.origin && req.headers.origin!==origin)) return send(403)
      const url = new URL(req.url,origin)
      if(url.pathname==='/api/metricas'&&req.method==='GET')return send(200,metrics.report())
      if (url.pathname!=='/api/ranking') {
        const file = url.pathname==='/'?'index.html':url.pathname.slice(1)
        if (req.method!=='GET'||!/^((?:index|suporte|painel|lojas)\.html|(?:metricas|audio|ranking-dev|figuras-[1-6]|game|groups|progresso|lentes)\.js|ensaio\.json|apoio\.css|(?:mapa|lentes|capa|presente)-dev\.png|previa-dev\.mp4|game\.css|font\.ttf|[\w-]+\.(?:mp3|webp|svg))$/.test(file)) return send(404)
        const body = await readFile(join(__dirname,file))
        const types={png:'image/png',mp4:'video/mp4',json:'application/json',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mp3:'audio/mpeg',webp:'image/webp',svg:'image/svg+xml',ttf:'font/ttf'}
        res.writeHead(200,{'Content-Type':types[extname(file).slice(1)],'Content-Security-Policy':"connect-src 'self'"})
        return res.end(body)
      }
      const start=performance.now()
      res.once('finish',()=>metrics.record(res.statusCode,performance.now()-start))
      if(server.outage)return send(503)
      const post=req.method==='POST'
      if (!post && req.method!=='GET') return send(405)
      const hits=post?writes:reads,now=Date.now()
      while(hits[0]<=now-60000) hits.shift()
      if(hits.length>=(post?6:60)) {res.setHeader('Retry-After','60');return send(429)}
      hits.push(now)
      const level=url.searchParams.get('level'),page=Number(url.searchParams.get('page')??1)
      if(!levels.includes(level)||!Number.isInteger(page)||page<1||page>10000)return send(400)
      if(post){
        if(req.headers['content-type']?.split(';')[0]!=='application/json')return send(415)
        let size=0, chunks=[]
        for await(const chunk of req){
          size+=chunk.length
          if(size>16384)return send(413)
          chunks.push(chunk)
        }
        let input
        try {input=JSON.parse(Buffer.concat(chunks).toString())} catch {return send(400)}
        if(!valid(level,input))return send(400)
        const {run,name,seconds}=input
        const result=db.prepare('INSERT INTO scores(run,level,nickname,seconds) VALUES(?,?,?,?) ON CONFLICT(run) DO NOTHING').run(run,level,name,seconds)
        if(result.changes){
          try{backup()}catch{
            db.prepare('DELETE FROM scores WHERE id=?').run(result.lastInsertRowid)
            fs.rmSync(snapshot+'.tmp',{force:true})
            return send(503)
          }
        }
        return result.changes?send(201,{id:result.lastInsertRowid,nickname:name,seconds}):send(409)
      }
      const rows=db.prepare('SELECT id,nickname,seconds,rank() OVER(ORDER BY seconds DESC) AS place FROM scores WHERE level=? ORDER BY seconds DESC,id LIMIT 10 OFFSET ?').all(level,(page-1)*10)
      send(200,{rows,total:db.prepare('SELECT count(*) AS n FROM scores WHERE level=?').get(level).n})
    }catch {send(503)}
  })
  server.snapshot=snapshot
  server.on('close',()=>{db.close();fs.rmSync(dir,{recursive:true,force:true})})
  return server.listen(port,'127.0.0.1')
}
if(require.main===module){const app=start();for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>app.close())}
module.exports={start}
