'use strict'
const $=id=>document.getElementById(id), screenEl=$('screen'), popup=$('popup')
const titles=['Sítio da Raquel','Coreto da Cidade','Praça das Flores','Feira do Centro','Loja de Brinquedos']
const levels={facil:'Fácil',medio:'Médio',dificil:'Difícil'}
let level='medio'
try{const current=localStorage.getItem('bibinoculos.level');if(Object.hasOwn(levels,current))level=current}catch{}
const target=()=>level==='facil'?10:12
const baseTime=i=>(90-i*10)*(level==='facil'?2:1)
const spinSeconds=[60,40,28,20,14]
const levelInfo=()=>level==='facil'?'10 pares · tempo em dobro':level==='medio'?'12 pares · tempo normal':'12 pares · lentes giratórias'
const levelButtons=(active,prefix)=>'<div class="levels" role="group" aria-label="Dificuldade">'+Object.entries(levels).map(([id,name])=>'<button aria-pressed="'+(active===id)+'" data-action="'+prefix+id+'">'+name+'</button>').join('')+'</div>'
const levelPicker=()=>'<div class="selector">'+levelButtons(level,'level-')+'<small>'+levelInfo()+'</small></div>'
const heartsFor=i=>3+i
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const powers=['Revelar par','+10 segundos','−2 figuras','+2 chances']
const effects=['A figura em comum vai ficar destacada nas duas lentes até você acertar.','Você ganha 10 segundos nesta tentativa.','A meta desta tentativa diminui em dois acertos.','Você ganha mais dois corações nesta tentativa.']
const symbols=[13,10,12,9], asset=groups[5]
const paths={play:'M5 3Q5 1 8 3L21 11Q22 12 21 13L8 21Q5 23 5 21Z',home:'M1 11L12 1 23 11H20V22H14V15H10V22H4V11Z',pause:'M5 3H10V21H5ZM14 3H19V21H14Z',on:'M1 9H6L12 4V20L6 15H1ZM15 7Q21 12 15 17L14 15Q18 12 14 9ZM18 4Q28 12 18 20L17 18Q25 12 17 6Z',off:'M1 9H6L12 4V20L6 15H1ZM14 9L16 7 19 10 22 7 24 9 21 12 24 15 22 17 19 14 16 17 14 15 17 12Z'}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>'
const img=(a,cls='')=>'<img class="'+cls+'" src="'+window.figuras[a[0].replaceAll(' ','_')]+'" alt="'+a[1]+'">'
const bibi=cls=>'<img class="'+cls+'" src="bibi.svg" alt="Raquel de ovelhinha com seu binóculo">'
const button=(label,action,cls='go',alt='')=>'<button class="'+cls+'" data-action="'+action+'" '+(alt?'aria-label="'+alt+'"':'')+'>'+label+'</button>'
const senses=[['Eye','Visão'],['Ear','Audição'],['Nose','Olfato'],['Mouth','Paladar'],['Hand','Tato']]
const medal=i=>'<span class="medal '+(i>=state.done?'empty':'')+'">'+img(senses[i])+'</span>'
const collection=()=>'<div class="collection" role="group" aria-label="Insígnias dos sentidos">'+senses.map((sense,i)=>'<div class="sense">'+medal(i)+'<span>'+sense[1]+'</span></div>').join('')+'</div>'
const power=i=>img(asset[symbols[i]])+powers[i]
let key,state,mode='',game,ctx,cancelAction,delay
const sessions={}
function loadLevel(id){
 if(!Object.hasOwn(levels,id))return
 const audio=state?.audio??true
 level=id
 key='bibinoculos.v1'+(id==='medio'?'':'.'+id)
 if(!sessions[id]){
  sessions[id]={done:0,used:[],bonus:0}
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(saved&&Number.isInteger(saved.done)&&saved.done>=0&&saved.done<=5&&Array.isArray(saved.used))
    sessions[id]={...saved,bonus:saved.done>0&&saved.done<5&&Number.isSafeInteger(saved.bonus)&&saved.bonus>0?saved.bonus:0}
  }catch{}
 }
 state=sessions[id];state.audio=audio
 try{localStorage.setItem('bibinoculos.level',level)}catch{}
}
loadLevel(level)
function save(){try{localStorage.setItem(key,JSON.stringify({done:state.done,used:state.used,bonus:state.bonus,result:state.result}))}catch{}}
function sound(notes,fail=false){
 if(!state.audio||!window.AudioContext)return
 try{
 ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
 notes.forEach((hz,i)=>{
 const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+i*.095
 osc.type=fail?'triangle':'sine';osc.frequency.value=hz
 vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.17,t+.012);vol.gain.exponentialRampToValueAtTime(.001,t+.24)
 osc.connect(vol).connect(ctx.destination);osc.start(t);osc.stop(t+.26)
 })
 }catch{}
}
const tracks={}
if(typeof Audio!=='undefined'){
 for(const [name,file] of Object.entries({cover:'capa',map:'mapa',horn:'bibi',win:'vitoria'})){
  const track=tracks[name]=new Audio(file+'.mp3')
  track.preload=name==='cover'?'auto':'metadata'
  track.loop=name==='cover'||name==='map'
  track.autoplay=name==='cover'&&state.audio&&!document.hidden
  track.volume=name==='horn'?.7:.46
 }
}
function syncMusic(){
 const active=state.audio&&!document.hidden?tracks[mode]:null
 for(const [name,track] of Object.entries(tracks)){
  if(name==='horn'&&state.audio&&!document.hidden)continue
  if(track!==active){track.autoplay=false;track.pause();if(name!==mode)track.currentTime=0}
 }
 const retry=document.querySelector('[data-action="listen"]')
 if(retry)retry.hidden=true
 if(active&&active.paused&&!active.ended){
  active.play().catch(err=>{
   if(mode==='win'&&active===tracks.win&&err.name==='NotAllowedError')sound([523,659,784,1047,784,1047,1319,1568])
   if(err.name==='NotAllowedError'&&active===tracks[mode]&&state.audio&&retry)retry.hidden=false
  })
 }
}
function unlockMusic(e){
 if(!state.audio||!tracks[mode]?.paused||e.target?.closest?.('[data-action="sound"]'))return
 syncMusic()
}
document.addEventListener('pointerdown',unlockMusic,true)
document.addEventListener('touchend',unlockMusic,{capture:true,passive:true})
document.addEventListener('keydown',unlockMusic,true)
function honk(){
 if(!state.audio||!tracks.horn)return
 tracks.horn.currentTime=0
 tracks.horn.play().catch(()=>sound([494,622]))
}
function audioButton(){return button(icon(state.audio?'on':'off'),'sound','round',state.audio?'Desligar som':'Ligar som')}
const trophy=()=>button(img(asset[11])+'<span>Ranking</span>','ranking','pill trophy','Ranking')
const nav=()=>'<button hidden class="listen pill" data-action="listen">♫ Ouvir música</button><nav>'+trophy()+audioButton()+button('?','help','round','Como jogar')+'</nav>'
function show(type,html){
 clearTimeout(delay);game=null;mode=type;screenEl.className=type;screenEl.innerHTML=html;window.scrollTo(0,0);syncMusic()
}
function modal(title,body,buttons,cancel=''){
 cancelAction=cancel;popup.innerHTML='<h2 id="heading">'+title+'</h2>'+body+buttons
 if(!popup.open)popup.showModal()
}
popup.oncancel=e=>{e.preventDefault();if(cancelAction)act(cancelAction)}
function menuChoices(resuming=false){
 if(!state.done)return resuming?button('CONTINUAR','resume'):button(icon('play')+' JOGAR','play')
 return '<div class="menuChoices">'+button('CONTINUAR JOGO',resuming?'resume':'play')+button('COMEÇAR DO INÍCIO','again','pill')+'</div>'
}
function cover(){
 show('cover',nav()+'<div class="hero"><h1 aria-label="Bibinóculos da Raquel!">'+[...'Bibinóculos'].map(c=>'<span>'+c+'</span>').join('')+'<em>da Raquel!</em></h1><p>Ajude a Raquel a encontrar a figura repetida nas duas lentes!</p>'+levelPicker()+menuChoices()+'</div>'+'<img class="bibi" src="bibi-loop.webp" width="832" height="976" fetchpriority="high" alt="Raquel de ovelhinha olhando pelo binóculo">'+img(['Butterfly',''],'fly')+'<i class="shine s1">✦</i><i class="shine s2">✦</i><i class="shine s3">✦</i>')
}
function trail(d,cls=''){
 return '<svg class="trail '+cls+'" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'" fill="none" stroke="#ffecb6" stroke-width="35" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="#c68043" stroke-width="5" stroke-dasharray="8 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>'
}
const loaded=new Map()
function prepare(i){
 if(i>=5||loaded.has(i)||typeof Image==='undefined')return
 loaded.set(i,groups[i].map(([name])=>{
  const picture=new Image()
  picture.src=window.figuras[name.replaceAll(' ','_')]
  return picture
 }))
}
function map(){
 prepare(state.done)
 const stops=titles.map((title,i)=>{
 const done=i<state.done,here=i===state.done
 return '<button style="--x:'+(10+20*i)+'%;--y:'+(i%2?34:72)+'%;--mx:'+(i%2?73:27)+'%;--my:'+(14+i*18)+'%;--side:'+(i%2?5:95)+'%" class="stop '+(here?'current':done?'done':'')+'" '+(here?'data-action="mission"':done?'data-action="badge'+i+'"':'disabled')+' aria-label="'+title+(here?', jogar':done?', concluída':', bloqueada')+'">'+(here?bibi('marker'):'')+'<div class="pin">'+img(asset[4+i])+'<i>'+(done?'✓':i+1)+'</i></div><span>'+title+'</span></button>'
 }).join('')
 show('map',button(icon('home')+' Menu','home','pill home','Menu')+nav()+'<h2>Mapa da Raquel<small>'+levels[level]+'</small></h2><div class="route">'+trail('M10 72 C19 72 20 34 30 34 S40 72 50 72 S60 34 70 34 S80 72 90 72')+trail('M27 14 C90 14 90 32 73 32 S8 35 27 50 S93 55 73 68 S7 69 27 86','mobile')+stops+'</div>'+collection()+(state.done===5?button('Ver vitória','win'):''))
}
const totalTime=i=>baseTime(i)+state.bonus
const jump='<img class="jump" src="pulo.webp" alt="Raquel pulando de alegria com o binóculo nas mãos">'
function timeAward(i){
 if(!state.bonus)return ''
 return '<div class="timeAward"><strong>+'+state.bonus+(state.bonus===1?' segundo extra':' segundos extras')+'</strong><span>'+clock(baseTime(i))+' + '+clock(state.bonus)+' = '+clock(totalTime(i))+'</span></div>'
}
function mission(){
 const i=state.done
 if(i>=5)return win()
 modal(titles[i],img(asset[4+i],'big')+'<p>'+levels[level]+' · Fase '+(i+1)+' de 5</p>'+timeAward(i)+'<p>Encontre '+target()+' pares em '+clock(totalTime(i))+'. Toque na figura em comum em qualquer uma das lentes. Você tem '+heartsFor(i)+' corações.</p>',button('COMEÇAR','start')+button('Voltar ao mapa','map','secondary'),'map')
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function pair(g){
 const answer=g.answers[g.score],ids=shuffle(g.pool.filter(item=>item!==answer))
 return [ids.slice(0,7),ids.slice(7,14)].map((a,k)=>{
 const prev=g.last[k];let slot=Math.floor(Math.random()*(prev<0?8:7))
 if(prev>=0&&slot>=prev)slot++
 g.last[k]=slot;a.splice(slot,0,answer);return a
 })
}
function start(){
 const i=state.done
 if(i>=5)return win()
 show('game','<div class="bar"><div class="row">'+button(icon('pause'),'pause','round','Pausar')+'<h2>'+titles[i]+'</h2></div><div class="row">'+audioButton()+'<div class="hearts pill" id="hearts"></div></div></div><div class="stats pill">'+img(asset[10])+'<span id="time"></span><b></b>'+img(asset[12])+'<span id="score"></span></div><div class="board" id="board"></div><div class="actions" id="powers"></div>')
 const pool=groups[i].map((_,j)=>j)
 screenEl.className='game '+level
 if(level==='dificil')$('board').style.setProperty('--spin-duration',spinSeconds[i]+'s')
 game={i,pool,answers:shuffle(pool.slice()).slice(0,target()),score:0,goal:target(),last:[-1,-1],life:heartsFor(i),max:heartsFor(i),ms:totalTime(i)*1000,phase:'ready',block:0}
 sound([440,660]);draw()
}
function hud(){
 const g=game
 $('score').textContent=g.score+' / '+g.goal
 $('hearts').innerHTML=Array.from({length:g.max},(_,i)=>img(asset[9],i<g.life?'':'lost')).join('')
 $('hearts').setAttribute('aria-label',g.life+' chances')
 $('powers').innerHTML=powers.map((_,i)=>i<g.i&&!state.used.includes(i)?button(power(i),'use'+i,'power'):'').join('')||'<span class="guide">Encontre a figura em comum!</span>'
}
function draw(){
 const g=game
 const board=$('board'), lenses=pair(g).map((a,k)=>{
 const offset=-100+25*k+Math.random()*16-8
 return a.map((id,j)=>{
 const angle=(j*360/7+offset)*Math.PI/180,r=j===7?0:31
 return '<button class="item" data-id="'+id+'" style="left:'+(50+r*Math.cos(angle))+'%;top:'+(50+r*Math.sin(angle))+'%;--size:'+(j===7?110:83+Math.random()*20)+'%;--rotate:'+(Math.random()*38-19)+'deg">'+img(groups[g.i][id])+'</button>'
 }).join('')
 })
 if(board.children?.length===2)lenses.forEach((html,i)=>board.children[i].innerHTML=html)
 else board.innerHTML=lenses.map(html=>'<div class="card">'+html+'</div>').join('')
 hud();resume()
}
function resume(){
 $('board').className='board';game.phase='running';game.end=performance.now()+game.ms;tick()
 if(document.hidden)pause()
}
function tick(){
 const g=game;if(!g||g.phase!=='running')return false
 g.ms=Math.max(0,g.end-performance.now())
 const s=Math.ceil(g.ms/1000)
 $('time').textContent=clock(s)
 $('time').className=s<=5?'danger':''
 if(!g.ms){finish(false,'O tempo acabou!');return false}
 return true
}
function choose(el){
 if(!tick()||performance.now()<game.block)return
 const g=game
 if(+el.dataset.id!==g.answers[g.score]){
 sound([210,115],true);g.life--;hud();el.classList.add('bad');g.block=performance.now()+265
 setTimeout(()=>el.classList.remove('bad'),265)
 if(!g.life)finish(false,'Acabaram os corações!')
 return
 }
 g.phase='feedback';sound([660,880,1100])
 document.querySelectorAll('[data-id="'+g.answers[g.score]+'"]').forEach(b=>b.classList.add('good'))
 g.score++;hud()
 const words=['Muito bem!','LACROU','Incrível!','VAI TOMANDO!','Boa!','DIVA DAS IMAGENS','Mandou bem!','ARRASOU VIADO!','Isso aí!','Arrasou!']
 const cheer=document.createElement('div');cheer.className='cheer';cheer.textContent=words[(g.score-1+g.i*2)%words.length];screenEl.append(cheer)
 delay=setTimeout(()=>{cheer.remove();if(g.score>=g.goal)finish(true);else draw()},400)
}
function pause(index){
 if(!tick())return
 game.phase='paused';$('board').className='board still'
 if(index===undefined){
 modal('JOGO PAUSADO','<p>'+titles[game.i]+' · '+game.score+' de '+game.goal+' acertos</p>',menuChoices(true)+button('Sair da tentativa e voltar ao mapa','map','secondary'),'resume')
 }else{
 modal('JOGO PAUSADO','<div class="reward"><div class="power">'+power(index)+'</div></div><p>'+effects[index]+'</p><p>Usar este poder agora? Ele só pode ser usado uma vez na aventura.</p>',button('CONFIRMAR','confirm'+index)+button('NÃO VOU USAR AGORA','resume','secondary'),'resume')
 }
}
function available(n){return game&&n>=0&&n<game.i&&!state.used.includes(n)}
function apply(n){
 const g=game;if(!available(n)||g.phase!=='paused')return
 state.used.push(n);save();sound([600,800])
 if(n===0){document.querySelectorAll('[data-id="'+g.answers[g.score]+'"]').forEach(el=>el.classList.add('hint'))}
 if(n===1)g.ms+=10000
 if(n===2)g.goal=target()-2
 if(n===3){g.life+=2;g.max+=2}
 hud();if(g.score>=g.goal)finish(true);else resume()
}
function rewards(i){
 return '<div class="reward"><div class="prize">'+medal(i)+senses[i][1]+'</div><div class="prize"><div class="power">'+power(i)+'</div>'+(state.used.includes(i)?'Já usado':'Poder disponível')+'</div></div>'
}
function finish(won,reason){
 const g=game;g.phase='ended';$('board').className='board still'
 if(!won){
 sound([300,210,125],true)
 modal(reason,'<img class="cry" src="choro.webp" alt="Raquel chorando com o binóculo nas mãos"><p>Você encontrou '+g.score+' de '+g.goal+' pares. Vamos tentar outra vez?</p>',button('TENTAR DE NOVO','start')+button('Voltar ao mapa','map','secondary'),'map');return
 }
 state.done=g.i+1
 if(state.done===5)state.result={run:crypto.randomUUID(),seconds:Math.ceil(g.ms/1000)}
 state.bonus=state.done<5?Math.ceil(g.ms/1000):0
 save()
 if(state.done===5)return win()
 sound([523,659,784,1047])
 prepare(state.done)
 modal('Fase concluída!', '<div class="celebrate">'+jump+timeAward(state.done)+'<p>'+titles[state.done]+' começa com <b>'+clock(totalTime(state.done))+'</b> e '+heartsFor(state.done)+' corações.</p>'+rewards(g.i)+'</div>',button('VOLTAR AO MAPA','map'),'map')
}
function confetti(){
 const colors=['#ff497b','#ffcd26','#02c3a3','#a446ff','#298aff','#fff']
 return '<div class="rain" aria-hidden="true">'+Array.from({length:136},(_,i)=>
  '<i style="left:'+Math.random()*100+'%;background:'+colors[i%6]+';--drift:'+(Math.random()*32-16)+'vw;animation-duration:'+(2.3+Math.random()*2.2)+'s;animation-delay:'+(Math.random()*3.6-.7)+'s"></i>'
 ).join('')+'</div>'
}
const safe=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function scorePanel(){
 const score=state.result
 if(!score)return button('Ver ranking','ranking','pill')
 const title='<strong>'+levels[level]+' · Saldo final · '+clock(score.seconds)+'</strong>'
 if(score.id)return title+'<div>✓ '+safe(score.name)+' entrou no ranking!</div>'+button('Ver ranking','ranking','pill')
 return title+'<form id="entry"><label for="nick">Nome ou apelido</label><div><input id="nick" maxlength="24" autocomplete="nickname" required placeholder="Seu apelido"><button type="submit">Registrar</button></div><small>Seu nome e tempo ficarão visíveis no ranking do jogo.</small><div role="status" id="notice"></div></form>'
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='entry')return
 e.preventDefault()
 const score=state.result,form=e.target,submit=form.querySelector('button'),notice=$('notice')
 if(!score||score.id||submit.disabled)return
 const name=$('nick').value.normalize('NFC').trim().replace(/\s+/gu,' ')
 if(!/^[-\p{L}\p{M}\p{N} ._'’]{1,24}$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)){notice.textContent='Digite um nome com letras ou números, de até 24 caracteres.';return}
 submit.disabled=true;notice.textContent='Salvando…'
 try{
  const res=await fetch('https://bibinoculos.sablepeach512.chatgpt.site/api/ranking?level='+level,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,run:score.run,seconds:score.seconds})})
  if(!res.ok)throw Error()
  const row=await res.json()
  if(state.result!==score)return
  score.id=row.id;score.name=row.nickname;save()
  if(mode==='win'){
   $('result').innerHTML=scorePanel()
   if(!popup.open)ranking()
  }
 }catch{submit.disabled=false;notice.textContent='Não foi possível salvar. Tente novamente.'}
})
let rankingLevel='medio'
async function ranking(page=1,selected=level){
 rankingLevel=selected
 modal('Ranking da Raquel',levelButtons(selected,'tab-')+'<div id="ranking" aria-live="polite">Carregando…</div>',button('FECHAR','close','secondary'),'close')
 const panel=$('ranking')
 try{
  const response=await fetch('https://bibinoculos.sablepeach512.chatgpt.site/api/ranking?level='+selected+'&page='+page,{cache:'no-store'})
  if(!response.ok)throw Error()
  const {rows,total}=await response.json()
  if(!total){panel.textContent='O primeiro lugar está livre! Termine as cinco fases e registre seu tempo.';return}
  const pages=Math.ceil(total/10)
  panel.innerHTML='<small>Quem termina com mais tempo fica na frente.</small><table><thead><tr><th>Posição</th><th>Nome</th><th>Saldo</th></tr></thead><tbody>'+rows.map(row=>'<tr class="'+(state.result?.id===row.id?'mine':'')+'"><td>'+row.place+'º</td><td>'+safe(row.nickname)+'</td><td>'+clock(row.seconds)+'</td></tr>').join('')+'</tbody></table>'+(pages>1?'<div class="row">'+(page>1?button('Anterior','rank-'+(page-1),'pill'):'')+page+' / '+pages+(page<pages?button('Próxima','rank-'+(page+1),'pill'):'')+'</div>':'')
 }catch{panel.innerHTML='Não foi possível carregar o ranking.'+button('Tentar novamente','ranking','pill')}
}

