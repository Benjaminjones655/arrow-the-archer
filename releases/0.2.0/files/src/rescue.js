import { RESCUE } from './game.js'
import { FOOT } from './layout.js'
import { readback } from './reading.js'

const clamp = v => Math.max(0,Math.min(1,v))
const tween = (t,from,to) => {
  const f = clamp((t-from)/(to-from))
  return f*f*(3-2*f)
}
const blend = (from,to,k) => from+(to-from)*k
const arc = t => Math.sin(Math.PI*t)

// Key heads are the centers used in the level data. All animation is timed
// from the impact, so pauses freeze the letters, the lock and the animal.
export function rescueScene (g,level,sprite,fit,time) {
  const { word,keys,cage:[cx,cy] } = level
  const { elapsed:ms,selected,previous,letters } = g
  const collecting = g.phase === 'hit' && selected !== null
  const wrong = collecting && g.events.includes('reset')
  const free = letters === word
  const rescue = collecting && free
  const animal = word.toLowerCase()
  const friend = level.animal
  const characters = word+level.decoys
  const slotX = i => (word.length===5 ? 222 : 210) + (i-(word.length-1)/2)*25
  const slotY = 22
  const speaking = rescue && readback(word).find(cue => ms >= cue.at && ms < cue.at+450)
  sprite(friend,slotX(0)-25,slotY,0,-1,1)
  const glyph = (i,x,y) => sprite('type-'+characters[i],x,y)
  function key (i,x,y) {
    sprite('letter-key',x,y+6)
    glyph(i,x,y)
  }
  const enter = tween(ms,0,wrong ? 310 : RESCUE.slot)
  const back = wrong ? tween(ms,510,940) : 0
  const shake = wrong && ms>=310 && ms<510 ? 3*Math.sin(ms/20) : 0
  for (let i=0; i<word.length; i++) {
    const slot = slotX(i)
    const filled = i < (collecting ? previous : letters.length)
    const newTile = collecting && i === previous && !wrong && enter === 1
    const fixed = (filled && (!wrong || ms<510)) || newTile
    const lit = speaking && (speaking.index === i || speaking.index === null)
    const yTile = lit ? slotY-6*arc((ms-speaking.at)/450) : slotY
    sprite(fixed ? 'filled' : 'slot',slot+shake,yTile)
    if (fixed) glyph(i,slot+shake,yTile)
    if (lit) sprite('spark',slot,yTile+16)
    const [x,y] = keys[i]
    if (collecting && i === selected) {
      const t = enter-back
      if (!newTile) key(i,blend(x,slotX(previous),t)+shake,blend(y,slotY,t)-13*arc(t))
      if (!wrong && ms>=RESCUE.slot && ms<640) {
        sprite('spark',slot+9,slotY-9)
        sprite('spark',slot-10,slotY+8)
      }
    } else if (wrong && i<previous && ms>=510) {
      key(i,blend(slot,x,back),blend(slotY,y,back)-12*arc(back))
    } else if (!filled) key(i,x,y)
  }

  // Distractors have a key but no slot. They vanish after the rescue and
  // never obstruct a later shot at a knight or a power-up.
  if (!free) for (let i=word.length; i<keys.length; i++) {
    const [x,y] = keys[i]
    const t = wrong && selected===i ? enter-back : 0
    key(i,blend(x,slotX(previous),t)+(t ? shake : 0),blend(y,slotY,t)-13*arc(t))
  }

  const opening = rescue ? tween(ms,RESCUE.open,RESCUE.escape+80) : 0
  const escape = rescue ? tween(ms,RESCUE.escape,RESCUE.join) : 0
  if (!free || (rescue && ms<RESCUE.join)) {
    if (level.id === 'throne' || level.id === 'edge') fit('shelf',[cx-23,cy,46,6])
    fit('slot',[cx-20,cy-38,40,37])
    sprite('cage',cx,cy-28)
    if (opening<1) fit('bars',[cx-17,cy-32,34,Math.max(1,Math.round(27*(1-opening)))])
    if (escape === 0) sprite('captive-'+animal,cx,cy-22)
    if (opening<1) {
      sprite(opening ? 'unlocked' : 'lock',cx,cy-4-26*opening)
    }
  }
  if (rescue && ms>=RESCUE.form && ms<RESCUE.open+150) {
    const fly = tween(ms,RESCUE.fly,RESCUE.open)
    const x = blend(210,cx-13,fly)
    const y = blend(48,cy-4,fly)-14*arc(fly)
    const size = tween(ms,RESCUE.form,RESCUE.fly)*(1-tween(ms,RESCUE.open,RESCUE.open+150))
    sprite('magic-key',x,y,-0.35*arc(fly)+1.5*opening,size,size)
    for (let i=0;i<4;i++) {
      const r = ms/115 + i*Math.PI/2
      sprite('spark',x+22*Math.sin(r),y+14*Math.cos(r))
    }
  }
  if (!free || (rescue && escape===0)) return
  const travel = rescue ? escape : 1
  const joined = travel===1
  const happy = joined && g.phase === 'hit' && !wrong
  const x = blend(cx,100,travel)
  const y = blend(cy-22,FOOT-13,travel)-84*arc(travel)
  if (joined) sprite(friend,x,y-(happy ? 9*Math.abs(Math.sin(time/100)) : 0),0,-1,1)
  else {
    const scale = blend(1,.74,travel)
    sprite('captive-'+animal,x,y,0,scale,scale)
  }
  if (happy) {
    sprite('heart',x,FOOT-42-3*Math.sin(time/115))
    if (rescue) {
      sprite('spark',x+17,FOOT-27)
      sprite('heart',45,FOOT-65+2*Math.sin(time/115))
    }
  }
}
