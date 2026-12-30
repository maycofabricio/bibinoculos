'use strict'

function createGameAudio({ enabled, effects=enabled, screen, document, window }) {
  let ctx
  const { Audio, AudioContext } = window
  function sound(notes,fail=false){
   if(!effects()||document.hidden||!window.AudioContext)return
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
   for(const [name,file] of Object.entries({map:'mapa',horn:'bibi',win:'vitoria'})){
    const track=tracks[name]=new Audio(file+'.mp3')
    track.preload=name==='map'?'auto':'metadata'
    track.loop=name==='map'
    track.autoplay=name==='map'&&enabled()&&!document.hidden
    track.volume=name==='horn'?.7:.46
   }
  }
  function musicMode(){return screen()==='cover'?'map':screen()}
  function syncMusic(){
   const active=enabled()&&!document.hidden?tracks[musicMode()]:null
   for(const [name,track] of Object.entries(tracks)){
    if(name==='horn'&&effects()&&!document.hidden)continue
    if(track!==active){track.autoplay=false;track.pause();if(name!==musicMode())track.currentTime=0}
   }
   const retry=document.querySelector('[data-action="listen"]')
   if(retry)retry.hidden=true
   if(active&&active.paused&&!active.ended){
    active.play().catch(err=>{
     if(screen()==='win'&&active===tracks.win&&err.name==='NotAllowedError')sound([523,659,784,1047,784,1047,1319,1568])
     if(err.name==='NotAllowedError'&&active===tracks[musicMode()]&&enabled()&&retry)retry.hidden=false
    })
   }
  }
  function unlockMusic(e){
   if(!enabled()||!tracks[musicMode()]?.paused||e.target?.closest?.('[data-action="sound"]'))return
   syncMusic()
  }
  function honk(){
   if(!effects()||document.hidden||!tracks.horn)return
   tracks.horn.currentTime=0
   tracks.horn.play().catch(()=>sound([494,622]))
  }
  return { sound, syncMusic, unlockMusic, honk }
}
if (typeof module !== 'undefined') module.exports = { createGameAudio }
