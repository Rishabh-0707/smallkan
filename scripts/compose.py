"""Render original, deterministic practice arrangements and their cover prints."""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'public/practice'
SR = 22050
SCORES = [
    ('Night Transit','House',124,57,'A minor','blue'), ('Tidal Motion','Deep house',122,60,'C major','mint'),
    ('Amber Lines','Organic house',120,53,'F major','amber'), ('Parallel Signals','Techno',128,52,'E minor','pink'),
    ('Low Orbit','UK garage',132,50,'D minor','violet'), ('After Hours','Hip-hop',92,55,'G minor','rust')
]
def artwork(i, palette):
    colors={'blue':('#142452','#94beff','#395fc0'),'mint':('#073f37','#c8ffd9','#45be86'),'amber':('#a4421c','#ffe8a5','#f5a94a'),'pink':('#4a1434','#f6a1b7','#c24b72'),'violet':('#37295b','#d6adfc','#9475dc'),'rust':('#57342a','#ffc983','#d7894b')}
    bg,fg,mid=colors[palette]
    im=Image.new('RGB',(320,320),bg); d=ImageDraw.Draw(im)
    for y in range(-25,355,5):
        pts=[]
        for x in range(-5,326,2):
            radius=((x-(160+30*np.sin(i)))**2+(y-158)**2)**.5
            offset=48*np.exp(-(radius/96)**2)*np.sin((x+y)/55+i)
            pts.append((x,y+offset))
        d.line(pts,fill=fg if 60<y<236 else mid,width=2)
    im.save(OUT/f'{i}.png')
def compose(i, title, genre, bpm, root, key, palette):
    beat=60/bpm
    rng=np.random.default_rng(i+21)
    length=round(128*beat*SR)
    out=np.zeros(length)
    def add(start, sound):
        a=round(start*SR); n=min(len(sound),len(out)-a)
        if n>0: out[a:a+n]+=sound[:n]
    def time(sec): return np.arange(int(SR*sec))/SR
    def note(m): return 440*2**((m-69)/12)
    for b in range(128):
        bar=b//4; degree=[0,0,5,7][(bar//2)%4]; soft=bar in (14,15,28)
        t=time(.38); add(b*beat,.68*np.sin(2*np.pi*(46*t+2.7*(1-np.exp(-t*36))))*np.exp(-t*11)*(0.48 if soft else 1))
        if b%2==1:
            t=time(.16); noise=rng.normal(size=len(t)); add(b*beat,.13*np.diff(noise,prepend=0)*np.exp(-t*31))
        for h in range(2):
            t=time(.085 if h else .045); noise=rng.normal(size=len(t)); add((b+h*.5)*beat,.08*np.diff(noise,prepend=0)*np.exp(-t*53))
        t=time(beat*.74); f=note(root-12+degree); add((b+.24)*beat,.26*(np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))*np.exp(-t*8)*np.minimum(1,t*128))
        step=[0,7,12,3 if 'minor' in key else 4,7,14,12,7][(b+i)%8]
        t=time(beat*(1.35 if bar%4==3 else .76)); f=note(root+12+step)
        if bar%8 not in (0,7):
            env=(1-np.exp(-t*80))*np.exp(-t*(6+bar%3))
            mel=.105*(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.004*t))*env
            add((b+.5)*beat,mel); add((b+.875)*beat,.25*mel)
        if b%4==0:
            t=time(4*beat); env=np.minimum(1,t*4)*np.minimum(1,(4*beat-t)*4)
            for n in [0,3 if 'minor' in key else 4,7]:
                add(b*beat,.044*np.sin(2*np.pi*note(root+n)*t)*env)
    out=np.tanh(out)*.84
    out[-1024:]*=np.linspace(1,0,1024)
    wavfile.write(OUT/f'{i}.wav',SR,(32767*out).astype('<i2'))
    artwork(i,palette)
    return dict(id=f'practice-{i}',title=title,artist='smallkan originals',genre=genre,bpm=bpm,key=key,duration=len(out)/SR,art=f'./practice/{i}.png',url=f'./practice/{i}.wav',source='practice',status='Score',firstBeat=0)
if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/'catalog.json').write_text(json.dumps([compose(i,*row) for i,row in enumerate(SCORES)],indent=2))
