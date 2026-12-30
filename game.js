'use strict'
const $=id=>document.getElementById(id), screenEl=$('screen'), popup=$('popup')
const titles=['Casa da vovó Leni','Sesc Arsenal','Orla do Porto','Feirinha do Coophema','Shopping']
// Os mesmos desenhos aparecem no mapa e na apresentação da missão.
const landmarks=[
 // Casa com telhado de telha, chaminé e coração
 `<rect x="67" y="17" width="14" height="31" rx="3" fill="#c36152"/>
 <path fill="#ffe3a0" d="M16 43 50 15 84 43V87H16Z"/>
 <path fill="#ff6557" d="M5 43 46 8Q50 5 54 8L95 43 88 52 50 22 12 52Z"/>
 <path fill="#16bdb3" d="M26 87V62a11 11 0 0 1 22 0v25Z"/>
 <circle cx="41" cy="71" r="2.7" fill="#fff099" stroke="none"/>
 <rect x="57" y="51" width="19" height="19" rx="3" fill="#73ddff"/>
 <path d="M66.5 52v17M58 61h17" stroke-width="2.5"/>
 <path fill="#f33c63" stroke="none" d="M50 47C27 34 46 28 50 36 55 28 73 34 50 47"/>
 <path fill="#77cd54" d="M10 88Q4 75 16 76 20 65 29 78V88ZM58 88Q52 75 66 77 75 65 80 76 93 74 90 88Z"/>`,
 // Fachada amarela com frontão e arcos do Sesc Arsenal
 `<path fill="#f6ae21" d="M5 39H95V82H5Z"/>
 <path fill="#fff3ce" d="M3 34H97V43H3ZM2 82H98V89H2Z"/>
 <path fill="#ffc539" d="M28 33H72V82H28Z"/>
 <path fill="#fff1bd" d="M21 36 50 11 79 36Z"/>
 <circle cx="50" cy="26" r="4" fill="#357ea5" stroke-width="2.5"/>
 <path fill="#216986" d="M39 81V59a11 11 0 0 1 22 0v22ZM12 72V57a5 5 0 0 1 10 0v15ZM78 72V57a5 5 0 0 1 10 0v15Z"/>
 <path d="M50 60V80M40 60H60" stroke-width="2.5"/>
 <path stroke="#fff2d0" d="M32 41V78M68 41V78"/>`,
 // Barco na orla ao pôr do sol
 `<circle fill="#ffbc24" cx="75" cy="26" r="15"/>
 <path d="M46 8V66" stroke-width="5"/>
 <path fill="#ff605c" d="M39 14 8 56H39Z"/>
 <path fill="#fff9da" d="M53 21 80 56H53Z"/>
 <path fill="#15b9c4" d="M64 38 76 53H64Z" stroke="none"/>
 <path fill="#ac5545" d="M5 64H95L79 82H21Z"/>
 <path d="M17 70H81" stroke="#ffc458" stroke-width="4"/>
 <path fill="#37c9f6" d="M4 81Q15 91 27 79 39 91 50 79 62 91 73 79 85 91 96 81Q92 95 74 91 60 97 50 91 35 97 26 91 9 95 4 81Z"/>`,
 // Barraca de frutas
 `<path fill="#f7aa58" d="M13 32H21V78H13ZM79 32H87V78H79Z"/>
 <path fill="#ff5465" d="M4 33 18 11H82L96 33V38Q87 54 77 38 68 54 59 38 50 54 41 38 32 54 23 38 13 54 4 38Z"/>
 <path fill="#fff5d8" stroke-width="2.5" d="M23 38 31 12H44L41 38Q32 54 23 38ZM59 38 56 12H69L77 38Q68 54 59 38Z"/>
 <path d="M6 33H94" stroke-width="2.5"/>
 <circle cx="32" cy="61" r="10" fill="#ef4562"/><circle cx="50" cy="58" r="11" fill="#92d434"/><circle cx="68" cy="61" r="10" fill="#ff9b13"/>
 <rect x="14" y="70" width="72" height="20" rx="3" fill="#02b4a7"/>
 <rect x="8" y="65" width="84" height="9" rx="3" fill="#ffcb54"/>
 <path d="M27 81H73" stroke="#8cf4ce"/>`,
 // Sacolas de compras
 `<path fill="none" stroke-width="6" d="M20 39V23a14 14 0 0 1 28 0v16"/>
 <path fill="#9859ed" d="M11 30H61L68 84H5Z"/>
 <path d="M20 37V31M48 37V31" stroke-width="5"/>
 <path fill="#fff3aa" stroke="none" d="m29 44 4 9 10 2-8 7 2 10-8-5-9 5 2-10-8-7 11-2Z"/>
 <g transform="rotate(8 69 68)"><path fill="none" stroke-width="6" d="M56 54V42a12 12 0 0 1 24 0v12"/>
 <path fill="#ff527d" d="M47 48H88L94 90H41Z"/>
 <path d="M56 56Q68 78 80 56" fill="none" stroke="#fff8e6" stroke-width="5"/></g>`
].map(body=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="#482944" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'))
const landmark=(i,cls='')=>'<img class="'+cls+'" src="'+landmarks[i]+'" alt="'+titles[i]+'"'+(i>=state.done?' style="filter:brightness(0)"':'')+'>'
const levels={facil:'Fácil',medio:'Médio',dificil:'Difícil'}
const storagePrefix='bibinoculos.'
const store=()=>window.devStorage||window.localStorage
const progress=createProgress(storagePrefix,store)
const options={music:true,effects:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
 const saved=JSON.parse(store().getItem(storagePrefix+'options'))
 for(const key of Object.keys(options))if(typeof saved?.[key]==='boolean')options[key]=saved[key]
}catch{}
document.documentElement.classList.toggle('reduce',options.reduce)
let inactive=false,interruptPending=false
function motion(html){
 return options.reduce?html.replace(/src="(?:bibi-loop|pulo|choro)\.webp"/g,'src="bibi.svg"'):html
}
// Descarta apelidos livres da simulação anterior apenas no ambiente DEV.
if(storagePrefix==='bibinoculos' + '.dev.'){
 try {for(const id of RankingDev.levels) localStorage.removeItem(storagePrefix+'ranking.'+id)} catch {}
}
let level=progress.current(levels)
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
const senses=['Visão','Audição','Olfato','Paladar','Tato']
const badges=['Presília','Viola de cocho','Sorvete','Pastel','Boneca']
const badgeArt=[
 `<g transform="rotate(-36 50 50)">
 <path d="M22 31Q49 29 91 43Q102 51 91 60Q49 73 22 71C-4 70-4 32 22 31Z" fill="#fc4882"/>
 <path d="M23 42L83 51 23 60Q9 51 23 42Z" fill="#fff2be"/>
 <path d="M22 51H68" stroke="#842450"/>
 <path d="M31 33C14 6-3 30 15 42C-2 58 28 67 30 48C47 68 63 41 44 37C56 17 34 12 31 33Z" fill="#b186ff"/>
 <circle cx="30" cy="39" r="10" fill="#fff36c"/></g>`,
 `<g transform="rotate(39 50 50)">
 <path d="M40 3H60V33Q76 35 72 53C67 60 82 64 79 81C75 105 25 105 21 81C18 64 33 60 28 53Q24 35 40 33Z" fill="#d17734"/>
 <path d="M42 34H58Q72 39 67 53C63 65 80 66 72 83C66 95 34 95 28 83C20 66 37 65 33 53Q28 39 42 34Z" stroke="none" fill="#ffbf60"/>
 <path d="M40 8H33M40 17H33M60 6H67M60 14H67M60 22H67M39 78H61M41 25H59M41 32H59" stroke-width="5"/>
 <path d="M44 8V78M47 13V78M50 6V78M53 13V78M56 8V78" stroke="#77391c" stroke-width="1.6"/></g>`,
 `<path d="M24 46 50 97 76 46Z" fill="#e3933b"/>
 <path d="M37 55 59 75M63 55 42 75" stroke="#ffdb94"/>
 <path d="M19 42C17 7 83 7 81 42C98 51 79 70 69 56Q62 54 61 65C58 78 43 75 44 62Q44 54 35 58C15 68 5 48 19 42Z" fill="#ff82b0"/>
 <path d="M30 37Q35 26 45 26" stroke="#ffe6ea" stroke-width="7"/>
 <circle cx="53" cy="15" r="11" fill="#e7264b"/><path d="M54 9Q57 1 67 2" stroke="#2e8057"/>
 <path d="M56 34l6 4M39 46l5-4M70 46l4-4" stroke="#91356d"/>`,
 `<g transform="rotate(-34 50 50)">
 <rect x="5" y="18" width="90" height="64" rx="7" fill="#ffb32e"/>
 <rect x="11" y="24" width="78" height="52" rx="5" fill="none" stroke="#ae5123" stroke-dasharray="2 7" stroke-linecap="butt" stroke-width="6"/>
 <rect x="17" y="30" width="66" height="40" rx="13" fill="#ffdf67" stroke="none"/>
 <path d="M25 45Q26 37 37 37H57" stroke="#fff7c4" stroke-width="6" fill="none"/>
 <path d="M36 56h2M62 47h2M54 61h2M72 55h2" stroke="#e79234" stroke-width="6"/></g>`,
 `<path d="M36 76 30 94M64 76 70 94M37 53 14 68M63 53 86 68" stroke-width="15"/>
 <path d="M36 76 31 89M64 76 69 89M37 53 14 68M63 53 86 68" stroke="#ffbb82" stroke-width="8"/>
 <path d="M37 48 21 80Q50 92 79 80L63 48Z" fill="#f34580"/>
 <path d="M33 74Q50 80 67 74" stroke="#ffe7ef" fill="none"/>
 <circle cx="14" cy="26" r="12" fill="#733822"/><circle cx="86" cy="26" r="12" fill="#733822"/>
 <ellipse cx="50" cy="31" rx="30" ry="27" fill="#ffc692"/>
 <path d="M20 30C14-4 86-7 80 31Q58 26 48 14Q38 26 20 30Z" fill="#743721"/>
 <path d="M38 34v3M62 34v3" stroke-width="7"/><path d="M45 45Q50 50 55 45" fill="none" stroke-width="3"/>
 <path d="M70 9Q90-6 83 18L68 13Q54 27 56 4Z" fill="#4fded5" stroke-width="3"/>`
].map(body=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="#522639" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'))
const medal=i=>'<span class="medal '+(i>=state.done?'empty':'')+'" title="'+badges[i]+' · '+senses[i]+'"><img src="'+badgeArt[i]+'" alt="'+badges[i]+'"></span>'
const collection=()=>'<div class="collection" role="group" aria-labelledby="gift-title"><h3 id="gift-title">Presentes que Raquel já ganhou</h3>'+badges.map((name,i)=>'<div class="sense">'+medal(i)+'<span>'+name+'</span></div>').join('')+'</div>'
const power=i=>img(asset[symbols[i]])+powers[i]
let state,mode='',game,cancelAction,delay
function loadLevel(id){
 if(!Object.hasOwn(levels,id))return
 level=id
 state=progress.load(id)
}
loadLevel(level)
function save(){return progress.save(level,state)}
const {sound,syncMusic,unlockMusic,honk}=createGameAudio({
 enabled:()=>options.music&&!inactive,effects:()=>options.effects&&!inactive,screen:()=>mode,document,window
})
document.addEventListener('pointerdown',unlockMusic,true)
document.addEventListener('touchend',unlockMusic,{capture:true,passive:true})
document.addEventListener('keydown',unlockMusic,true)
function audioButton(){return button(icon(options.music||options.effects?'on':'off'),'sound','round','Som e movimento')}
function settings(){
 const controls=[['music','Música'],['effects','Efeitos sonoros'],['reduce','Reduzir movimento']]
 modal('Som e movimento','<div class="settings">'+controls.map(([k,label])=>
 '<label>'+label+'<input type="checkbox" data-option="'+k+'" '+(options[k]?'checked':'')+'></label>').join('')+'</div>',
 button('PRONTO',game?.phase==='paused'?'resume':'close'),game?.phase==='paused'?'resume':'close')
}
popup.addEventListener('change',e=>{
 const name=e.target.dataset.option
 if(!Object.hasOwn(options,name))return
 options[name]=e.target.checked
 try{store().setItem(storagePrefix+'options',JSON.stringify(options))}catch{}
 document.documentElement.classList.toggle('reduce',options.reduce)
 const hero=document.querySelector('.cover .bibi,.win .jump')
 if(hero)hero.src=options.reduce?'bibi.svg':mode==='win'?'pulo.webp':'bibi-loop.webp'
 const ctrl=document.querySelector('[data-action="sound"]')
 if(ctrl)ctrl.outerHTML=audioButton()
 syncMusic()
 if(name==='effects'&&options.effects)sound([550])
})
const trophy=()=>button(img(asset[11])+'<span>Ranking</span>','ranking','pill trophy','Ranking')
const nav=()=>'<button hidden class="listen pill" data-action="listen">♫ Ouvir música</button><nav>'+trophy()+audioButton()+button('?','help','round','Como jogar')+'</nav>'
function show(type,html){
 clearTimeout(delay);game=null;mode=type;screenEl.className=type;screenEl.innerHTML=motion(html);window.scrollTo(0,0);syncMusic()
}
function modal(title,body,buttons,cancel=''){
 cancelAction=cancel;popup.innerHTML='<h2 id="heading">'+title+'</h2>'+motion(body)+buttons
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
 return '<button style="--x:'+(10+20*i)+'%;--y:'+(i%2?34:72)+'%;--mx:'+(i%2?73:27)+'%;--my:'+(14+i*18)+'%;--side:'+(i%2?5:95)+'%" class="stop '+(here?'current':done?'done':'')+'" '+(here?'data-action="mission"':done?'data-action="badge'+i+'"':'disabled')+' aria-label="'+title+(here?', jogar':done?', concluída':', bloqueada')+'">'+(here?bibi('marker'):'')+'<div class="pin">'+landmark(i)+'<i>'+(done?'✓':i+1)+'</i></div><span>'+title+'</span></button>'
 }).join('')
 show('map',button(icon('home')+' Menu','home','pill home','Menu')+nav()+'<h2>Mapa da Raquel<small>'+levels[level]+'</small></h2><div class="route">'+trail('M10 72 C19 72 20 34 30 34 S40 72 50 72 S60 34 70 34 S80 72 90 72')+trail('M27 14 C90 14 90 32 73 32 S8 35 27 50 S93 55 73 68 S7 69 27 86','mobile')+stops+'</div>'+collection()+(state.done===5?button('Ver vitória','win'):''))
}
const totalTime=i=>baseTime(i)+state.bonus
const jump='<img class="jump" src="pulo.webp" alt="Raquel pulando de alegria com o binóculo nas mãos">'
function timeAward(i){
 if(!state.bonus)return ''
 return '<div class="timeAward"><strong>+'+state.bonus+(state.bonus===1?' segundo extra':' segundos extras')+'</strong><span>'+clock(baseTime(i))+' + '+clock(state.bonus)+' = '+clock(totalTime(i))+'</span></div>'
}
const clues=[
 'Que detalhes você vê nos objetos da casa da vovó?',
 'Imagine os sons do palco e do pátio do Sesc.',
 'Imagine os cheiros do rio, das plantas e das barracas da orla.',
 'Que sabores você provaria na feirinha?',
 'O que parece macio, áspero ou liso nas lojas?'
]
function mission(){
 const i=state.done
 if(i>=5)return win()
 modal(titles[i],landmark(i,'big')+'<p>'+levels[level]+' · Fase '+(i+1)+' de 5</p><p><b>'+senses[i]+'</b> · '+clues[i]+'</p>'+timeAward(i)+'<p>Encontre '+target()+' pares em '+clock(totalTime(i))+'. Toque na figura em comum em qualquer uma das lentes. Você tem '+heartsFor(i)+' corações.</p>',button('COMEÇAR','start')+button('Voltar ao mapa','map','secondary'),'map')
}
function start(){
 interruptPending=false
 const i=state.done
 if(i>=5)return win()
 show('game','<div class="bar"><div class="row">'+button(icon('pause'),'pause','round','Pausar')+'<h2>'+titles[i]+'</h2></div><div class="row">'+audioButton()+'<div class="hearts pill" id="hearts"></div></div></div><div class="stats pill">'+img(asset[10])+'<span id="time"></span><b></b>'+img(asset[12])+'<span id="score"></span></div><div class="board" id="board"></div><div class="actions" id="powers"></div>')
 const pool=groups[i].map((_,j)=>j)
 screenEl.className='game '+level
 if(level==='dificil')$('board').style.setProperty('--spin-duration',spinSeconds[i]+'s')
 game={i,pool,answers:shuffle(pool.slice()).slice(0,target()),score:0,goal:target(),last:[-1,-1],life:heartsFor(i),max:heartsFor(i),rounds:[],powers:[],ms:totalTime(i)*1000,phase:'ready',block:0}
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
 const cards=pair(g)
 g.rounds.push({cards,taps:[]})
 const board=$('board'), lenses=cards.map((a,k)=>{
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
 if(document.hidden||inactive||interruptPending){interruptPending=false;pause()}
}
function tick(){
 const g=game;if(!g||g.phase!=='running')return false
 g.ms=Math.min(g.ms,Math.max(0,g.end-performance.now()))
 const s=Math.ceil(g.ms/1000)
 $('time').textContent=clock(s)
 $('time').className=s<=5?'danger':''
 if(!g.ms){finish(false,'O tempo acabou!');return false}
 return true
}
function choose(el){
 if(!tick()||performance.now()<game.block)return
 const g=game
 g.rounds.at(-1).taps.push(+el.dataset.id)
 if(+el.dataset.id!==g.answers[g.score]){
 sound([210,115],true);g.life--;hud();el.classList.add('bad');g.block=performance.now()+265
 setTimeout(()=>el.classList.remove('bad'),265)
 if(!g.life)finish(false,'Acabaram os corações!')
 return
 }
 g.phase='feedback';sound([660,880,1100])
 document.querySelectorAll('[data-id="'+g.answers[g.score]+'"]').forEach(b=>b.classList.add('good'))
 g.score++;hud()
 const words=['Muito bem!','Lacrou!','Incrível!','Achou!','Boa!','Que olhar atento!','Mandou bem!','Sensacional!','Isso aí!','Arrasou!']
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
 g.powers.push(n);state.used.push(n);save();sound([600,800])
 if(n===0){document.querySelectorAll('[data-id="'+g.answers[g.score]+'"]').forEach(el=>el.classList.add('hint'))}
 if(n===1)g.ms+=10000
 if(n===2)g.goal=target()-2
 if(n===3){g.life+=2;g.max+=2}
 hud();if(g.score>=g.goal)finish(true);else resume()
}
function rewards(i){
 return '<div class="reward"><div class="prize">'+medal(i)+badges[i]+'</div><div class="prize"><div class="power">'+power(i)+'</div>'+(state.used.includes(i)?'Já usado':'Poder disponível')+'</div></div>'
}
function finish(won,reason){
 const g=game;g.phase='ended';$('board').className='board still'
 if(!won){
 sound([300,210,125],true)
 modal(reason,'<img class="cry" src="choro.webp" alt="Raquel chorando com o binóculo nas mãos"><p>Você encontrou '+g.score+' de '+g.goal+' pares. Vamos tentar outra vez?</p>',button('TENTAR DE NOVO','start')+button('Voltar ao mapa','map','secondary'),'map');return
 }
 if(!g.i)state.stages=[]
 if(state.stages?.length===g.i){
  state.stages.push({rounds:g.rounds.slice(0,g.score),powers:g.powers,left:Math.ceil(g.ms)})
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
 if(options.reduce)return ''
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
 if(score.id)return title+'<div>✓ Partida registrada!</div>'+button('Ver ranking','ranking','pill')
 if(state.stages?.length!==5)return title+'<small>Para entrar no ranking de testes, inicie uma nova aventura nesta versão.</small>'
 const options=RankingDev.names.map(n=>'<option>'+n+'</option>').join('')
 return title+'<form id="entry"><label for="nick">Escolha seu apelido</label><div><select id="nick" required><option value="">Apelido</option>'+options+'</select><button type="submit">Registrar</button></div><small>Opcional. '+RankingDev.notice+'</small><div role="status" id="notice"></div></form>'
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='entry')return
 e.preventDefault()
 const score=state.result,form=e.target,submit=form.querySelector('button'),notice=$('notice')
 if(!score||score.id||submit.disabled)return
 const name=$('nick').value
 if(!RankingDev.names.includes(name))return
 submit.disabled=true;notice.textContent='Salvando…'
 try{
  const res=await RankingDev.request(level,1,{name,run:score.run,seconds:score.seconds,stages:state.stages})
  if(!res.ok){
   submit.disabled=false
   notice.textContent=({400:'Partida não validada. Comece uma nova aventura.',409:'Esta partida já foi registrada.',429:'Aguarde um minuto para tentar novamente.'})[res.status]||'Falha ao salvar. Tente novamente.'
   return
  }
  const row=await res.json()
  if(state.result!==score)return
  score.id=row.id;state.stages=[];save()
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
  const response=await RankingDev.request(selected,page)
  if(!response.ok)throw Error()
  const {rows,total}=await response.json()
  if(!total){panel.textContent='O primeiro lugar está livre! Termine as cinco fases e registre seu tempo.';return}
  const pages=Math.ceil(total/10)
  panel.innerHTML='<small>Quem termina com mais tempo fica na frente.</small><table><thead><tr><th>Posição</th><th>Nome</th><th>Saldo</th></tr></thead><tbody>'+rows.map(row=>'<tr class="'+(state.result?.id===row.id?'mine':'')+'"><td>'+row.place+'º</td><td>'+safe(row.nickname)+'</td><td>'+clock(row.seconds)+'</td></tr>').join('')+'</tbody></table>'+(pages>1?'<div class="row">'+(page>1?button('Anterior','rank-'+(page-1),'pill'):'')+page+' / '+pages+(page<pages?button('Próxima','rank-'+(page+1),'pill'):'')+'</div>':'')
 }catch{panel.innerHTML='O ranking está indisponível. Você pode continuar jogando.<br>'+button('Tentar novamente','rank-'+page,'pill')}
}

function win(){
 show('win',confetti()+'<nav>'+trophy()+audioButton()+'</nav><h2>Parabéns, você venceu!</h2>'+jump+'<p>Você ganhou a insígnia Boneca e completou os cinco sentidos!</p>'+collection()+'<section id="result">'+scorePanel()+'</section><div class="winLinks">'+button('JOGAR DE NOVO','again')+button('Ver mapa completo','map','pill')+'</div>')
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
 if(a==='sound'){
  if(game?.phase==='feedback')return
  if(game?.phase==='running'){pause();if(game.phase!=='paused')return}
  settings();return
 }
 if(a==='help')syncMusic()
 if(a==='help')modal('Como jogar','<p>Toque no lugar onde a Raquel está. Em cada rodada, procure a única figura que aparece nas duas lentes e toque nela em qualquer lado.</p><p>Encontre '+target()+' pares antes que o tempo acabe. O tempo que sobrar passa para a próxima fase. Cada erro custa um coração. Você começa com 3 corações. A cada fase vencida, recupera os perdidos e ganha mais um. Se perder todos, tente outra vez!</p><p>Cada fase vale uma insígnia dos sentidos. Nas quatro primeiras, você também ganha um poder para usar uma vez em uma fase seguinte.</p><p><a href="suporte.html">Suporte e privacidade</a></p>',button('ENTENDI','close'),'close')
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
 if(a==='again'){const back=game?.phase==='paused'?'resume':'close';modal('Nova aventura?','<p>O mapa vai recomeçar na '+titles[0]+', sem as insígnias e os poderes desta aventura.</p>',button('RECOMEÇAR','reset')+button('Cancelar',back,'secondary'),back)}
 if(a==='reset'){state.done=0;state.stages=[];state.result=null;state.bonus=0;state.used=[];save();map()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled){syncMusic();return}
 if(!b.dataset.action&&b.dataset.id===undefined)return
 if(b.dataset.id!==undefined)choose(b);else if(b.dataset.action)act(b.dataset.action)
})
function interrupt(){
 if(game?.phase==='running')pause()
 else if(game?.phase==='feedback')interruptPending=true
}
function activity(active){
 inactive=!active
 if(inactive)interrupt()
 syncMusic()
}
document.addEventListener('visibilitychange',()=>activity(!document.hidden))
window.addEventListener('pagehide',()=>activity(false))
window.addEventListener('pageshow',()=>activity(!document.hidden))
window.addEventListener('blur',interrupt)
matchMedia('(orientation: portrait)').addEventListener('change',interrupt)
if(window.capacitorApp){
 const app=window.capacitorApp.App
 app.addListener('appStateChange',e=>activity(e.isActive))
 app.addListener('backButton',()=>{
  if(popup.open){if(cancelAction)act(cancelAction);return}
  if(mode==='game')interrupt()
  else if(mode==='map'||mode==='win')cover()
  else app.minimizeApp()
 })
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.open&&game?.phase==='running')pause()})
setInterval(tick,50)
cover()
