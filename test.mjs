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
