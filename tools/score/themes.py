"""Render the two original 6/8 area themes with the sampled instruments in macOS.
Run with python3 tools/score/themes.py (NumPy, SciPy and lameenc).
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import random
import subprocess

import lameenc
import numpy as np
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
RATE = 32000
# Six eighths per bar. Dashes sustain, dots leave space for an answer.
# Upper case starts at middle C. Lower case starts an octave higher.
NOTES = dict(zip('CDEFGABcdefga#', [60,62,64,65,67,69,71,72,74,76,77,79,81,68]))
CHORDS = {
    'C': (48,55,60,64), 'G': (43,50,59,62), 'F': (41,48,57,60),
    'Am': (45,52,57,60), 'Dm': (50,57,62,65), 'Em': (40,47,55,59),
    'E': (40,47,56,59)
}

# Through the Greenwood. A hunting call and a lilting whistle reel.
WOODS = [
    ('C G Am F C Dm G G', 'G-ce-d B-dG-- A-cBAG F-Ac-- E-GcGE F-Ad-c B-GABd G--.EG'),
    ('C G Am F C G C C', 'G-ce-d B-dg-- e-dcBA c--AGF E-Gceg d-BGAB c----- .GEG--'),
    ('F C G Am Dm Am F G', 'A-cf-e d-ce-- B-GdBG A--.GA F-Ad-f e-cA-- c-AFAG B--.cd'),
    ('F C Em Am Dm G C G', 'f-efga g-ec-- B-dedB c-AE-- F-AdcA G-AB-d c--G-E D--.DE'),
    ('Am Em F C Dm Am F G', 'E-Ac-- B-GB-- A-FGAc G--.GE F--Acd e--dcA F-ACFA G--.EG'),
    ('C G Am F C Dm G G', 'G-cege d-BG-- A-cedc A--G-F E-GcGE F-Ad-f d-BA-B G--.EG'),
    ('C G Am F C G C G', 'G-ce-d B-dg-- e-dcBA c--AGF E-Gceg d-BGAB c--.GE D--.DE')
]
# Lanterns at the Gate. The rising call reappears in A minor, answered
# by low reeds, muted strings and a quiet marching drum.
KEEP = [
    ('Am Em F G Am Dm E E', 'E-Ac-B G-BE-- F-AGFE D-GB-- E-AcAE F-Ad-c B-#E-# B--.DE'),
    ('Am G F Em Dm E Am Am', 'A--E-A B--G-B c-AGAF E--.DE F-Ad-c B-#E-# A--E-- .CE-A-'),
    ('Dm Am F G Dm Am E E', 'd--c-d e-cA-- F-AcAF G--.AB d-cA-F E-Ac-- B-#ABd B--.AB'),
    ('F C G Am Dm F E E', 'c--A-c e--dcG B-dG-B c--.BA F-Ad-f e-cA-F B-#E-# B--.DE'),
    ('Am Am G Em F Dm E E', 'A--.EA c--B-A G--.DG B--A-G F--.CF A--F-D E--#-B E--.DE'),
    ('Am Em F G Am Dm E E', 'E-AceA B-GE-- F-AcBA G--.DG E-AcAE F-Ad-c B-#E-# B--.DE'),
    ('Am G F Em Dm E Am E', 'A--E-A B--G-B c-AGAF E--.DE F-Ad-c B-#E-# A--c-A #--.DE')
]

def arrange(score, bpm, castle):
    # Whistle, fiddle, plucked strings, bass, ensemble, horn and harp.
    instruments = [71, 70, 45, 42, 48, 60, 46] if castle else [73, 40, 24, 45, 48, 60, 46]
    events = [(0, 192+i, program, 0) for i, program in enumerate(instruments)]
    rng = random.Random(41)
    tick = RATE * 60 / bpm / 3
    bars = []
    for harmony, phrase in score:
        assert len(harmony.split()) == len(phrase.split()) == 8
        bars.extend(zip(harmony.split(), phrase.split()))
    def play(channel, at, pitch, length, strength):
        events.append((round(at*tick), 144+channel, pitch, strength+rng.randint(-2,2)))
        events.append((round((at+length)*tick), 128+channel, pitch, 0))
    # Pre-roll the ending and let the start repeat so the ambience loops.
    for i in range(-4,len(bars)+4):
        section, j = divmod(i % len(bars),8)
        chord, line = bars[i % len(bars)]
        assert len(line) == 6
        root, fifth, third, high = CHORDS[chord]
        t = (i+4)*6
        soft = section == 4
        lead = [0,0,1,0,5,1,0][section]
        if j in (2,3,6,7) and section in (0,3,5): lead = 1 if lead == 0 else 0
        for k, note in enumerate(line):
            if note not in NOTES:
                continue
            length = 1
            while k+length < 6 and line[k+length] == '-':
                length += 1
            pitch = NOTES[note]
            if castle and lead in (1,5): pitch -= 12
            velocity = (63 if k in (0,3) else 54) + (7 if lead==5 else 0)
            play(lead,t+k,pitch,length*(.86 if length>1 else .73),velocity)
        # Bass steps on the two large beats. Lute and pizzicato answer.
        play(3,t,root-12 if root>=45 else root,2.4 if castle else 1.65,65)
        play(3,t+3,fifth-12,1.65 if castle else 1.25,54)
        arp = [root,fifth,high,third,fifth,high] if j%2==0 else [root,third,high,fifth,third,high]
        for k, pitch in enumerate(arp):
            if soft and k not in (0,2,4): continue
            if castle and k in (1,4) and section < 3: continue
            play(2,t+k+.03,pitch,1.28 if not castle else .8,59 if k in (0,3) else 48)
        if section in (1,3,4,6) or castle:
            for n, p in enumerate((fifth,third)):
                play(4,t+n*.04,p,5.85,31 if soft else 34)
        if j in (3,7) or soft:
            for k,p in enumerate((fifth,third,high)):
                play(6,t+3+k,p+12,1.55,53)
        if section in (1,3,6) and j in (0,2,4,6):
            play(5,t,third,2.5,50)
            play(5,t+3,high,2.45,46)
        if not soft:
            play(9,t,41 if castle else 36,.5,56)
            play(9,t+3,45 if castle else 54,.4,46 if castle else 34)
            if section in (1,2,3,5,6):
                play(9,t+2,70,.3,36)
                play(9,t+5,70,.3,41)
            if j == 7:
                play(9,t+4,47,.3,40)
                play(9,t+5,45,.3,49)
    return sorted(events), round(24*tick), round(len(bars)*6*tick)

def render(folder, name, score, bpm):
    events, start, length = arrange(score,bpm,name=='castle')
    raw = folder / 'samples.f32'
    data = ''.join('%d %d %d %d\n' % e for e in events)
    subprocess.run([folder/'render',raw],input=data.encode(),check=True)
    sound = np.fromfile(raw, 'f')
    sound = sosfilt(butter(2,60,fs=RATE,btype='highpass',output='sos'),sound)
    loop = sound[start:start+length].copy()
    n = RATE//3
    loop[:n] += np.linspace(1,0,n)*(sound[start+length:start+length+n]-loop[:n])
    loop = .83*np.tanh(loop*.17/loop.std())
    # Bring the waveform to zero at the splice, including the encoder's
    # one-sample rounding error, without cutting into the first downbeat.
    edge = np.sin(np.linspace(0,np.pi/2,round(RATE*.006)))**2
    loop[:len(edge)] *= edge
    loop[-len(edge):] *= edge[::-1]
    encoder = lameenc.Encoder()
    encoder.set_in_sample_rate(RATE)
    encoder.set_channels(1)
    encoder.set_bit_rate(96)
    encoder.set_quality(2)
    out = HERE.parents[1] / 'audio' / (name+'.mp3')
    out.write_bytes(encoder.encode((loop*32767).astype('int16').tobytes())+encoder.flush())
    print(name, 'seconds',length/RATE, 'peak', abs(loop).max(), 'rms', loop.std())

if __name__ == '__main__':
    with TemporaryDirectory() as temporary:
        folder = Path(temporary)
        subprocess.run(['swiftc','-module-cache-path',folder/'cache',HERE/'render.swift','-o',folder/'render'],check=True)
        render(folder,'forest',WOODS,96)
        render(folder,'castle',KEEP,84)
