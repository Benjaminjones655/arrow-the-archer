import test from 'node:test'
import assert from 'node:assert/strict'
import { draw } from '../src/draw.js'
import { CONTENT } from '../src/content.js'
import { initial } from '../src/game.js'
import { guide, launch, point, arrowhead } from '../src/flight.js'
import { METERS } from '../src/layout.js'
import { createArt } from '../kit/art.js'
import * as assets from '../src/art.js'

// Track sprite origins and angles in canvas coordinates, including the
// nested transforms of the bow. Scaling affects only sprite size here.
function sprites (play) {
  const calls = []
  const stack = []
  let x = 0, y = 0, rotation = 0
  const ctx = {
    beginPath () {},
    rect (x, y, width, height) { calls.push({ name: 'fill-mask', x, y, width, height }) },
    clip () {},
    save () { stack.push([x, y, rotation]) },
    restore () { [x, y, rotation] = stack.pop() },
    rotate (a) { rotation += a },
    scale () {},
    translate (dx, dy) {
      x += dx*Math.cos(rotation) - dy*Math.sin(rotation)
      y += dx*Math.sin(rotation) + dy*Math.cos(rotation)
    }
  }
  const art = {
    size: createArt(assets).size,
    picture () {},
    draw (_, name, dx, dy) { calls.push({ name, x: x + dx, y: y + dy, rotation }) }
  }
  draw(ctx, { art, time: 0, play })
  return calls
}

test('both meters and the aiming dots follow all 25 aim and power settings', () => {
  for (let aim = 1; aim <= 5; aim++) {
    let lastLength = 0
    for (let power = 1; power <= 5; power++) {
      const g = { ...initial(), aim, power, letters:'CAT', gone:[0] }
      const calls = sprites(g)
      const hud = calls.filter(c => c.y < 60)
      const label = name => hud.find(c => c.name === name)
      const top = label('power-label')
      const bottom = label('angle-label')
      assert.equal(top.x, bottom.x)
      assert.ok(top.y < bottom.y)
      const value = label('angle-' + [10,25,40,55,70][aim-1])
      assert.equal(value.y, bottom.y)
      assert.equal(value.x, label('bar-empty').x)
      assert.deepEqual(hud.filter(c => c.name.startsWith('bar-')).map(c => c.name), ['bar-empty','bar-full'])
      assert.equal(label('fill-mask').width - 2, (METERS.bar[2] - 4) * power/5)
      assert.ok(!label('lit') && !label('dark'))
      assert.ok(!hud.some(c => /^power-\d/.test(c.name)))
      assert.ok(!label('dot') && !label('arrow'))
      const shown = calls.filter(c => c.name === 'aim-dot')
      const dots = guide(g)
      assert.ok(dots.length >= 5 && dots.length <= 7)
      assert.equal(shown.length,dots.length)
      let length = 0
      for (const [i,d] of dots.entries()) {
        assert.equal(shown[i].x, Math.round(d.x))
        assert.equal(shown[i].y, Math.round(d.y))
        if (i) length += Math.hypot(d.x-dots[i-1].x,d.y-dots[i-1].y)
      }
      assert.ok(length > lastLength)
      lastLength = length
    }
  }
})

test('aiming dots track the moving arrowhead from the bow to first contact, including upgrades', () => {
  for (const row of ['hills','courtyard','hall','throne']) {
    for (let aim=1; aim<=5; aim++) for (let power=1; power<=5; power++) {
      const g = { ...initial(), row, aim, power, gone:row === 'hills' ? [] : ['pickup'] }
      const shot = launch(g)
      const start = arrowhead(shot,0)
      assert.equal(start.x,shot.bow.tipX)
      assert.equal(start.y,shot.bow.tipY)
      assert.deepEqual(arrowhead(shot,shot.end),point(shot,shot.end))
      for (const d of guide(g)) {
        assert.ok(d.t > 0 && d.t < shot.end)
        const {x,y} = arrowhead(shot,d.t)
        assert.deepEqual([d.x,d.y],[x,y])
      }
    }
  }
})

test('a weak shot arches over and descends while a stronger shot keeps climbing', () => {
  const g = { ...initial(), aim:3, letters:'CAT' }
  const weak = guide({...g,power:1})
  const strong = guide({...g,power:5})
  assert.ok(weak[2].y < weak[0].y && weak[2].y < weak.at(-1).y)
  assert.ok(strong.every((d,i) => !i || d.y < strong[i-1].y))
})

test('labels clear the bar and degree readout, and stars and captives use larger sprites', () => {
  const { size } = createArt(assets)
  for (const label of ['power-label','angle-label']) {
    const [w,h] = size(label)
    assert.ok(h >= 14 && METERS.labelX+w < METERS.bar[0])
  }
  assert.ok(METERS.powerY+size('power-label')[1] < METERS.angleY)
  for (const star of ['earned','empty']) assert.ok(size(star)[1]>=17)
  for (const {word} of CONTENT) {
    const animal = word.toLowerCase()
    const [w,h] = size('captive-'+animal)
    assert.ok(h > size(animal)[1] && w <= 36 && h <= 36)
  }
})
