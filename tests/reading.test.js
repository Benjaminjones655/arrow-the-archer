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
  DUCK:[54,55,33,35], BIRD:[45,42,24,33], BEAR:[43,34,45,21],
  FOX:[53,44,31], HEN:[21,54,45], FISH:[33,54,21,45], WOLF:[34,35,35,55],
  HARE:[25,53,45,31], LAMB:[33,25,21,45], SNAIL:[54,21,25,45,34],
  MOUSE:[21,45,54,43,33], HORSE:[33,45,45,35,31],
  ROBIN:[44,44,45,45,31], TIGER:[33,44,44,45,31]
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
  game.tick(5700)
}
const spoken = game => game.audio.log.filter(e=>e.name?.startsWith('say-')).map(e=>e.name.slice(4))

for (const {word,id,decoys} of CONTENT) {
  test(word+' is playable in order and read back once in both modes',()=>{
    for (const team of [false,true]) {
      const game = play(id,team)
      for (const [i,pair] of routes[word].entries()) {
        shoot(game,pair)
        const prefix = word.slice(0,i+1)
        assert.equal(game.state.play.letters,prefix)
        assert.deepEqual(spoken(game),[...(decoys ? [word] : []),...prefix,...(prefix===word ? [...word,word] : [])])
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

test('all twenty rooms stay available at the feast and after starting a new run',()=>{
  const game=play('done')
  tap(game,'b')
  assert.equal(game.state.play.map.last,19)
  tap(game,'b')
  tap(game,'a')
  tap(game,'b')
  assert.equal(game.state.play.map.last,19)
  for (let i=0;i<4;i++) tap(game,'right')
  tap(game,'a')
  assert.equal(game.state.play.row,'rampart')
  assert.equal(game.state.save.solo.index,0)
  assert.equal(repair(game.state.save).solo.allLevels,true)
})

test('a completed version 6 save continues at FOX and a replay across map pages keeps progress',()=>{
  for (const mode of ['solo','team']) {
    const save = { ...newSave(), v:6, mode }
    save[mode].index = 9
    const store = memoryStore({save})
    const game = create({saves:store,frames:null})
    game.start()
    tap(game,'a')
    tap(game,'a')
    assert.equal(game.state.play.row,'birch')
    assert.equal(game.state.play.team,mode==='team')
    finishRoom(game)
    shoot(game,routes.HEN[0])
    if (mode==='team') tap(game,'a')
    const before = structuredClone(game.state.save)
    tap(game,'b')
    assert.equal(game.state.play.map.cursor,10)
    tap(game,'left')
    assert.equal(game.state.play.map.cursor,9)
    tap(game,'right')
    assert.equal(game.state.play.map.cursor,10)
    tap(game,'up')
    tap(game,'a')
    assert.equal(game.state.play.row,'gate')
    finishRoom(game)
    assert.equal(game.state.play.row,'mill')
    assert.equal(game.state.play.letters,'H')
    assert.deepEqual(game.state.save,before)
    assert.deepEqual(repair(store.get('save')),before)
  }
})

test('restarted version 6 games retain unlocked rooms and both in-progress checkpoints',()=>{
  const save = {...newSave(),v:6}
  save.solo.allLevels = true
  save.solo.last = {aim:3,power:1,letters:'',gone:[],cracked:[]}
  save.team.index = 4
  save.team.last = {aim:5,power:3,letters:'',gone:[],cracked:[],fox:true}
  const game = create({saves:memoryStore({save}),frames:null})
  game.start()
  tap(game,'a')
  tap(game,'b')
  assert.equal(game.state.play.map.last,8)
  const upgraded = repair(game.state.save)
  assert.equal(initial(upgraded,'solo').letters,'C')
  assert.equal(initial(upgraded,'team').letters,'O')
  assert.equal(initial(upgraded,'team').fox,false)
})

test('each spare key can be hit, speaks its letter, resets the word and vanishes at rescue',()=>{
  for (const {id,word,decoys,number} of CONTENT) {
    if (number <= 9) {
      assert.equal(decoys,'')
      continue
    }
    assert.ok(decoys.length >= (number>=18 ? 2 : 1))
    for (const [n,letter] of [...decoys].entries()) {
      const game = play(id)
      let target
      for (const pair of routes[word].slice(0,-1)) {
        shoot(game,pair)
        const g = game.state.play
        for (let aim=1;aim<=5;aim++) for (let power=1;power<=5;power++) {
          if (launch({...g,aim,power}).key?.index===word.length+n) target=10*aim+power
        }
        if (target) break
      }
      assert.ok(target,word+' spare '+letter)
      shoot(game,target)
      assert.equal(spoken(game).at(-1),letter)
      assert.equal(game.state.play.letters,'')
      for (const pair of routes[word]) shoot(game,pair)
      assert.equal(game.state.play.letters,word)
      for (let aim=1;aim<=5;aim++) for (let power=1;power<=5;power++) {
        assert.ok(!launch({...game.state.play,aim,power}).key)
      }
    }
  }
})

test('fast-forward applies to one shot and the next rescue reads at normal speed',()=>{
  const game=play('hills')
  tap(game,'right')
  tap(game,'right')
  tap(game,'a')
  tap(game,'b')
  game.tick(250)
  assert.equal(game.state.play.phase,'aim')
  assert.equal(game.state.play.fast,false)
  assert.equal(game.state.play.letters,'C')
  shoot(game,32)
  shoot(game,34)
  assert.deepEqual(spoken(game),['C','A','T','C','A','T','CAT'])
})
