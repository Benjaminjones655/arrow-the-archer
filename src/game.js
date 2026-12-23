import { CONTENT, byId } from './content.js'
import { launch } from './flight.js'
import { speech, readback } from './reading.js'

export const VERSION = '0.2.0'
export const SAVE_VERSION = 7
export const BONK_MS = 450
export const missDuration = shot => Math.min(BONK_MS + 660, 1960 - shot.duration)
const slot = (index = 0, fox = false) => ({ index, fox, last: null, gate: null })
export const newSave = () => ({ v: SAVE_VERSION, mode: 'solo', solo: slot(), team: slot() })
const validStep = n => Number.isInteger(n) && n >= 1 && n <= 5
export const guardsGone = g => byId[g.row].knights.every((_, i) => g.gone.includes(i))
const complete = g => guardsGone(g) && g.letters === byId[g.row].word
export const RESCUE = { slot: 420, form: 540, fly: 860, open: 1510, escape: 1750, join: 2560, end: 3360, longEnd: 3780 }

// All arrows in a volley encounter the same pre-shot scene. A target can
// change state only once, even if all three shafts land on it.
export function resolve (g, shot) {
  const level = byId[g.row]
  const gone = [...g.gone], cracked = [...g.cracked], events = []
  let shieldOwner = g.shieldOwner
  const arrows = [shot,...shot.extras].sort((a,b) => a.end-b.end)
  const hits = arrows.map(arrow => arrow.hit)
  // A volley spells at most one letter. The first key struck owns the turn.
  const selected = shot.key?.index ?? null
  const previous = g.letters.length
  let letters = g.letters
  if (selected !== null) {
    if (selected === previous) {
      letters += level.word[selected]
      events.push(letters === level.word ? 'rescue' : 'letter')
    } else {
      letters = ''
      events.push('reset')
    }
  }
  for (const target of new Set(hits)) {
    if (String(target).startsWith('key-')) continue
    if (target === 'stone' || target === 'ground') continue
    if (target === 'masonry' && shot.upgrade !== 'breaker') continue
    if (target === 'wood' && level.guard === 'roof' &&
        hits.filter(hit => hit === target).length < 2) continue
    if (typeof target === 'number' && g.team && level.second) {
      if (!gone.includes('shield')) {
        gone.push('shield')
        shieldOwner = g.fox
        events.push('shield')
        continue
      }
      if (shieldOwner === g.fox) continue
    }
    const piece = target === 'wood' ? level.guards[0] : level.knights[target]
    if (piece?.hits === 2 && !cracked.includes(target)) {
      cracked.push(target)
      events.push(target === 'wood' ? 'crack' : 'crown')
    } else {
      gone.push(target)
      events.push(target)
    }
  }
  return { letters, previous, selected, gone, cracked, shieldOwner, events, misses: events.length ? 0 : g.misses+1 }
}

// Keep the last launch inputs rather than a list of sampled points. Restoring
// the shot rebuilds both the exact trail and all of its simultaneous impacts.
function checkpoint (g) {
  const { aim, power, fox, gone, cracked, misses, shieldOwner, letters } = g
  return { aim, power, fox, gone, cracked, misses, shieldOwner, letters }
}

// Saves store the last launch. Replay that shot against the key positions
// the player actually saw, then use the current layout for all new shots.
const previousKeys = {
  hills: [[124,165],[164,158],[246,145]],
  clearing: [[168,161],[242,114],[120,164]],
  wall: [[114,126],[132,152],[102,170]],
  edge: [[182,128],[110,68],[282,132]],
  rampart: [[182,72],[114,108],[182,128]],
  gate: [[130,96],[170,56],[102,116],[166,92]],
  courtyard: [[158,84],[202,96],[150,128],[254,120]],
  hall: [[182,76],[126,124],[190,160],[174,116]],
  throne: [[130,68],[142,116],[174,88],[103,170]]
}

