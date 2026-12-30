'use strict'
const {createServer} = require('node:http')
const {DatabaseSync} = require('node:sqlite')
const {readFile} = require('node:fs/promises')
const {join,extname} = require('node:path')
const {valid,levels} = require('./ranking-dev.js')

function start(port=8182) {
  // Processo exclusivo de teste. Sem credenciais, arquivo de banco ou proxy externo.
  const db = new DatabaseSync(':memory:')
  db.exec('CREATE TABLE scores(id INTEGER PRIMARY KEY,run TEXT UNIQUE,level TEXT,nickname TEXT,seconds INTEGER)')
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
      if (url.pathname!=='/api/ranking') {
        const file = url.pathname==='/'?'index.html':url.pathname.slice(1)
        if (req.method!=='GET'||!/^(index\.html|(?:audio|ranking-dev|figuras-[1-6]|game|groups|progresso|lentes)\.js|game\.css|font\.ttf|[\w-]+\.(?:mp3|webp|svg))$/.test(file)) return send(404)
        const body = await readFile(join(__dirname,file))
        const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mp3:'audio/mpeg',webp:'image/webp',svg:'image/svg+xml',ttf:'font/ttf'}
        res.writeHead(200,{'Content-Type':types[extname(file).slice(1)],'Content-Security-Policy':"connect-src 'self'"})
        return res.end(body)
      }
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
        return result.changes?send(201,{id:result.lastInsertRowid,nickname:name,seconds}):send(409)
      }
      const rows=db.prepare('SELECT id,nickname,seconds,rank() OVER(ORDER BY seconds DESC) AS place FROM scores WHERE level=? ORDER BY seconds DESC,id LIMIT 10 OFFSET ?').all(level,(page-1)*10)
      send(200,{rows,total:db.prepare('SELECT count(*) AS n FROM scores WHERE level=?').get(level).n})
    }catch {send(503)}
  })
  server.on('close',()=>db.close())
  return server.listen(port,'127.0.0.1')
}
if(require.main===module) start()
module.exports={start}
