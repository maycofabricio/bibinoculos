const test = require('node:test')
const assert = require('node:assert/strict')
const {createProgress} = require('./progresso.js')
const {createGameAudio} = require('./audio.js')

test('Restaura v1 e separa ambientes e níveis', () => {
  const data = new Map([['bibinoculos.v1', '{"done":2,"used":[0],"bonus":17}']])
  const store = () => ({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
  const app = prefix => createProgress(prefix, store)
  const main = app('bibinoculos.')
  assert.equal(main.load('medio').bonus,17)
  const dev = app('bibinoculos.dev.')
  assert.equal(dev.load('medio').done,0)
  dev.save('facil',{done:3,used:[1],bonus:21,audio:true})
  assert.equal(app('bibinoculos.dev.').load('facil').bonus,21)
  assert.equal(app('bibinoculos.hml.').load('facil').bonus,0)
  assert.equal(app('bibinoculos.').load('medio').bonus,17)
})

test('Armazenamento bloqueado ou inválido mantém sessão utilizável', () => {
  for(const store of [()=>{throw Error()},()=>({getItem:()=>'{',setItem:()=>{throw Error()}})]){
    const progress = createProgress('test.',store)
    const state = progress.load('medio')
    assert.equal(state.done,0)
    state.done=1
    assert.equal(progress.save('medio',state),false)
    assert.equal(progress.load('medio').done,1)
  }
})

test('Áudio contínuo na capa e no mapa, pausa em segundo plano e respeita mudo', () => {
  const files = {}
  class Audio {
    constructor(file){files[file]=this;this.paused=true;this.currentTime=0}
    async play(){this.paused=false}
    pause(){this.paused=true}
  }
  let mode='cover', enabled=true
  const document={hidden:false,querySelector:()=>null}
  const audio=createGameAudio({screen:()=>mode,enabled:()=>enabled,window:{Audio},document})
  audio.syncMusic()
  const map=files['mapa.mp3']
  assert.equal(map.paused,false)
  map.currentTime=8
  mode='map'
  audio.syncMusic()
  assert.equal(map.currentTime,8)
  document.hidden=true
  audio.syncMusic()
  assert.equal(map.paused,true)
  document.hidden=false
  audio.syncMusic()
  assert.equal(map.currentTime,8)
  mode='game'
  audio.syncMusic()
  assert.equal(map.paused,true)
  mode='win'
  audio.syncMusic()
  assert.equal(files['vitoria.mp3'].paused,false)
  enabled=false
  audio.syncMusic()
  assert.equal(files['vitoria.mp3'].paused,true)
})
