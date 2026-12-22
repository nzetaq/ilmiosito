// Il modulo è già disponibile al cambio di stile. Attiva le interazioni
// una sola volta, quando i titoli diventano visibili per la prima volta.
let started = false
export function avviaPulsar(){
  if(started) return
  started = true
  const stage = document.querySelector('.universe')
  const sky = stage.querySelector('.sky')
  const signals = [...stage.querySelectorAll('.signal')]
  const panels = [...stage.querySelectorAll('.preview')]
  const motion = document.querySelector('#motion')
  const eclissi = document.querySelector('.eclissi')
  const wave = document.querySelector('#article-motion')
  const thesis = document.querySelector('#thesis-motion')
  const diagrams = [wave,thesis]
  const lines = [...wave.querySelectorAll('.wave path')]
  const planes = [...thesis.querySelectorAll('.planes path')]
  const compact = matchMedia('(max-width: 720px)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.querySelector('#pulsar')
  const ctx = canvas.getContext('2d')
  let selected = -1, pinned = false, returning = false

  function closePreview(restore = false){
    if(selected < 0) return
    const i = selected
    selected = -1
    pinned = false
    signals[i].setAttribute('aria-expanded','false')
    returning = true
    panels[i].close()
    // Ripristina l'opacità solo dopo aver nascosto il dialogo.
    panels[i].classList.remove('fading')
    if(restore) signals[i].focus({preventScroll:true})
    returning = false
    requestFrame()
  }
  function positionPreview(){
    if(selected < 0) return
    const panel = panels[selected]
    if(panel.matches(':modal')) return
    const anchor = signals[selected].getBoundingClientRect()
    const size = panel.getBoundingClientRect()
    const left = selected === 1 ? anchor.left-size.width-8 : anchor.right+8
    panel.style.left = Math.max(12, Math.min(innerWidth-size.width-12,left))+'px'
    const middle = (anchor.top+anchor.bottom-size.height)/2
    panel.style.top = Math.max(16,Math.min(innerHeight-size.height-16,middle))+'px'
  }
  function preview(i, pin = false, modal = false){
    if(selected===i){
      panels[i].classList.remove('fading')
      if(pin) pinned = true
      return
    }
    closePreview()
    selected = i
    pinned = pin
    const panel = panels[i]
    signals[i].setAttribute('aria-expanded','true')
    if(modal){
      panel.style.removeProperty('left')
      panel.style.removeProperty('top')
      panel.showModal()
    }else{
      // L'apertura al passaggio non deve spostare il focus.
      panel.setAttribute('open','')
      positionPreview()
    }
    requestFrame()
  }
  function leave(i){
    const panel = panels[i]
    if(pinned || selected!==i || panel.contains(document.activeElement)) return
    panel.classList.add('fading')
    // Nessuna transizione se il movimento è ridotto o se la scheda
    // non ha ancora raggiunto il primo fotogramma visibile.
    const fade = panel.getAnimations().find(a=>a.transitionProperty==='--preview-opacity')
    if(!fade) return closePreview()
    fade.onfinish = ()=>{
      if(selected===i && panel.classList.contains('fading')) closePreview()
    }
  }
  signals.forEach((button,i)=>{
    const panel=panels[i]
    button.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse' && !compact.matches && !pinned) preview(i)
    })
    button.addEventListener('pointerleave',()=>leave(i))
    button.addEventListener('focus',()=>{
      if(!returning && !compact.matches && button.matches(':focus-visible')) preview(i)
    })
    button.addEventListener('click',e=>{
      if(pinned && selected===i) return closePreview()
      preview(i,true,compact.matches || e.pointerType==='touch')
      if(e.detail===0) panel.querySelector('.cta').focus({preventScroll:true})
    })
    const keepPreview = ()=>panel.classList.remove('fading')
    panel.addEventListener('pointerenter',keepPreview)
    panel.addEventListener('focusin',keepPreview)
    panel.addEventListener('pointerleave',()=>leave(i))
    panel.querySelector('.dismiss').onclick=()=>closePreview(true)
    panel.oncancel=e=>{e.preventDefault();closePreview(true)}
    panel.onclick=e=>{
      if(e.target!==panel) return
      const r=panel.getBoundingClientRect()
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closePreview(true)
    }
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && selected>=0){ e.preventDefault(); closePreview(true) }
  })
  function outside(e){
    if(selected<0 || panels[selected].contains(e.target) || signals[selected].contains(e.target)) return
    closePreview()
  }
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside)
  window.addEventListener('hashchange',()=>{closePreview(); requestFrame()})
  compact.addEventListener('change',()=>closePreview())
  document.querySelector('#lang').addEventListener('click',labelsForPanels)
  function labelsForPanels(){
    for(const panel of panels) panel.querySelector('.dismiss').setAttribute('aria-label',document.documentElement.lang==='it'?'Chiudi':'Close')
  }
  labelsForPanels()

  const results = document.querySelector('#results')
  const views = document.querySelectorAll('[data-view]')
  for(const button of views) button.onclick=()=>{
    for(const item of views) item.setAttribute('aria-pressed',String(item===button))
    results.classList.toggle('tiles',button.dataset.view==='grid')
  }
  // Durante lo scorrimento basta la posizione della pagina. Ricalcoliamo gli
  // estremi solo quando cambia la finestra o l'altezza dell'elenco filtrato.
  let pulse = null
  function movePulse(){
    if(!pulse) return
    const {start,end,distance} = pulse
    const progress = end>start ? Math.min(1,Math.max(0,(scrollY-start)/(end-start))) : 0
    results.style.setProperty('--pulse-y',distance*progress+'px')
  }
  function measurePulse(){
    pulse = null
    const root = document.documentElement
    if(root.dataset.stile!=='pulsar' || root.dataset.page!=='articoli' || results.classList.contains('tiles')) return
    const entries = results.querySelectorAll('.entry:not([hidden])')
    if(!entries.length) return
    const distance = entries[entries.length-1].offsetTop
    const origin = results.getBoundingClientRect().top + scrollY - innerHeight*.55
    const start = Math.max(0,origin)
    const end = Math.min(root.scrollHeight-innerHeight,origin+distance)
    pulse = {start,end,distance}
    movePulse()
  }
  new ResizeObserver(measurePulse).observe(results)
  window.addEventListener('resize',measurePulse)
  window.addEventListener('scroll',()=>{
    if(selected>=0 && !panels[selected].matches(':modal')) closePreview()
    movePulse()
  },{passive:true})

  // Una superficie toroidale formata da filamenti, proiettata sul piano della pagina.
  const tau = Math.PI*2
  const {sin,cos} = Math
  const stars=Array.from({length:470},()=>[Math.random(),Math.random(),Math.random()])
  const cursor={x:0,y:0,dx:0,dy:0}
  let width=0,height=0,frame=0,last=0,t=0,visible=null,paused=reduce.matches
  let night, spectrum, glow
  const slices=220
  const ring=Array.from({length:slices+1},(_,i)=>{
    const u=tau*i/slices
    return {u,cos:cos(u),sin:sin(u)}
  })
  function measure(){
    const rect=canvas.getBoundingClientRect()
    if(!rect.width || !rect.height) return
    width=rect.width
    height=rect.height
    const dpr=Math.min(devicePixelRatio,1.65)
    canvas.width=Math.round(width*dpr)
    canvas.height=Math.round(height*dpr)
    ctx.setTransform(dpr,0,0,dpr,0,0)
    positionPreview()
    colors()
  }
  function colors(){
    night=document.documentElement.classList.contains('night')
    spectrum=ctx.createLinearGradient(-1,-.28,1,.28)
    const hues=night?['#35ffe1','#48dcff','#2863f9','#925bff','#ff91f4']:['#009e98','#009fd4','#204ad3','#7430e3','#e747b3']
    hues.forEach((h,i)=>spectrum.addColorStop(i/4,h))
    glow=ctx.createRadialGradient(0,0,0,0,0,1.38)
    glow.addColorStop(0,'#477af80a')
    glow.addColorStop(.52,'#4175ff2c')
    glow.addColorStop(1,'#5641ff00')
    requestFrame()
  }
  function labelDiagrams(){
    const label=motion.children[paused?1:0].textContent.trim()
    for(const button of diagrams){
      button.title=label
      button.setAttribute('aria-label',label)
    }
  }
  function setPaused(value){
    paused=value
    eclissi.classList.toggle('animato',!paused)
    stage.classList.toggle('paused',paused)
    for(const button of diagrams) button.classList.toggle('paused',paused)
    labelDiagrams()
    requestFrame()
  }
  function requestFrame(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!visible || document.hidden) return
    const dt=Math.min(64,now-last)
    if(!paused && dt<30){requestFrame();return}
    last=now
    if(!paused){
      t+=dt*.001
      cursor.x+=(cursor.dx-cursor.x)*.075
      cursor.y+=(cursor.dy-cursor.y)*.075
    }
    if(visible===wave) drawWave(lines,t,cursor)
    else if(visible===thesis) drawPlanes(planes,t,cursor)
    else if(width) drawSky()
    if(!paused)requestFrame()
  }
  function drawSky(){
    ctx.clearRect(0,0,width,height)
    ctx.save()
    ctx.fillStyle=night?'#c3e9ff':'#245387'
    for(const [x,y,z] of stars){
      ctx.globalAlpha=(.28+.22*sin(t*.7+z*98))*z+.07
      const r=.4+z*1.35
      ctx.fillRect(x*width+cursor.x*z*9,y*height+cursor.y*z*8,r,r)
    }
    const small=width<760
    const radius=small?Math.min(width*.415,height*.36):Math.min(width*.192,height*.401)
    const cx=width*(small ? .45 : .5)+cursor.x*radius*.05
    const cy=height*.5+cursor.y*radius*.05
    ctx.translate(cx,cy)
    ctx.scale(radius,radius)
    ctx.globalAlpha=1
    ctx.fillStyle=glow
    ctx.fillRect(-1.5,-1.5,3,3)
    const tilt=-.58+cursor.y*.16+sin(t*.19)*.12
    // Ellissi di riferimento e satelliti sullo sfondo.
    for(let i=0;i<3;i++){
      const angle=tilt+i*1.16
      const a=1.28+i*.19, b=i===0?1.08:.47+i*.08
      ctx.beginPath()
      ctx.ellipse(0,0,a,b,angle,0,tau)
      ctx.lineWidth=.8/radius
      ctx.strokeStyle=night?'#9acbff45':'#214b953d'
      if(!i)ctx.setLineDash([2/radius,7/radius])
      ctx.stroke()
      ctx.setLineDash([])
      const phase=t*(.085-i*.012)+i*2.35+.55
      const x=a*cos(phase), y=b*sin(phase)
      ctx.beginPath()
      ctx.arc(x*cos(angle)-y*sin(angle),y*cos(angle)+x*sin(angle),2.7/radius,0,tau)
      ctx.fillStyle=night?'#c4f6ff':'#4856cb'
      ctx.fill()
    }
    ctx.rotate(tilt)
    const perspective=.83+cursor.x*.08+cos(t*.24)*.07
    for(const p of ring){
      const u=p.u
      const twist=2*u+.36*t+.42*cursor.y
      p.r=.73+.115*sin(3*u+t*.29)+.056*cos(2*u-t*.36)
      p.wave=.16*cos(2*u+.32*t)+.085*sin(3*u+.19*t)
      p.width=.24+.068*cos(3*u-.26*t)
      p.tx=cos(twist)*p.width
      p.ty=sin(twist)*p.width
    }
    ctx.globalCompositeOperation=night?'lighter':'source-over'
    ctx.strokeStyle=spectrum
    const n=small?94:144
    for(let j=0;j<n;j++){
      const phi=j*tau/n+.12*t
      const v=cos(phi),w=sin(phi)*.4
      ctx.beginPath()
      for(const p of ring){
        const r=p.r+v*p.tx-w*p.ty
        const z=p.wave+v*p.ty+w*p.tx
        ctx.lineTo(p.cos*r,p.sin*r*perspective+z*.87)
      }
      ctx.lineWidth=(j%11===0?1.35:.85)/radius
      ctx.globalAlpha=(night ? .21 : .27)*(j%11===0?2:1)
      ctx.stroke()
    }
    ctx.fillStyle=spectrum
    for(let k=0;k<ring.length;k+=2){
      const p=ring[k]
      for(let j=0;j<20;j++){
        const phi=t*.23+j*tau/20
        const v=cos(phi)*1.13,w=sin(phi)*.53
        const r=p.r+v*p.tx-w*p.ty
        const z=p.wave+v*p.ty+w*p.tx
        const d=(1.15+.46*sin(phi+3*p.u))/radius
        ctx.globalAlpha=.6
        ctx.fillRect(p.cos*r,p.sin*r*perspective+z*.87,d,d)
      }
    }
    ctx.restore()
  }
  for(const area of [sky,...diagrams]){
    area.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch')return
      const box=area.getBoundingClientRect()
      cursor.dx=(e.clientX-box.left)*2/box.width-1
      cursor.dy=(e.clientY-box.top)*2/box.height-1
    })
    area.addEventListener('pointerleave',()=>{cursor.dx=cursor.dy=0})
  }
  for(const button of [motion,...diagrams]) button.onclick=()=>setPaused(!paused)
  document.querySelector('#lang').addEventListener('click',labelDiagrams)
  reduce.addEventListener('change',()=>{
    setPaused(reduce.matches)
    if(reduce.matches && panels[selected]?.classList.contains('fading')) closePreview()
  })
  document.querySelector('#mode').addEventListener('click',colors)
  document.addEventListener('nzq:stile',()=>{
    closePreview()
    colors()
  })
  document.addEventListener('visibilitychange',requestFrame)
  new ResizeObserver(measure).observe(canvas)
  // Le tre sezioni condividono il tempo e disegnano solo la grafica in vista.
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting)visible=entry.target
      else if(visible===entry.target)visible=null
    }
    if(visible===sky)measure()
    else requestFrame()
  })
  setPaused(paused)
  observer.observe(sky)
  for(const button of diagrams){
    button.hidden=false
    observer.observe(button)
  }

  // Al rientro con Pulsar già scelto, il cursore può essere sul titolo
  // da prima che il browser abbia eseguito gli script della pagina.
  if(!compact.matches && matchMedia('(hover: hover)').matches){
    const hovered = signals.findIndex(button=>button.matches(':hover'))
    if(hovered>=0) preview(hovered)
  }
}

