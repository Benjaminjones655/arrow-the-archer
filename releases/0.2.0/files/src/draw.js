import { CONTENT, byId } from './content.js'
import { rescueScene } from './rescue.js'
import { BONK_MS, RESCUE } from './game.js'
import { arrowhead, bowPose, angle, degrees, knightBox, guide } from './flight.js'
import { HERO, FOX, FOOT, METERS, SAFE, MENU } from './layout.js'

const middle = ([x,,w]) => x + w/2
const hop = t => Math.abs(Math.sin(t))

export function draw (ctx, frame) {
  const { art, time } = frame
  const bob = Math.round(Math.sin(time/200)*2)
  function sprite (name, x, y, rotation = 0, sx = 1, sy = 1) {
    if (!rotation && sx === 1 && sy === 1) {
      art.draw(ctx,name,Math.round(x),Math.round(y),{ from:'middle' })
      return
    }
    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    if (rotation) ctx.rotate(rotation)
    if (sx !== 1 || sy !== 1) ctx.scale(sx,sy)
    art.draw(ctx, name, 0, 0, { from: 'middle' })
    ctx.restore()
  }
  function fit (name, [x,y,w,h], offset = 0) {
    const [sw,sh] = art.size(name)
    ctx.save()
    ctx.translate(x + offset, y)
    ctx.scale(w/sw,h/sh)
    art.draw(ctx, name, 0, 0, { from: 'corner' })
    ctx.restore()
  }
  function dust (x,y,t) {
    if (t < 0 || t > 1) return
    for (const d of [-1,1]) sprite('dust',x+d*t*15,y-14*t,0,1-t,1-t)
  }

  const { center, soloY, teamY, passX, passY } = MENU
  if (frame.screen === 'title') {
    art.picture(ctx,'cover')
    sprite('button', center, 206-bob, 0, 1.5, 1.5)
    return
  }
  const g = frame.play
  function mapHint (x,y) {
    sprite('back-button',x,y)
    sprite('map',x+25,y)
  }
  if (g.map) {
    const { cursor, last, campaign } = g.map
    art.picture(ctx,`scene-${CONTENT[cursor].id}`)
    const page = Math.floor(cursor/10)
    for (const [i,room] of CONTENT.entries()) {
      if (Math.floor(i/10) !== page) continue
      const chosen = i === cursor
      const locked = i > last
      const shake = chosen && g.wobble > 0 ? Math.round(3*Math.sin(g.wobble/23)) : 0
      const x = 180+(i%5-2)*62+shake
      const y = 60+Math.floor((i%10)/5)*82
      const w = chosen ? 61 : 54, h = chosen ? 64 : 55
      ctx.save()
      if (locked) ctx.globalAlpha = .78
      fit(chosen ? 'filled' : 'slot',[x-w/2,y-h/2,w,h])
      sprite('level-'+room.number,x,y-26)
      if (locked) sprite('lock',x,y,0,1.65,1.65)
      else {
        sprite('captive-'+room.word.toLowerCase(),x,y+(chosen ? bob : 0))
        if (i !== campaign) sprite('earned',x+17,y+20)
      }
      ctx.restore()
      if (chosen) {
        sprite('lit',x-20+bob,y+19)
        sprite('button',x,y+23)
      }
    }
    for (let i=0;i<2;i++) sprite(i===page ? 'earned' : 'empty',169+i*22,212)
    sprite('horizontal',97,216)
    sprite('vertical',137,216)
    sprite('back-button',222,216)
    sprite('return',247,216)
    return
  }
  if (g.phase === 'story' || g.ended) {
    art.picture(ctx,g.ended ? 'feast' : 'capture')
    if (g.ended) for (const room of CONTENT) {
      // Loop the rescued animals across the floor, below the two buttons.
      const width = CONTENT.length*34
      const x = (room.number*34 - (g.elapsed/39)%width + width)%width - 17
      if (x < 377) sprite(room.animal,x,228-3*hop(time/165+room.number),0,.88,.88)
    }
    sprite('button',313,206+bob,0,1.4,1.4)
    if (g.ended) mapHint(39,200)
    return
  }
  const { elapsed: ms, shot, phase, intro } = g
  const shake = g.wobble > 0 ? Math.sin(g.wobble / 22)*2 : 0
  if (phase === 'choose') {
    art.picture(ctx,'scene-clearing')
    sprite('vertical', center-100, 54,0,.85,.85)
    sprite('logo', center, 43, 0, 0.86, 0.86)
    mapHint(284,48)
    for (const team of [false, true]) {
      const y = team ? teamY : soloY
      const selected = g.team === team
      ctx.save()
      if (!selected) ctx.globalAlpha = 0.65
      const scale = selected ? 1 : 0.86
      sprite(team ? 'team' : 'solo', center, y, 0, scale, scale)
      ctx.restore()
      if (selected) {
        sprite('lit', center-99+bob, y, 0, 1.6, 1.6)
        sprite('button', center+99+shake, y)
      }
    }
    return
  }
  const level = byId[g.row]
  art.picture(ctx, `scene-${g.row}`)
  const box = i => knightBox(g, i)
  const foot = i => box(i)[1] + box(i)[3]
  const knightX = i => middle(box(i))
  const gate = level.guards[0]?.box
  const gateX = gate && middle(gate)
  const powered = g.gone.includes('pickup')
  const shaft = powered ? level.upgrade + '-shot' : 'arrow'
  const miss = phase === 'miss'
  const hit = phase === 'hit'
  const passing = phase === 'pass'
  const rescued = hit && g.events.includes('rescue') && ms>=RESCUE.join
  const cheering = hit && !g.events.includes('reset')
  const knocking = gate && intro >= 260 && intro < 540
  const thrower = level.knights.findIndex((_,i) => !g.gone.includes(i))
  const a = -angle(g.aim)

  // The little route along the ground lights up as each room is cleared.
  if (phase === 'aim' && !frame.trailer) mapHint(294,219)
  const first = level.number <= 10 ? 0 : 10
  sprite('level-'+level.number,39,219)
  if (g.fast) {
    sprite('lit',302,218)
    sprite('lit',315,218)
  }
  for (const room of CONTENT.slice(first,first+10)) {
    const current = room === level
    sprite(room.number <= level.number ? 'earned' : 'empty',
      171 + (room.number-first-5.5)*22, current ? 214+bob : 220)
  }
  if (level.pickup && !passing) {
    const { upgrade, pickup } = level
    const px = middle(pickup), py = pickup[1]+pickup[3]/2
    const collected = hit && g.events.includes('pickup')
    const t = collected ? Math.min(1,ms/540) : powered ? 1 : 0
    const x = px + (315-px)*t
    const y = py + (23-py)*t - 32*Math.sin(Math.PI*t)
    const blocked = miss && (shot.hit === 'masonry' || (level.guard === 'roof' && shot.hit === 'wood'))
    const scale = 1 + 0.6*Math.sin(Math.PI*t) + (blocked ? 0.3*hop(ms/130) : 0)
    sprite(upgrade,x,y,0,scale,scale)
    if (!powered) {
      sprite('spark',px+13,py-11+bob)
      sprite('spark',px-13,py+10-bob,0,0.7,0.7)
      // Loop a small wordless example, away from the line of fire.
      if (phase === 'aim') {
        const step = (ms%2800)/2800
        if (step < .5) {
          sprite(upgrade,308,24)
          sprite('arrow',level.word.length===5 ? 294+step*22 : 273+step*51,24)
        } else {
          const fly = (step-.5)*2
          const spread = upgrade === 'triple' ? [-1,0,1] : [0]
          if (upgrade === 'breaker' && fly < .8) fit('masonry',[310,9,12,30])
          for (const n of spread) sprite(upgrade+'-shot',level.word.length===5 ? 300+fly*22 : 273+fly*49,24+n*fly*15,n*.18,level.word.length===5 ? 1 : 1.65,1.2)
          if (upgrade === 'breaker') dust(315,27,(fly-.8)*5)
        }
      }
    }
  }
  const { labelX, powerY, angleY, bar } = METERS
  const [x, y, width, height] = bar
  art.draw(ctx, 'power-label', labelX, powerY, { from: 'corner' })
  art.draw(ctx, 'angle-label', labelX, angleY, { from: 'corner' })
  art.draw(ctx, `angle-${degrees(g.aim)}`, x, angleY, { from: 'corner' })

  // Reveal the filled gauge over the empty one, preserving the gold rim.
  const rim = 2
  fit('bar-empty', bar)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, rim + (width - 2*rim) * g.power/5, height)
  ctx.clip()
  fit('bar-full', bar)
  ctx.restore()

  for (const solid of level.solid) {
    const kind = solid[3] < 15 ? 'shelf' : solid[2] >= 40 ? 'wall' : 'stone'
    fit(kind,solid)
  }
  if (level.masonry && !g.gone.includes('masonry')) fit('masonry',level.masonry)
  if (gate && !g.gone.includes('wood')) {
    const cracked = g.cracked.includes('wood')
    const base = level.guard === 'roof' ? 'beam' : level.guard
    const name = cracked ? base + '-cracked' : base
    const bump = knocking || (hit && g.events.includes('crack') && ms < 230)
    fit(name,gate,bump ? Math.round(Math.sin(ms/21)*2) : 0)
    dust(gateX,gate[1]+gate[3],(intro-280)/400)
  }
  level.knights.forEach((k,i) => {
    if (g.gone.includes(i)) return
    const big = k.hits === 2
    const taps = gate && i === (level.knights.length-1)
    const walk = taps ? Math.max(0, Math.min(1,intro/260,(830-intro)/290)) : 0
    const pose = miss && thrower === i && ms < 270 ? 'throw' : taps && knocking ? 'knock' : 'knight'
    const leap = hit && g.events.includes('shield') ? Math.min(1,ms/600) : 1
    const x = knightX(i)*leap + middle(k.box)*(1-leap) - (level.guard === 'wood' ? walk*37 : 0)
    const y = foot(i) - Math.round(4*hop(walk*Math.PI) + 34*Math.sin(leap*Math.PI))
    ctx.save()
    ctx.translate(Math.round(x),y)
    ctx.scale(big ? 1.48 : 1.15,big ? 1.2 : 1)
    art.draw(ctx, pose, 0, 0)
    ctx.restore()
    if (big && !g.cracked.includes(i)) sprite('crown',x-4,y-42)
    if (level.second && g.team && (!g.gone.includes('shield') || g.shieldOwner === g.fox && !hit)) {
      sprite('shield',x-12,y-16)
    }
  })
  rescueScene(g,level,sprite,fit,time)
  const jump = cheering ? hop(time/107)*9 : 0
  const backTarget = !g.team && g.misses % 2 === 0
  const sinceBonk = ms - BONK_MS
  const reacting = miss && thrower >= 0 && sinceBonk >= 0
  const pose = sinceBonk < 130 ? 'flinch' : 'sad'
  const recoil = sinceBonk < 130 ? Math.sin(sinceBonk / 21) : 0
  const active = g.fox ? 'fox' : 'archer'
  const partner = g.fox ? 'archer' : 'fox'
  const swap = passing ? Math.min(1, ms / 300) : 1
  const back = FOX[0]+3
  const front = HERO[0]+5
  const partnerX = front + (back-front)*swap
  const archerX = back + (front-back)*swap
  function holdHead (name, x, scale) {
    const frame = name + '-' + pose
    sprite(frame, x + recoil, FOOT - Math.floor(art.size(frame)[1] * scale / 2), 0, scale, scale)
  }
  const lean = g.phase === 'aim' ? g.power-1 : 0
  const partnerPose = cheering ? (g.fox ? 'dance' : 'cheer') : partner
  if (reacting && backTarget) holdHead(partner, partnerX, 0.95)
  else sprite(partnerPose, partnerX, FOOT-22-jump, 0, 0.91, 0.95)
  const { x:gripX, y:gripY, pull:drawLength } = bowPose(g)
  if (passing) {
    sprite(active, archerX, FOOT-23-12*Math.sin(swap*Math.PI))
  } else if (rescued) {
    sprite(g.fox ? 'cheer' : 'dance',archerX,FOOT-23-jump)
  } else if (reacting && !backTarget) {
    holdHead(active, archerX, 1)
  } else {
    const pull = phase === 'aim' ? drawLength : 10
    ctx.save()
    ctx.translate(gripX+shake, gripY)
    ctx.rotate(a)
    sprite('bow', 15-pull/2, 0, 0, pull/20, 1)
    ctx.restore()
    // The upper limb of the bow passes behind the cap at steep angles.
    sprite(active, archerX-lean/2, FOOT-23, -lean*0.03)
    if (phase === 'aim') {
      ctx.save()
      ctx.translate(gripX+shake, gripY)
      ctx.rotate(a)
      sprite(shaft, 17-pull+11, 0, 0, 24/art.size(shaft)[0], 1)
      ctx.restore()
    }
  }

  if (shot) {
    const flying = phase === 'flight'
    const t = flying ? shot.longest*ms/shot.duration : shot.longest
    const arrows = [shot,...shot.extras]
    const name = shot.upgrade ? shot.upgrade+'-shot' : 'arrow'
    if (!(hit && g.selected !== null && ms >= RESCUE.slot)) for (const arrow of arrows) {
      const p = arrowhead(arrow, Math.min(arrow.end,t))
      ctx.save()
      ctx.globalAlpha = flying ? 0.92 : 0.55
      for (const d of arrow.dots) {
        if (d.t > t) break
        if (d.x > HERO[0]+14) sprite('dot',d.x,d.y)
      }
      ctx.restore()
      if (flying && t <= arrow.end) {
        sprite(name, p.x-9*Math.cos(p.rotation),p.y-9*Math.sin(p.rotation),p.rotation,21/art.size(name)[0],1)
      } else if (flying) {
        const flash = Math.max(0,1-(t-arrow.end)*4)
        if (flash) sprite('spark',p.x,p.y,0,flash,flash)
      } else if (miss) {
        if (arrow.hit !== 'ground' && ms < 340) {
          const s = ms/340
          sprite(name,p.x-9-30*s,p.y-12*s+40*s*s, p.rotation+4*s)
        }
        dust(p.x,p.y,ms/350)
      }
    }
    if (miss && thrower >= 0) {
      const capX = backTarget ? partnerX : archerX
      const capHeight = backTarget ? 42 : 45
      const r = (ms-100)/(BONK_MS-100)
      if (r >= 0 && r < 1) {
        const start = foot(thrower)-34
        sprite('rock',knightX(thrower)*(1-r)+capX*r,start*(1-r)+(FOOT-capHeight)*r-290*r*(1-r),r*6)
      } else if (reacting && sinceBonk < 300) {
        const s = sinceBonk/300
        const drift = backTarget ? -13 : 36
        sprite('rock',capX+drift*s,FOOT-capHeight-90*s+(86+capHeight)*s*s,s*7)
        dust(capX,FOOT-capHeight,s)
      }
    }
    if (hit) for (const event of g.events) {
      const s = Math.min(1,ms/660)
      if (event === 'wood' || event === 'masonry') {
        if (ms >= 660) continue
        const block = event === 'wood' ? gate : level.masonry
        const x = middle(block)
        for (let i=0; i<5; i++) {
          const dir = i%2 ? 1 : -1
          sprite(event === 'wood' ? 'plank' : 'rock',x+dir*(22+6*i)*s,
            block[1]+(i+.5)*block[3]/5-90*s+230*s*s,dir*s*6,0.74,0.74)
        }
        dust(x,block[1]+8,s)
        dust(x,FOOT,2*s-0.8)
      } else if (event === 'shield' || event === 'crown') {
        const k = level.knights.find(k => k.hits === 2) || level.knights[0]
        sprite(event,middle(k.box)+65*s,k.box[1]-185*s+290*s*s,8*s,1-s*s,1-s*s)
      } else if (Number.isInteger(event) && ms<1080) {
        const x = knightX(event)
        const t = ms/1080
        const runX = x + (SAFE.x + SAFE.w-x)*Math.max(0,(t-0.19)/0.81)
        const size = Math.min(1, (1-t)*6) * (level.knights[event].hits === 2 ? 1.2 : 1)
        const base = foot(event) + (FOOT-foot(event))*Math.min(1,3*t*t)
        sprite(Math.floor(ms/90)%2 ? 'run1' : 'run2',runX,base-20*size-5*hop(ms/58),0,size,size)
        if (t < 0.65) sprite('armor',x+50*t,foot(event)-14-360*t+590*t*t,t*10)
        dust(x,foot(event)-12,t*2)
      }
    }
  }
  if (phase === 'aim') {
    for (const dot of guide(g)) sprite('aim-dot',dot.x,dot.y)
  }
  if (passing) {
    sprite(g.fox ? 'to-fox' : 'to-arrow', passX, passY+bob)
    sprite('button', passX+shake, passY+47)
  } else if (!frame.trailer && phase === 'aim' && (g.idle >= 6000 || (!shot && level.second))) {
    const hint = level.change === 'power' ? 'horizontal' : level.change === 'aim' ? 'vertical' : 'button'
    sprite(hint,40,217+bob)
    if (hint !== 'button') sprite('button',72,217+bob)
  }
}