function savedLayout (resume, row) {
  if (resume.legacy || resume.oldKeys) {
    return {
      keys:resume.legacy ? [] : previousKeys[row], small:true,
      pickup:row === 'throne' ? [189,69,28,28] : undefined
    }
  }
  if (resume.oldOwl) return { keys:[[194,72],[104,114],[162,128]] }
}

function readShot (last, level, team, version = SAVE_VERSION) {
  if (!last || !validStep(last.aim) || !validStep(last.power)) return null
  const targets = level.knights.map((_, i) => i)
  if (level.guard) targets.push('wood')
  if (level.upgrade) targets.push('pickup')
  if (level.masonry) targets.push('masonry')
  if (team && level.second) targets.push('shield')
  const list = a => Array.isArray(a) ? [...new Set(a.filter(x => targets.includes(x)))] : []
  const gone = list(last.gone)
  const letters = typeof last.letters === 'string' && level.word.startsWith(last.letters) ? last.letters : ''
  if (letters === level.word && level.knights.every((_, i) => gone.includes(i))) return null
  const cracked = list(last.cracked).filter(x => (x === 'wood' ? level.guards[0] : level.knights[x])?.hits === 2)
  const layout = {}
  if (version < 4 || last.legacy) layout.legacy = true
  else if (version === 4 || last.oldKeys) layout.oldKeys = true
  else if (level.id === 'rampart' && (version === 5 || last.oldOwl)) layout.oldOwl = true
  return {
    letters, ...layout,
    aim: level.uses.includes('up') ? last.aim : level.start[0],
    power: level.uses.includes('left') ? last.power : level.start[1],
    fox: team && last.fox === true, gone, cracked,
    misses: Number.isSafeInteger(last.misses) && last.misses >= 0 ? last.misses : 0,
    shieldOwner: gone.includes('shield') ? !!last.shieldOwner : null
  }
}

export function repair (raw) {
  const save = newSave()
  if (raw.mode === 'team') save.mode = 'team'
  // Prototype players get the new opening and recover their old unfinished
  // gate on reaching it. A completed demo never skips the campaign.
  if (raw.v === 1 || raw.v === 2) {
    if (Array.isArray(raw.gone) && raw.gone.length && raw.gone.length < 3) {
      save.solo.gate = readShot({ aim: 1, power: 1, gone: raw.gone }, byId.gate, false, raw.v)
    }
    if (!raw.done?.includes?.('gate')) save.team.gate = readShot(raw.team, byId.gate, true, raw.v)
    return save
  }
  for (const mode of ['solo','team']) {
    const source = raw[mode]
    if (!Number.isInteger(source?.index) || source.index < 0 || source.index > CONTENT.length) continue
    const team = mode === 'team'
    const dest = save[mode] = slot(source.index, team && source.fox === true)
    // A finished nine-room campaign continues at the first new rescue.
    // If the player already restarted, keep the original rooms replayable.
    if (source.allLevels && raw.v >= 7) dest.allLevels = true
    else if (source.originalRooms || source.allLevels) dest.originalRooms = true
    dest.gate = readShot(source.gate, byId.gate, team, raw.v)
    const level = CONTENT[dest.index]
    if (level) dest.last = readShot(source.last, level, team, raw.v)
  }
  return save
}

export function initial (save = newSave(), mode = save.mode) {
  const team = mode === 'team'
  const { index, fox, last, gate } = save[mode]
  const level = CONTENT[index]
  const [aim, power] = level?.start || [3,3]
  const g = {
    row: level?.id ?? null, ended: !level, gone: [], cracked: [], events: [], shieldOwner: null,
    letters: '', previous: 0, selected: null,
    team, fox, aim, power, misses: 0, shot: null, idle: 0, wobble: 0,
    phase: !level ? 'win' : team && index > 0 ? 'pass' : 'aim', elapsed: 0, intro: 0
  }
  const resume = last || (level?.id === 'gate' && gate)
  if (resume) {
    Object.assign(g, resume)
    if (last || team) {
      // Old saves predate keys. Reconstruct the old flight without putting
      // new obstacles in its path, then enable every letter for the next shot.
      const shot = launch(g, savedLayout(resume,g.row))
      Object.assign(g, resolve(g, shot), { fox: team && !resume.fox, shot, phase: team ? 'pass' : 'aim' })
      if (!team && g.events.length) g.shot = null
      if (complete(g)) return initial({ ...save, [mode]: slot(index+1,g.fox) }, mode)
    }
    g.intro = 1000
  }
  return g
}

