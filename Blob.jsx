import {wander,stretch} from './behavior'
import {followPointer} from './follow'
import React, {useEffect, useRef, useState} from 'react'

// Half height, inward slant, arch, stroke width, head tilt, vertical stretch
const poses = {
  Calm: [13,0,0,13,0,1],
  Happy: [0,0,22,10,7,1.04],
  Sad: [9,-7,0,12,-9,.91],
  Angry: [5,10,0,12,0,.94],
  Surprised: [10,0,0,21,-5,1.1],
  Wink: [13,0,0,12,-7,1.02,0,0,19],
  Skeptical: [4,2,0,12,8,.97,12,0,0],
  Confused: [14,0,0,12,-14,1,6,-3,0],
  Sleepy: [0,0,-13,9,12,.87],
}
// Expand symmetric poses so both eyes interpolate independently.
for(const pose of Object.values(poses)){
  if(pose.length===6) pose.push(...pose.slice(0,3))
}
export const emotions = Object.keys(poses)
export const shapes = ['round','square','cloud','triangle','bean','diamond','drop','oval']

function outline(shape, seed) {
  const power = shape === 'square' ? 4 : shape === 'diamond' ? 1.4 : 2
  const points = Array.from({length:96}, (_,i)=>{
    const a = i*Math.PI/48, x = Math.cos(a), y = Math.sin(a)
    let r = 83 / (Math.abs(x)**power + Math.abs(y)**power)**(1/power)
    r *= 1 + .023*Math.sin(3*a+seed) + .014*Math.cos(2*a-seed)
    if(shape==='cloud') r *= .97 + .099*Math.cos(6*a+seed)
    if(shape==='triangle') r *= 1 + .137*Math.sin(3*a)
    if(shape==='bean') r *= 1 + .11*Math.sin(2*a) + .075*Math.cos(3*a)
    const taper = shape==='drop' ? .86+.31*y : shape==='oval' ? 1.09 : 1
    return [x*r*taper,y*r*(shape==='oval'?.86:1)+(shape==='triangle'?10:0)]
  })
  return 'M'+points.join('L')+'Z'
}

function eyePath(pose,i) {
  const [height,slant,arch] = i ? pose.slice(6) : pose
  const s = i ? -slant : slant
  const w = Math.abs(arch)*(arch<0?.94:.52)
  return `M${-s-w} ${-height+arch/2} Q0 ${-arch*1.5} ${s+w} ${height+arch/2}`
}

function transform([,,,,tilt,stretch]){
  return `rotate(${tilt}) scale(${1/Math.sqrt(stretch)} ${stretch})`
}

function paint(svg, pose, blink=1) {
  svg.firstChild.firstChild.setAttribute('transform',transform(pose))
  svg.querySelectorAll('path.eye').forEach((path,i)=>{
    path.setAttribute('d',eyePath(pose,i))
    path.setAttribute('stroke-width',pose[3])
    path.setAttribute('transform',`translate(${i?21:-21} 0) scale(1 ${blink})`)
  })
}

// Tempo controls breathing, blinking and expression changes together.
const tempos = {balanced:1, shy:.82, energetic:1.55, sleepy:.55, curious:1.16}
export const personalities = Object.keys(tempos)
export const agentStates = ['idle','listening','thinking','speaking','celebrating']

const palette = ['#ff6810','#995aff','#05b8a5','#171719','#1385ff','#ffae00','#ff388d','#96673f']
export function Blob({seed:key,shape,color,emotion='calm',personality='balanced',state='idle',paused=false,eyesOnly=false,autonomous=false,draggable=false,followCursor:follow=true,size,className}) {
  const seed = typeof key==='string'
    ? [...key].reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,7)%10000
    : Math.abs(key ?? 1)%10000
  shape ??= key==null ? 'round' : shapes[Math.floor(seed)%shapes.length]
  color ??= key==null ? '#121212' : palette[Math.floor(seed/8)%palette.length]
  emotion = emotion.charAt(0).toUpperCase()+emotion.slice(1)
  const tempo = tempos[personality] ?? 1
  const still = paused || eyesOnly
  const ref = useRef(null)
  const [sleeping,setSleeping]=useState(false)
  const idle=autonomous && !still && state==='idle'
  const requested=emotion
  useEffect(()=>{
    if(idle && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      return wander(ref.current,seed,setSleeping)
  },[idle,seed,requested])
  useEffect(()=>{
    if(draggable && !still && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      return stretch(ref.current)
  },[draggable,still])
  if(idle && sleeping) emotion='Sleepy'
  const initial = useRef(poses[emotion] || poses.Calm).current
  useEffect(()=>{
    if(follow && !paused && !eyesOnly && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      return followPointer(ref.current)
  },[follow,paused,eyesOnly])
  const pose = useRef(poses[emotion] || poses.Calm)
  useEffect(()=>{
    const svg = ref.current
    const target = poses[emotion] || poses.Calm
    const start = pose.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if(paused || reduced || eyesOnly){
      pose.current = target
      paint(svg,target)
      return
    }
    let frame
    const begin = performance.now()
    let lastPose, lastBlink
    function tick(now){
      const t = Math.min(1,Math.max(0,(now-begin)*tempo/490))
      if(pose.current !== target){
        // Damped spring with a short rebound before settling.
        const ease = 1-Math.exp(-7*t)*(Math.cos(10*t)+.7*Math.sin(10*t))
        pose.current = t===1 ? target : start.map((v,i)=>v+(target[i]-v)*ease)
      }
      const phase = ((now*tempo+seed*837)%(3600+seed%5*431))
      const blink = 1-.86*Math.max(0,1-Math.abs(phase-110)/100)
      if(lastPose !== pose.current || lastBlink !== blink){
        paint(svg,pose.current,blink)
        lastPose = pose.current
        lastBlink = blink
      }
      frame = requestAnimationFrame(tick)
    }
    tick(begin)
    return ()=>cancelAnimationFrame(frame)
  },[emotion,paused,seed,eyesOnly,tempo])
  return <svg style={draggable&&!still?{touchAction:'pan-y pinch-zoom',cursor:'grab',userSelect:'none'}:undefined} className={className} width={size} height={size} ref={ref} viewBox={eyesOnly?'-38 -26 76 52':'-120 -120 240 240'} aria-hidden="true">
    <g><g transform={transform(initial)}><g data-personality={personality} data-state={state} className={still?'blobkit-still':'blobkit-motion'}
      style={{'--bk-delay':`${-(seed%11)*.19}s`}}>
      <g className="bk-pull"><g className="bk-action"><g className="blobkit-idle" style={{animation:paused||eyesOnly?'none':`blob-breathe ${(3+seed%4*.32)/tempo}s ease-in-out ${-seed*.71}s infinite`}}>
      {!eyesOnly && <path fill={color} d={outline(shape,seed)}/>}
      <g className="bk-wander" style={{transition:"transform .32s ease-out"}}><g className="gaze"><g className="bk-look"><g transform={eyesOnly?'':`translate(${Math.sin(seed*4)*6} ${-3+Math.cos(seed)*4}) rotate(${Math.sin(seed)*9})`}
         stroke={eyesOnly?'currentColor':'white'} strokeLinecap="round" fill="none">
        {[0,1].map(i=><path key={i} className="eye" d={eyePath(initial,i)}
          strokeWidth={initial[3]} transform={`translate(${i?21:-21} 0)`}/>)}
      </g></g></g></g>
    </g></g></g></g></g></g>
  </svg>
}
