import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../kit/main.js'
import { memoryStore } from '../kit/save.js'
import { tap } from '../kit/tests/stub.js'
import { CONTENT } from '../src/content.js'
import { initial,newSave,repair,resolve,RESCUE } from '../src/game.js'
import { launch } from '../src/flight.js'
import { PASSWORDS } from '../src/passwords.js'
import { SHEET } from '../src/art.js'

function actions (g,level) {
  const choices = []
  for (let aim=1;aim<=5;aim++) for (let power=1;power<=5;power++) {
    if (!level.uses.includes('up') && aim!==level.start[0]) continue
    if (!level.uses.includes('left') && power!==level.start[1]) continue
    const shot = launch({ ...g,aim,power })
    choices.push(resolve(g,shot))
  }
  return choices
}

test('each animal has a portrait, a distinct letter key for every slot and a reachable spelling path',()=>{
  for (const level of CONTENT) {
    const {word,keys} = level
    assert.equal(word.length,level.number<=5 || [10,11].includes(level.number) ? 3 : level.number<=15 ? 4 : 5)
    assert.equal(keys.length,word.length+level.decoys.length)
    assert.equal(new Set(word+level.decoys).size,keys.length)
    assert.ok(SHEET.sprites[level.animal])
    for (const glyph of word+level.decoys) assert.ok(SHEET.sprites['type-'+glyph])
    for (const misses of [0,3]) {
      const initialState = initial(PASSWORDS[level.id](newSave()))
      const variants = [[],level.knights.map((_,i)=>i)]
      if (level.upgrade) variants.push(['pickup'])
      if (level.second) variants.push(['shield'])
      for (const gone of variants) {
        for (let i=0;i<word.length;i++) {
          const g = {...initialState,misses,gone,letters:word.slice(0,i)}
          const outcomes = actions(g,level)
          assert.ok(outcomes.some(a=>a.letters===word.slice(0,i+1)),word+' slot '+i+' after '+gone)
          for (const a of outcomes) {
            assert.ok(a.selected===null || a.selected>=i,'collected letters leave the playfield')
            if (a.selected===null) assert.equal(a.letters,g.letters)
            else if (a.selected!==i) {
              assert.equal(a.letters,'')
              assert.ok(a.events.includes('reset'))
              assert.ok(gone.every(t=>a.gone.includes(t)))
            } else assert.equal(a.events.includes('rescue'),i===word.length-1)
          }
        }
      }
    }
  }
})

function start (store=memoryStore(),team=false) {
  const game = create({ saves:store,frames:null })
  game.start()
  tap(game,'a')
  if (game.state.play.team!==team) tap(game,'down')
  tap(game,'a')
  if (game.state.play.phase==='story') tap(game,'a')
  return game
}

function fire (game,power) {
  if (game.state.play.phase==='pass') tap(game,'a')
  const old=game.state.play.power
  for (let n=0;n<Math.abs(power-old);n++) tap(game,power>old?'left':'right')
  tap(game,'a')
  game.tick(2400)
  return game.state.play
}

test('a plain miss keeps the prefix, a wrong letter returns all keys, and the rescue never removes the knight',()=>{
  const store=memoryStore()
  const game=start(store)
  assert.equal(fire(game,1).letters,'C')
  assert.equal(fire(game,5).letters,'C')
  assert.equal(fire(game,4).letters,'')
  assert.equal(start(store).state.play.letters,'')
  assert.equal(fire(game,1).letters,'C')
  assert.equal(fire(game,2).letters,'CA')
  assert.equal(fire(game,4).letters,'CAT')
  game.tick(RESCUE.end)
  assert.equal(game.state.play.phase,'aim')
  assert.deepEqual(game.state.play.gone,[])
  const resumed=start(store)
  assert.equal(resumed.state.play.letters,'CAT')
  assert.equal(fire(resumed,3).row,CONTENT[1].id)
})

