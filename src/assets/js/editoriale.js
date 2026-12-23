import { applicaLingua, avviaLingua } from './lingua.js'
import { avviaAnalisi } from './analisi.js'
import { avviaPulsar } from './pulsar.js'
import { avviaAnteprime } from './anteprime.js'
import { avviaMappa } from './mappa.js'

const root = document.documentElement
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const entries = all('.entry')
const topics = all('[data-topic]')
const sourceSelect = $('#source')
const tr = (it,en) => root.lang === 'it' ? it : en
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/\bi\.a\.|\ba\.i\.|\bai\b/g,'ia')
  .replace(/[^a-z0-9]+/g,' ').trim()
let topic = ''

function indexText(el) {
  const alt = [...el.querySelectorAll('[data-en]')].map(n=>n.dataset.it+' '+n.dataset.en).join(' ')
  return normalize(el.textContent+' '+alt)
}
const index = entries.map(el=>{
  const labels = topics.filter(b=>el.dataset.topics.split(' ').includes(b.dataset.topic))
    .map(b=>b.querySelector('[data-en]'))
  return {el, text:indexText(el)+' '+labels.map(n=>normalize(n.dataset.it+' '+n.dataset.en)).join(' ')}
})
const thesis = {el:$('#sec-tesi'), text:indexText($('.paper'))+' tesi thesis'}
const includes = (text,q) => normalize(q).split(' ').every(word=>
  word==='ia' ? /\bia\b|intelligenza artificiale|artificial intelligence/.test(text) : text.includes(word))

function filter(){
  document.dispatchEvent(new CustomEvent('nzq:filtri'))
  const source = sourceSelect.value
  let count = 0
  for(const {el,text} of index){
    el.hidden = (topic && !el.dataset.topics.split(' ').includes(topic)) ||
      (source && el.dataset.source!==source) ||
      !includes(text,$('#query').value)
    if(!el.hidden) count++
  }
  for(const b of topics) b.setAttribute('aria-pressed', b.dataset.topic===topic)
  $('#count').textContent = count+' '+(count===1 ? tr('articolo','article') : tr('articoli','articles'))
  $('.empty').hidden = count!==0
  $('#reset').hidden = !topic && !source && !$('#query').value
}
function reset(){
  $('#query').value = sourceSelect.value = ''
  topic = ''
  filter()
}
$('#query').oninput = filter
sourceSelect.onchange = filter
$('#reset').onclick = () => {
  reset()
  if(location.hash!=='#articoli') location.hash='articoli'
  $('#query').focus()
}
for(const b of topics) b.onclick = () => {
  location.hash = 'articoli'+(b.dataset.topic?'?tema='+b.dataset.topic:'')
}

function page(){
  const [id,query] = location.hash.slice(1).split('?')
  const key = ['articoli','tesi'].includes(id)?id:'home'
  if(key==='articoli'){
    if(root.dataset.page!=='articoli') reset()
    const value = new URLSearchParams(query).get('tema')
    topic = topics.some(b=>b.dataset.topic===value) ? value : ''
    filter()
  }
  const changed = key!==root.dataset.page
  root.dataset.page=root.dataset.sez=key
  for(const s of all('main section')) s.hidden=s.id!=='sec-'+key
  for(const a of all('nav a')){
    if(a.hash==='#'+key) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  document.title = $('nav [aria-current]').textContent+' · '+tr('La Prassi o il Nulla','Praxis or Nothingness')
  if(changed){
    document.dispatchEvent(new CustomEvent('nzq:sezione',{detail:{id:key}}))
    $('#main').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}
window.addEventListener('hashchange',page)

const dialog = $('#searchBox')
function search(){
  const output = $('#matches')
  output.replaceChildren()
  const q = $('#term').value
  if(!q.trim()) return
  for(const item of [...index,thesis]){
    if(!includes(item.text,q)) continue
    const a = item.el.querySelector('h2 a')?.cloneNode(true) || document.createElement('a')
    if(item===thesis){
      a.textContent = tr('Tesi','Thesis')+' · '+$('.paper h2').textContent
      a.href='#tesi'
    }
    a.onclick=()=>dialog.close()
    output.append(a)
  }
  if(!output.childElementCount) output.textContent=tr('Nessun risultato','No results')
}
$('#find').onclick=()=>{
  dialog.showModal()
  $('#term').select()
}
document.addEventListener('keydown',e=>{
  if(e.key==='/' && !e.metaKey && !e.ctrlKey && !e.altKey &&
    !e.target.closest('input,select,textarea,dialog,[contenteditable]')){
    e.preventDefault()
    $('#find').click()
  }
})
$('#term').oninput=search
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close()
}}

function labels(){
  const night=root.classList.contains('night')
  for(const [id,title] of Object.entries({
    mode:night?tr('Modalità giorno','Light mode'):tr('Modalità notte','Dark mode'),
    lang:tr('English','Italiano'),find:tr('Cerca','Search'),
    close:tr('Chiudi','Close'),minus:tr('Riduci testo','Smaller text'),plus:tr('Ingrandisci testo','Larger text'),
    query:tr('Cerca negli articoli','Search articles')
  })){
    const el=$('#'+id)
    el.title=title
    el.setAttribute('aria-label',title)
  }
  $('#query').placeholder=$('#query').title
  $('#term').placeholder=tr('Titolo, tema, parola…','Title, topic, keyword…')
  $('#lang').lang=tr('en','it')
  $('#lang').textContent=tr('EN','IT')
  $('#style').title=tr('Stile','Style')+' · '+$('#style span').textContent
  $('#style').setAttribute('aria-label',$('#style').title)
  $('#au-colore-barra').content=getComputedStyle(root).getPropertyValue('--bg').trim()
}
function remember(key,value){
  try { localStorage.setItem(key,value) } catch {}
}

