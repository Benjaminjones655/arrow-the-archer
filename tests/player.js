import { byId } from '../src/content.js'
import { launch } from '../src/flight.js'
import { resolve } from '../src/game.js'

const plans = new Map()
function plan (g) {
  const level = byId[g.row]
  const key = JSON.stringify([g.row,g.letters,g.team,g.fox,g.gone,g.cracked,g.shieldOwner,g.misses >= 3])
  if (plans.has(key)) return nearest(g,plans.get(key))
  const options = []
  for (let aim = 1; aim <= 5; aim++) for (let power = 1; power <= 5; power++) {
    if (!level.uses.includes('up') && aim !== level.start[0]) continue
    if (!level.uses.includes('left') && power !== level.start[1]) continue
    const shot = launch({ ...g, aim, power })
    const after = resolve(g,shot)
    if (after.events.length && !after.events.includes('reset')) {
      const priority = after.letters.length > g.letters.length ? 3 : after.events.includes('pickup') ? 2 : 1
      options.push({ aim,power,priority,duration:shot.duration })
    }
  }
  plans.set(key,options)
  return nearest(g,options)
}
function nearest (g,options) {
  // Prefer a nearby useful shot. If a shield needs the other player,
  // shooting once yields the turn without losing the current settings.
  const cost = s => (Math.abs(s.aim-g.aim)+Math.abs(s.power-g.power))*100 + s.duration - s.priority*2000
  const target = options.reduce((best,s) => !best || cost(s)<cost(best) ? s : best,null)
  return target ? [target.aim,target.power] : [g.aim,g.power]
}
export function next ({screen, paused, play, scratch, silent}, fastForward = scratch && silent) {
  if (screen === 'title') return 'a'
  if (paused) return 'b'
  if (play.map) return 'b'
  // The timed player presses B like a player skipping the animations.
  if (fastForward && play.phase === 'flight' && !play.fast) return 'b'
  if (['choose','story','pass'].includes(play.phase)) return 'a'
  if (play.phase !== 'aim') return null
  const [aim,power] = plan(play)
  if (play.aim !== aim) return play.aim < aim ? 'up' : 'down'
  if (play.power !== power) return play.power < power ? 'left' : 'right'
  return 'a'
}

export function finishRoom (game) {
  const room = game.state.play.row
  for (let n=0; n<600; n++) {
    if (game.state.play.row !== room) return
    const button = next(game.state)
    if (button) {
      game.press(button)
      game.release(button)
    }
    game.tick(80)
  }
  throw Error('Could not finish '+room)
}
