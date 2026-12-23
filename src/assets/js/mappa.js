import { groups, nodes, links } from './concetti.js'

export function avviaMappa(entries,tr){
  const root=document.documentElement
  const $=s=>document.querySelector(s)
  const all=s=>document.querySelectorAll(s)
  const sourceSelect=$('#source')
  const section=$('#sec-articoli'),graph=$('#graph'),stage=$('#stage'),hand=$('#net-pointer')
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
    const c=$('#sky'), ctx=c.getContext('2d'), w=c.parentElement.clientWidth, h=height
    const dpr=Math.min(devicePixelRatio,2)
    c.width=w*dpr;c.height=h*dpr;c.style.width=w+'px';c.style.height=h+'px';ctx.scale(dpr,dpr)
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
      const x=random()*w,y=random()*h,s=random()**5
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
    const defs=Object.entries(groups).map(([id,{color}])=>
      gradient('aura-'+id,color,[[0,.6],[.23,.29],[.5,.08],[1,0]])+
      '<radialGradient id="orb-'+id+'" cx=".36" cy=".29" r=".74"><stop stop-color="#fff" stop-opacity=".94"/><stop offset=".48" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity=".8"/></radialGradient>'
    ).join('')
    let labels=''
    for(const n of nodes){
      const [u,v]=portrait?[n.mx,n.my]:[n.x,n.y]
      n.baseX=width*u/(portrait?390:1000); n.baseY=height*v/(portrait?540:700)
      const center=n.group==='centro', count=n.active.length
      const drift=k*(center ? .5 : 1)
      n.dx=drift*(portrait?2.2:7)
      n.dy=drift*(portrait?3:9)
      const radius=center?(portrait?10:21): (4.4+1.48*count)*(portrait?.57:1)
      const size=center?(portrait?18:30):(portrait?13.5+count*.31:16.5+count*1.05)
      const font=Math.max(portrait?11.8:14,size*k)
      const r=radius*k, ring=r+6*k, color=n.color
      const twoLines=portrait||width<820
      const lines=twoLines&&['ia','modi','proprieta','test','lotta'].includes(n.id)?n.name.split(/ (?=[^ ]+$)/):[n.name]
      let dy=r+(center?13:6)*k+font*.77
      if(portrait)dy=r+4*k+font*.77
      const label=lines.map((s,i)=>'<tspan x="0" y="'+(dy+font*i*.95)+'">'+s+'</tspan>').join('')
      const cross = [0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 -'+(ring+2)+'v-6" stroke="'+color+'" opacity=".95"/>').join('')
      labels+='<g class="node '+(center?'start':'')+'" id="n-'+n.id+'" role="button" aria-haspopup="dialog" tabindex="0" aria-label="'+n.name+', '+quantity(count)+'" data-node="'+n.id+'">'+
        '<circle r="'+Math.max(17,ring+3)+'" fill="transparent"/>'+
        '<circle class="aura" r="'+(r*(center?5:4.7))+'" fill="url(#aura-'+n.group+')" pointer-events="none"/>'+
        '<circle r="'+(r+3*k)+'" fill="none" stroke="'+color+'" opacity=".4" stroke-width=".8"/>'+
        '<g class="orbit">'+
          '<circle r="'+(ring+2*k)+'" fill="none" stroke="'+color+'" stroke-width=".9"/>'+
          '<circle r="'+(ring+8*k)+'" fill="none" stroke="'+color+'" stroke-dasharray="1 3" opacity=".8"/>'+cross+
        '</g><circle r="'+r+'" fill="#121a27"/><circle class="dot" r="'+r+'" fill="url(#orb-'+n.group+')" stroke="'+color+'" stroke-width=".7"/>'+
        '<text aria-hidden="true" class="outline" font-size="'+font+'">'+label+'</text><text font-size="'+font+'">'+label+'</text></g>'
    }
    let paths='',colors=''
    for(const l of links){
      const c=byId[l.a].color,C=byId[l.b].color
      const bend=portrait?(smallBends[l.a+'_'+l.b]??l.bend):l.bend
      l.offset=bend*k*(portrait?.42:1)
      if(c!==C) colors+='<linearGradient gradientUnits="userSpaceOnUse" id="g'+l.id+'"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+C+'"/></linearGradient>'
      paths+='<g class="edge" id="e-'+l.id+'" data-edge="'+l.id+'"><path class="wire" stroke="'+(c===C?c:'url(#g'+l.id+')')+'"/></g>'
    }
    graph.innerHTML='<defs>'+defs+colors+'</defs><g id="plane">'+paths+labels+'</g>'
    for(const n of nodes){
      n.el=$('#n-'+n.id)
      n.el.style.setProperty('--tone',n.color)
    }
    for(const l of links){
      l.el=$('#e-'+l.id)
      l.gradient=$('#g'+l.id)
    }
    moveGraph(0)
    transform();highlight()
  }

  // Ogni nodo ha il suo tempo. Quando il puntatore lo lascia, riparte da dove si era fermato.
  const held=new Set()

  function moveGraph(seconds){
    const focus=document.activeElement
    for(const [i,n] of nodes.entries()){
      if(!held.has(n.id)&&focus!==n.el)n.time+=seconds
      const t=n.time, ramp=Math.min(1,t/3)
      n.px=n.baseX+n.dx*ramp*Math.sin(2*Math.PI*t/(14+i%6)+2.4*i)
      n.py=n.baseY+n.dy*ramp*Math.cos(2*Math.PI*t/(11+i%7)+1.7*i)
      n.el.setAttribute('transform','translate('+n.px+' '+n.py+')')
    }

    for(const l of links){
      const {px:x,py:y}=byId[l.a],{px:X,py:Y}=byId[l.b]
      const b=l.offset/Math.hypot(X-x,Y-y)
      const d='M'+x+','+y+' Q'+((X+x)/2+(y-Y)*b)+','+((Y+y)/2+(X-x)*b)+' '+X+','+Y
      l.el.firstElementChild.setAttribute('d',d)

      if(l.gradient){
        l.gradient.setAttribute('x1',x);l.gradient.setAttribute('y1',y)
        l.gradient.setAttribute('x2',X);l.gradient.setAttribute('y2',Y)
      }
    }
  }
  const motion=$('#net-motion')
  let paused=reduceMotion.matches, inView=false, frame=0, previous

  function animate(now){
    const dt=previous===undefined?0:Math.min(now-previous,80)/1000
    previous=now
    if(!drag)moveGraph(dt)
    frame=requestAnimationFrame(animate)
  }

  function syncMotion(){
    motion.setAttribute('aria-pressed',String(paused))
    motion.title=paused?tr('Riprendi il movimento','Resume motion'):tr('Metti in pausa il movimento','Pause motion')
    motion.setAttribute('aria-label',motion.title)
    stage.classList.toggle('still',paused)
    cancelAnimationFrame(frame)
    previous=undefined
    if(!paused&&inView&&!document.hidden&&stage.clientWidth&&!document.querySelector(':modal'))frame=requestAnimationFrame(animate)
  }
  motion.onclick=()=>{paused=!paused;syncMotion()}
  reduceMotion.addEventListener('change',()=>{paused=reduceMotion.matches;syncMotion()})
  document.addEventListener('visibilitychange',syncMotion)
  dialog.addEventListener('close',syncMotion)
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
    graph.style.touchAction=scale===1?'pan-y':'none'
  }

  function zoom(next,x=width/2,y=height/2){
    const before=scale
    scale=Math.max(1,Math.min(3.5,next))
    tx=x-(x-tx)*scale/before;ty=y-(y-ty)*scale/before;transform()
  }
  let drag=null, dragged=false
  graph.addEventListener('pointerdown',e=>{
    dragged=false
    if(scale>1)drag={x:e.clientX,y:e.clientY,tx,ty}
  })
  graph.addEventListener('pointermove',e=>{
    if(!drag)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)>5){
      clearHover();graph.setPointerCapture(e.pointerId);dragged=true
      tx=drag.tx+dx;ty=drag.ty+dy;transform()
    }
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,()=>{drag=null})

  function highlight(){
    const connected=new Set([hot?.id])
    for(const l of links){
      const related=hot?.links.includes(l)&&l.active
      if(related){connected.add(l.a);connected.add(l.b)}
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

  function clearHover(){
    hand.hidden=true
    held.clear()
    if(hot){hot=null;highlight()}
  }
  // La punta resta sul bordo del nodo. In alto il polso si abbassa per rimanere in vista.
  function point(n){
    if(hot===n)return
    clearHover();hot=n;held.add(n.id);highlight()
    hand.hidden=false
    const x=n.px*scale+tx, y=n.py*scale+ty
    const r=Number(n.el.querySelector('.dot').getAttribute('r'))*1.16*scale+1
    const reach=hand.offsetWidth+8
    const side=x>width-r-reach?-1:1
    const angle=Math.max(-.55,Math.min(.2,(.21*reach-y)/(r+reach)))
    hand.style.setProperty('--tone',n.color)
    hand.style.transform='translate('+(x+side*r*Math.cos(angle))+'px,'+(y+r*Math.sin(angle))+'px) scaleX('+side+') rotate('+angle+'rad)'
  }

  function hover(e){
    if(e.pointerType==='touch'||e.buttons||drag||dialog.open)return
    const target=e.target.closest('.node')
    if(target)point(byId[target.dataset.node])
    else clearHover()
  }
  graph.addEventListener('pointerover',hover)
  graph.addEventListener('pointermove',hover)
  graph.addEventListener('pointerleave',clearHover)
  graph.addEventListener('focusin',e=>{if(e.target.dataset.node)held.add(e.target.dataset.node)})
  graph.addEventListener('focusout',e=>{if(!hot)held.clear()})
  window.addEventListener('blur',clearHover)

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
    if(!dragged)show(byId[e.target.closest('.node')?.dataset.node])
  })
  graph.addEventListener('keydown',e=>{
    if(e.target.dataset.node&&['Enter',' '].includes(e.key)){
      e.preventDefault();show(byId[e.target.dataset.node])
    }
  })
  dialog.addEventListener('close',()=>{
    opener?.el.focus({preventScroll:true})
    opener=null
  })
  for(const modal of [dialog,criteria]){
    modal.querySelector('.net-close').onclick=()=>modal.close()
    modal.addEventListener('click',e=>{
      if(e.target!==modal)return
      const r=modal.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
    })
  }

  function resizeGraph(){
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
    else{dialog.close();criteria.close();toggleMenu(false)}
  })
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class','data-stile']})
  for(const el of [criteria,$('#searchBox')])new MutationObserver(syncMotion).observe(el,{attributes:true,attributeFilter:['open']})
  for(const [id,factor] of [['plus',1.3],['minus',1/1.3],['reset',0]]){
    $('#net-'+id).onclick=()=>{clearHover();zoom(scale*factor)}
  }
  graph.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return
    e.preventDefault();clearHover()
    const r=graph.getBoundingClientRect()
    zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)
  },{passive:false})
  new ResizeObserver(()=>{if(width!==stage.clientWidth||height!==stage.clientHeight)resizeGraph()}).observe(stage)
  section.dataset.layout='map'
  $('#net-fields').append(fields)
  refresh()
}
