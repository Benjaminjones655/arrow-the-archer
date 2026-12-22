const levels = [
  { id: 'hills', change: 'power', start: [3, 3], knights: [{ box: [190, 156, 40, 40] }], second: [190, 156, 40, 40] },
  { id: 'clearing', change: 'power', start: [3, 1], knights: [{ box: [270, 156, 40, 40] }], second: [190, 156, 40, 40] },
  { id: 'wall', change: 'aim', start: [2, 4], knights: [{ box: [226, 156, 40, 40] }], second: [176, 156, 40, 40], solid: [[146, 110, 18, 86]] },
  { id: 'edge', change: 'both', start: [2, 1], knights: [{ box: [150, 156, 36, 40] }, { box: [270, 156, 36, 40] }], solid: [[214, 156, 22, 40]] },
  { id: 'rampart', change: 'both', start: [2, 1], knights: [{ box: [150, 156, 36, 40] }, { box: [220, 96, 36, 40] }], solid: [[210, 136, 90, 60]] },
  { id: 'gate', change: 'both', start: [1, 1], knights: [{ box: [140, 156, 36, 40] }, { box: [262, 156, 36, 40] }], solid: [[196, 56, 28, 60]], guards: [{ box: [200, 116, 20, 80], hits: 1 }] },
  { id: 'courtyard', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [192, 156, 36, 40] }, { box: [296, 82, 36, 40] }], solid: [[168, 132, 16, 64], [288, 122, 50, 74]] },
  { id: 'hall', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [206, 84, 36, 40] }, { box: [270, 156, 36, 40] }], solid: [[196, 124, 120, 10]], guards: [{ box: [206, 134, 22, 62], hits: 2 }] },
  { id: 'throne', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [262, 92, 36, 40] }, { box: [206, 148, 44, 48], hits: 2 }], solid: [[180, 126, 16, 70], [256, 132, 54, 64]], guards: [{ box: [190, 112, 64, 12], hits: 2 }] }
]

// The final rooms introduce one permanent-for-the-room arrow upgrade apiece.
const lessons = [
  'Release an arrow', 'Draw farther', 'Aim over stone', 'Switch targets',
  'Shoot uphill', 'Break wood', 'Reach the distant tower',
  'Breach cracked stone', 'Strike the roof with a volley'
]
const extras = {
  gate: { guard: 'wood' },
  courtyard: { upgrade: 'range', pickup: [105,87,28,28] },
  hall: { guard: 'barrel', upgrade: 'breaker', pickup: [133,49,28,28], masonry: [240, 134, 18, 62] },
  throne: { guard: 'roof', upgrade: 'triple', pickup: [144,48,28,28] }
}

// Cage coordinates are the center of the floor. Key centers follow spelling
// order, independently of their positions from left to right in the scene.
const rescues = [
  { word:'CAT',  cage:[293,196], keys:[[115,168],[172,160],[246,145]] },
  { word:'DOG',  cage:[240,196], keys:[[175,162],[246,110],[112,165]] },
  { word:'BUG',  cage:[300,196], keys:[[101,70],[125,121],[222,116]] },
  { word:'BAT',  cage:[222,156], keys:[[173,117],[103,68],[281,117]] },
  { word:'OWL',  cage:[274,136], keys:[[106,88],[189,74],[156,128]] },
  { word:'FROG', cage:[316,196], keys:[[97,73],[170,56],[116,117],[171,111]] },
  { word:'DUCK', cage:[258,196], keys:[[151,65],[208,100],[142,125],[264,110]] },
  { word:'BIRD', cage:[283,124], keys:[[188,74],[112,128],[181,165],[161,117]] },
  { word:'BEAR', cage:[314,132], keys:[[115,121],[166,101],[224,78],[102,171]] }
]

export const CONTENT = levels.map((row, index) => {
  const extra = extras[row.id] || {}
  const uses = ['a','b']
  if (row.change === 'power' || row.change === 'both') uses.push('left','right')
  if (row.change === 'aim' || row.change === 'both') uses.push('up','down')
  return {
    solid: [], guards: [], lesson: null, adds: lessons[index], uses,
    ...row, ...extra, ...rescues[index], number: index + 1
  }
})
export const byId = Object.fromEntries(CONTENT.map(row => [row.id, row]))
