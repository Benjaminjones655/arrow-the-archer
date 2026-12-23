import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../kit/main.js'
import { tap, drive } from '../kit/tests/stub.js'
import { memoryStore } from '../kit/save.js'
import { CONTENT, byId } from '../src/content.js'
import { launch } from '../src/flight.js'
import { initial, missDuration, newSave, repair, resolve } from '../src/game.js'
import { PASSWORDS } from '../src/passwords.js'
import { next } from './player.js'

const level = id => initial(PASSWORDS[id](newSave()))
// With the animal safe, the original knight and obstacle trajectories
// should be clear again. Active letters have their own path tests.
const rescued = id => ({ ...level(id), letters:byId[id].word })
function settings (g) {
  const all = []
  for (let aim=1;aim<=5;aim++) for (let power=1;power<=5;power++) {
    all.push({ ...g,aim,power })
  }
  return all
}
function fire (g,aim,power) {
  const shot = launch({ ...g, aim, power })
  return { ...g,...resolve(g,shot),shot }
}

test('the original starting shots and near knight routes work after each rescue', () => {
  for (const row of CONTENT) {
    const g = rescued(row.id)
    assert.equal(launch(g).hit,row.number === 1 ? 0 : row.id === 'wall' ? 'stone' : 'ground',row.id)
    if (row.number >= 4) assert.ok(settings(g).filter(s=>launch(s).hit===0).length >= 10,row.id)
    for (const powered of [false,true]) {
      if (powered && !row.upgrade) continue
      for (const s of settings({ ...g,gone:powered ? ['pickup'] : [] })) {
        const shot = launch(s)
        assert.ok(shot.duration+missDuration(shot)+34 < 2000)
      }
    }
  }
})

test('the introductory rooms teach one control at a time and require both teammates', () => {
  for (const row of CONTENT.slice(0,3)) {
    const game = create({ saves:memoryStore(), frames:null })
    game.start()
    game.jump(row.id)
    tap(game,'down')
    tap(game,'a')
    if (game.state.play.phase === 'story' || game.state.play.phase === 'pass') tap(game,'a')
    for (const key of ['up','left','right','down','b']) {
      if (!row.uses.includes(key)) tap(game,key)
    }
    const g = { ...game.state.play,letters:row.word }
    assert.deepEqual([g.aim,g.power],row.start)
    const first = settings(g).find(s=>launch(s).hit===0 && (row.uses.includes('up') || s.aim===g.aim) &&
      (row.uses.includes('left') || s.power===g.power))
    const after = fire(g,first.aim,first.power)
    assert.deepEqual(after.gone,['shield'])
    const other = { ...after,fox:!after.fox }
    const second = settings(other).find(s=>launch(s).hit===0)
    assert.deepEqual(fire(after,second.aim,second.power).gone,['shield'])
    assert.deepEqual(fire(other,second.aim,second.power).gone,['shield',0])
    if (row.number !== 1) assert.notEqual(launch({...after,aim:first.aim,power:first.power}).hit,0)
  }
})

test('no normal arrow can skip the power-up puzzles, even with all other knights gone and extra help', () => {
  for (const row of CONTENT.filter(r=>r.upgrade)) {
    for (const misses of [0,3]) {
      const last = row.knights.length-1
      const gone = row.knights.slice(0,last).map((_,i)=>i)
      if (row.masonry) gone.push('wood')
      const start = { ...rescued(row.id),gone,misses }
      for (const g of settings(start)) {
        const after = resolve(g,launch(g))
        assert.ok(!after.gone.includes(last),row.id)
        assert.ok(!after.gone.includes('masonry'))
        if (row.guard === 'roof') assert.ok(!after.gone.includes('wood'))
        assert.deepEqual(after.cracked,[])
      }
      assert.ok(settings(start).some(g=>launch(g).hit==='pickup'))
    }
  }
})

test('the winged arrow extends every draw, reaches the high tower and still drops between the walls', () => {
  const start = rescued('courtyard')
  const strong = fire(start,5,3)
  for (const g of settings(start)) assert.ok(launch({...g,gone:strong.gone}).vx > launch(g).vx)
  for (const aim of [3,4]) assert.equal(fire(strong,aim,5).shot.hit,2)
  assert.equal(fire(strong,4,3).shot.hit,1)
  assert.equal(fire(strong,5,4).shot.hit,1)
  assert.equal(fire(start,5,5).shot.hit,1)
})