export function createRules (kit) {
  let g
  const mode = () => g.team ? 'team' : 'solo'
  function phase (name) {
    if (name === 'aim') g.fast = false
    g.phase = name
    g.elapsed = g.idle = 0
  }
  function nope (button) {
    g.wobble = 210
    kit.emit({ t: 'nope', button })
    kit.sound('nope')
  }
  function enter (replay) {
    const player = mode()
    // A replay has its own fresh room, leaving the campaign checkpoint intact.
    if (replay !== undefined) {
      g = initial({ [player]:slot(replay) },player)
      g.replay = true
    } else g = initial(kit.save, player)
    if (g.ended) return kit.track('feast')
    const level = byId[g.row]
    kit.track(level.music)
    // Say the goal up front so a hare can be told from a rabbit.
    if (level.decoys && !g.letters) kit.sound(speech[level.word])
    if (g.team) kit.sound(g.fox ? 'foxTurn' : 'arrowTurn')
  }
  function openMap () {
    const save = kit.save[mode()]
    const last = save.allLevels ? CONTENT.length-1 : Math.min(Math.max(save.index,save.originalRooms ? 8 : 0),CONTENT.length-1)
    const cursor = g.phase === 'choose' || g.ended ? Math.min(save.index,last) : byId[g.row].number-1
    g.map = { cursor, last, campaign:save.index }
    kit.sound('tilt')
  }
  function mapPress (button) {
    const { cursor, last, campaign } = g.map
    if (button === 'b' || button === 'a') {
      delete g.map
      kit.sound('tilt')
      if (button === 'b') return
      if (cursor !== campaign) return enter(cursor)
      if (g.phase === 'choose' && !campaign && !kit.save[mode()].last) return phase('story')
      if (g.phase === 'choose' || g.replay) enter()
      return
    }
    const next = cursor + ({left:-1,right:1,up:-5,down:5})[button]
    if (next < 0 || next > last) return nope(button)
    g.map.cursor = next
    kit.sound('tilt')
  }
  function impact () {
    const after = resolve(g, g.shot)
    const cleared = complete({ ...g, ...after })
    if (!g.replay && !kit.commit(save => {
      save.mode = mode()
      const progress = save[save.mode]
      if (cleared) {
        progress.index = byId[g.row].number
        progress.fox = g.team && !g.fox
        progress.last = null
      } else progress.last = checkpoint(g)
      if (g.row === 'gate') progress.gate = null
    })) {
      phase('aim')
      nope('a')
      return
    }
    Object.assign(g, after)
    for (const event of g.events) {
      if (event === 'letter' || event === 'rescue') {
        kit.sound('collect')
        continue
      }
      if (event === 'reset') continue
      const sound = { wood:'tumble', masonry:'tumble', pickup:'unlock', crack:'crack', crown:'shield', shield:'shield' }
      kit.sound(sound[event] || 'pop')
    }
    if (!g.events.length) kit.sound(g.shot.hit === 'ground' ? 'land' : 'tink')
    phase(g.events.length ? 'hit' : 'miss')
  }
  function nextTurn () {
    g.fast = false
    if (complete(g)) {
      kit.emit({ t: 'done', id: g.row })
      kit.sound('win')
      enter()
    } else if (g.team) {
      g.fox = !g.fox
      phase('pass')
      kit.sound(g.fox ? 'foxTurn' : 'arrowTurn')
    } else {
      if (g.phase === 'hit') g.shot = null
      phase('aim')
    }
  }
  return {
    get state () { return g },
    begin (save) {
      g = initial(save)
      if (g.ended) kit.track('feast')
      else phase('choose')
    },
    press (button) {
      g.idle = 0
      if (g.map) return mapPress(button)
      if (button === 'b' && ['aim','choose','win'].includes(g.phase)) return openMap()
      // B during flight fast-forwards just this shot. Keep the ordinary
      // release and impact path, including the save and handoff.
      if (button === 'b' && g.phase === 'flight' && !g.fast) {
        g.fast = true
        return
      }
      if (g.phase === 'choose') {
        if (button === 'up' || button === 'down') {
          g.team = !g.team
          kit.sound('tilt')
        } else if (button === 'a') {
          const progress = kit.save[mode()]
          if (!progress.index && !progress.last) phase('story')
          else enter()
        } else nope(button)
        return
      }
      if (g.phase === 'story') return button === 'a' ? enter() : nope(button)
      if (g.phase === 'pass') return button === 'a' ? phase('aim') : nope(button)
      if (g.ended && button === 'a') {
        if (!kit.commit(save => { save[mode()] = { ...slot(), allLevels:true } })) return nope(button)
        g = initial(kit.save)
        kit.track('title')
        phase('choose')
        return
      }
      if (g.phase !== 'aim' || !byId[g.row].uses.includes(button)) return nope(button)
      if (button === 'a') {
        g.shot = launch(g)
        kit.sound('shoot')
        phase('flight')
        return
      }
      const field = button === 'left' || button === 'right' ? 'power' : 'aim'
      const step = button === 'left' || button === 'up' ? 1 : -1
      const value = g[field] + step
      if (value < 1 || value > 5) return nope(button)
      g[field] = value
      kit.sound(field === 'aim' ? 'tilt' : step > 0 ? 'pull' : 'ease')
    },
    release () {},
    step (ms) {
      if (g.map) {
        g.wobble = Math.max(0, g.wobble-ms)
        return
      }
      if (g.fast) ms *= 6
      const before = g.elapsed
      g.elapsed += ms
      g.idle += ms
      g.wobble = Math.max(0, g.wobble - ms)
      if (['choose','story','pass','win'].includes(g.phase)) return
      if (g.intro < 1000) {
        if (byId[g.row].guard && g.intro < 280 && g.intro + ms >= 280) kit.sound('knock')
        g.intro += ms
      }
      if (g.phase === 'flight') {
        // A volley may strike a key before its other arrows have landed.
        const { key, duration } = g.shot
        if (key && before < key.at && g.elapsed >= key.at) {
          const level = byId[g.row]
          kit.sound(speech[(level.word+level.decoys)[key.index]])
        }
        if (g.elapsed >= duration) impact()
      } else if (g.phase === 'miss') {
        if (!guardsGone(g) && before < BONK_MS && g.elapsed >= BONK_MS) kit.sound('bonk')
        if (g.elapsed >= (guardsGone(g) ? 370 : missDuration(g.shot))) nextTurn()
      } else if (g.phase === 'hit') {
        const running = g.events.some(Number.isInteger)
        if (running && before < 260 && g.elapsed >= 260) kit.sound('giggle')
        const crossed = t => before < t && g.elapsed >= t
        if (g.events.includes('rescue')) {
          if (!g.fast) for (const cue of readback(g.letters)) if (crossed(cue.at)) kit.sound(cue.sound)
          if (crossed(RESCUE.form)) kit.sound('magic')
          if (crossed(RESCUE.open)) kit.sound('openCage')
          if (crossed(RESCUE.join)) kit.sound('friends')
          const end = Math.max(RESCUE.end, RESCUE.longEnd+(g.letters.length-4)*570)
          if (g.elapsed >= end) nextTurn()
        } else {
          const reset = g.events.includes('reset')
          if (reset && crossed(550)) kit.sound('retry')
          const letterDelay = g.letters.endsWith('W') ? 650 : 510
          const delay = running ? 1080 : reset ? 960 : g.selected !== null ? letterDelay : 660
          if (g.elapsed >= delay) nextTurn()
        }
      }
    }
  }
}
