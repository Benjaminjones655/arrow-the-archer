"""Render the offline English voice clips with kokoro-onnx 0.6.1, NumPy and SciPy.

Pass local paths to Kokoro v1.0 int8 ONNX, voices-v1.0.bin and a staging folder.
Listen to each clip before updating audio/speech. A different model or tokenizer
may change the silent gaps and the trim points.
"""
import argparse
from pathlib import Path

from kokoro_onnx import Kokoro
import numpy as np
from scipy.io.wavfile import write


LETTERS = dict(zip(
    'ABCDEFGHIKLMNORSTUWX',
    'ˈeɪ bˈiː sˈiː dˈiː ˈiː ˈɛf dʒˈiː ˈeɪtʃ ˈaɪ kˈeɪ ˈɛl ˈɛm ˈɛn ˈoʊ ˈɑːɹ ˈɛs tˈiː jˈuː dˈʌbəljˌuː ˈɛks'.split(),
    strict=True,
))
ANIMALS = ('CAT DOG BUG BAT OWL FROG DUCK BIRD BEAR FOX HEN '
           'FISH WOLF HARE LAMB SNAIL MOUSE HORSE ROBIN TIGER').split()
TRIM_MS = {'C': 47, 'HEN': 24, 'BAT': 18, 'MOUSE': 16}


def render(model, name):
    # A lead-in gives a one-syllable cue natural emphasis. Cut it at the pause.
    letter = name in LETTERS
    again = not letter or name == 'C'
    lead = 'əɡˈɛn; ' if again else 'nˈaʊ; '
    phones = LETTERS[name] if letter else model.tokenizer.phonemize(name.capitalize())
    x, rate = model.create(lead + phones + '!', 'af_heart',
                           speed=.95 if letter else .96, is_phonemes=True)
    if rate != 24000:
        raise ValueError('These edit points require a 24 kHz voice model')
    active = np.flatnonzero(abs(x) > (.022 if again else .009))
    end = active[-1] - rate * .21 if again else len(x) - rate * .18
    _, start = max((b-a, b) for a, b in zip(active, active[1:]) if a > rate * .16 and b < end)
    padding = 1060 if again else 680
    x = x[max(0, start-padding):active[-1]+1200]
    x = .92 * np.tanh(x * .200 / x.std())
    x = (x * 32767).astype('int16')[TRIM_MS.get(name, 0)*24:].astype(float)
    x[:300] *= np.linspace(0, 1, 300)
    x[-300:] *= np.linspace(1, 0, 300)
    x *= min(29800 / max(abs(x)), 5850 / x.std())
    return x.astype('int16')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model')
    parser.add_argument('voices')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    voice = Kokoro(args.model, args.voices)
    args.output.mkdir(parents=True, exist_ok=True)
    for cue in [*LETTERS, *ANIMALS]:
        write(args.output / (cue + '.wav'), 24000, render(voice, cue))
