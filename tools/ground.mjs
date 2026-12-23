// Downsample the two bands independently so the painted grass meets FOOT.
import { readFileSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { readPng } from '../kit/tests/png.js'
import { CANVAS, FOOT } from '../src/layout.js'
const [W,H] = CANVAS
function paint (name, source, col, row, floor, grid = 2, columns = grid) {
  const src = readPng(readFileSync('art/src/' + source + '.png'))
  const w = src.width/columns, h = src.height/grid
  const grass = floor * h
  const edge = y => Math.round(row*h + (y <= FOOT ? y * grass / FOOT :
    grass + (y - FOOT) * (h - grass) / (H - FOOT)))
  const pixels = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sum = [0,0,0]
      let count = 0
      for (let j = edge(y); j < edge(y + 1); j++) {
        for (let i = col*w + Math.round(x*w/W); i < col*w + Math.round((x+1)*w/W); i++) {
          for (let c = 0; c < 3; c++) sum[c] += src.data[(j * src.width + i)*4+c]
          count++
        }
      }
      pixels.set(sum.map(s => Math.round(s/count)), (y * W + x)*3)
    }
  }
  const out = 'art/' + name + '.png'
  writeFileSync(out, png(pixels))
  const recipe = JSON.parse(readFileSync('art/recipes/'+source+'.json'))
  writeFileSync('art/recipes/'+name+'.json',JSON.stringify({ ...recipe, out, col, row, floor, grid, ...(grid === columns ? {} : {columns}), width:W, height:H },null,2)+'\n')
}

paint('hills','woods',0,0,.766)
paint('clearing','woods',1,0,.764)
paint('wall','woods',0,1,.763)
paint('edge','woods',1,1,.762)
paint('rampart','castle',0,0,.844)
paint('courtyard','castle',1,0,.835)
paint('hall','castle',0,1,.77)
paint('throne','castle',1,1,.758)
paint('ground','ground',0,0,890/readPng(readFileSync('art/src/ground.png')).height,1)
for (const name of ['opening','feast','capture']) paint(name,name,0,0,FOOT/H,1)
paint('title','cover',0,0,FOOT/H,1)

// The northern trail is painted as nine tiles and two stacked indoor scenes.
const trail = JSON.parse(readFileSync('art/recipes/expedition.json')).screens
trail.forEach((name,i) => paint(name,'expedition',i%3,Math.floor(i/3),.81,3))
paint('cloister','keep',0,0,.714,2,1)
paint('palace','keep',0,1,.714,2,1)

// Starter's RGB encoder from block.mjs
function png (pixels) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length); out.writeUInt32BE(data.length, 0); out.write(type, 4, 'ascii'); data.copy(out, 8)
    out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length); return out
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 2
  const raw = Buffer.alloc((W * 3 + 1) * H)
  for (let y = 0; y < H; y++) pixels.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
