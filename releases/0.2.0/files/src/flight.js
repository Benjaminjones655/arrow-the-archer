import { ORIGIN, HERO, FOOT, SAFE } from './layout.js'
import { byId } from './content.js'

const [x0, y0] = ORIGIN
const G = 280
export const degrees = aim => 10 + (aim - 1) * 15
export const angle = aim => degrees(aim) * Math.PI / 180

export function point ({ vx, vy }, t) {
  return { x: x0 + vx*t, y: y0 + vy*t + G*t*t/2, rotation: Math.atan2(vy + G*t, vx) }
}

export function knightBox (g, i) {
  const level = byId[g.row]
  return level.second && g.gone.includes('shield') ? level.second : level.knights[i].box
}

const upgradeFor = g => g.gone.includes('pickup') ? byId[g.row].upgrade : null
function trajectory (g, offset = 0, prior) {
  const upgrade = upgradeFor(g)
  const reach = 70 + (g.power - 1) * 50 + (upgrade === 'range' ? [5,10,15,35,70][g.power-1] : 0)
  const speed = Math.sqrt(G * reach)
  const arrow = trace(g, speed, angle(g.aim) + offset*Math.PI/180, prior)
  return { ...arrow, bow: bowPose(g) }
}

export function bowPose (g) {
  const x = HERO[0]+10+1.5*(g.aim-1)
  const y = FOOT-20
  const pull = 11+2*(g.power-1)
  const length = 40-pull
  return { x, y, pull, tipX:x+length*Math.cos(angle(g.aim)), tipY:y-length*Math.sin(angle(g.aim)) }
}

// The physics origin is behind the bow. Fade out that drawing offset during
// release, meeting the exact flight path before impact, even on short shots.
// The preview, arrowhead, and trail all use this same screen position.
export function arrowhead (arrow,t) {
  const { bow, end, vx, vy } = arrow
  const p = point(arrow,t)
  const duration = Math.min(end,80/vx)
  if (t >= duration) return p
  const u = t/duration
  // Ease smoothly into free flight. Close targets interrupt the release.
  const fade = duration === end ? 1-u : (1-u)*(1-u*u)
  const rate = (duration === end ? -1 : 3*u*u-2*u-1)/duration
  const dx = bow.tipX-x0, dy = bow.tipY-y0
  p.x += dx*fade
  p.y += dy*fade
  p.rotation = Math.atan2(vy+G*t + dy*rate, vx + dx*rate)
  return p
}

// Walk the visible path in small steps so dots stay evenly spaced through
// the apex. Stop the short guide before any contact with scenery or targets.
function sample (arrow, spacing, limit = Infinity, margin = 0) {
  const dots = []
  let last = arrowhead(arrow,0)
  const dt = 1.5 / Math.hypot(arrow.vx,arrow.vy)
  const stop = arrow.end - margin / Math.hypot(arrow.vx,arrow.vy)
  for (let t=dt; t<stop && dots.length<limit; t+=dt) {
    const p = arrowhead(arrow,t)
    const distance = Math.hypot(p.x-last.x,p.y-last.y)
    if (distance < spacing) continue
    dots.push({ ...p,t })
    last = p
  }
  return dots
}

export function guide (g) {
  return sample(trajectory(g), 5+g.power, 7, 6)
}

export function launch (g, prior) {
  const upgrade = upgradeFor(g)
  const fire = offset => {
    const arrow = trajectory(g,offset,prior)
    return { ...arrow, dots:sample(arrow,8) }
  }
  const center = fire(0)
  const extras = upgrade === 'triple' ? [fire(-4),fire(4)] : []
  const longest = Math.max(center.end, ...extras.map(a => a.end))
  const duration = Math.min(1050, longest * 860)
  // One volley collects and announces only the first key it touches.
  const first = [center,...extras].filter(a => String(a.hit).startsWith('key-'))
    .sort((a,b) => a.end-b.end)[0]
  const key = first ? { index:Number(first.hit.slice(4)), at:duration*(first.end/longest) } : null
  return { ...center, extras, upgrade, longest, duration, key }
}

// A point enters a rectangle through its left, top or bottom edge.
// Solve each crossing exactly, independent of frame rate.
function trace (g, speed, radians, prior) {
  const { gone, misses } = g
  const vx = speed * Math.cos(radians)
  const vy = -speed * Math.sin(radians)
  const times = y => {
    const d = Math.sqrt(vy*vy + 2*G*(y-y0))
    return [(-vy - d)/G, (-vy + d)/G]
  }
  let end = Math.min(times(FOOT)[1], (SAFE.x + SAFE.w - x0)/vx)
  let hit = 'ground'
  const check = (name, [x,y,w,h], pad = 0) => {
    if (gone.includes(name)) return
    const top = y-pad, bottom = y+h+pad
    const left = (x-pad-x0)/vx, right = (x+w+pad-x0)/vx
    for (const t of [left, ...times(top), ...times(bottom)]) {
      if (!(t >= left && t <= right && t < end)) continue
      const height = point({vx,vy}, t).y
      if (height >= top - 1e-7 && height <= bottom + 1e-7) {
        end = t
        hit = name
      }
    }
  }
  const level = byId[g.row]
  for (const box of level.solid) check('stone', box)
  for (const guard of level.guards) check('wood', guard.box)
  if (level.masonry) check('masonry', level.masonry)
  if (level.pickup) check('pickup', prior?.pickup ?? level.pickup)
  // The solid round head and the narrower stem both catch an arrow.
  const keys = prior?.keys ?? (g.letters === level.word ? [] : level.keys)
  const radius = prior?.small ? 10 : 13
  for (let i = g.letters.length; i < keys.length; i++) {
    const [x,y] = keys[i]
    check('key-' + i, [x-radius,y-radius,2*radius,2*radius])
    check('key-' + i, [x-3,y+radius,7,prior?.small ? 9 : 12])
  }
  level.knights.forEach((_, i) => check(i, knightBox(g, i), misses >= 3 ? 6 : 0))
  return { vx, vy, hit, end }
}
