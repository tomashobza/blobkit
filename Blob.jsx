import {followPointer} from './follow'
import './blob.css'
import React, {useEffect, useRef} from 'react'

// Half height, inward slant, arch, stroke width, head tilt, vertical stretch
const poses = {
  Calm: [13,0,0,13,0,1],
  Happy: [0,0,22,10,7,1.04],
  Sad: [9,-7,0,12,-9,.91],
  Angry: [5,10,0,12,0,.94],
  Surprised: [10,0,0,21,-5,1.1],
  Sleepy: [0,0,-13,9,12,.87],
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

function paint(svg, pose, blink=1) {
  const [height,slant,arch,width,tilt,stretch] = pose
  svg.firstChild.firstChild.setAttribute('transform',`rotate(${tilt}) scale(${1/Math.sqrt(stretch)} ${stretch})`)
  svg.querySelectorAll('path.eye').forEach((path,i)=>{
    const s = i ? -slant : slant
    const w = Math.abs(arch)*(arch<0?.94:.52)
    path.setAttribute('d',`M${-s-w} ${-height+arch/2} Q0 ${-arch*1.5} ${s+w} ${height+arch/2}`)
    path.setAttribute('stroke-width',width)
    path.setAttribute('transform',`translate(${i?21:-21} 0) scale(1 ${blink})`)
  })
}

export function Blob({shape='round',color='#121212',emotion='Calm',seed=1,paused=false,eyesOnly=false,follow=true}) {
  const ref = useRef(null)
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
      const t = Math.min(1,Math.max(0,(now-begin)/490))
      if(pose.current !== target){
        // Damped spring with a short rebound before settling.
        const ease = 1-Math.exp(-7*t)*(Math.cos(10*t)+.7*Math.sin(10*t))
        pose.current = t===1 ? target : start.map((v,i)=>v+(target[i]-v)*ease)
      }
      const phase = ((now+seed*837)%(3600+seed%5*431))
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
  },[emotion,paused,seed,eyesOnly])
  return <svg ref={ref} viewBox={eyesOnly?'-38 -26 76 52':'-120 -120 240 240'} aria-hidden="true">
    <g><g><g style={{animation:paused||eyesOnly?'none':`blob-breathe ${3+seed%4*.32}s ease-in-out ${-seed*.71}s infinite`}}>
      {!eyesOnly && <path fill={color} d={outline(shape,seed)}/>}
      <g className="gaze"><g transform={eyesOnly?'':`translate(${Math.sin(seed*4)*12} ${-6+Math.cos(seed)*6}) rotate(${Math.sin(seed)*9})`}
         stroke={eyesOnly?'currentColor':'white'} strokeLinecap="round" fill="none">
        <path className="eye"/><path className="eye"/>
      </g></g>
    </g></g></g>
  </svg>
}
