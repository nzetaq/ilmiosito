{
  const covers = Array.from(document.querySelectorAll('.scena'))
  const buttons = Array.from(document.querySelectorAll('.sommario button'))
  const number = n => String(n).padStart(2,'0')
  let current = 0
  function select(index){
    current = (index + covers.length) % covers.length
    covers.forEach((cover,i)=>{
      cover.hidden = i!==current
      buttons[i].setAttribute('aria-pressed',i===current)
    })
    document.querySelector('#position').textContent = number(current+1)+' / '+number(covers.length)
    document.querySelector('.richiamo p').hidden = current!==0
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i))
  const prev = document.querySelector('#prev')
  const next = document.querySelector('#next')
  prev.onclick=()=>select(current-1)
  next.onclick=()=>select(current+1)
  document.querySelector('#lang').addEventListener('click',()=>{
    const en = document.documentElement.lang==='en'
    prev.setAttribute('aria-label',en?'Previous':'Precedente')
    next.setAttribute('aria-label',en?'Next':'Successivo')
  })
  select(0)
}
