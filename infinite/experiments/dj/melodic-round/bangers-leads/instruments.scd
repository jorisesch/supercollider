// Round 06-b leads for the bangers song styles: a supersaw and a saw pluck, brighter than
// soft keys and clean pluck ("mellow", "fluty") but with no distortion, bit crushing or
// resonance (the rejected brass lead was "nails screeching on a blackboard"). Approved 2026-12-09.
[
// Seven gently detuned saws spread across the stereo field, a sine for body,
// and a low-pass that opens a little on each note.
SynthDef(\r06Supersaw,{|out=0,freq=440,amp=0.05,sustain=0.4,tone=0.3,pan=0|
    var env=EnvGen.kr(Env.linen(0.006,sustain.max(0.05),0.22,curve:-2),doneAction:2);
    var shine=EnvGen.kr(Env.perc(0.004,0.30,curve:-3));
    var detune=[-0.0062,-0.0041,-0.0019,0,0.0021,0.0043,0.0060];
    var saws=detune.collect {|d,i|Saw.ar(freq*(1+d),0.15)};
    var sig=Splay.ar(saws,0.75,1,pan)+(SinOsc.ar(freq,0,0.22)!2);
    sig=LPF.ar(sig,(2600+(tone.clip(0,1)*1600)+(shine*2200)).min(9000));
    sig=HPF.ar(sig,180);
    Out.ar(out,sig*env*amp);
}),
// A short techno pluck: three detuned saws and a square through a fast closing filter.
SynthDef(\r06SawPluck,{|out=0,freq=440,amp=0.06,sustain=0.2,tone=0.3,pan=0|
    var env=EnvGen.kr(Env.linen(0.003,sustain.max(0.04),0.10,curve:-3),doneAction:2);
    var bite=EnvGen.kr(Env.perc(0.002,0.16,curve:-5));
    var sig=Mix([Saw.ar(freq*0.996),Saw.ar(freq*1.004),Saw.ar(freq),Pulse.ar(freq,0.5,0.6)])*0.22;
    sig=LPF.ar(sig,(700+(tone.clip(0,1)*900)+(bite*5200)).min(9000));
    sig=HPF.ar(sig,160);
    Out.ar(out,Pan2.ar(sig,pan)*env*amp);
})]
