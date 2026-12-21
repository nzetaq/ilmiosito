const root = document.documentElement
const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const entries = all('.entry')
const topics = all('[data-topic]')
const tr = (it,en) => root.lang === 'it' ? it : en
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/\bi\.a\.|\ba\.i\.|\bai\b/g,'ia')
  .replace(/[^a-z0-9]+/g,' ').trim()
let topic = ''

function indexText(el) {
  const alt = [...el.querySelectorAll('[data-en]')].map(n=>n.dataset.en).join(' ')
  return normalize(el.textContent+' '+alt)
}
const index = entries.map(el=>{
  const labels = topics.filter(b=>el.dataset.topics.split(' ').includes(b.dataset.topic))
    .map(b=>b.querySelector('[data-en]'))
  return {el, text:indexText(el)+' '+labels.map(n=>normalize(n.textContent+' '+n.dataset.en)).join(' ')}
})
const thesis = {el:$('#sec-tesi'), text:indexText($('.paper'))+' tesi thesis'}
const includes = (text,q) => normalize(q).split(' ').every(word=>
  word==='ia' ? /\bia\b|intelligenza artificiale|artificial intelligence/.test(text) : text.includes(word))

function filter(){
  let count = 0
  for(const {el,text} of index){
    el.hidden = (topic && !el.dataset.topics.split(' ').includes(topic)) ||
      ($('#source').value && el.dataset.source!==$('#source').value) ||
      !includes(text,$('#query').value)
    if(!el.hidden) count++
  }
  for(const b of topics) b.setAttribute('aria-pressed', b.dataset.topic===topic)
  $('#count').textContent = count+' '+(count===1 ? tr('articolo','article') : tr('articoli','articles'))
  $('.empty').hidden = count!==0
  $('#reset').hidden = !topic && !$('#source').value && !$('#query').value
}
function reset(){
  $('#query').value = $('#source').value = ''
  topic = ''
  filter()
}
$('#query').oninput = $('#source').onchange = filter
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
  root.dataset.page=key
  for(const s of all('main section')) s.hidden=s.id!=='sec-'+key
  for(const a of all('nav a')){
    if(a.hash==='#'+key) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  document.title = $('nav [aria-current]').textContent+' · '+tr('La Prassi o il Nulla','Praxis or Nothingness')
  if(changed){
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
}
$('#lang').onclick=()=>{
  root.lang=tr('en','it')
  for(const el of all('[data-en]')){
    el.dataset.it ??= el.textContent
    el.textContent=el.dataset[root.lang]
  }
  $('#feedback').textContent=''
  labels()
  page()
  search()
}
$('#mode').onclick=()=>{
  root.classList.toggle('night')
  labels()
}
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
labels()
page()
