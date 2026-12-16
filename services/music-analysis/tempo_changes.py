"""Conservative piecewise tempo candidates from sustained low-band onset intervals."""
import numpy as np
from scipy.signal import find_peaks

def detect_tempo_changes(onset, hop, sample_rate):
    if len(onset)<100 or np.max(onset)<=1e-8:
        return None, []
    peaks,_=find_peaks(onset,height=np.max(onset)*.24,
                       distance=max(1,int(sample_rate/hop*.25)),
                       prominence=np.max(onset)*.12)
    intervals=np.diff(peaks)*hop/sample_rate
    initial=None
    current=None
    changes=[]
    for i in range(max(0,len(intervals)-5)):
        window=intervals[i:i+6]
        period=float(np.median(window))
        if period<=0 or np.mean(np.abs(window-period)<period*.035)<.99:
            continue
        bpm=round(60/period,1)
        if not 65<=bpm<=185:
            continue
        if initial is None:
            initial=current=bpm
        elif abs(bpm-current)>=max(3,current*.035):
            # Keep octave ambiguities for manual review instead of emitting a tempo jump.
            ratio=bpm/current
            if .48<ratio<.52 or 1.92<ratio<2.08:
                continue
            changes.append({"time":round(float(peaks[i]*hop/sample_rate+.018),3),"bpm":bpm})
            current=bpm
    return initial, changes[:64]

def pulse_candidates(onset, hop, sample_rate):
    """Windowed multi-lag periodicity supports missing and syncopated pulses."""
    width=round(8*sample_rate/hop)
    step=round(sample_rate/hop)
    lags=np.arange(round(60*sample_rate/(185*hop)),round(60*sample_rate/(65*hop))+1)
    estimates=[]
    for start in range(0,max(0,len(onset)-width+1),step):
        window=onset[start:start+width]
        energy=float(np.dot(window,window))
        if energy<1e-8:
            continue
        scores=[]
        for lag in lags:
            score=sum(weight*np.dot(window[k*lag:],window[:-k*lag]) for k,weight in [(1,1),(2,.5),(3,.25)] if k*lag<len(window))
            scores.append(score/energy)
        j=int(np.argmax(scores))
        lag=float(lags[j])
        if 0<j<len(scores)-1:
            a,b,c=scores[j-1:j+2]
            if 2*b>a+c:
                lag+=.5*(c-a)/(2*b-a-c)
        if scores[j]>.32:
            estimates.append(((start+width/2)*hop/sample_rate,round(60*sample_rate/(hop*lag),1)))
    return estimates

def refine_change(onset, hop, sample_rate, guess, before, after):
    """Split a local region by coherent beat-phase energy on each side."""
    start=max(0,round((guess-6)*sample_rate/hop))
    stop=min(len(onset),round((guess+6)*sample_rate/hop))
    times=np.arange(start,stop)*hop/sample_rate
    weights=onset[start:stop]
    left=np.cumsum(weights*np.exp(2j*np.pi*times*before/60))
    right=np.cumsum(weights*np.exp(2j*np.pi*times*after/60))
    if not len(left):
        return guess
    score=np.abs(left)+np.abs(right[-1]-right)
    valid=(times>=guess-3)&(times<=guess+3)
    if not valid.any():
        return guess
    best=np.max(score[valid])
    winners=times[valid&(score>=best*.995)]
    return round(float(np.median(winners)),3)

def detect_complex_changes(onset, hop, sample_rate):
    estimates=pulse_candidates(onset,hop,sample_rate)
    runs=[]
    for time,bpm in estimates:
        if runs and abs(bpm-runs[-1]['bpm'])<max(2,runs[-1]['bpm']*.025):
            run=runs[-1]
            run['values'].append(bpm)
            run['bpm']=float(np.median(run['values']))
            run['end']=time
        else:
            runs.append(dict(start=time,end=time,bpm=bpm,values=[bpm]))
    stable=[run for run in runs if len(run['values'])>=3]
    if not stable:
        return None,[]
    initial=stable[0]['bpm']
    changes=[]
    previous=stable[0]
    for run in stable[1:]:
        bpm=run['bpm']
        ratio=bpm/previous['bpm']
        if abs(bpm-previous['bpm'])<max(3,previous['bpm']*.035):
            previous=run
            continue
        if .48<ratio<.52 or 1.92<ratio<2.08:
            continue
        guess=(previous['end']+run['start'])/2
        when=refine_change(onset,hop,sample_rate,guess,previous['bpm'],bpm)
        changes.append(dict(time=when,bpm=round(bpm,1)))
        previous=run
    return initial,changes[:64]
