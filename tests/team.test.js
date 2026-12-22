import { finishRoom } from './player.js'
import { PASSWORDS } from '../src/passwords.js'
import { newSave } from '../src/game.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../kit/main.js'
import { memoryStore } from '../kit/save.js'
import { tap } from '../kit/tests/stub.js'
import { launch } from '../src/flight.js'

function start (saves = memoryStore(), team = true) {
  if (!saves.get('save')) saves.set('save', PASSWORDS.gate(newSave()))
  const game = create({ saves, frames: null })
  game.start()
  tap(game, 'a')
  if (game.state.ended) tap(game, 'a')
  assert.equal(game.state.play.phase, 'choose')
  if (game.state.play.team !== team) tap(game, team ? 'down' : 'up')
  tap(game, 'a')
  if (game.state.play.phase === 'story') tap(game, 'a')
  if (game.state.play.phase === 'pass' && !game.state.play.shot) tap(game, 'a')
  assert.equal(game.state.play.team, team)
  return game
}

function shoot (game) {
  const before = game.state.play
  assert.equal(before.phase, 'aim')
  tap(game, 'a')
  assert.deepEqual(game.state.play.shot, launch(before))
  game.tick(2400)
  return game.state.play
}

test('one shot per turn, with no timer or extra shot on accepting a pass', () => {
  const game = start()
  tap(game, 'up')
  tap(game, 'up')
  tap(game, 'up')
  const before = game.state.play
  game.press('a')
  game.tick(1990)
  const pass = game.state.play
  assert.equal(pass.phase, 'pass')
  assert.equal(pass.fox, true)
  assert.equal(pass.shot.hit, 'ground')
  assert.deepEqual(pass.shot, launch(before))
  game.release('a')
  for (const b of ['left','up','b','right','down']) tap(game,b)
  game.tick(300000)
  assert.equal(game.state.play.phase, 'pass')
  game.press('a')
  game.tick(8000)
  const ready = game.state.play
  assert.equal(ready.phase, 'aim')
  assert.equal(ready.fox, true)
  assert.deepEqual([ready.aim,ready.power,ready.misses], [4,1,1])
  assert.deepEqual(ready.shot.dots, pass.shot.dots)
  game.release('a')
  const again = shoot(game)
  assert.deepEqual(again.shot, pass.shot)
  assert.equal(again.fox,false)
  tap(game,'a')
  shoot(game)
  tap(game,'a')
  const helped = shoot(game)
  assert.equal(helped.shot.hit,0)
  assert.equal(helped.misses,0)
})

test('both knights and the gate are shared, then the other archer starts the next level', () => {
  const game = start()
  tap(game, 'left')
  const near = shoot(game)
  assert.deepEqual(near.gone, [0])
  assert.equal(near.phase, 'pass')
  assert.equal(near.fox, true)
  tap(game, 'a')
  assert.deepEqual(game.state.play.shot, near.shot)
  tap(game, 'up')
  tap(game, 'left')
  const gate = shoot(game)
  assert.deepEqual(gate.gone, [0,'wood'])
  assert.equal(gate.phase, 'pass')
  assert.equal(gate.fox, false)
  tap(game, 'a')
  tap(game, 'left')
  const clear = shoot(game)
  assert.equal(clear.row,'gate')
  assert.equal(clear.phase,'pass')
  finishRoom(game)
  const win = game.state.play
  assert.equal(win.phase,'pass')
  assert.equal(win.row,'courtyard')
  assert.equal(win.fox,true)
  tap(game, 'a')
  assert.equal(game.state.play.team,true)
  assert.deepEqual(game.state.play.gone,[])
})

test('reloading preserves the team handoff and keeps solo progress separate', () => {
  const saves = memoryStore()
  const team = start(saves)
  tap(team,'up')
  for (let i=0;i<3;i++) tap(team,'left')
  const pass = shoot(team)
  assert.deepEqual(pass.gone,['wood'])
  team.stop()
  const solo = start(saves, false)
  assert.deepEqual(solo.state.play.gone, [])
  tap(solo,'left')
  assert.deepEqual(shoot(solo).gone,[0])
  solo.stop()
  const resumed = start(saves)
  for (const key of ['gone','shot','fox','misses','phase','aim','power']) {
    assert.deepEqual(resumed.state.play[key],pass[key],key)
  }
  tap(resumed,'a')
  const after = shoot(resumed)
  assert.deepEqual(after.gone,['wood',1])
  assert.deepEqual(start(saves, false).state.play.gone,[0])
})

test('a completed solo game from the previous version can start co-op', () => {
  const saves = memoryStore({ save: { v: 1, gone: [0,'wood',1], done: ['gate'] } })
  const game = start(saves)
  assert.equal(game.state.play.phase,'aim')
  assert.deepEqual(game.state.play.gone,[])
})
