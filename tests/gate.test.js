import { finishRoom } from './player.js'
import { byId } from '../src/content.js'
import { PASSWORDS } from '../src/passwords.js'
import { newSave } from '../src/game.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../kit/main.js'
import { memoryStore } from '../kit/save.js'
import { stubCanvas, tap } from '../kit/tests/stub.js'
import { draw } from '../src/draw.js'
import { createArt } from '../kit/art.js'
import * as assets from '../src/art.js'
import { launch, point } from '../src/flight.js'
import { BONK_MS, initial, missDuration } from '../src/game.js'

function start (saves = memoryStore()) {
  if (!saves.get('save')) saves.set('save', PASSWORDS.gate(newSave()))
  const game = create({ saves, frames: null })
  game.start()
  tap(game,'a')
  tap(game,'a')
  return game
}
function shoot (game) {
  tap(game,'a')
  game.tick(2000)
}

test('starting shot lands short and ten or more shots hit the near knight', () => {
  const shot = launch(initial(PASSWORDS.gate(newSave())))
  assert.equal(shot.hit, 'ground')
  const at = point(shot,shot.end)
  assert.ok(at.x < 140 && Math.abs(at.y-196) < 0.001)
  let near = 0
  for (let aim = 1; aim <= 5; aim++) {
    for (let power = 1; power <= 5; power++) {
      const g = { ...initial(PASSWORDS.gate(newSave())),letters:byId.gate.word,aim,power }
      const s = launch(g)
      assert.deepEqual(s,launch(g))
      if (s.hit === 0) near++
      if (s.hit === 'ground' || s.hit === 'stone') assert.ok(s.duration+missDuration(s)+34 < 2000)
      assert.notEqual(s.hit,1)
    }
  }
  assert.ok(near >= 10)
})

test('the gate intercepts all three far shots until it breaks', () => {
  for (const [aim,power] of [[2,4],[2,5],[3,4]]) {
    const g = { ...initial(PASSWORDS.gate(newSave())),letters:byId.gate.word,aim,power,gone:[0] }
    assert.equal(launch(g).hit,'wood')
    assert.equal(launch({ ...g,gone:[0,'wood'] }).hit,1)
  }
  for (const misses of [0,3]) {
    assert.equal(launch({ ...initial(PASSWORDS.gate(newSave())),letters:byId.gate.word,aim:5,power:5,misses }).hit,'stone')
  }
})

test('a held direction steps once and misses preserve settings and a trail indefinitely', () => {
  const game = start()
  game.press('up')
  game.tick(3000)
  game.release('up')
  assert.equal(game.state.play.aim,2)
  tap(game,'down')
  tap(game,'a')
  game.tick(1900)
  const {phase,shot} = game.state.play
  assert.equal(phase,'aim')
  assert.ok(shot.dots.length)
  game.tick(60000)
  const g = game.state.play
  assert.equal(g.idle >= 6000,true)
  assert.deepEqual(g.shot,shot)
  assert.deepEqual([g.aim,g.power,g.misses],[1,1,1])
})

test('the third miss expands only knight bounds until the next hit', () => {
  const game = start()
  for (let i=0;i<3;i++) tap(game,'up')
  for (let i=0;i<3;i++) shoot(game)
  assert.equal(game.state.play.misses,3)
  shoot(game)
  assert.deepEqual(game.state.play.gone,[0])
  assert.equal(game.state.play.misses,0)
})

test('consecutive misses bonk Arrow then Fox, and both recover before the next shot', () => {
  const game = start()
  const ctx = stubCanvas(360, 240).getContext('2d')
  function reactions () {
    const poses = []
    const art = createArt(assets)
    art.draw = (_, name) => {
      if (/-flinch$|-sad$/.test(name)) poses.push(name)
    }
    draw(ctx, { play: game.state.play, time: game.state.time, art })
    return poses
  }
  for (const target of ['archer', 'fox']) {
    game.press('a')
    game.release('a')
    const startTime = game.state.time
    game.tick(game.state.play.shot.duration + BONK_MS - 40)
    assert.deepEqual(reactions(), [])
    game.tick(90)
    assert.deepEqual(reactions(), [target + '-flinch'])
    game.tick(160)
    assert.deepEqual(reactions(), [target + '-sad'])
    game.tick(1990 - (game.state.time - startTime))
    assert.equal(game.state.play.phase, 'aim')
    assert.deepEqual(reactions(), [])
  }
})

test('hit progress survives reloading, the campaign continues to the courtyard', () => {
  const store = memoryStore()
  const first = start(store)
  tap(first,'left')
  shoot(first)
  assert.deepEqual(first.state.play.gone,[0])
  const game = start(store)
  assert.deepEqual(game.state.play.gone,[0])
  for (const b of ['up','left','left']) tap(game,b)
  shoot(game)
  assert.deepEqual(game.state.play.gone,[0,'wood'])
  tap(game,'left')
  shoot(game)
  game.tick(60000)
  assert.equal(game.state.play.row,'gate')
  assert.deepEqual(game.state.play.gone,[0,'wood',1])
  finishRoom(game)
  assert.equal(game.state.play.row,'courtyard')
  assert.deepEqual(game.state.play.gone,[])
  assert.equal(game.state.play.phase,'aim')
})
