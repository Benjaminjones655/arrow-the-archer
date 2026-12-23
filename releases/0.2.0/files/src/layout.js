import { safe } from '../kit/canvas.js'
import { CONTENT } from './content.js'

export const CANVAS = [360, 240]
export const SAFE = safe(...CANVAS)
export const FOOT = 196
export const ORIGIN = [56, 166]
export const HERO = [56, FOOT]
export const FOX = [33, FOOT]
export const METERS = {
  labelX: 22, powerY: 8, angleY: 27,
  bar: [79, 10, 53, 12]
}
export const BUTTON = [102, 132]
export const MENU = { center: 180, soloY: 113, teamY: 177, passX: 111, passY: 90 }
const palettes = [
  ['#63bef6','#81da69','#50aa66','#a5e543','#ae6539'],
  ['#6dd7ff','#68c76b','#339066','#b0ee48','#9b5333'],
  ['#78cfa6','#57b672','#2b8058','#95d947','#65372c'],
  ['#f7bd64','#4d9868','#245763','#adc746','#63373b'],
  ['#c672ad','#866fc3','#515481','#bde04f','#923637'],
  ['#ba75eb','#975dd4','#444e95','#aadc36','#903e36'],
  ['#7962ab','#745999','#574984','#c297af','#59406a'],
  ['#473766','#514379','#594787','#d7a176','#382652'],
  ['#503165','#593275','#6a4587','#efbb57','#932342']
]
function room (level, i) {
  const boxes = [[20,146,68,50], ...level.knights.map(k => k.box), ...level.solid,
    ...level.guards.map(k => k.box), level.masonry, level.pickup].filter(Boolean)
  const bands = [0,126,153,FOOT,206,240]
  return [
    ...palettes[i].map((color,j) => ({name:'band',x:0,y:bands[j],w:360,h:bands[j+1]-bands[j],color})),
    ...boxes.map(([x,y,w,h]) => ({ name:'keep clear',x,y,w,h,keep:true }))
  ]
}
function page (indices) {
  return indices.flatMap((n,i) => room(CONTENT[n],n).map(b => ({
    ...b, x: (b.x+360*(i%2))/2, y:(b.y+240*Math.floor(i/2))/2, w:b.w/2, h:b.h/2
  })))
}
export const BLOCKS = {
  ground: room(CONTENT[5],5), woods: page([0,1,2,3]), castle: page([4,6,7,8])
}