function win(){
 show('win',confetti()+'<nav>'+trophy()+audioButton()+'</nav><h2>Parabéns, você venceu!</h2>'+jump+'<p>Você ganhou a insígnia do Tato e completou os cinco sentidos!</p>'+collection()+'<section id="result">'+scorePanel()+'</section><div class="winLinks">'+button('JOGAR DE NOVO','again')+button('Ver mapa completo','map','pill')+'</div>')
}
function act(a){
 if(popup.open)popup.close()
 if(a.startsWith('level-')){
  if(level!==a.slice(6)){loadLevel(a.slice(6));cover();sound([550])}
  return
 }
 if(a.startsWith('tab-'))return ranking(1,a.slice(4))
 if(a==='ranking')return ranking()
 if(a.startsWith('rank-'))return ranking(Number(a.slice(5)),rankingLevel)
 if(a==='listen'){syncMusic();return}
 if(a==='play'){honk();map();return}
 if(a==='sound'){state.audio=!state.audio;document.querySelector('[data-action="sound"]').outerHTML=audioButton();syncMusic();sound([650]);return}
 if(a==='help')syncMusic()
 if(a==='help')modal('Como jogar','<p>Toque no lugar onde a Raquel está. Em cada rodada, procure a única figura que aparece nas duas lentes e toque nela em qualquer lado.</p><p>Encontre '+target()+' pares antes que o tempo acabe. O tempo que sobrar passa para a próxima fase. Cada erro custa um coração. Você começa com 3 corações. A cada fase vencida, recupera os perdidos e ganha mais um. Se perder todos, tente outra vez!</p><p>Cada fase vale uma insígnia dos sentidos. Nas quatro primeiras, você também ganha um poder para usar uma vez em uma fase seguinte.</p>',button('ENTENDI','close'),'close')
 if(a==='home')cover()
 if(a==='map')map()
 if(a==='mission')mission()
 if(a==='start')start()
 if(a==='pause')pause()
 if(a==='resume')resume()
 if(a.startsWith('use')&&available(+a.slice(3)))pause(+a.slice(3))
 if(a.startsWith('confirm'))apply(+a.slice(7))
 if(a.startsWith('badge')){const i=+a.slice(5);if(i===4)return win();modal(titles[i],'<p>Missão concluída!</p>'+rewards(i)+'<p>'+effects[i]+'</p>',button('VOLTAR','close'),'close')}
 if(a==='win')win()
 if(a==='again'){const back=game?.phase==='paused'?'resume':'close';modal('Nova aventura?','<p>O mapa vai recomeçar no Sítio da Raquel, sem as insígnias e os poderes desta aventura.</p>',button('RECOMEÇAR','reset')+button('Cancelar',back,'secondary'),back)}
 if(a==='reset'){state.done=0;state.result=null;state.bonus=0;state.used=[];save();map()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled){syncMusic();return}
 if(!b.dataset.action&&b.dataset.id===undefined)return
 if(b.dataset.id!==undefined)choose(b);else if(b.dataset.action)act(b.dataset.action)
})
document.addEventListener('visibilitychange',()=>{syncMusic();if(document.hidden&&game?.phase==='running')pause()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.open&&game?.phase==='running')pause()})
setInterval(tick,50)
cover()