// Due onde a velocità diverse. L'ampiezza si annulla alle estremità.
const samples=Array.from({length:99},(_,i)=>{
  const u=(i+1)/100
  return {x:(i+1)*9,u,amp:Math.sin(Math.PI*u)**2}
})
function drawWave(lines,t,cursor){
  const phaseA=-.74*t-.66*cursor.x+.52*cursor.y
  const phaseB=-1.05*t-cursor.x-.48*cursor.y
  lines.forEach((path,i)=>{
    const shift=i/(lines.length-1)
    const a=phaseA+5*shift, b=phaseB-3*shift
    let d='M0 95'
    for(const {x,u,amp} of samples){
      const y=95+amp*(32*Math.sin(13*u+a)+40*Math.cos(21*u+b)+18*shift)
      d+='L'+x+' '+y.toFixed(2)
    }
    path.setAttribute('d',d+'L900 95')
  })
}

// Rotazione dei rombi attorno all'asse verticale. La torsione cambia
// con la quota di ciascun piano e la vista si inclina con il puntatore.
function drawPlanes(planes,t,cursor){
  const turn=.35*Math.sin(.54*t)+.18*cursor.x
  const twist=.26*Math.sin(.82*t)
  const tilt=(42+2.5*Math.sin(.61*t)-3.2*cursor.y)/180
  const phase=.42*Math.sin(.7*t)
  planes.forEach((path,i)=>{
    const level=2*i/(planes.length-1)-1
    const y=95+45.5*level
    const width=165-75*Math.cos(Math.PI*level+phase)
    const angle=turn+twist*level
    const c=Math.cos(angle),s=Math.sin(angle)
    const dx=width*c,dy=width*s*tilt
    const zx=180*s,zy=180*c*tilt
    path.setAttribute('d',`M${600+zx} ${y-zy} L${600+dx} ${y+dy} L${600-zx} ${y+zy} L${600-dx} ${y-dy}Z`)
  })
}
