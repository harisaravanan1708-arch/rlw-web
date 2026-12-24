/** Runs the pose controller against fake clips and checks that playback never overlaps. Usage: npm run test:pose */
import assert from 'node:assert/strict'
import { PoseController } from '../src/lib/poseController.ts'

function rig() {
  const log = []
  let active = 0
  let maxActive = 0
  const pending = []
  const c = new PoseController((kind, id, done) => {
    active++
    maxActive = Math.max(maxActive, active)
    log.push(`${kind}:${id}`)
    pending.push(() => { active--; done() })
  })
  const finish = () => pending.shift()?.()
  return { c, log, finish, max: () => maxActive, pending }
}

{ // hover, leave
  const { c, log, finish } = rig()
  c.setDesired('a'); finish(); assert.equal(c.settled, 'a')
  c.setDesired(null); finish(); assert.equal(c.settled, null)
  assert.deepEqual(log, ['forward:a', 'reverse:a'])
}
{ // sweep across hotspots while the first forward clip is still running
  const { c, log, finish, max } = rig()
  c.setDesired('a'); c.setDesired('b'); c.setDesired('c'); c.setDesired(null); c.setDesired('b')
  assert.deepEqual(log, ['forward:a'], 'only the first clip starts; nothing overlaps')
  finish() // forward a ends -> must reverse a (target is b)
  assert.deepEqual(log, ['forward:a', 'reverse:a'])
  finish() // reverse a ends -> forward b
  assert.deepEqual(log, ['forward:a', 'reverse:a', 'forward:b'])
  finish()
  assert.equal(c.settled, 'b'); assert.equal(max(), 1)
}
{ // forward finishes even if the pointer already left
  const { c, log, finish } = rig()
  c.setDesired('a'); c.setDesired(null)
  assert.deepEqual(log, ['forward:a'])
  finish(); assert.deepEqual(log, ['forward:a', 'reverse:a'])
  finish(); assert.equal(c.neutral, true)
}
{ // back to the same target mid-reverse: reverse completes first, then forward again
  const { c, log, finish } = rig()
  c.setDesired('a'); finish(); c.setDesired(null); c.setDesired('a')
  assert.deepEqual(log, ['forward:a', 'reverse:a']); finish()
  assert.deepEqual(log, ['forward:a', 'reverse:a', 'forward:a']); finish(); assert.equal(c.settled, 'a')
}
{ // frozen: nothing new starts until unfrozen
  const { c, log, finish } = rig()
  c.setFrozen(true); c.setDesired('a'); assert.deepEqual(log, [])
  c.setFrozen(false); assert.deepEqual(log, ['forward:a']); finish()
}
console.log('pose controller: all checks passed')
