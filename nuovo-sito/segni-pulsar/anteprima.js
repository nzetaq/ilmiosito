const root = document.documentElement
const riduci = matchMedia('(prefers-reduced-motion: reduce)')
const parametri = new URLSearchParams(location.search)
const serie = {
  pulsar: ['orbita','eclissi','filamenti'],
  modello: ['alba','folio','sigillo'],
  manifesto: ['raggi','blocco','leva'],
  primi: ['orbita','forgia','filamenti']
}
const descrizioni = {
  orbita: 'Un punto di luce orbita attorno al simbolo.',
  eclissi: 'Una stella in orbita, tre fili di luce sulla lama.',
  filamenti: 'La luce scorre lungo i fili della lama.',
  forgia: 'Il martello batte e scocca una scintilla.',
  alba: 'Il sole della copertina sorge dietro la falce.',
  folio: 'Le pagine del libro si aprono sotto il simbolo.',
  sigillo: 'Il bordo ruota come la ghiera di un timbro.',
  raggi: 'I raggi degli affissi ruotano dentro la lama.',
  blocco: 'Il fondo si sposta come in una stampa fuori registro.',
  leva: 'Il martello oscilla sul semicerchio arancione.'
}
const nome = testo => testo[0].toUpperCase()+testo.slice(1)
const stile = gruppo => gruppo === 'primi' ? 'pulsar' : gruppo
const iniziale = Object.hasOwn(serie, parametri.get('stile')) ? parametri.get('stile') :
  Object.keys(serie).find(k=>serie[k].includes(parametri.get('segno'))) || 'pulsar'
const notte = parametri.get('tema') ? parametri.get('tema')==='notte' : stile(iniziale)==='pulsar'
const inPausa = parametri.get('pausa')==='1' || riduci.matches
function preferenze(link) {
  const destinazione = new URL(link.href)
  destinazione.searchParams.set('tema', root.classList.contains('night') ? 'notte' : 'giorno')
  destinazione.searchParams.set('pausa', Number(root.classList.contains('fermo')))
  link.href = destinazione
}
function tavola() {
  const tema = document.querySelector('#tema')
  const anima = document.querySelector('#anima')
  const grafica = stile(iniziale)
  document.body.dataset.tavola = grafica
  document.querySelector('.stili a[href="?stile='+iniziale+'"]').setAttribute('aria-current','page')
  const testata = {
    pulsar:'La Prassi o il Nulla<small>La sostanza sociale · Luca Antonini</small>',
    modello:'Luca Antonini',
    manifesto:'La Prassi<br>o il Nulla'
  }
  for(const [i,segno] of serie[iniziale].entries()){
    const scheda = document.querySelector('#scheda').content.firstElementChild.cloneNode(true)
    scheda.dataset.segno = segno
    scheda.href = 'dist/?stile='+iniziale+'&segno='+segno
    scheda.prepend(marchio(segno,'grande'))
    scheda.querySelector('h2 span').textContent = '0'+(i+1)
    scheda.querySelector('h2').append(nome(segno))
    scheda.querySelector('p').textContent = descrizioni[segno]
    const esempio = scheda.querySelector('.esempio')
    esempio.innerHTML = '<div>'+testata[grafica]+'</div>'
    esempio.prepend(marchio(segno, 'piccolo'))
    document.querySelector('main').append(scheda)
  }
  function aggiorna() {
    const fermo = root.classList.contains('fermo')
    anima.querySelector('span').textContent = fermo ? 'Riprendi' : 'Pausa'
    tema.querySelector('span').textContent = root.classList.contains('night') ? 'Giorno' : 'Notte'
    for(const link of document.querySelectorAll('.studio')) preferenze(link)
    for(const link of document.querySelectorAll('.stili a')) {
      const via = new URL(link.href)
      via.searchParams.set('pausa', Number(fermo))
      link.href = via
    }
  }
  root.classList.toggle('night', notte)
  root.classList.toggle('fermo', inPausa)
  aggiorna()
  tema.onclick = () => {root.classList.toggle('night'); aggiorna()}
  anima.onclick = () => {root.classList.toggle('fermo'); aggiorna()}
  riduci.onchange = () => {root.classList.toggle('fermo', riduci.matches); aggiorna()}
}

