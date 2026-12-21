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
  const compact = matchMedia('(max-width: 720px)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.querySelector('#pulsar')
  const ctx = canvas.getContext('2d')
  let selected = -1, pinned = false, timer, returning = false

  function closePreview(restore = false){
    clearTimeout(timer)
    if(selected < 0) return
    const i = selected
    selected = -1
    pinned = false
    signals[i].setAttribute('aria-expanded','false')
    returning = true
    panels[i].close()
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
    clearTimeout(timer)
    if(selected===i){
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
    if(pinned || selected!==i) return
    clearTimeout(timer)
    timer = setTimeout(()=>{
      if(selected===i && !panels[i].contains(document.activeElement)) closePreview()
    },450)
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
    panel.addEventListener('pointerenter',()=>clearTimeout(timer))
    panel.addEventListener('pointerleave',()=>leave(i))
    panel.querySelector('.dismiss').onclick=()=>closePreview(true)
    panel.oncancel=e=>{e.preventDefault();closePreview(true)}
    panel.onclick=e=>{
      if(e.target!==panel) return
      const r=panel.getBoundingClientRect()
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closePreview(true)
    }
  })
  // Mantiene aperta la scheda durante il percorso diagonale dal titolo al link.
  sky.addEventListener('pointermove',e=>{
    if(selected<0 || pinned || e.pointerType!=='mouse') return
    const panel = panels[selected]
    const title = signals[selected]
    if(panel.contains(e.target) || title.contains(e.target)) return
    const bounds=panel.getBoundingClientRect()
    const towards=selected===1 ? e.movementX<0 : e.movementX>0
    if(towards && e.clientY>=bounds.top && e.clientY<=bounds.bottom) leave(selected)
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
  window.addEventListener('hashchange',()=>{closePreview(); progress(); requestFrame()})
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
  const abstract = document.querySelector('.abstract')
  const bar = document.querySelector('.reading-bar')
  function progress(){
    if(document.documentElement.dataset.page!=='tesi') return
    const rect = abstract.getBoundingClientRect()
    const read = Math.max(0, Math.min(1,(innerHeight-rect.top)/rect.height))
    bar.style.transform = 'scaleX('+read+')'
  }
  window.addEventListener('scroll',()=>{
    progress()
    if(selected>=0 && !panels[selected].matches(':modal')) closePreview()
  },{passive:true})
  new ResizeObserver(progress).observe(abstract)

  // Una superficie toroidale formata da filamenti, proiettata sul piano della pagina.
  const tau = Math.PI*2
  const {sin,cos} = Math
  const stars=Array.from({length:470},()=>[Math.random(),Math.random(),Math.random()])
  const cursor={x:0,y:0,dx:0,dy:0}
  let width=0,height=0,frame=0,last=0,t=0,visible=false,paused=reduce.matches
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
  function setPaused(value){
    paused=value
    stage.classList.toggle('paused',paused)
    requestFrame()
  }
  function requestFrame(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!visible || !width) return
    const dt=Math.min(64,now-last)
    if(!paused && dt<30){requestFrame();return}
    last=now
    if(!paused){
      t+=dt*.001
      cursor.x+=(cursor.dx-cursor.x)*.075
      cursor.y+=(cursor.dy-cursor.y)*.075
    }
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
    if(!paused)requestFrame()
  }
  sky.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return
    const box=sky.getBoundingClientRect()
    cursor.dx=(e.clientX-box.left)*2/box.width-1
    cursor.dy=(e.clientY-box.top)*2/box.height-1
  })
  sky.addEventListener('pointerleave',()=>{cursor.dx=cursor.dy=0})
  motion.onclick=()=>setPaused(!paused)
  reduce.addEventListener('change',()=>setPaused(reduce.matches))
  document.querySelector('#mode').addEventListener('click',colors)
  document.addEventListener('nzq:stile',()=>{
    closePreview()
    colors()
  })
  document.addEventListener('visibilitychange',requestFrame)
  new ResizeObserver(measure).observe(canvas)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(visible)measure()
  }).observe(sky)
  setPaused(paused)
  drawDiagrams()

  // Al rientro con Pulsar già scelto, il cursore può essere sul titolo
  // da prima che il browser abbia eseguito gli script della pagina.
  if(!compact.matches && matchMedia('(hover: hover)').matches){
    const hovered = signals.findIndex(button=>button.matches(':hover'))
    if(hovered>=0) preview(hovered)
  }
}

// Due illustrazioni vettoriali statiche per le pagine di consultazione.
function drawDiagrams(){
  const svgNS='http://www.w3.org/2000/svg'
  const pathData=[]
  for(let i=0;i<36;i++){
    const shift=i/35
    let d=''
    for(let x=0;x<=900;x+=4){
      const u=x/900
      const amp=Math.sin(Math.PI*u)**2
      const y=95+amp*(32*Math.sin(13*u+shift*5)+40*Math.cos(21*u-3*shift)+18*shift)
      d+=(x?'L':'M')+x+' '+y.toFixed(2)
    }
    pathData.push(d)
  }
  function diagram(section,paths){
    const svg=document.createElementNS(svgNS,'svg')
    svg.setAttribute('viewBox','0 0 900 190')
    svg.setAttribute('data-design','pulsar')
    svg.setAttribute('aria-hidden','true')
    paths.forEach((d,i)=>{
      const p=document.createElementNS(svgNS,'path')
      p.setAttribute('d',d)
      p.setAttribute('stroke',i<paths.length/2?'var(--accent)':'var(--violet)')
      svg.append(p)
    })
    document.querySelector('#sec-'+section+' .page-head').append(svg)
  }
  diagram('articoli',pathData)
  const planes=[]
  for(let i=0;i<26;i++){
    const y=49+i*3.65
    const width=165+75*Math.cos(i*.25)
    planes.push('M600 '+(y-42)+' L'+(600+width)+' '+y+' L600 '+(y+42)+' L'+(600-width)+' '+y+'Z')
  }
  diagram('tesi',planes)
}
