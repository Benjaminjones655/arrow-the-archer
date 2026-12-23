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

const groundKnight = x => ({box:[x,156,36,40]})
const mountainPass = {
  knights:levels[6].knights, solid:levels[6].solid, ...extras.courtyard
}

// The second expedition keeps save indices 0–8 stable. Each keys list starts
// with the animal's spelling, then one or two believable wrong letters.
const trail = [
  { id:'birch', word:'FOX', decoys:'B', adds:'Find a fox among extra letters',
    cage:[310,196], keys:[[109,69],[177,69],[125,169],[245,117]],
    knights:[groundKnight(150),groundKnight(245)] },
  { id:'mill', word:'HEN', decoys:'A', adds:'Tell HEN from HAN',
    cage:[315,196], keys:[[117,157],[97,73],[177,73],[253,125]],
    knights:[groundKnight(144),groundKnight(246)], solid:[[208,143,18,53]] },
  { id:'falls', word:'FISH', decoys:'T', adds:'Find SH above a gate',
    cage:[313,196], keys:[[149,121],[105,77],[109,157],[177,77],[273,109]],
    knights:[groundKnight(136),groundKnight(248)],
    guard:'wood', guards:[{box:[205,126,20,70],hits:1}] },
  { id:'frost', start:[5,1], word:'WOLF', decoys:'A', adds:'Spell with a range boost and a spare vowel',
    cage:[261,196], keys:[[153,101],[201,121],[265,105],[181,61],[113,161]],
    ...mountainPass },
  { id:'amber', word:'HARE', decoys:'ON', adds:'Ignore two decoys on a raised wall',
    cage:[300,196], keys:[[177,125],[97,81],[141,61],[117,165],[193,69],[129,117]],
    knights:[groundKnight(140),{box:[212,100,36,40]}], solid:[[202,140,58,56]] },
  { id:'meadow', word:'LAMB', decoys:'DR', adds:'Find a silent B among three guards',
    cage:[310,196], keys:[[97,121],[145,125],[113,169],[125,81],[181,93],[234,117]],
    knights:[groundKnight(137),groundKnight(193),groundKnight(243)] },
  { id:'glow', word:'SNAIL', decoys:'T', adds:'Spell a five-letter word',
    cage:[313,196], keys:[[101,73],[117,169],[189,145],[153,65],[133,117],[237,117]],
    knights:[groundKnight(135),groundKnight(250)], solid:[[213,146,18,50]] },
  { id:'moon', word:'MOUSE', decoys:'A', adds:'Pick out the vowels in MOUSE',
    cage:[314,196], keys:[[109,169],[213,61],[105,69],[169,93],[133,125],[233,109]],
    knights:[groundKnight(140),groundKnight(251)],
    guard:'wood', guards:[{box:[194,121,22,75],hits:1}] },
  { id:'bridge', word:'HORSE', decoys:'DN', adds:'Cross the bridge with two spare consonants',
    cage:[310,196], keys:[[97,121],[221,65],[285,109],[157,101],[125,161],[105,73],[209,129]],
    knights:[groundKnight(150),groundKnight(243)], solid:[[212,158,18,38]] },
  { id:'cloister', word:'ROBIN', decoys:'AE', adds:'Break through the cloister after spelling ROBIN',
    cage:[313,196], keys:[[184,108],[232,108],[163,63],[214,63],[106,159],[283,114],[136,117]],
    knights:[groundKnight(145),groundKnight(253)],
    guard:'barrel', guards:[{box:[197,134,22,62],hits:2}], upgrade:'breaker', pickup:[100,53,28,28], masonry:[230,134,18,62] },
  { id:'palace', word:'TIGER', decoys:'AS', adds:'Rescue TIGER and break the palace roof',
    cage:[313,196], keys:[[100,114],[145,75],[199,111],[193,63],[118,159],[250,81],[151,123]],
    knights:[groundKnight(145),{box:[254,148,44,48],hits:2}], solid:[[222,126,14,70]],
    guard:'roof', guards:[{box:[228,112,72,12],hits:2}], upgrade:'triple', pickup:[100,64,28,28] },
]

export const CONTENT = [...levels,...trail].map((row, index) => {
  const extra = extras[row.id] || {}
  const uses = ['a','b']
  if (row.change !== 'aim') uses.push('left','right')
  if (row.change !== 'power') uses.push('up','down')
  const word = row.word ?? rescues[index].word
  return {
    animal:word === 'FOX' ? 'fox-kit' : word.toLowerCase(),
    solid: [], guards: [], decoys:'', lesson: null, adds: lessons[index], uses,
    music: index < 4 || (index >= 9 && index < 16) ? 'forest' : 'castle',
    change:'both', start:[1,1], ...row, ...extra, ...rescues[index], number: index + 1
  }
})
export const byId = Object.fromEntries(CONTENT.map(row => [row.id, row]))
