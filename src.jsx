import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'

const poses = {
  Neutral: {eyes: [0,0], tilt: 0, mouth: [139,141,139]},
  Happy: {eyes: [-2,-2], tilt: -3, mouth: [134,158,134]},
  Sad: {eyes: [4,4], tilt: 4, mouth: [148,128,148]},
  Confused: {eyes: [-7,4], tilt: -8, mouth: [143,135,137]},
}
const colors = {Apricot:'#ffa677', Butter:'#f5d66d', Sage:'#a5c7a1', Lilac:'#beaee0'}

function Face({expression,color}) {
  const {eyes, tilt, mouth} = poses[expression]
  const curve = (1-0.5)*((mouth[0]+mouth[2])/2-mouth[1])
  return <svg viewBox="0 0 240 200" role="img" aria-label={expression+' face'}>
    <g className="head" style={{transform:'rotate('+tilt+'deg)'}}>
      <path fill={color} d="M18 145C18 99 41 35 96 22C145 9 198 31 216 94C223 119 230 150 215 163C190 185 65 187 31 168C21 162 18 155 18 145Z"/>
      {[83,153].map((x,i)=><circle key={x} cx={x} cy="97" r="8" style={{transform:'translateY('+eyes[i]+'px)'}}/>)}
      <path d="M111 80L124 80L119 119" fill="none" stroke="currentColor" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round"/>
      <g style={{transform:'translate(120px,'+(mouth[0]+mouth[2])/2+'px) rotate('+Math.atan2(mouth[2]-mouth[0],44)+'rad)'}}>
        <path className="mouth" style={{transform:'scaleY('+(-curve/10)+')'}} d="M-22 0Q0 20 22 0" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
      </g>
    </g>
  </svg>
}

function App(){
  const [expression,setExpression]=useState('Neutral')
  const [color,setColor]=useState('Apricot')
  return <main><header><h1>Face study</h1></header><section aria-label="Character preview"><Face expression={expression} color={colors[color]}/></section><footer>
    <fieldset><legend>Expression</legend><div>{Object.keys(poses).map(name=><button key={name} aria-pressed={expression===name} onClick={()=>setExpression(name)}>{name}</button>)}</div></fieldset>
    <fieldset><legend>Color</legend><div>{Object.entries(colors).map(([name,hex])=><button className="swatch" key={name} title={name} aria-label={name} aria-pressed={color===name} onClick={()=>setColor(name)} style={{background:hex}}/>)}</div></fieldset>
  </footer></main>
}
createRoot(document.getElementById('root')).render(<App/>)
