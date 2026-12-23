import { next } from './player.js'

export const RUNS = 20
export const PLAYERS = {
  careful: state => next(state,true),
  exploring: (state, random) => {
    if (!state.paused && state.play?.phase === 'aim' && random() < 0.35) {
      return ['up','down','left','right','a'][Math.floor(random()*5)]
    }
    return next(state)
  }
}
export const TARGETS = [
  { what: 'all careful players finish', player: 'careful', measure: 'finished', min: 1 },
  { what: 'the campaign with no delays takes under two minutes', player: 'careful', measure: 'ms', stat: 'worst', max: 120000 },
  { what: 'players can recover from stray inputs', player: 'exploring', measure: 'finished', min: 1 }
]