test('two barrel hits expose the cracked stone and a hammer arrow opens the passage', () => {
  let g = rescued('hall')
  for (const event of ['crack','wood']) {
    g = fire(g,2,4)
    assert.deepEqual(g.events,[event])
  }
  assert.deepEqual(fire(g,2,4).events,[])
  g = fire(g,5,4)
  assert.equal(g.shot.hit,'pickup')
  g = fire(g,2,4)
  assert.deepEqual(g.events,['masonry'])
  for (const p of [4,5]) assert.deepEqual(fire(g,2,p).events,[2])
})

test('three independent arcs crack the roof, then break it, then knock off the crown before the armor', () => {
  let g = fire(rescued('throne'),5,4)
  const single = fire(g,5,4)
  assert.equal([single.shot,...single.shot.extras].filter(a=>a.hit==='wood').length,1)
  assert.deepEqual(single.events,[])
  for (const event of ['crack','wood','crown',2]) {
    g = fire(g,4,4)
    assert.equal(new Set([g.shot,...g.shot.extras].map(a=>a.vx)).size,3)
    assert.deepEqual(g.events,[event])
  }
  assert.equal(fire(g,4,5).shot.hit,1)
})

test('the builder’s listed shots still find their targets at the relevant stage', () => {
  function check(id,target,shots,gone=[]) {
    for (const pair of shots) {
      const [aim,power] = String(pair).split('').map(Number)
      const s = launch({...rescued(id),gone,aim,power})
      assert.ok([s,...s.extras].some(a=>a.hit===target),id+' '+pair)
    }
  }
  check('hills',0,[33])
  check('clearing',0,[34,35])
  check('clearing',0,[32,33],['shield'])
  check('wall',0,[44])
  check('wall',0,[54],['shield'])
  check('edge',1,[25,34,44,45])
  check('rampart',1,[34,35,44,45])
  check('gate',1,[24,25,34],['wood'])
  check('hall',1,[35,44,45,55],['pickup'])
  check('throne',1,[35,45],['pickup','wood'])
  check('throne','wood',[34,35,44,55],['pickup'])
  check('throne',2,[34,44,55],['pickup','wood'])
})

for (const team of [false,true]) {
  test((team ? 'team' : 'solo')+' campaign saves every impact, reaches the feast, waits and replays', () => {
    const store = memoryStore()
    const game = create({ saves:store, frames:null })
    game.start()
    tap(game,'a')
    if (team) tap(game,'down')
    tap(game,'a')
    assert.equal(game.state.play.phase,'story')
    let lastShooter = null
    let previous = null
    const rooms = new Set()
    drive(game,next,{each:state=>{
      const g = state.play
      if (g.phase === 'flight' && previous !== 'flight') {
        rooms.add(g.row)
        assert.equal(state.track,byId[g.row].music)
        if (team && lastShooter !== null) assert.notEqual(lastShooter,g.fox)
        lastShooter = g.fox
      }
      if (g.phase === 'hit' && previous !== 'hit') {
        const save = repair(store.get('save'))
        assert.deepEqual(save,state.save)
        const resume = initial(save)
        if (resume.row === g.row) {
          for (const key of ['gone','cracked','aim','power','misses','shieldOwner','letters']) assert.deepEqual(resume[key],g[key])
          if (team) assert.deepEqual(resume.shot,g.shot)
        } else {
          assert.equal(save[save.mode].index,byId[g.row].number)
        }
      }
      previous = g.phase
    }})
    assert.deepEqual([...rooms],CONTENT.map(row=>row.id))
    assert.equal(game.state.track,'feast')
    game.tick(60000)
    assert.ok(game.state.ended)
    tap(game,'a')
    assert.equal(game.state.play.phase,'choose')
    tap(game,'a')
    tap(game,'a')
    assert.equal(game.state.play.row,CONTENT[0].id)
  })
}

test('unfinished prototype rooms return at the gate without skipping the new levels', () => {
  const save = repair({
    v:2, mode:'team', done:[], gone:[0],
    team:{ aim:2,power:4,gone:[0],misses:0,fox:true }
  })
  assert.equal(initial(save).row,CONTENT[0].id)
  const atGate = PASSWORDS.gate(save)
  assert.deepEqual(initial(atGate,'solo').gone,[0])
  const resumed = initial(atGate,'team')
  assert.deepEqual(resumed.gone,[0,'wood'])
  assert.equal(resumed.phase,'pass')
  assert.equal(resumed.fox,false)
  assert.deepEqual(repair(atGate),atGate)
})

test('each power-up offers multiple approaches and no one shot collects all three', () => {
  const choices = CONTENT.filter(r=>r.upgrade).map(row =>
    settings(level(row.id)).filter(g=>launch(g).hit==='pickup').map(g=>10*g.aim+g.power))
  assert.ok(choices.every(list=>list.length >= 2))
  assert.ok(!choices[0].some(pair=>choices.every(list=>list.includes(pair))))
})
