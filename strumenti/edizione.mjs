import { existsSync } from 'node:fs'
import { sintesi } from './sintesi.mjs'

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
]

// Le schede vengono dalle stesse collezioni Eleventy usate dal feed e dalla redazione.
function cover(name) {
  const file = 'assets/img/copertine/'+name+'.webp'
  return existsSync('src/'+file) ? file : ''
}

export function creaEdizione(collezioni, site, esteso, estesoEn) {
  const articles = [...(collezioni.articoli || [])]
    .sort((a,b)=>b.data.ordine-a.data.ordine)
    .map(({ data, fileSlug, rawInput, url }) => ({
      ...data,
      slug: fileSlug,
      tags: topics.filter(([, , , ids])=>ids.includes(fileSlug)).map(([id])=>id),
      month: esteso(data.data),
      monthEn: estesoEn(data.data),
      text: sintesi(rawInput, data.url ? Infinity : 260),
      url: data.url || url,
      pdf: data.url?.endsWith('.pdf'),
      img: cover(fileSlug),
      scene: cover('pulsar-'+fileSlug)
    }))
  const lead = articles[0]
  if (lead?.slug==='recensione-mode-of-production') {
    ;[lead.question,lead.detail] = lead.text.split(/(?<=\?) /)
    ;[lead.questionEn,lead.detailEn] = lead.sommarioEn.split(/(?<=\?) /)
  }
  const sources = [...new Map(articles.filter(a=>a.fonte).map(a=>[a.fonteId,a.fonte]))]
  const paths = topics.map(([id,it,en])=>({
    id,it,en,count:articles.filter(a=>a.tags.includes(id)).length
  }))

  const original = collezioni.tesi[0]
  const thesis = {...original.data}
  const [title,...subtitle] = thesis.titolo.split(': ')
  thesis.title = title
  thesis.subtitle = subtitle.join(': ')
  thesis.paragraphs = sintesi(original.rawInput,Infinity).split(/ (?=The first two are|The other two chapters|In the fourth chapter|During the whole path)/)
  const citation = site.nome.split(' ').reverse().join(', ')+'. '+thesis.titolo+'. '+thesis.tipo+'. '+thesis.gruppoUrl
  return {articles, recent:articles.slice(0,3), sources, topics:paths, thesis, citation}
}
