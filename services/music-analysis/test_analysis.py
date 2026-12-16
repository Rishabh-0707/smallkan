import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from analyze import analyze
ROOT=Path(__file__).resolve().parents[2]/'public/practice'
def test_reference_arrangements():
    for i,track in enumerate(json.loads((ROOT/'catalog.json').read_text())):
        _,pcm=wavfile.read(ROOT/f'{i}.wav')
        result=analyze(resample_poly(pcm.astype(float)/32768,1,2))
        assert abs(result['bpm']-track['bpm'])<1, (track['title'],result)
        assert result['key']==track['key']
        assert 0<=result['firstBeat']<60/result['bpm']
def test_silence_is_unknown():
    result=analyze(np.zeros(11025*8))
    assert result['bpm'] is None and result['key'] is None
def test_short_or_invalid_audio():
    assert analyze(np.zeros(100))['firstBeat'] is None
    assert analyze(np.full(11025*5,np.nan))['bpm'] is None
