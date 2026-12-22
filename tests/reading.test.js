import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../kit/main.js'
import { memoryStore } from '../kit/save.js'
import { tap } from '../kit/tests/stub.js'
import { CONTENT } from '../src/content.js'
import { newSave, initial, repair } from '../src/game.js'
import { launch } from '../src/flight.js'
import { PASSWORDS } from '../src/passwords.js'
import { finishRoom } from './player.js'

function play (id,team=false) {
  const save = PASSWORDS[id](newSave())
  if (team) save.mode = 'team'
  const game = create({ saves:memoryStore({save}), frames:null })
  game.start()
  tap(game,'a')
  if (game.state.play.phase === 'choose') tap(game,'a')
  if (game.state.play.phase === 'story') tap(game,'a')
  return game
}

// Each pair is an aim step and a draw step. Play them in sequence through
// the actual buttons, without removing obstacles or pre-collecting letters.
const routes = {
  CAT:[31,32,34], DOG:[32,35,31], BUG:[54,34,44],
  BAT:[33,54,45], OWL:[53,45,33], FROG:[53,55,43,54],
  DUCK:[54,55,33,35], BIRD:[45,42,24,33], BEAR:[43,34,45,21]
}
function shoot (game,pair) {
  if (game.state.play.phase === 'pass') tap(game,'a')
  const {aim,power,phase} = game.state.play
  assert.equal(phase,'aim')
  const tilt = Math.floor(pair/10)-aim
  const draw = pair%10-power
  for (let i=0;i<Math.abs(tilt);i++) tap(game,tilt>0?'up':'down')
  for (let i=0;i<Math.abs(draw);i++) tap(game,draw>0?'left':'right')
  tap(game,'a')
  game.tick(5100)
}
const spoken = game => game.audio.log.filter(e=>e.name?.startsWith('say-')).map(e=>e.name.slice(4))

for (const {word,id} of CONTENT) {
  test(word+' is playable in order and read back once in both modes',()=>{
    for (const team of [false,true]) {
      const game = play(id,team)
      for (const [i,pair] of routes[word].entries()) {
        shoot(game,pair)
        const prefix = word.slice(0,i+1)
        assert.equal(game.state.play.letters,prefix)
        assert.deepEqual(spoken(game),prefix===word ? [...word,...word,word] : [...prefix])
      }
      finishRoom(game)
      assert.notEqual(game.state.play.row,id)
    }
  })
}

test('O has several opening shots before W, and an old W hit still resets',()=>{
  const g = initial(PASSWORDS.rampart(newSave()))
  for (const pair of [44,45,53,54,55]) {
    assert.equal(launch({...g,aim:Math.floor(pair/10),power:pair%10}).hit,'key-0')
  }
  const save=PASSWORDS.rampart(newSave())
  save.v=5
  save.solo.last={aim:4,power:4,letters:'',gone:[],cracked:[],misses:0}
  assert.equal(initial(repair(save)).letters,'')
})

test('a wrong key speaks its own name, and a miss adds no speech',()=>{
  const game=play('hills')
  shoot(game,31)
  shoot(game,34)
  shoot(game,35)
  assert.equal(game.state.play.letters,'')
  assert.deepEqual(spoken(game),['C','T'])
})

test('the map can cancel, blocks locked rooms and returns to saved campaign progress',()=>{
  for (const team of [false,true]) {
    const game=play('gate',team)
    shoot(game,53)
    if (team) tap(game,'a')
    const before=structuredClone(game.state.save)
    tap(game,'b')
    tap(game,'right')
    assert.equal(game.state.play.map.cursor,5)
    tap(game,'b')
    assert.equal(game.state.play.map,undefined)
    tap(game,'b')
    tap(game,'left')
    tap(game,'a')
    assert.equal(game.state.play.row,'rampart')
    assert.ok(game.state.play.replay)
    finishRoom(game)
    assert.equal(game.state.play.row,'gate')
    assert.equal(game.state.play.letters,'F')
    assert.deepEqual(game.state.save,before)
  }
})

test('pausing the spoken readback freezes its place and resumes without repeating a letter',()=>{
  const game=play('hills')
  shoot(game,31)
  shoot(game,32)
  tap(game,'left')
  tap(game,'left')
  tap(game,'a')
  game.tick(game.state.play.shot.duration+850)
  assert.deepEqual(spoken(game),['C','A','T','C'])
  tap(game,'start')
  game.tick(6000)
  assert.deepEqual(spoken(game),['C','A','T','C'])
  tap(game,'start')
  game.tick(4000)
  assert.deepEqual(spoken(game),['C','A','T','C','A','T','CAT'])
})

test('all nine rooms stay available at the feast and after starting a new run',()=>{
  const game=play('done')
  tap(game,'b')
  assert.equal(game.state.play.map.last,8)
  tap(game,'b')
  tap(game,'a')
  tap(game,'b')
  assert.equal(game.state.play.map.last,8)
  tap(game,'down')
  tap(game,'right')
  tap(game,'a')
  assert.equal(game.state.play.row,'rampart')
  assert.equal(game.state.save.solo.index,0)
  assert.equal(repair(game.state.save).solo.allLevels,true)
})
