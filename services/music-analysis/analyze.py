"""Bounded mono float32 PCM over stdin, one JSON result on stdout."""
import json
import sys
import numpy as np
from scipy.signal import find_peaks
from tempo_changes import detect_tempo_changes,detect_complex_changes

SR=11025
MAJOR=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88])
MINOR=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
NAMES='C C# D Eb E F F# G Ab A Bb B'.split()
def analyze(samples):
    empty={'bpm':None,'key':None,'firstBeat':None,'confidence':0,'analysisVersion':'spectral-grid-py/3','tempoChanges':[],'analyzedSeconds':round(len(samples)/SR,3)}
    if len(samples)<SR*4 or not np.all(np.isfinite(samples)) or np.max(np.abs(samples))<1e-5:return empty
    hop=110
    frames=np.lib.stride_tricks.sliding_window_view(samples,512)[::hop]
    spec=np.abs(np.fft.rfft(frames*np.hanning(512),axis=1))
    # Low frequencies favour kick onsets over intervening hats.
    env=np.log1p(spec[:,1:8].sum(axis=1))
    onset=np.maximum(0,np.diff(env,prepend=0))
    lags=np.arange(int(60*SR/(185*hop)),int(60*SR/(65*hop))+1)
    correlation=np.array([sum(onset[k:]*onset[:-k]) for k in lags])
    j=int(np.argmax(correlation))
    # Prefer a well-supported subdivision when the strongest period is below 85 BPM.
    half=int(np.argmin(abs(lags-lags[j]/2)))
    if 60*SR/(hop*lags[j])<85 and abs(lags[half]*2-lags[j])<=2 and correlation[half]>.80*correlation[j]:j=half
    lag=float(lags[j])
    if 0<j<len(lags)-1:
        a,b,c=correlation[j-1:j+2]
        if 2*b>a+c:lag+=.5*(c-a)/(2*b-a-c)
    confidence=float(np.clip(correlation[j]/(np.dot(onset,onset)+1e-8),0,1))
    bpm=round(60*SR/(hop*lag),1) if confidence>.12 else None
    initial,changes=detect_tempo_changes(onset,hop,SR)
    if not changes:
        # Low-band flux stays dominant; the wide-band signal adds snare/hat timing.
        wide=np.maximum(0,np.diff(np.log1p(spec[:,8:].sum(axis=1)),prepend=0))
        low_scale=np.max(onset)+1e-9
        wide_scale=np.max(wide)+1e-9
        robust=onset/low_scale+.15*wide/wide_scale
        candidate,candidate_changes=detect_complex_changes(robust,hop,SR)
        if candidate_changes:
            initial,changes=candidate,candidate_changes
    if changes and initial is not None:
        bpm=initial
        lag=60*SR/(hop*bpm)
    phase=None
    if bpm:
        local=onset[:int(8*SR/hop)] if changes else onset
        bins=np.arange(len(local))/lag*2*np.pi
        angle=np.angle(np.sum(local*np.exp(1j*bins)))
        phase=float(((angle/(2*np.pi)*60/bpm)+.018)%(60/bpm))
        if phase>60/bpm-.035:phase=0.
    chroma=np.zeros(12)
    for frame in np.lib.stride_tricks.sliding_window_view(samples,8192)[::4096]:
        spectrum=np.abs(np.fft.rfft(frame*np.hanning(8192)))
        peaks,_=find_peaks(spectrum[36:1500],height=max(spectrum[36:1500])*.09)
        for k in peaks+36:
            midi=round(69+12*np.log2(k*SR/8192/440))
            chroma[midi%12]+=spectrum[k]
    scores=[]
    if chroma.std()>1e-6:
        for root in range(12):
            for mode,profile in [('major',MAJOR),('minor',MINOR)]:
                scores.append((np.corrcoef(chroma,np.roll(profile,root))[0,1],NAMES[root]+' '+mode))
    key=max(scores)[1] if scores and max(scores)[0]>.4 else None
    return dict(empty,bpm=bpm,firstBeat=phase,key=key,confidence=round(confidence,3),tempoChanges=changes)
if __name__=='__main__':
    raw=sys.stdin.buffer.read(SR*90*4+4)
    if len(raw)>SR*90*4:raise ValueError('PCM exceeds 90 second limit')
    print(json.dumps(analyze(np.frombuffer(raw,dtype='<f4'))))
