// Spoken clips are local effects, so they follow pause, mute and capture.
// Time the tile animation and narration from the same clock as the rescue.
export const speech = {
  A:'say-A', B:'say-B', C:'say-C', D:'say-D', E:'say-E',
  F:'say-F', G:'say-G', H:'say-H', I:'say-I', K:'say-K',
  L:'say-L', M:'say-M', N:'say-N', O:'say-O', R:'say-R',
  S:'say-S', T:'say-T', U:'say-U', W:'say-W', X:'say-X',
  BAT:'say-BAT', BEAR:'say-BEAR', BIRD:'say-BIRD', BUG:'say-BUG', CAT:'say-CAT',
  DOG:'say-DOG', DUCK:'say-DUCK', FISH:'say-FISH', FOX:'say-FOX', FROG:'say-FROG',
  HARE:'say-HARE', HEN:'say-HEN', HORSE:'say-HORSE', LAMB:'say-LAMB', MOUSE:'say-MOUSE',
  OWL:'say-OWL', ROBIN:'say-ROBIN', SNAIL:'say-SNAIL', TIGER:'say-TIGER', WOLF:'say-WOLF',
}

export function readback (word) {
  let at = 690
  const cues = [...word].map((letter,index) => {
    const cue = { at, index, sound:speech[letter] }
    at += letter === 'W' ? 700 : 570
    return cue
  })
  cues.push({ at:at+110, index:null, sound:speech[word] })
  return cues
}
