import { groups, nodes, links } from './concetti.js'

export function avviaMappa(entries,tr){
  const root=document.documentElement
  const $=s=>document.querySelector(s)
  const all=s=>document.querySelectorAll(s)
  const sourceSelect=$('#source')
  const section=$('#sec-articoli'),graph=$('#graph'),stage=$('#stage')
  const dialog=$('#net-popup'),criteria=$('#net-criteria'),menu=$('#net-options'),switcher=$('#net-view')
  const fields=$('.catalog aside'),catalog=$('#sec-articoli .catalog')
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
  const byId=Object.fromEntries(nodes.map(n=>[n.id,n]))
  const groupName=k=>tr(groups[k].it,groups[k].en)
  const quantity=count=>count+' '+(count===1?tr('articolo','article'):tr('articoli','articles'))
  let width,height,portrait,scale=1,tx=0,ty=0,hot=null,opener=null
  const articles=entries.map(entry=>({
    id:entry.dataset.slug,
    entry,
    image:document.getElementById('preview-'+entry.dataset.slug)?.querySelector('img')
  }))
  // Un testo compare una volta sola anche se è citato da più nessi dello stesso concetto.
  for(const n of nodes){
    n.time=0
    n.links=links.filter(l=>l.a===n.id||l.b===n.id)
    n.articles=articles.filter(a=>n.links.some(l=>l.refs.includes(a.id)))
  }

  // In verticale alcune curve passerebbero sotto le etichette dei nodi.
  const smallBends = {
    vita_potere:-82, test_lavoro:-180, lavoro_autorita:-50, lavoro_alienazione:-48,
    guerra_propaganda:90, lotta_stato:-220, mercato_fiducia:-3, verita_prassi:-46
  }

  function sky(){
    const c=$('#sky'), ctx=c.getContext('2d'), w=c.clientWidth, h=c.clientHeight
    const padX=(w-width)/2, padY=(h-height)/2
    const dpr=Math.min(devicePixelRatio,2)
    c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr)
    ctx.translate(padX,padY)
    let seed=81256
    const random=()=>((seed=seed*16807%2147483647)/2147483647)
    const glow=(x,y,r,color)=>{
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
    }
    glow(width*.34,height*.28,width*.52,'#2848754a')
    glow(width*.79,height*.32,width*.38,'#15484d38')
    glow(width*.28,height*.74,width*.34,'#382e652b')
    glow(width*.78,height*.75,width*.32,'#7542321e')
    for(let i=0;i<w*h/450;i++){
      const x=random()*w-padX,y=random()*h-padY,s=random()**5
      ctx.fillStyle='rgba(195,218,252,'+(.11+random()*.45)+')'
      ctx.beginPath();ctx.arc(x,y,.23+s*.63,0,Math.PI*2);ctx.fill()
      if(s>.98){
        glow(x,y,6,'#a2ccff44')
        ctx.fillStyle='#cee3ff77';ctx.fillRect(x-2.7,y-.25,5.4,.5);ctx.fillRect(x-.25,y-3,.5,6)
      }
    }
    ctx.save()
    ctx.translate(width*.495,height*.48)
    const radius=Math.min(width*.46,height*.53)
    for(const [r,flatten,angle,dash] of [[.98,.98,0,[]],[1,1,0,[1,5]],[1.68,.64,-.42,[4,7]],[1.52,.68,.38,[]]]){
      ctx.beginPath();ctx.ellipse(0,0,radius*r,radius*flatten,angle,0,Math.PI*2)
      ctx.setLineDash(dash);ctx.lineWidth=.8;ctx.strokeStyle='#9bb7e028';ctx.stroke()
    }
    ctx.setLineDash([])
    for(let i=0;i<180;i++){
      ctx.rotate(Math.PI/90)
      ctx.fillStyle= i%5?'#adcaf631':'#adcaf657';ctx.fillRect(radius*.98,0,i%5?2.5:7,.7)
    }
    ctx.restore()
  }
  const gradient = (id,color,stops)=>'<radialGradient id="'+id+'">'+stops.map(([offset,opacity])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+opacity+'"/>').join('')+'</radialGradient>'

  function draw(){
    width=stage.clientWidth;height=stage.clientHeight;portrait=width<652
    sky()
    const k=portrait?Math.min(1.25,width/390,height/540):Math.min(1.35,Math.max(.78,Math.min(width/990,height/660)))
    const defs=gradient('ombra-nodo','#000614',[[0,.95],[.42,.65],[1,0]])+Object.entries(groups).map(([id,{color}])=>
      gradient('aura-'+id,color,[[0,.6],[.23,.29],[.5,.08],[1,0]])+
      '<radialGradient id="orb-'+id+'" cx=".36" cy=".29" r=".74"><stop stop-color="#fff" stop-opacity=".94"/><stop offset=".48" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity=".8"/></radialGradient>'
    ).join('')
    let labels=''
    for(const n of nodes){
      const [u,v]=portrait?[n.mx,n.my]:[n.x,n.y]
      n.baseX=width*u/(portrait?390:1000)
      n.baseY=height*v/(portrait?540:700)
      const center=n.group==='centro', count=n.active.length
      const drift=k*(center ? .5 : 1)
      n.dx=drift*(portrait?2.2:7)
      n.dy=drift*(portrait?3:9)
      const radius=center?(portrait?10:21): (4.4+1.48*count)*(portrait?.57:1)
      const size=center?(portrait?18:30):(portrait?13.5+count*.31:16.5+count*1.05)
      const font=Math.max(portrait?11.8:14,size*k)
      const r=radius*k, ring=r+6*k, color=n.color
      n.radius=r
      n.orbit=ring+8*k
      resetMotion(n)
      n.depth=n.rise=0
      n.magnification=1
      const twoLines=portrait||width<820
      const lines=twoLines&&['ia','modi','proprieta','test','lotta','mistico'].includes(n.id)?n.name.split(/ (?=[^ ]+$)/):[n.name]
      let dy=r+(center?13:6)*k+font*.77
      if(portrait)dy=r+4*k+font*.77
      const label=lines.map((s,i)=>'<tspan x="0" y="'+(dy+font*i*.95)+'">'+s+'</tspan>').join('')
      const cross = [0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 -'+(ring+2)+'v-6" stroke="'+color+'" opacity=".95"/>').join('')
      labels+='<g class="node '+(center?'start':'')+'" id="n-'+n.id+'" role="button" aria-haspopup="dialog" tabindex="0" aria-label="'+n.name+', '+quantity(count)+'" data-node="'+n.id+'">'+
        '<circle r="'+Math.max(17,ring+3)+'" fill="transparent"/>'+
        '<ellipse class="shade" cy="'+(r*.29)+'" rx="'+(r*2.15)+'" ry="'+(r*.8)+'" fill="url(#ombra-nodo)" opacity="0" pointer-events="none"/>'+
        '<g class="face">'+
        '<circle class="aura" r="'+(r*(center?5:4.7))+'" fill="url(#aura-'+n.group+')" pointer-events="none"/>'+
        '<circle r="'+(r+3*k)+'" fill="none" stroke="'+color+'" opacity=".4" stroke-width=".8"/>'+
        '<g class="orbit">'+
          '<circle r="'+(ring+2*k)+'" fill="none" stroke="'+color+'" stroke-width=".9"/>'+
          '<circle r="'+n.orbit+'" fill="none" stroke="'+color+'" stroke-dasharray="1 3" opacity=".8"/>'+cross+
        '</g><circle r="'+r+'" fill="#121a27"/><circle class="dot" r="'+r+'" fill="url(#orb-'+n.group+')" stroke="'+color+'" stroke-width=".7"/></g>'+
        '<text aria-hidden="true" class="outline" font-size="'+font+'">'+label+'</text><text font-size="'+font+'">'+label+'</text></g>'
    }
    let paths='',colors=''
    for(const l of links){
      const c=byId[l.a].color,C=byId[l.b].color
      const bend=portrait?(smallBends[l.a+'_'+l.b]??l.bend):l.bend
      l.offset=bend*k*(portrait?.42:1)
      if(c!==C) colors+='<linearGradient gradientUnits="userSpaceOnUse" id="g'+l.id+'"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+C+'"/></linearGradient>'
      const paint=c===C?c:'url(#g'+l.id+')'
      paths+='<g class="edge" id="e-'+l.id+'" data-edge="'+l.id+'">'+
        '<path class="cast"/><path class="ribbon" fill="'+paint+'"/><path class="wire" stroke="'+paint+'"/></g>'
    }
    graph.innerHTML='<defs>'+defs+colors+'</defs><g id="plane"><g id="wires">'+paths+'</g>'+labels+'</g>'
    for(const n of nodes){
      n.el=$('#n-'+n.id)
      n.face=n.el.querySelector('.face')
      n.shade=n.el.querySelector('.shade')
      n.el.style.setProperty('--tone',n.color)
    }
    for(const l of links){
      l.el=$('#e-'+l.id)
      l.wire=l.el.querySelector('.wire')
      l.cast=l.el.querySelector('.cast')
      l.ribbon=l.el.querySelector('.ribbon')
      l.gradient=$('#g'+l.id)
    }
    moveGraph(0)
    transform();highlight()
  }

  // Molla a smorzamento critico. Conserva la velocità anche se il puntatore
  // cambia direzione e usa il tempo effettivo fra due fotogrammi.
  function spring(rate,value=0){
    let velocity=0
    return (target,seconds)=>{
      if(paused){
        velocity=0
        return value=target
      }
      if(value===target && velocity===0)return value
      const distance=value-target
      const impulse=velocity+distance*rate
      const decay=Math.exp(-rate*seconds)
      value=target+(distance+impulse*seconds)*decay
      velocity=(velocity-impulse*rate*seconds)*decay
      if(Math.abs(value-target)<.0005 && Math.abs(velocity)<.01){
        value=target
        velocity=0
      }
      return value
    }
  }

  let pointer=null, drag=null

  function resetPull(n){
    n.pullX=spring(21,n.shiftX)
    n.pullY=spring(21,n.shiftY)
  }

  function resetMotion(n){
    n.followX=spring(32);n.followY=spring(32)
    n.elevation=spring(23)
    n.shiftX=n.shiftY=n.targetX=n.targetY=0
    resetPull(n)
  }

  // La trazione si attenua prima che il nodo o il titolo escano dalla mappa.
  function limitPull(delta,room){
    return room>0?room*Math.tanh(delta/room):0
  }

  // Ogni nodo riceve lo spostamento dei vicini al fotogramma precedente.
  // Calcoliamo tutte le mete prima di muoverli, senza privilegiare un ordine.
  function pullNetwork(held){
    const dx=held.px-drag.x,dy=held.py-drag.y
    const limit=Math.min(width*.24,height*.29)
    const gain=1/Math.sqrt(1+(dx*dx+dy*dy)/(limit*limit))
    for(const n of nodes){
      if(n===held||!n.active.length)continue
      let x=0,y=0,total=0
      for(const l of n.links){
        if(!l.active)continue
        const other=byId[l.a===n.id?l.b:l.a]
        const direct=other===held
        const sx=direct?dx*gain:other.shiftX,sy=direct?dy*gain:other.shiftY
        // La trazione lungo il nesso è più forte di quella trasversale.
        const ax=other.baseX-n.baseX,ay=other.baseY-n.baseY
        const along=(sx*ax+sy*ay)/Math.max(1,ax*ax+ay*ay)
        const weight=direct?5:1
        x+=weight*(.67*sx+.33*ax*along)
        y+=weight*(.67*sy+.33*ay*along)
        total+=weight
      }
      // Il resto della forza richiama il nodo verso la sua posizione di riposo.
      const strength=.6/(total||1)
      n.targetX=limitPull(strength*x,(x<0?n.baseX:width-n.baseX)-n.side)
      n.targetY=limitPull(strength*y,y<0?n.baseY-n.orbit-n.dy:height-n.baseY-n.bottom)
    }
  }

  // La distanza si misura dalla posizione di riposo, in pixel dello schermo.
  // Anche con lo zoom, la spinta si esaurisce al centro e al limite del raggio.
  function follow(n,x,y,seconds){
    let dx=0,dy=0
    if(pointer && !paused && n.active.length){
      const vx=pointer.x-(x*scale+tx), vy=pointer.y-(y*scale+ty)
      const range=portrait?82:140
      const weight=.34*Math.max(0,1-(vx*vx+vy*vy)/(range*range))**2
      dx=vx*weight
      dy=vy*weight
    }
    n.px=x+n.followX(dx,seconds)/scale
    n.py=y+n.followY(dy,seconds)/scale
  }

  // Si solleva solo la sfera. Il titolo e il bersaglio del clic restano sul piano.
  function lift(n,seconds){
    const depth=n.elevation(n===hot?1:0,seconds)
    if(!depth && !n.depth)return
    n.depth=depth
    const orbit=n.orbit*scale
    const room=Math.max(0,n.py*scale+ty-orbit-2)
    const amount=depth*Math.min(1,room/(n.radius+8+.56*orbit))
    n.magnification=1+.56*amount
    n.rise=(n.radius+8)*amount/scale
    n.face.setAttribute('transform','translate(0 '+(-n.rise)+') scale('+n.magnification+')')
    n.shade.setAttribute('opacity',amount)
  }

  // Le due sponde seguono le tangenti della curva. Il loro spessore varia
  // con la profondità di ciascun estremo, anche nel passaggio tra due nodi.
  function normal(dx,dy,halfWidth){
    const size=halfWidth/(Math.hypot(dx,dy)||1)
    return [-dy*size,dx*size]
  }

  function drawLink(l){
    const a=byId[l.a], b=byId[l.b]
    const x=a.px, y=a.py-a.rise, X=b.px, Y=b.py-b.rise
    const offset=l.offset/Math.max(1,Math.hypot(X-x,b.py-a.py))
    const cx=(x+X)/2+(a.py-b.py)*offset
    const floorY=(a.py+b.py)/2+(X-x)*offset
    const cy=floorY-.3*(a.rise+b.rise)
    l.wire.setAttribute('d','M'+x+','+y+' Q'+cx+','+cy+' '+X+','+Y)
    const depth=Math.max(a.depth,b.depth)
    if(depth){
      const [ax,ay]=normal(cx-x,cy-y,(.55+1.12*a.depth)*a.magnification)
      const [bx,by]=normal(X-cx,Y-cy,(.55+1.12*b.depth)*b.magnification)
      const [mx,my]=normal(X-x,Y-y,.55+.62*(a.depth+b.depth))
      l.ribbon.setAttribute('d',
        'M'+(x+ax)+','+(y+ay)+' Q'+(cx+mx)+','+(cy+my)+' '+(X+bx)+','+(Y+by)+
        ' L'+(X-bx)+','+(Y-by)+' Q'+(cx-mx)+','+(cy-my)+' '+(x-ax)+','+(y-ay)+'Z')
      l.cast.setAttribute('d','M'+x+','+a.py+' Q'+cx+','+floorY+' '+X+','+b.py)
      l.cast.setAttribute('opacity',.28*depth)
    }else if(l.raised){
      l.ribbon.removeAttribute('d')
      l.cast.removeAttribute('d')
    }
    l.raised=depth>0
    if(l.gradient){
      l.gradient.setAttribute('x1',x);l.gradient.setAttribute('y1',y)
      l.gradient.setAttribute('x2',X);l.gradient.setAttribute('y2',Y)
    }
  }

  function position(n){
    n.el.setAttribute('transform','translate('+n.px+' '+n.py+')')
  }

  function moveGraph(seconds){
    const focus=document.activeElement
    const held=drag?.moved&&!paused?drag.node:null
    if(held)pullNetwork(held)
    // Durante la presa la risposta è rapida. Al rientro la molla ha più tempo.
    const pullStep=held?seconds:seconds*.5
    for(const [i,n] of nodes.entries()){
      if(n===drag?.node)continue
      if(n!==hot&&focus!==n.el)n.time+=seconds
      const t=n.time, ramp=Math.min(1,t/3)
      const x=n.baseX+n.dx*ramp*Math.sin(2*Math.PI*t/(14+i%6)+2.4*i)
      const y=n.baseY+n.dy*ramp*Math.cos(2*Math.PI*t/(11+i%7)+1.7*i)
      follow(n,x,y,seconds)
      n.shiftX=n.pullX(held?n.targetX:0,pullStep)
      n.shiftY=n.pullY(held?n.targetY:0,pullStep)
      n.px+=n.shiftX
      n.py+=n.shiftY
      position(n)
      lift(n,!hot&&(n.shiftX||n.shiftY)?pullStep:seconds)
    }
    for(const l of links)drawLink(l)
  }
  const motion=$('#net-motion')
  let paused=reduceMotion.matches, inView=false, frame=0, previous

  function animate(now){
    const dt=previous===undefined?0:Math.min(now-previous,80)/1000
    previous=now
    if(!drag||drag.node)moveGraph(dt)
    frame=requestAnimationFrame(animate)
  }

  function syncMotion(){
    motion.setAttribute('aria-pressed',String(paused))
    motion.title=paused?tr('Riprendi il movimento','Resume motion'):tr('Metti in pausa il movimento','Pause motion')
    motion.setAttribute('aria-label',motion.title)
    stage.classList.toggle('still',paused)
    cancelAnimationFrame(frame)
    previous=undefined
    if(opener)return
    if(paused&&width)moveGraph(0)
    if(!paused&&inView&&!document.hidden&&stage.clientWidth&&!document.querySelector(':modal'))frame=requestAnimationFrame(animate)
  }
  motion.onclick=()=>{paused=!paused;syncMotion()}
  reduceMotion.addEventListener('change',()=>{paused=reduceMotion.matches;syncMotion()})
  document.addEventListener('visibilitychange',syncMotion)
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting
    syncMotion()
  }).observe(stage)

  function transform(){
    tx=Math.min(width*.12,Math.max(width*(.88-scale),tx))
    ty=Math.min(height*.12,Math.max(height*(.88-scale),ty))
    if(scale===1)tx=ty=0
    $('#plane').setAttribute('transform','translate('+tx+' '+ty+') scale('+scale+')')
    $('#net-minus').disabled=scale<=1;$('#net-plus').disabled=scale>=3.5
    graph.classList.toggle('zoomed',scale>1)
    graph.style.touchAction=scale===1?'pan-y':'none'
  }

  function zoom(next,x=width/2,y=height/2){
    const before=scale
    scale=Math.max(1,Math.min(3.5,next))
    tx=x-(x-tx)*scale/before;ty=y-(y-ty)*scale/before;transform()
  }

  // Sui gruppi SVG touch-action da solo non basta. Evita sia lo scroll
  // durante la presa sia un secondo clic sul popup appena aperto.
  graph.addEventListener('touchstart',e=>{
    if(e.cancelable&&e.target.closest('.node'))e.preventDefault()
  },{passive:false})

  // La pressione decide cosa si sposta. Sullo sfondo si può solo
  // scorrere una mappa ingrandita, anche passando sopra altri nodi.
  graph.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0||dialog.open)return
    const node=byId[e.target.closest('.node')?.dataset.node]
    if(!node&&scale===1)return
    graph.setPointerCapture(e.pointerId)
    pointer=null
    setHot(node??null)
    drag={id:e.pointerId,node,startX:e.clientX,startY:e.clientY,
      x:node?node.px:tx,y:node?node.py:ty,moved:false}
    if(node)graph.classList.add('holding')
  })

  function placeNode(n,x,y){
    n.px=x;n.py=y
    position(n)
    for(const l of n.links)drawLink(l)
  }

  function moveDrag(e){
    if(drag?.id!==e.pointerId)return
    const {node:n,x,y,startX,startY}=drag
    const dx=e.clientX-startX,dy=e.clientY-startY
    if(!drag.moved&&Math.hypot(dx,dy)<3)return
    if(!n){
      drag.moved=true
      tx=x+dx;ty=y+dy;transform()
      return
    }
    if(!drag.moved){
      for(const p of nodes){
        if(!p.active.length)continue
        const label=p.el.querySelector('text').getBBox()
        p.side=Math.max(p.orbit,label.width/2)+p.dx
        p.bottom=label.y+label.height+p.dy
      }
      drag.next=n.el.nextSibling
      n.el.parentNode.append(n.el)
      drag.moved=true
    }
    // Conserva il punto della presa e l'altezza della sfera anche con lo zoom.
    placeNode(n,
      Math.max(n.side,Math.min(width-n.side,x+dx/scale)),
      Math.max(n.orbit+n.rise,Math.min(height-n.bottom,y+dy/scale)))
  }
  graph.addEventListener('pointermove',moveDrag)

  function finishDrag(released){
    if(!drag)return
    const {node:n,id,x,y,moved,next}=drag
    drag=null
    graph.classList.remove('holding')
    if(graph.hasPointerCapture(id))graph.releasePointerCapture(id)
    if(!n)return
    if(moved){
      n.el.parentNode.insertBefore(n.el,next)
      if(released){
        // Il nodo in mano segue il puntatore direttamente. Conserviamo anche
        // il suo scostamento, già parziale se lo si riafferra durante il rientro.
        n.shiftX+=n.px-x
        n.shiftY+=n.py-y
        for(const node of nodes)resetPull(node)
      }
    }
    if(released)show(n)
    else{
      clearHover()
      if(moved)moveGraph(0)
    }
  }
  graph.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    moveDrag(e)
    finishDrag(true)
  })
  for(const type of ['pointercancel','lostpointercapture'])graph.addEventListener(type,e=>{
    if(drag?.id===e.pointerId)finishDrag(false)
  })

  function highlight(){
    const connected=new Set([hot?.id])
    const wires=$('#wires')
    for(const l of links){
      const related=hot?.links.includes(l)&&l.active
      if(related){connected.add(l.a);connected.add(l.b);wires.append(l.el)}
      l.el.classList.toggle('off',!l.active)
      l.el.classList.toggle('join',!!related)
      l.el.classList.toggle('dim',!!hot&&!related)
    }
    for(const n of nodes){
      n.el.classList.toggle('off',!n.active.length)
      n.el.classList.toggle('dim',!!hot&&!connected.has(n.id))
      n.el.classList.toggle('hot',n===hot)
      n.el.setAttribute('tabindex',n.active.length?0:-1)
    }
  }

  function setHot(node){
    if(hot===node)return
    hot=node
    highlight()
    if(paused&&!opener)moveGraph(0)
  }

  function clearHover(){
    pointer=null
    setHot(null)
  }

  function hover(e){
    if(e.pointerType==='touch'||e.buttons||drag||dialog.open)return
    const rect=graph.getBoundingClientRect()
    pointer={x:e.clientX-rect.left,y:e.clientY-rect.top}
    const target=e.target.closest('.node')
    setHot(target?byId[target.dataset.node]:null)
  }
  graph.addEventListener('pointerover',hover)
  graph.addEventListener('pointermove',hover)
  graph.addEventListener('pointerleave',()=>{if(!drag)clearHover()})
  window.addEventListener('blur',()=>{finishDrag(false);clearHover()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDrag(false)})

  function show(n){
    if(!n?.active.length||dialog.open)return
    opener=n
    clearHover()
    dialog.style.setProperty('--tone',n.color)
    $('#net-group').textContent=groupName(n.group)
    $('#net-concept').textContent=n.name
    $('#net-count').textContent=quantity(n.active.length)+(n.active.length<n.articles.length?tr(' con i filtri attivi',' matching filters'):'')
    const list=$('#net-list')
    list.replaceChildren()
    for(const a of n.active){
      const li=document.createElement('li')
      const link=a.entry.querySelector('h2 a').cloneNode(false)
      link.removeAttribute('aria-describedby')
      link.innerHTML='<img alt=""><span><small></small><span class="net-title"></span></span><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#out"/></svg>'
      if(a.image)link.querySelector('img').src=a.image.src
      else link.querySelector('img').remove()
      link.querySelector('small').textContent=a.entry.querySelector('.meta strong').textContent+' · '+a.entry.querySelector('time').textContent+(link.pathname.endsWith('.pdf')?' · PDF':'')
      link.querySelector('.net-title').textContent=a.entry.querySelector('h2 a').textContent.trim()
      li.append(link);list.append(li)
    }
    dialog.showModal()
    list.scrollTop=0
    syncMotion()
  }
  graph.addEventListener('click',e=>{
    // Le attivazioni assistive possono arrivare senza eventi del puntatore.
    if(e.detail===0)show(byId[e.target.closest('.node')?.dataset.node])
  })
  graph.addEventListener('keydown',e=>{
    if(!drag&&e.target.dataset.node&&['Enter',' '].includes(e.key)){
      e.preventDefault();show(byId[e.target.dataset.node])
    }
  })
  dialog.addEventListener('close',()=>{
    fitGraph()
    opener?.el.focus({preventScroll:true})
    opener=null
    syncMotion()
  })
  for(const modal of [dialog,criteria]){
    modal.querySelector('.net-close').onclick=()=>modal.close()
    modal.addEventListener('click',e=>{
      if(e.target!==modal)return
      const r=modal.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
    })
  }

  // Quando il popup nasconde la barra di scorrimento la mappa può allargarsi
  // per un istante. Verifichiamo le dimensioni effettive solo alla chiusura.
  function fitGraph(){
    if(!dialog.open&&(width!==stage.clientWidth||height!==stage.clientHeight))resizeGraph()
  }

  function resizeGraph(){
    finishDrag(false)
    if(!stage.clientWidth||!stage.clientHeight)return
    clearHover()
    scale=1;tx=ty=0
    draw()
  }

  function filters(){
    const available=articles.filter(a=>!a.entry.hidden)
    const ids=new Set(available.map(a=>a.id))
    for(const n of nodes)n.active=n.articles.filter(a=>ids.has(a.id))
    for(const l of links)l.active=l.refs.some(id=>ids.has(id))
    $('#net-done').textContent=tr('Mostra ','Show ')+quantity(available.length)
    $('#net-none').hidden=available.length>0
    const applied=[
      $('.filters [aria-pressed=true]:not([data-topic=""]) span')?.textContent,
      sourceSelect.value&&sourceSelect.selectedOptions[0].textContent,
      $('#query').value
    ].filter(Boolean)
    $('#net-clear').disabled=!applied.length
    $('#net-current').hidden=!applied.length
    $('#net-filter').classList.toggle('on',!!applied.length)
    $('#net-current span').textContent=applied.join(' · ')
    resizeGraph()
  }

  function refresh(){
    const night=root.classList.contains('night')
    for(const group of Object.values(groups))group.color=night?group.night:group.day
    for(const n of nodes){
      n.name=tr(n.it,n.en)
      n.color=groups[n.group].color
    }
    const legend=$('#net-legend')
    legend.replaceChildren()
    for(const key of Object.keys(groups)){
      if(key==='centro')continue
      const item=document.createElement('span')
      item.style.setProperty('--tone',groups[key].color)
      const dot=document.createElement('i')
      dot.className='net-bead'
      item.append(dot,groupName(key))
      legend.append(item)
    }
    for(const b of all('.net-zoom button:not(#net-motion)'))b.title=b.getAttribute('aria-label')
    viewLabel()
    filters()
    syncMotion()
  }

  function toggleMenu(open){
    menu.hidden=!open
    switcher.setAttribute('aria-expanded',String(open))
  }

  function viewLabel(){
    const current=menu.querySelector('[data-layout="'+section.dataset.layout+'"]')
    switcher.querySelector('span').textContent=current.textContent
    switcher.querySelector('use').setAttribute('href',current.querySelector('use').getAttribute('href'))
    switcher.setAttribute('aria-label',tr('Visualizzazione, ','View, ')+current.textContent)
  }

  function layout(value){
    clearHover()
    section.dataset.layout=value
    if(value==='map')$('#net-fields').append(fields)
    else{
      catalog.prepend(fields)
      $('#results').classList.toggle('tiles',value==='grid')
    }
    for(const b of menu.children)b.setAttribute('aria-pressed',String(b.dataset.layout===value))
    viewLabel()
    toggleMenu(false)
    resizeGraph()
    syncMotion()
  }
  switcher.onclick=()=>toggleMenu(menu.hidden)
  for(const b of menu.children)b.onclick=()=>{layout(b.dataset.layout);switcher.focus({preventScroll:true})}
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{if(!e.target.closest('.net-picker'))toggleMenu(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')finishDrag(false)
    if(e.key==='Escape'&&!menu.hidden){toggleMenu(false);switcher.focus()}
  })
  $('#net-filter').onclick=()=>{criteria.showModal();if(matchMedia('(pointer:fine)').matches)$('#query').focus()}
  $('#net-clear').onclick=()=>$('#reset').click()
  $('#net-current button').onclick=()=>{$('#reset').click();$('#net-filter').focus({preventScroll:true})}
  $('#net-done').onclick=()=>criteria.close()
  document.addEventListener('nzq:filtri',()=>queueMicrotask(filters))
  document.addEventListener('nzq:lingua',refresh)
  document.addEventListener('nzq:sezione',e=>{
    if(e.detail.id==='articoli')layout('map')
    else{finishDrag(false);dialog.close();criteria.close();toggleMenu(false)}
  })
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class','data-stile']})
  for(const el of [criteria,$('#searchBox')])new MutationObserver(syncMotion).observe(el,{attributes:true,attributeFilter:['open']})
  $('#net-reset').onclick=resizeGraph
  for(const [id,factor] of [['plus',1.3],['minus',1/1.3]]){
    $('#net-'+id).onclick=()=>{finishDrag(false);clearHover();zoom(scale*factor)}
  }
  graph.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault()
    if(drag)return
    clearHover()
    const r=graph.getBoundingClientRect()
    zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)
  },{passive:false})
  new ResizeObserver(fitGraph).observe(stage)
  section.dataset.layout='map'
  $('#net-fields').append(fields)
  refresh()
}
