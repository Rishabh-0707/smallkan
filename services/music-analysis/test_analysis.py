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
        assert result['tempoChanges']==[], (track['title'],result)
        assert 0<=result['firstBeat']<60/result['bpm']
def test_silence_is_unknown():
    result=analyze(np.zeros(11025*8))
    assert result['bpm'] is None and result['key'] is None
def test_short_or_invalid_audio():
    assert analyze(np.zeros(100))['firstBeat'] is None
    assert analyze(np.full(11025*5,np.nan))['bpm'] is None

def changing_track(tempos, durations):
    """Original kick pulses, with each segment beginning on a known beat."""
    result=np.zeros(round(sum(durations)*11025))
    start=0
    for bpm,duration in zip(tempos,durations):
        for at in np.arange(0,duration,60/bpm):
            t=np.arange(round(.16*11025))/11025
            sound=.8*np.sin(2*np.pi*(50*t+1.5*(1-np.exp(-t*40))))*np.exp(-t*24)
            i=round((start+at)*11025)
            count=min(len(sound),len(result)-i)
            result[i:i+count]+=sound[:count]
        start+=duration
    return result

def test_estimated_changes_on_known_synthetic_material():
    result=analyze(changing_track([120,100,150],[12,12,12]))
    assert abs(result['bpm']-120)<1, result
    assert len(result['tempoChanges'])==2, result
    for found,time,bpm in zip(result['tempoChanges'],[12,24],[100,150]):
        assert abs(found['time']-time)<.15, result
        assert abs(found['bpm']-bpm)<1, result

def test_constant_pulses_and_missing_pulses_do_not_invent_changes():
    result=analyze(changing_track([120],[24]))
    assert result['tempoChanges']==[]
    signal=changing_track([120],[24])
    signal[11025*10:11025*11]=0
    assert analyze(signal)['tempoChanges']==[]

def complex_track(tempos,durations):
    rng=np.random.default_rng(311)
    out=np.zeros(round(sum(durations)*11025))
    start=0
    def add(at,sound):
        i=round(at*11025)
        count=min(len(sound),len(out)-i)
        if count>0:out[i:i+count]+=sound[:count]
    for bpm,duration in zip(tempos,durations):
        beat=60/bpm
        for b,at in enumerate(np.arange(0,duration,beat)):
            t=np.arange(round(.16*11025))/11025
            kick=np.sin(2*np.pi*(50*t+1.5*(1-np.exp(-40*t))))*np.exp(-24*t)
            level=[1,0,.9,.4,0,1,.75,0][b%8]
            add(start+at,level*.7*kick)
            if b%4 in (1,3):
                add(start+at,.12*rng.normal(size=len(t))*np.exp(-45*t))
            # Swung hats plus syncopated low-level ghost kicks.
            hat=rng.normal(size=350);hat=np.diff(hat,prepend=0)*np.exp(-np.arange(350)/75)
            add(start+at,.035*hat);add(start+at+beat*.66,.045*hat)
            if b%4==2:add(start+at+beat*.75,.1*kick)
        start+=duration
    return out

def test_complex_rhythm_changes():
    result=analyze(complex_track([120,100,150],[16,16,16]))
    assert abs(result['bpm']-120)<2,result
    assert len(result['tempoChanges'])==2,result
    for found,time,bpm in zip(result['tempoChanges'],[16,32],[100,150]):
        assert abs(found['time']-time)<1.0,result
        assert abs(found['bpm']-bpm)<2,result

def test_complex_constant_rhythm_avoids_false_changes():
    result=analyze(complex_track([120],[40]))
    assert result['tempoChanges']==[],result
    assert abs(result['bpm']-120)<2,result
