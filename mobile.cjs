// Gera projetos nativos descartáveis a partir do mesmo cliente usado no DEV.
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const {execFileSync}=require('node:child_process')
process.env.CAPACITOR_TELEMETRY_DISABLED='1'
const platforms=process.argv.slice(2)
if(!platforms.length || platforms.some(x=>!['android','ios'].includes(x)))
  throw Error('Use npm run mobile -- android ou npm run mobile -- ios')
const cap=(...args)=>execFileSync(process.execPath,['node_modules/@capacitor/cli/bin/capacitor',...args],{stdio:'inherit'})
const files=['metricas.js','suporte.html','apoio.css','game.css','game.js','audio.js','lentes.js','progresso.js','ranking-dev.js','groups.js',
 'bibi.svg','meadow.svg','face.svg','bibi-loop.webp','choro.webp','pulo.webp','font.ttf',
 'bibi.mp3','mapa.mp3','vitoria.mp3','LICENSE','OFL.txt',...Array.from({length:6},(_,i)=>'figuras-'+(i+1)+'.js')]
const read=f=>fs.readFileSync(f,'utf8')
const write=fs.writeFileSync
const dir=fs.mkdtempSync('.bundle-')
for(const f of files)fs.copyFileSync(f,dir+'/'+f)
const scripts=['core/dist/capacitor.js','app/dist/plugin.js','preferences/dist/plugin.js']
write(dir+'/bridge.js',scripts.map(f=>read('node_modules/@capacitor/'+f)).join('\n;\n'))
write(dir+'/index.html',read('index.html').replace('<script ', '<script src="bridge.js"></script><script '))
const bootstrap=`(async function(){
 let local
 try{local=window.localStorage}catch{}
 if(window.Capacitor?.isNativePlatform()){
   window.devStorage=await nativeStorage(capacitorPreferences.Preferences,local,'bibinoculos.dev.')
 }
`
write(dir+'/game.js',bootstrap+read('game.js').replace("'bibinoculos.'","'bibinoculos.dev.'").replace('Ranking da Raquel','Ranking local · DEV')+'\n})()')
fs.mkdirSync('www',{recursive:true})
for(const file of fs.readdirSync('www'))if(!fs.existsSync(dir+'/'+file))throw Error('Arquivo extra em www: '+file)
for(const file of fs.readdirSync(dir))fs.renameSync(dir+'/'+file,'www/'+file)
fs.rmdirSync(dir)
async function brand(os){
 const root=os==='ios'?'ios/App/App/Assets.xcassets':'android/app/src/main/res'
 const color='#9fe3fd'
 for(const file of fs.readdirSync(root,{recursive:true})){
  if(!/(^|\/)(ic_launcher\w*|AppIcon[^/]*|splash[^/]*)\.png$/.test(file))continue
  const target=path.join(root,file)
  const {width,height}=await sharp(target).metadata()
  const splash=file.includes('splash'),adaptive=file.includes('foreground')
  const size=Math.round(Math.min(width,height)*(splash?.34:adaptive?.60:.92))
  const mascot=await sharp('bibi.svg',{density:260}).resize(size,size,{fit:'inside'}).png().toBuffer()
  await sharp({create:{width,height,channels:4,background:adaptive?'transparent':color}})
    .composite([{input:mascot,gravity:'center'}]).png().toFile(target)
  if(!adaptive){
   const opaque=await sharp(target).removeAlpha().png().toBuffer()
   write(target,opaque)
  }
 }
 if(os==='android'){
  const manifest='android/app/src/main/AndroidManifest.xml'
  write(manifest,read(manifest).replace('android:allowBackup="true"','android:allowBackup="false"'))
  const f=root+'/values/ic_launcher_background.xml'
  write(f,read(f).replace('#FFFFFF',color))
 }else{
  const f='ios/App/App.xcodeproj/project.pbxproj'
  const pbx=read(f)
  if(!pbx.includes('PrivacyInfo.xcprivacy')){
   const copy=pbx.split('\n').flatMap(line=>line.includes('Assets.xcassets')?[line,line.replaceAll('504EC30','DF03AB0').replaceAll('Assets.xcassets','PrivacyInfo.xcprivacy').replace('folder.assetcatalog','text.xml')]:[line]).join('\n')
   if(!copy.includes('PrivacyInfo.xcprivacy in Resources'))throw Error('Revisar manifesto iOS')
   write(f,copy)
  }
  write('ios/App/App/PrivacyInfo.xcprivacy',`<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>NSPrivacyTracking</key><false/>
<key>NSPrivacyAccessedAPITypes</key><array><dict>
<key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryUserDefaults</string>
<key>NSPrivacyAccessedAPITypeReasons</key><array><string>CA92.1</string></array>
</dict></array></dict></plist>`)
 }
}
async function build(){
 for(const os of platforms){
  if(!fs.existsSync(os))cap('add',os,...(os==='ios'?['--packagemanager','SPM']:[]))
  else cap('sync',os)
  await brand(os)
  const assets=os==='android'?'android/app/src/main/assets/public':'ios/App/App/public'
  for(const f of fs.readdirSync('www')){
   if(!fs.readFileSync(assets+'/'+f).equals(fs.readFileSync('www/'+f)))throw Error(f)
  }
  console.log(os,'• recursos offline conferidos')
 }
}
build().catch(e=>{console.error(e);process.exitCode=1})