function home() {
  const $ = sel => document.querySelector(sel)
  const selettore = document.createElement('div')
  selettore.className = 'cambio-segno'
  selettore.setAttribute('role','group')
  selettore.innerHTML = `
    <a href="../" aria-label="Torna al confronto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3M12 3l-9 9 9 9"/></svg><span>Confronto</span></a>
    <button type="button" class="pausa-logo"><svg viewBox="0 0 24 24" aria-hidden="true">
      <path class="stop" d="M8 5v14m8-14v14" stroke-width="3"/><path class="play" d="M7 4v16l12-8z"/>
    </svg></button>`
  const indietro = selettore.querySelector('a')
  const pausa = selettore.querySelector('.pausa-logo')
  $('#main').prepend(selettore)
  const preferiti = {pulsar:'eclissi', modello:'alba', manifesto:'raggi', primi:'forgia'}
  const gruppo = () => iniziale==='primi' && root.dataset.stile==='pulsar' ? 'primi' : root.dataset.stile
  const proposto = parametri.get('segno')
  if(serie[iniziale].includes(proposto)) preferiti[iniziale] = proposto

  // Pulsar e Manifesto hanno già un interruttore generale.
  const comandi = {pulsar:$('#motion'), manifesto:$('.poster-motion')}
  const superfici = {pulsar:$('.universe'), manifesto:$('.poster-motion')}
  let fermo = inPausa
  function aggiorna() {
    root.classList.toggle('fermo', fermo)
    pausa.setAttribute('aria-label', fermo ? 'Riprendi animazioni' : 'Pausa animazioni')
    preferenze(indietro)
  }
  function riproduzione(valore) {
    fermo = valore
    const grafica = root.dataset.stile
    if(superfici[grafica] && superfici[grafica].classList.contains('paused') !== fermo) comandi[grafica].click()
    aggiorna()
  }
  pausa.onclick = () => riproduzione(!fermo)
  for(const [grafica,elemento] of Object.entries(superfici)) {
    new MutationObserver(()=>{
      if(root.dataset.stile===grafica) riproduzione(elemento.classList.contains('paused'))
    }).observe(elemento,{attributes:true,attributeFilter:['class']})
  }
  riduci.onchange = () => riproduzione(riduci.matches)
  $('#mode').addEventListener('click',aggiorna)

  function mostra(segno) {
    const grafica = root.dataset.stile
    const testata = $({pulsar:'.pulse-brand',modello:'header .brand',manifesto:'header .firma'}[grafica])
    const vecchio = testata.querySelector('svg')
    const nuovo = marchio(segno,'home')
    if(vecchio) vecchio.replaceWith(nuovo)
    else testata.prepend(nuovo)
    preferiti[gruppo()] = segno
    for(const tasto of selettore.querySelectorAll('button[value]')) tasto.setAttribute('aria-pressed', tasto.value===segno)
    const url = new URL(location.href)
    url.searchParams.set('segno',segno)
    url.searchParams.set('stile',gruppo())
    history.replaceState(null,'',url)
  }
  function cambiaStile() {
    // Smonta anche i tracciati animati della testata ora nascosta.
    $('header .sigillo')?.remove()
    selettore.setAttribute('aria-label','Marchio di '+nome(root.dataset.stile))
    indietro.href = '../?stile='+gruppo()
    for(const tasto of selettore.querySelectorAll('button[value]')) tasto.remove()
    for(const segno of serie[gruppo()]) {
      const tasto = document.createElement('button')
      tasto.type = 'button'
      tasto.value = segno
      tasto.textContent = nome(segno)
      tasto.onclick = () => mostra(segno)
      pausa.before(tasto)
    }
    mostra(preferiti[gruppo()])
    riproduzione(fermo)
  }
  if(root.dataset.stile!==stile(iniziale)) {
    $('#styles [value='+stile(iniziale)+']').click()
    $('#style').blur()
  }
  if(root.classList.contains('night')!==notte) $('#mode').click()
  cambiaStile()
  document.addEventListener('nzq:stile',()=>queueMicrotask(cambiaStile))
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea,dialog')) return
    if (['1','2','3'].includes(e.key)) mostra(serie[gruppo()][Number(e.key)-1])
  })
}
if (document.body.classList.contains('tavola')) tavola()
else window.addEventListener('DOMContentLoaded', home)
