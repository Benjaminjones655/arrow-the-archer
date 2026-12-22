"""Rebuild the original title and feast themes on macOS with the same tools as themes.py."""
from pathlib import Path
from tempfile import TemporaryDirectory
HERE = Path(__file__).resolve().parent
import numpy as np, lameenc, subprocess, random
rate=32000
# Four-beat bars. Rests and dotted rhythms form a question and answer.
main=['E-GA G-E-','D--E C---','A-Cd e-dc','G--- --CD',
      'E-GA c-AG','D-EG A---','G-ED C-D-','C--- ----',
      'A-cd e--d','c-G- E---','G-Ad c-E-','D--- --CD',
      'E--G A-c-','d-cA G-E-','D-GE D-C-','C--- ----']
dance=['c-AG E-G-','AG-A c---','d-ed c-AG','A-GE D---',
       'c-cd e-dc','A-G- A-c-','d-cA G-ED','C--- --EG']
pitches=dict(zip('CDEGAcdega',[60,62,64,67,69,72,74,76,79,81]))
def make(name,bpm,score,programs):
 rng=random.Random(72)
 sneaky=name=='castle'
 festive=name in ('feast','title')
 chords=[(48,55,60,64),(43,50,55,62),(45,52,57,60),(43,50,55,62),
         (48,55,60,64),(45,52,57,60),(43,50,55,62),(48,55,60,64),
         (45,52,57,60),(48,55,60,64),(45,52,57,60),(43,50,55,62),
         (45,52,57,60),(48,55,60,64),(43,50,55,62),(48,55,60,64)]
 events=[(0,192+i,p,0) for i,p in enumerate(programs)]
 def pos(t):return round(rate*60/bpm*t)
 def play(c,t,p,v,length):
  events.append((pos(t),144+c,p,v+rng.randrange(-3,4)))
  events.append((pos(t+length),128+c,p,0))
 n=len(score)
 for i in range(n+4):
  j=(i-2)%n
  t=i*4
  b,u,m,h=chords[j%16]
  # Plucked bass, broken chords, and soft off-beat responses
  play(1,t,b-12,64,1.2)
  play(1,t+2,u-12,54,1)
  if festive or j%4==2:play(1,t+3.5,b-12,42,.32)
  for k,p in enumerate([u,m,h,u,m,h,m,h] if j%2 else [b,u,m,h,u,m,h,m]):
   if not festive and k in ([1,4,6] if sneaky else [3,6]):continue
   play(2,t+k*.5+(k%2)*.065,p,52 if k%2 else 59,.39 if sneaky else .78)
  for beat in [1,3]:
   play(3,t+beat,m,39,.22)
   play(3,t+beat+.025,h,40,.22)
  if j>=8 or festive:
   for beat in [0,2]:play(9,t+beat,36,44,.1)
   for beat in [1.54,3.54]:play(9,t+beat,70,35,.1)
  bar=score[j].replace(' ','')
  for k,note in enumerate(bar):
   if note=='-':continue
   d=(bar[k+1:]+'X').lstrip('-')
   length=min(1.5,(len(bar)-k+1-len(d))*.5)
   c=4 if j%16 in (6,7,10,11) or (j>=16 and j%8<4) else 0
   pitch=pitches[note]+(0 if sneaky else 12)
   if c==4 and pitch>76:pitch-=12
   play(c,t+k*.5+.055*(k%2),pitch,56 if not festive else 63,length*(.56 if sneaky else .86))
  if j%4==3 and not festive:
   for k,p in enumerate([u,m,h]): play(2,t+2+k/2,p+12,47,.48)
 events.append((pos((n+4)*4),128,60,0))
 data=''.join('%d %d %d %d\n'%e for e in sorted(events))
 path=folder/(name+'.f32')
 subprocess.run([folder/'render',path],input=data.encode(),check=True)
 a=np.fromfile(path,'f')
 start=pos(8)
 l=pos(4*n)
 mono=a[start:start+l].copy()
 fade=round(.2*rate)
 mono[:fade]+=np.linspace(1,0,fade)*(a[start+l:start+l+fade]-mono[:fade])
 assert mono.std()>.0001
 mono=.8*np.tanh(mono*.137/mono.std())
 print(name,l/rate,mono.std(),abs(mono).max())
 enc=lameenc.Encoder();enc.set_in_sample_rate(rate);enc.set_channels(1);enc.set_bit_rate(96);enc.set_quality(2)
 (HERE.parents[1]/'audio'/(name+'.mp3')).write_bytes(enc.encode((32767*mono).astype('int16').tobytes())+enc.flush())
if __name__ == '__main__':
 with TemporaryDirectory() as temp:
  folder=Path(temp)
  subprocess.run(['swiftc','-module-cache-path',folder/'cache',HERE/'render.swift','-o',folder/'render'],check=True)
  make('title',120,main[:8]+dance,[73,32,24,45,11])
  make('feast',144,dance+main[:8],[73,32,24,45,21])