function animateSun(){
  const button=$('#alba-motion')
  const sun=$('.alba')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  function label(){
    const text=sun.classList.contains('animato')
      ? tr('Pausa animazione del sole','Pause sun animation')
      : tr('Riprendi animazione del sole','Resume sun animation')
    button.title=text
    button.setAttribute('aria-label',text)
  }
  function play(running){
    sun.classList.toggle('animato',running)
    label()
  }
  button.onclick=()=>play(!sun.classList.contains('animato'))
  button.disabled=false
  document.addEventListener('nzq:lingua',label)
  reduce.addEventListener('change',()=>play(!reduce.matches))
  play(!reduce.matches)
}

function animatePosters(){
  const buttons=all('.poster-motion')
  const raggi=$('.raggi')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=reduce.matches
  const visible=new Set()
  // Lo stesso tempo per i tre disegni, anche quando si aprono in momenti diversi.
  const animations=buttons.flatMap(button=>{
    const sign=button.querySelector('.segno')
    return [
      sign.animate({transform:['rotate(0deg)','rotate(360deg)']},{duration:36000,iterations:Infinity}),
      sign.animate({scale:['1','.94']},{duration:3000,easing:'ease-in-out',direction:'alternate',iterations:Infinity})
    ]
  })
  function playback(){
    const running=!paused && visible.size>0 && !document.hidden
    for(const animation of animations) running ? animation.play() : animation.pause()
  }
  function labels(){
    const label=paused ? tr('Riprendi le animazioni','Resume animations') : tr('Pausa animazioni','Pause animations')
    for(const button of buttons){
      button.classList.toggle('paused',paused)
      button.setAttribute('aria-label',label)
      button.title=label
    }
  }
  function setPaused(value){
    paused=value
    raggi.classList.toggle('animato',!paused)
    labels()
    playback()
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    playback()
  })
  for(const button of buttons){
    button.onclick=()=>setPaused(!paused)
    observer.observe(button)
  }
  document.addEventListener('visibilitychange',playback)
  document.addEventListener('nzq:lingua',labels)
  reduce.addEventListener('change',()=>setPaused(reduce.matches))
  setPaused(paused)
}

$('#lang').onclick=()=>{
  const lang=tr('en','it')
  remember('au-lingua',lang)
  applicaLingua(lang)
  $('#feedback').textContent=''
  labels()
  page()
  search()
}
// In assenza di una scelta esplicita, Pulsar apre di notte, gli altri di giorno.
let explicitTheme=false
try { explicitTheme=!!(localStorage.getItem('au-tema') || localStorage.getItem('au-theme')) } catch {}
function theme(night){
  root.classList.toggle('night',night)
  root.dataset.tema=night?'notte':'giorno'
}
$('#mode').onclick=()=>{
  explicitTheme=true
  theme(!root.classList.contains('night'))
  remember('au-tema',root.dataset.tema)
  labels()
}

const picker=$('#style')
const styles=all('#styles button')
function design(id){
  root.dataset.stile=id
  for(const button of styles){
    button.setAttribute('aria-pressed',button.value===id)
    if(button.value===id) $('#style span').textContent=button.textContent
  }
  for(const sheet of all('link[data-foglio]')){
    sheet.media=sheet.dataset.foglio===id?'all':'not all'
  }
  if(!explicitTheme) theme(id==='pulsar')
  document.dispatchEvent(new CustomEvent('nzq:stile'))
  if(id==='pulsar'){
    avviaPulsar()
    avviaAnteprime(entries)
  }
  labels()
}
function togglePicker(open){
  $('#styles').hidden=!open
  picker.setAttribute('aria-expanded',open)
}
picker.onclick=()=>togglePicker($('#styles').hidden)
for(const button of styles) button.onclick=()=>{
  remember('au-stile',button.value)
  design(button.value)
  togglePicker(false)
  picker.focus({preventScroll:true})
}
function closeOutside(event){
  if(!event.target.closest('.picker')) togglePicker(false)
}
document.addEventListener('pointerdown',closeOutside)
document.addEventListener('focusin',closeOutside)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !$('#styles').hidden){
    togglePicker(false)
    picker.focus()
  }
})
for(const sheet of all('link[data-foglio]')) sheet.addEventListener('load',labels)
let size=21
function resize(delta){
  size=Math.max(17,Math.min(29,size+delta))
  $('.abstract').style.fontSize=size/16+'rem'
  $('#minus').disabled=size===17
  $('#plus').disabled=size===29
}
$('#minus').onclick=()=>resize(-2)
$('#plus').onclick=()=>resize(2)
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#citation').textContent)
    $('#feedback').textContent=tr('Copiato','Copied')
  }catch{
    window.getSelection().selectAllChildren($('#citation'))
    $('#feedback').textContent=tr('Testo selezionato. Usa ⌘C o Ctrl+C.','Selected. Use ⌘C or Ctrl+C.')
  }
}
avviaLingua()
avviaMappa(entries,tr)
animateSun()
animatePosters()
design(root.dataset.stile)
page()
if(location.hostname==='www.nzetaq.it' || location.hostname==='nzetaq.github.io') avviaAnalisi()
