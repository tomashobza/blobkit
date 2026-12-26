import './blob.css'
import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Blob, emotions, shapes, personalities, agentStates} from './Blob'
import './style.css'

const colors=['#ff6810','#995aff','#05b8a5','#171719','#1385ff','#ffae00','#ff388d','#96673f']
const initial=['Happy','Calm','Surprised','Angry','Sad','Happy','Sleepy','Calm']
const order=[0,1,2,3,4,7,6,5]
const mixed=()=>shapes.map(()=>emotions[Math.floor(Math.random()*emotions.length)])

function Picker({label,value,options,onChange}){
  return <label>{label}
    <select value={value} onChange={event=>onChange(event.target.value)}>
      {options.map(option=><option key={option} value={option}>{option[0].toUpperCase()+option.slice(1)}</option>)}
    </select>
  </label>
}

function App(){
  const [personality,setPersonality]=useState('balanced')
  const [state,setState]=useState('idle')
  const [faces,setFaces]=useState(initial)
  const [paused,setPaused]=useState(false)
  const [round,setRound]=useState(0)
  const active=faces.every(f=>f===faces[0])?faces[0]:'Mix'
  return <>
    <header>
      <h1><Blob paused/>Blobkit</h1>
      <div>
        <button aria-label={paused?'Play animation':'Pause animation'} onClick={()=>setPaused(!paused)}>
          <svg viewBox="0 0 24 24" fill="currentColor"><path d={paused?'M6 3L21 12L6 21Z':'M5 4H10V20H5Z M14 4H19V20H14Z'}/></svg>
        </button>
        <button className="shuffle" onClick={()=>{setRound(round+1);setFaces(mixed())}}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6H5C11 6 13 18 18 18H21M18 15L21 18L18 21M3 18H5Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9"/></svg>
          Shuffle
        </button>
      </div>
    </header>
    <main>{faces.map((emotion,i)=>{
      const shape=shapes[order[(i+round*3)%8]]
      return <button key={i} aria-label={`${emotion} ${shape}. Change expression`}
        onClick={()=>setFaces(faces.map((f,j)=>i===j?emotions[(emotions.indexOf(f)+1)%emotions.length]:f))}>
        <Blob autonomous draggable {...{shape,emotion,paused,personality,state}} seed={i+1+round*8} color={colors[(i+round)%8]}/>
      </button>
    })}</main>
    <footer>
      <div className="settings">
        <Picker label="Personality" options={personalities} value={personality} onChange={setPersonality}/>
        <Picker label="Agent state" options={agentStates} value={state} onChange={setState}/>
      </div>
      <nav aria-label="Set expressions">{['Mix',...emotions].map(name=>
      <button key={name} aria-pressed={name===active} onClick={()=>setFaces(name==='Mix'?mixed():faces.map(()=>name))}>
        {name==='Mix'?<svg viewBox="0 0 28 20">{['#ff6810','#05b8a5','#995aff'].map((c,i)=><circle key={c} cx={6+i*8} cy={i===1?6:14} r="5" fill={c}/>)}</svg>:<Blob eyesOnly emotion={name}/>}
        {name}
      </button>)}</nav>
      <p>Click to change moods · Drag to stretch · Wait for a nap</p>
    </footer>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
