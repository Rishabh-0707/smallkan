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