test('knights can leave first, the word survives reloading, and opening the cage plays once before the celebration',()=>{
  const store=memoryStore()
  const game=start(store)
  assert.deepEqual(fire(game,3).gone,[0])
  assert.equal(fire(game,1).letters,'C')
  const resumed=start(store)
  assert.deepEqual(resumed.state.play.gone,[0])
  assert.equal(resumed.state.play.letters,'C')
  assert.equal(fire(resumed,5).letters,'C')
  assert.ok(!resumed.audio.log.some(e=>e.name==='bonk'))
  assert.equal(fire(resumed,2).letters,'CA')
  const last=fire(resumed,4)
  assert.equal(last.phase,'hit')
  assert.equal(last.row,CONTENT[0].id)
  resumed.tick(RESCUE.end)
  assert.deepEqual(resumed.audio.log.filter(e=>['magic','openCage','friends'].includes(e.name)).map(e=>e.name),['magic','openCage','friends'])
  assert.equal(resumed.state.play.row,CONTENT[1].id)
})

test('both players share the word and the reset across saved handoffs',()=>{
  const store=memoryStore()
  const game=start(store,true)
  assert.equal(fire(game,1).letters,'C')
  assert.equal(game.state.play.phase,'pass')
  assert.equal(game.state.play.fox,true)
  const resumed=start(store,true)
  assert.equal(resumed.state.play.letters,'C')
  assert.equal(fire(resumed,4).letters,'')
  assert.equal(resumed.state.play.fox,false)
  assert.equal(start(store,true).state.play.letters,'')
})

test('an older launch still reaches the knight even when a new letter now sits on that trajectory',()=>{
  const row=CONTENT[4]
  const save=PASSWORDS[row.id](newSave())
  save.v=3
  save.solo.last={aim:3,power:4,fox:false,gone:[],cracked:[],misses:0,shieldOwner:null}
  const g=initial(repair(save))
  assert.deepEqual(g.gone,[1])
  assert.equal(g.letters,'')
  assert.match(launch(g).hit,/^key-/)
})

test('a triple shot hitting two different keys uses the first contact only',()=>{
  const room=CONTENT.find(r=>r.id==='throne')
  const g={...initial(PASSWORDS[room.id](newSave())),gone:['pickup'],aim:4,power:5}
  const shot=launch(g)
  const keys=[shot,...shot.extras].filter(a=>String(a.hit).startsWith('key-')).sort((a,b)=>a.end-b.end)
  assert.equal(new Set(keys.map(a=>a.hit)).size,2)
  const after=resolve(g,shot)
  assert.equal(after.selected,Number(keys[0].hit.slice(4)))
  assert.equal(after.letters,room.word[0])
})

test('full size keys have separate targets and level three uses both sides of the wall',()=>{
  const [width,height] = SHEET.sprites['letter-key'].at.slice(2)
  assert.ok(width >= 30 && height >= 40)
  for (const {word,keys} of CONTENT) {
    for (const [i,[x,y]] of keys.entries()) {
      for (const [u,v] of keys.slice(i+1)) {
        assert.ok(Math.hypot(x-u,y-v) >= 47,word+' keys too close')
      }
    }
  }
  const g=initial(PASSWORDS.wall(newSave()))
  const {keys,solid} = CONTENT[2]
  const [[wall,,w]] = solid
  assert.ok(keys[0][0] < wall && keys[1][0] < wall && keys[2][0] > wall+w)
  assert.deepEqual([5,3,4].map(aim=>launch({...g,aim}).hit),['key-0','key-1','key-2'])
})

test('a saved BUG shot keeps its old letter, then the next shot uses the new layout',()=>{
  const save=PASSWORDS.wall(newSave())
  save.v=4
  save.solo.last={aim:3,power:4,letters:'',gone:[],cracked:[],misses:0}
  const migrated=repair(save)
  assert.deepEqual(repair(migrated),migrated)
  const g=initial(migrated)
  assert.equal(g.letters,'B')
  assert.equal(resolve(g,launch(g)).letters,'BU')
})

test('the old triple arrow pickup survives the move to the top of the room',()=>{
  const save=PASSWORDS.throne(newSave())
  save.v=4
  save.solo.last={aim:4,power:5,letters:'BEAR',gone:[],cracked:[],misses:0}
  assert.deepEqual(initial(repair(save)).gone,['pickup'])
})
