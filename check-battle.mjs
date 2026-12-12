import assert from 'node:assert/strict'
import {Scene, Vector3} from './dist/three.js'
import {warning, habits} from './dist/encounter.js'
import {magic, skills} from './dist/magic.js'

const scene = new Scene()
const ground = () => 0
const at = (z, x = 0, y = 0) => new Vector3(x, y, z)
assert.equal(habits.length, 16)
for (let kind = 0; kind < habits.length; kind++) {
  const e = {kind, reach: 2, p: at(0), hp: 100, maxHP: 100, windup: 1.65}
  const cue = warning(scene, ground, e)
  const target = at(kind < 9 ? 1.6 : 4)
  for (const hp of [100, 40]) {
    e.p.set(0,0,0)
    e.hp = hp
    cue.begin(target)
    for (let i = 0; i <= 48; i++) {
      e.attack = e.windup - i * .03
      cue.update((p, x, z) => { p.x += x; p.z += z })
    }
    assert(cue.hits(target), 'Expected impact from species '+kind)
    assert(!cue.hits(at(-12)))
    assert(!cue.hits(at(target.z, 0, 1.4)))
    if (kind === 12) assert(!cue.hits(at(.1)), 'Tidal ring needs a safe center')
    if (kind === 15) assert.equal(cue.hits(at(7.12, 4)), hp < 50)
    if (kind === 14) assert.equal(cue.hits(at(8.5)), hp < 50)
    if (kind === 9 || kind === 11) assert(Math.abs(e.p.z - 5.76) < .001)
    e.attack = 0
    cue.update(() => {})
    assert(!cue.root.visible)
  }
  cue.dispose()
  assert.equal(scene.children.length, 0)
}
let hits = 0
const fx = magic(scene, ground, (...args) => {
  assert(args.every(Number.isFinite))
  hits++
}, () => {})
const baseline = scene.children.length
assert.equal(new Set(skills.flat().map(s => s.name)).size, 48)
for (let hero = 0; hero < 16; hero++) {
  for (let slot = 0; slot < 3; slot++) {
    hits = 0
    fx.cast(hero, slot, at(0), at(1))
    let visible = false
    for (let frame = 0; frame < 180; frame++) {
      fx.update(1/30)
      visible ||= scene.children.some(o => o.visible && o.isMesh)
    }
    assert(visible && hits > 0, skills[hero][slot].name)
    assert.equal(scene.children.length, baseline, 'Unreleased effects')
  }
}
console.log('Battle checks passed for 16 species, two health phases and 48 skills.')
