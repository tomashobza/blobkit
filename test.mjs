import test from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {Blob, shapes, emotions} from './lib/index.js'

const render = props => renderToStaticMarkup(createElement(Blob,props))
test('seeded characters are repeatable',()=>{
  assert.equal(render({seed:'astra'}),render({seed:'astra'}))
  assert.notEqual(render({seed:'astra'}),render({seed:'nova'}))
})
test('all shapes and expressions render complete SVG before hydration',()=>{
  for(const shape of shapes) for(const emotion of emotions){
    const svg=render({shape,emotion})
    assert.equal(svg,render({shape,emotion:emotion.toLowerCase()}))
    assert.equal(svg.match(/ d="/g).length,3)
    assert.doesNotMatch(svg,/NaN|Infinity/)
  }
})

import {personalities, agentStates} from './lib/index.js'
test('personality and action compose without replacing the emotion',()=>{
  for(const personality of personalities) for(const state of agentStates){
    const svg=render({personality,state,emotion:'sad'})
    assert.ok(svg.includes(`data-personality="${personality}" data-state="${state}"`))
    assert.deepEqual(svg.match(/ d="[^"]+"/g),render({emotion:'sad'}).match(/ d="[^"]+"/g))
  }
})

test('asymmetric expressions give each eye its own contour',()=>{
  for(const emotion of ['wink','skeptical','confused']){
    const [left,right]=render({emotion,eyesOnly:true}).match(/ d="[^"]+"/g)
    assert.notEqual(left,right)
  }
})
