// Eyes lead the turn. The softer body follows with a little overshoot.
export function followPointer(svg) {
  const body = svg.firstChild
  const gaze = svg.querySelector('.gaze')
  let pointer, frame, last
  const axis = () => ({eye:0, lean:0, velocity:0})
  const x = axis(), y = axis()

  function step(a, target, dt) {
    a.eye += (target-a.eye)*(1-Math.exp(-28*dt))
    a.velocity += (180*(target-a.lean)-17*a.velocity)*dt
    a.lean += a.velocity*dt
    return Math.abs(a.eye-target)+Math.abs(a.lean-target)+Math.abs(a.velocity)
  }

  function tick(now) {
    const dt = Math.min(.032,(now-last)/1000)
    last = now
    let dx = 0, dy = 0
    if(pointer) {
      const rect = svg.getBoundingClientRect()
      dx = pointer.clientX-rect.left-rect.width/2
      dy = pointer.clientY-rect.top-rect.height/2
      const scale = Math.hypot(dx,dy,rect.width*.42,1)
      dx /= scale
      dy /= scale
    }
    const error = step(x,dx,dt)+step(y,dy,dt)
    // Stretch along the line of sight and compress across it.
    const u = x.lean, v = y.lean
    const a = .075*(u*u-v*v), b = .15*u*v
    body.setAttribute('transform',`matrix(${1+a} ${b} ${b} ${1-a} ${10*u} ${10*v})`)
    gaze.setAttribute('transform',`translate(${21*x.eye} ${19*y.eye})`)
    frame = error>.001 ? requestAnimationFrame(tick) : null
  }

  function move(event) {
    pointer = event?.type==='pointermove' && event.pointerType!=='touch' ? event : null
    if(!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  window.addEventListener('pointermove',move)
  document.addEventListener('pointerleave',move)
  window.addEventListener('blur',move)
  return ()=>{
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove',move)
    document.removeEventListener('pointerleave',move)
    window.removeEventListener('blur',move)
    body.removeAttribute('transform')
    gaze.removeAttribute('transform')
  }
}
