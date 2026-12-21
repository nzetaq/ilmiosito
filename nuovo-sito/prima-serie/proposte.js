const root=document.documentElement
const all=s=>[...document.querySelectorAll(s)]
function page(){
 const id=['articoli','tesi'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
 root.dataset.page=id
 for(const section of all('section')) section.hidden=section.id!=='sec-'+id
 for(const link of all('nav a')) {
  if(link.hash==='#'+id) link.setAttribute('aria-current','page')
  else link.removeAttribute('aria-current')
 }
 window.scrollTo(0,0)
}
window.onhashchange=page
page()
for(const button of all('[data-fonte]')) button.onclick=()=>{
 for(const b of all('[data-fonte]')) b.setAttribute('aria-pressed',b===button)
 for(const article of all('[data-source]')) article.hidden=button.dataset.fonte!=='tutti' && article.dataset.source!==button.dataset.fonte
 for(const group of all('.au-anno-gruppo')) group.hidden=!group.querySelector('article:not([hidden])')
}
function labels(){
 const night=root.classList.contains('night')
 const label=root.lang==='it'?(night?'Giorno':'Notte'):(night?'Day':'Night')
 mode.title=label
 mode.setAttribute('aria-label',label)
}
const mode=document.querySelector('#mode')
mode.onclick=()=>{
 const night=root.classList.toggle('night')
 mode.querySelector('svg').innerHTML=night?'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>':'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'
 labels()
}
labels()
document.querySelector('#lang').onclick=e=>{
 root.lang=root.lang==='it'?'en':'it'
 e.currentTarget.textContent=root.lang==='it'?'EN':'IT'
 for(const el of all('[data-en]')){
  el.dataset.it??=el.textContent
  el.textContent=el.dataset[root.lang]
 }
 labels()
}
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const art={
 carta:'<circle cx="314" cy="103" r="81" fill="var(--accent)"/>'+repeat(3,j=>repeat(38,i=>{
 const y=95+46*j+i*2.7
 const line=repeat(97,k=>{
 const x=k*5.2-5
 return (k?'L':'M')+x+' '+(y+28*Math.sin(x/79+j*2+i*.018)+9*Math.cos(x/37+j)+25*Math.sin(x/120+1)).toFixed(1)
 })
 return '<path d="'+line+'V310H0" fill="var(--bg)" stroke="currentColor" stroke-width="1.1"/>'
 })),
 forma:'<circle cx="144" cy="140" r="140" fill="var(--accent)"/><path d="M140 280 340 0h140L280 280Z" fill="currentColor"/>'+repeat(17,i=>'<path d="M'+(300+i*11)+' 280l200-280" stroke="currentColor" stroke-width="4"/>'),
 orbita:repeat(48,i=>'<ellipse cx="240" cy="140" rx="206" ry="78" transform="rotate('+(i*.85-20)+' 240 140)" stroke="var(--accent)" fill="none" stroke-width=".92"/>')+'<circle cx="240" cy="140" r="36" fill="currentColor"/>'
}
function style(id){
 root.dataset.style=id
 document.querySelector('.art').innerHTML=art[id]
 for(const b of all('.styles button')) b.setAttribute('aria-pressed',b.value===id)
}
for(const b of all('.styles button')) b.onclick=()=>style(b.value)
style('carta')
