// Idle glances use the character seed so a crowd never moves in lockstep.
export function wander(svg, seed, setSleeping) {
  const look = svg.querySelector('.bk-wander')
  let timer, count = 0
  function glance(){
    if(count===0) svg.dispatchEvent(new Event('blobkit-rest'))
    if(count === 4){
      look.style.transform = ''
      setSleeping(true)
      return
    }
    const phase = seed*13 + ++count*2.7
    look.style.transform = `translate(${12*Math.sin(phase)}px,${6*Math.cos(phase)}px)`
    timer = setTimeout(glance, 1450+550*Math.sin(phase))
  }
  function wake(event){
    clearTimeout(timer)
    look.style.transform = ''
    setSleeping(false)
    count = 0
    if(event?.buttons) return
    timer = setTimeout(glance, 4000+(seed*691)%2600)
  }
  const events = ['pointermove','pointerdown','pointerup','pointercancel','keydown']
  events.forEach(name=>window.addEventListener(name,wake))
  wake()
  return ()=>{
    clearTimeout(timer)
    events.forEach(name=>window.removeEventListener(name,wake))
    look.style.transform = ''
    setSleeping(false)
  }
}

export function stretch(svg){
  const layer = svg.querySelector('.bk-pull')
  let start, dragged=false, bounce
  function down(e){
    if(!e.isPrimary || e.button!==0) return
    start = e
    dragged = false
  }
  function pull(e){
    if(e.pointerId!==start?.pointerId) return
    const x=e.clientX-start.clientX, y=e.clientY-start.clientY
    const distance=Math.hypot(x,y)
    if(!dragged && distance<6) return
    if(!dragged){
      svg.setPointerCapture(e.pointerId)
      bounce?.cancel()
      dragged=true
    }
    const amount=Math.tanh(distance/Math.max(1,svg.getBoundingClientRect().width*.4))
    const angle=Math.atan2(y,x)
    const length=1+.22*amount
    layer.style.transform=`rotate(${angle}rad) translateX(${35*amount}px) scale(${length},${1/Math.sqrt(length)}) rotate(${-angle}rad)`
  }
  function release(e){
    if(!start || (e.pointerId!=null && start.pointerId!==e.pointerId)) return
    start=null
    if(!dragged) return
    const from=layer.style.transform
    layer.style.transform=''
    const spring='linear(0, .34 8%, .92 18%, 1.22 28%, 1.14 37%, 1 48%, .94 58%, 1.02 78%, 1)'
    bounce=layer.animate([{transform:from},{transform:'none'}],{
      duration:560,easing:CSS.supports('animation-timing-function',spring)?spring:'cubic-bezier(.15,1.8,.4,1)'
    })
    // Only the synthetic click following this pointerup belongs to the drag.
    setTimeout(()=>{dragged=false},0)
  }
  function click(e){
    if(dragged && e.detail){e.preventDefault();e.stopImmediatePropagation()}
  }
  const handlers={pointermove:pull,pointerup:release,pointercancel:release,blur:release}
  svg.addEventListener('pointerdown',down)
  svg.addEventListener('click',click,true)
  for(const [name,fn] of Object.entries(handlers)) window.addEventListener(name,fn)
  return ()=>{
    bounce?.cancel()
    layer.style.transform=''
    svg.removeEventListener('pointerdown',down)
    svg.removeEventListener('click',click,true)
    for(const [name,fn] of Object.entries(handlers)) window.removeEventListener(name,fn)
  }
}
