// La scheda rimane aperta fino all'ultimo fotogramma. Se il puntatore
// rientra, togliere la classe interrompe la dissolvenza senza un lampeggio.
export function dissolvi(panel, close){
  if(panel.classList.contains('fading')) return
  panel.classList.add('fading')
  const fade = panel.getAnimations().find(a=>a.transitionProperty==='--preview-opacity')
  if(!fade) return close()
  fade.onfinish = ()=>{
    if(panel.classList.contains('fading')) close()
  }
}

function position(panel, entry, pointer){
  const row = entry.getBoundingClientRect()
  // Sui portatili la colonna dei filtri può essere un po' più stretta della scheda.
  if(row.left>=326) panel.style.maxWidth = row.left-22+'px'
  const {width,height} = panel.getBoundingClientRect()
  const right = document.documentElement.clientWidth-width-12
  let x, y = (row.top+row.bottom-height)/2
  // Lascia libera l'intera riga se c'è posto, altrimenti il lato del cursore.
  if(row.left-width-10>=12) x = row.left-width-10
  else if(row.right+10<=right) x = row.right+10
  else if(pointer.x+18<=right) x = right
  else if(pointer.x-width-18>=12) x = 12
  else {
    x = (document.documentElement.clientWidth-width)/2
    const below = pointer.y<innerHeight/2
    panel.style.maxHeight = (below ? innerHeight-pointer.y : pointer.y)-30+'px'
    y = below ? pointer.y+14 : pointer.y-panel.offsetHeight-14
  }
  panel.style.left = x+'px'
  panel.style.top = Math.max(12,Math.min(innerHeight-panel.offsetHeight-12,y))+'px'
}

export function avviaAnteprime(entries){
  let current = null, timer = 0, bridge = 0, pointer
  const controller = new AbortController()
  const on = (target,event,handler,options)=>target.addEventListener(event,handler,{...options,signal:controller.signal})
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function cancel(){
    clearTimeout(timer)
    timer = 0
  }
  function hide(){
    clearTimeout(bridge)
    if(!current) return
    const panel = current
    current = null
    // close() può restituire il focus al pulsante e generare altri eventi.
    panel.close()
    panel.classList.remove('fading')
  }
  function close(){
    cancel()
    hide()
  }
  function closeHover(){
    if(!current?.matches(':modal')) close()
  }
  // Prepara solo le immagini delle righe in arrivo, anche dopo un filtro.
  const panelFor = entry=>document.getElementById(entry.querySelector('.peek').getAttribute('aria-controls'))
  const nearby = new IntersectionObserver(changes=>{
    for(const {target,isIntersecting} of changes){
      if(!isIntersecting) continue
      const image = panelFor(target).querySelector('img')
      if(image) image.loading = 'eager'
      nearby.unobserve(target)
    }
  },{rootMargin:'180px'})
  for(const entry of entries){
    const link = entry.querySelector('h2 a')
    const button = entry.querySelector('.peek')
    const panel = panelFor(entry)
    nearby.observe(entry)
    button.hidden = false
    link.setAttribute('aria-describedby',panel.getAttribute('aria-describedby'))
    function open(point){
      close()
      current = panel
      panel.style.removeProperty('max-height')
      panel.style.removeProperty('max-width')
      if(point){
        panel.setAttribute('open','')
        position(panel,entry,point)
      }else{
        panel.style.removeProperty('left')
        panel.style.removeProperty('top')
        panel.showModal()
      }
    }
    function keep(){
      clearTimeout(bridge)
      panel.classList.remove('fading')
    }
    function leave(){
      cancel()
      if(current===panel && !panel.matches(':modal') && !panel.contains(document.activeElement)){
        // Anche senza animazioni si può attraversare lo spazio tra riga e scheda.
        if(reduce.matches) bridge = setTimeout(hide,120)
        else dissolvi(panel,hide)
      }
    }
    // WebKit genera anche pointermove a mouse fermo durante lo scorrimento.
    on(entry,'pointermove',e=>{
      if(e.pointerType!=='mouse' || e.target.closest('.peek')) return
      if(pointer?.x===e.clientX && pointer.y===e.clientY) return
      pointer = {x:e.clientX,y:e.clientY}
      if(current===panel) return keep()
      if(!timer) timer = setTimeout(()=>open(pointer),140)
    })
    on(entry,'pointerleave',leave)
    on(panel,'pointerenter',keep)
    on(panel,'pointerleave',leave)
    on(panel,'focusin',keep)
    // Il tasto Tab può far scorrere la pagina prima di mostrare il titolo.
    on(link,'focus',()=>requestAnimationFrame(()=>{
      if(!controller.signal.aborted && link.matches(':focus-visible')){
        const rect = link.getBoundingClientRect()
        open({x:rect.left,y:rect.top})
      }
    }))
    on(link,'blur',e=>{if(!panel.contains(e.relatedTarget)) closeHover()})
    on(link,'click',closeHover)
    on(button,'click',()=>open())
    on(panel.querySelector('.dismiss'),'click',close)
    on(panel,'cancel',e=>{e.preventDefault();close()})
    on(panel,'click',e=>{
      if(e.target!==panel) return
      const r = panel.getBoundingClientRect()
      if(e.x<r.left || e.x>r.right || e.y<r.top || e.y>r.bottom) close()
    })
  }
  on(document,'pointermove',e=>{
    if(pointer && !e.target.closest('.entry')){
      pointer = null
      cancel()
    }
  })
  on(document,'keydown',e=>{if(e.key==='Escape') closeHover()})
  on(document,'focusin',e=>{
    if(current && !current.contains(e.target) && !e.target.closest('.entry')) closeHover()
  })
  on(document,'pointerdown',e=>{if(!current?.contains(e.target)) closeHover()})
  on(document,'nzq:sezione',close)
  on(document,'nzq:filtri',closeHover)
  on(window,'resize',closeHover)
  on(reduce,'change',closeHover)
  on(window,'scroll',closeHover,{passive:true})
  // Ripristina i collegamenti semplici al cambio di stile.
  on(document,'nzq:stile',()=>{
    controller.abort()
    nearby.disconnect()
    close()
    for(const entry of entries){
      entry.querySelector('.peek').hidden = true
      entry.querySelector('h2 a').removeAttribute('aria-describedby')
    }
  })
}
