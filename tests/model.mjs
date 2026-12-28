// Pure editing rules can be verified without opening a browser.
import assert from 'node:assert/strict'
import test from 'node:test'
import { project, clip, active, setKey, value, trimKeys, sourceTime, frame } from '../app/ui/engine.js'
import { dict, languages } from '../app/ui/lang.js'
import { mix } from '../app/audio.cjs'

test('all languages have complete interface labels', () => {
  assert.equal(languages.length, 10)
  for (const [key, values] of Object.entries(dict)) {
    assert.equal(values.length, languages.length, key)
    assert.ok(
      values.every((v) => v.trim()),
      key,
    )
  }
})
test('the exact cut belongs to the incoming shot, with titles above it', () => {
  const p = project('Cut')
  const [title, video] = p.tracks
  p.clips = [clip('image', video, 0, 2), clip('video', video, 2, 2), clip('text', title, 1, 3)]
  assert.deepEqual(
    active(p, 2).map((c) => c.type),
    ['video', 'text'],
  )
  title.hide = true
  assert.equal(active(p, 1.99).length, 1)
  assert.equal(active(p, 4).length, 0)
})
test('a trim preserves both boundary samples and the inner key', () => {
  const p = project('Trim')
  const c = clip('image', p.tracks[0], 3, 4)
  for (const [t, x] of [
    [0, 0],
    [2, 8],
    [4, 0],
  ])
    setKey(c, 'x', t, x)
  const cut = structuredClone(c)
  trimKeys(cut, c, 1, 2)
  assert.deepEqual(
    cut.keys.x.map((m) => m.v),
    [4, 8, 4],
  )
  assert.equal(value(cut, 'x', 0.5), 6)
  cut.ease = 'hold'
  assert.equal(value(cut, 'x', 0.5), 4)
  cut.ease = 'smooth'
  assert.equal(value(cut, 'x', 0.25), 4.625)
  assert.equal(frame(p, 1.001), 1)
})
test('speed maps sequence time to source time in both directions', () => {
  const p = project('Time')
  const c = clip('video', p.tracks[1], 4, 3, { offset: 10, speed: 2 })
  assert.equal(sourceTime(c, 1), 12)
  c.reverse = true
  assert.ok(Math.abs(sourceTime(c, 1) - 14) < 0.001)
})
test('mix respects range, sample delay, mute and solo', () => {
  const p = project('Audio')
  p.assets = [{ id: 'a', audio: true }]
  const [a, b] = p.tracks.slice(2)
  p.clips = [clip('audio', a, 0, 4, { asset: 'a' }), clip('audio', b, 2, 2, { asset: 'a' })]
  const graph = () => mix(p, (k) => k, 1, 3, 48000)?.join(' ')
  assert.match(graph(), /atrim=start=1/)
  assert.match(graph(), /adelay=48000S/)
  b.solo = true
  assert.doesNotMatch(graph(), /atrim=start=1/)
  b.mute = true
  assert.equal(graph(), undefined)
})
