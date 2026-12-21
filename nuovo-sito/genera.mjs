// Eseguire con node nuovo-sito/genera.mjs. Usa le dipendenze già presenti in Eleventy.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import nunjucks from 'nunjucks'

const here = fileURLToPath(new URL('.', import.meta.url))
const src = here + '../src/'
const site = JSON.parse(readFileSync(src + '_data/site.json', 'utf8'))
const env = nunjucks.configure(here, {autoescape:true, trimBlocks:true, lstripBlocks:true})
const topics = [
  ['tecnica', 'Intelligenza artificiale', 'Artificial intelligence', [
    'ia-pre-moderno', 'giudice-statistica', 'ri-conquista-del-tempo',
    'altra-mente-nel-mercato', 'ai-artificio-intelligente', 'pensare-peccato']],
  ['capitale', 'Capitalismo e lavoro', 'Capitalism and labour', [
    'recensione-mode-of-production', 'etica-inflazione', 'altra-mente-nel-mercato',
    'riforma-lungo-percorso', 'pensare-peccato']],
  ['politica', 'Politica e diritto', 'Politics and law', [
    'riflessione-riforma-magistratura', 'riforma-lungo-percorso', 'bonapartismo-strutturale',
    'contraddizione-delle-contraddizioni', 'verita-dio-prassi-magnifica-humanitas', 'giudice-statistica']],
  ['verita', 'Verità e linguaggio', 'Truth and language', [
    'verita-finzione-senso-sociale', 'verita-dio-prassi-magnifica-humanitas',
    'pensare-peccato', 'giudice-statistica', 'contraddizione-delle-contraddizioni']]
].map(([id,it,en,slugs])=>({id,it,en,slugs}))

function read(folder, file) {
  const {data,content} = matter(readFileSync(src+'content/'+folder+'/'+file,'utf8'))
  return {...data, text:content.trim(), slug:file.slice(0,-3)}
}
function month(date,locale) {
  const value = new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'-01'))
  return value[0].toUpperCase()+value.slice(1)
}
const articles = readdirSync(src+'content/articoli').filter(f=>f.endsWith('.md')).map(file=>{
  const a = read('articoli',file)
  const tags = topics.filter(t=>t.slugs.includes(a.slug)).map(t=>t.id)
  if (!tags.length) console.warn('Da classificare:',file)
  const scene = 'varianti/'+a.slug+'.webp'
  return {...a, tags, scene:existsSync(here+scene) ? scene : '', month:month(a.data,'it'), monthEn:month(a.data,'en'),
    url:a.url || site.url+'/articoli/'+a.slug+'/', pdf:a.url?.endsWith('.pdf'),
    img:existsSync(here+'img/'+a.slug+'.webp') ? 'img/'+a.slug+'.webp' : ''}
}).sort((a,b)=>b.ordine-a.ordine)
for (const t of topics) t.count = articles.filter(a=>a.tags.includes(t.id)).length
const sources = [...new Map(articles.filter(a=>a.fonte).map(a=>[a.fonteId,a.fonte])).entries()]
const thesis = read('tesi','grounding-and-truth-making.md')
const [title,...subtitle] = thesis.titolo.split(': ')
thesis.title = title
thesis.subtitle = subtitle.join(': ')
// Suddivisione dell'abstract in corrispondenza dei passaggi fra gli argomenti.
thesis.paragraphs = thesis.text.split(/ (?=The first two are|The other two chapters|In the fourth chapter|During the whole path)/)
const lead = articles[0]
if (lead.slug==='recensione-mode-of-production') {
  ;[lead.question,lead.detail] = lead.text.split(/(?<=\?) /)
  ;[lead.questionEn,lead.detailEn] = lead.sommarioEn.split(/(?<=\?) /)
}
const data = {site, articles, lead, recent:articles.slice(0,3),
  topics, sources, thesis, citation:'Antonini, Luca. '+thesis.titolo+'. '+thesis.tipo+'. '+thesis.gruppoUrl}
// Anche il vecchio percorso del modello deve aprirsi direttamente nel browser.
const rivista = env.render('modello.njk',data)
for(const file of ['index.html','modello.html']) writeFileSync(here+file,rivista)
for(const variant of ['terza-pagina','manifesto','orizzonte','pulsar']){
  writeFileSync(here+variant+'.html',env.render('modello.njk',{...data,variant}))
}
