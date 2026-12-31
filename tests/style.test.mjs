import test from 'node:test'
import assert from 'node:assert/strict'
import {estimate,styles} from '../lib/style.ts'
for(const [shape,...measurements] of [
  ['Oval',135,100,80,92],['Long',155,100,80,92],['Round',115,100,80,92],
  ['Square',120,100,92,95],['Heart',125,100,70,95]
]) test(shape,()=>{
  assert.equal(estimate(...measurements),shape)
  assert.equal(estimate(...measurements.map(n=>n*2)),shape)
  assert.equal(styles[shape].length,2)
})
test('invalid measurements',()=>assert.throws(()=>estimate(1,0,1,1)))
