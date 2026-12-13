// GRV-8 groovebox voices for the groovebox song styles (groovebox.scd), requested on
// 2026-12-13: "Fix or add synth defs as needed. The songs in the grv8 sound awesome".
// The same synthesis as the groovebox's SynthDefs, with each song's knob settings fixed
// and the DJ's arguments (freq, amp, sustain, tone, pan, seed). The gain in each voice
// keeps the groovebox's own balance at the amplitudes the song-style grammar sends.
// The deck supplies the kick ducking, echo and reverb, so there are no sends here.
(
var kick,bass,stab,defs;
kick={|name,tune,decay,drive,click,sweep=4|
    SynthDef(name,{|out=0,amp=0.4,pan=0|
        var pitch=EnvGen.ar(Env([tune*sweep,tune*1.3,tune],[0.015,0.10],[-4,-6]));
        var env=EnvGen.ar(Env.perc(0.002,decay,1,-5),doneAction:2);
        var sig=(SinOsc.ar(pitch,0.5pi)*env)
            +(HPF.ar(WhiteNoise.ar,1800)*EnvGen.ar(Env.perc(0.0005,0.008))*click);
        sig=(sig*(1+(drive*8))).tanh*(1-(drive*0.35));
        Out.ar(out,Pan2.ar(sig,pan)*amp*0.58);
    });
};
// tone moves the cutoff around the song's setting: 0.34 is the groove, a build opens it
// (about twice the cutoff at 0.52) and a breakdown closes it, like the groovebox's locks.
bass={|name,wave,sub,cutoff,res,envAmt,fdecay,grit,release|
    SynthDef(name,{|out=0,freq=55,amp=0.2,sustain=0.2,tone=0.34,pan=0|
        var pitch=freq.clip(25,400);
        var env=EnvGen.ar(Env([0,1,1,0],[0.003,sustain.max(0.03),release],[0,0,-4]),doneAction:2);
        var fenv=EnvGen.ar(Env.perc(0.002,fdecay,1,-4));
        var sig=XFade2.ar(Saw.ar(pitch),Pulse.ar(pitch,0.5),wave*2-1)+(SinOsc.ar(pitch*0.5)*sub);
        var cf=(cutoff*(2**((tone.clip(0,1)-0.34)*6))*(1+(envAmt*fenv*8))).clip(30,18000);
        sig=(RLPF.ar(sig,cf,1-(res*0.92))*(1+(grit*6))).tanh;
        Out.ar(out,Pan2.ar(LeakDC.ar(sig)*env,pan)*amp*0.38);
    });
};
// Seven detuned saws, split left and right. tone 0.3 is the song's cutoff.
stab={|name,detune,cutoff,envAmt,release,gain|
    SynthDef(name,{|out=0,freq=440,amp=0.1,sustain=0.15,tone=0.3,pan=0|
        var env=EnvGen.ar(Env([0,1,1,0],[0.003,sustain.max(0.03),release],[0,0,-4]),doneAction:2);
        var fenv=EnvGen.ar(Env.perc(0.002,0.2,1,-4));
        var saws=Saw.ar(freq.clip(40,6000)*(1+([-1,-0.6,-0.25,0,0.25,0.6,1]*detune*0.02)));
        var sig=[Mix(saws[[0,2,4,6]]),Mix(saws[[1,3,5]])*1.2]*0.3;
        var cf=(cutoff*(2**((tone.clip(0,1)-0.3)*3))*(1+(envAmt*fenv*6))).clip(60,18000);
        sig=RLPF.ar(sig,cf,0.82)*env;
        Out.ar(out,Balance2.ar(sig[0],sig[1],pan)*amp*gain);
    });
};
defs=[
    kick.value(\grv8Kick,45,0.45,0.3,0.4),          // First Light
    kick.value(\grv8AcidKick,48,0.38,0.5,0.5),      // Acid Rain
    kick.value(\grv8HouseKick,44,0.5,0.2,0.3),      // Glass House
    kick.value(\grv8BusKick,55,0.22,0.4,0.6,5),     // Night Bus
    kick.value(\grv8TranceKick,47,0.4,0.35,0.5),    // Aurora Line
    kick.value(\grv8TechnoKick,42,0.6,0.6,0.35),    // Concrete
    kick.value(\grv8WaveKick,48,0.35,0.3,0.5),      // Neon Static
    bass.value(\grv8Bass,0.3,0.5,420,0.35,0.6,0.15,0.3,0.05),
    bass.value(\grv8AcidBass,0,0.15,320,0.85,0.75,0.12,0.55,0.03),
    bass.value(\grv8HouseBass,0.7,0.6,480,0.15,0.35,0.2,0.15,0.08),
    bass.value(\grv8Reese,0.15,0.7,520,0.4,0.3,0.3,0.7,0.1),   // Night Bus
    bass.value(\grv8TranceBass,0.2,0.6,500,0.25,0.5,0.12,0.3,0.04),   // Aurora Line
    bass.value(\grv8Rumble,0,0.9,180,0.2,0.3,0.2,0.5,0.15),           // Concrete
    bass.value(\grv8WaveBass,0,0.5,600,0.2,0.4,0.18,0.25,0.06),       // Neon Static
    stab.value(\grv8Stab,0.25,3000,0.4,0.15,0.8),
    stab.value(\grv8Lead,0.4,2500,0.3,0.3,0.8),        // Aurora Line and Neon Static: the singing lead
    stab.value(\grv8DubStab,0.2,1200,0.5,0.4,0.8),     // Concrete's dub chord
    stab.value(\grv8AcidStab,0.4,2200,0.4,0.25,0.8),
    stab.value(\grv8Keys,0.15,1500,0.3,0.35,0.77),
    stab.value(\grv8BusStab,0.35,2600,0.4,0.3,0.8),
    SynthDef(\grv8Clap,{|out=0,amp=0.1,pan=0,seed=2600|
        var noise,bursts,sig;
        RandSeed.ir(1,seed);
        noise=WhiteNoise.ar;
        bursts=EnvGen.ar(Env([0,1,0,0.9,0,0.8,0,0.7,0],
            [0.0005,0.012,0.0005,0.012,0.0005,0.012,0.0005,0.25],-6),doneAction:2);
        sig=((BPF.ar(noise,1200,0.6)*bursts*3)
            +(HPF.ar(noise,4000)*EnvGen.ar(Env.perc(0.001,0.04))*0.5)).tanh;
        Out.ar(out,Pan2.ar(sig,pan)*amp*0.88);
    }),
    SynthDef(\grv8Snare,{|out=0,amp=0.05,sustain=0.1,pan=0,seed=2600|
        var body,noise;
        RandSeed.ir(1,seed);
        body=SinOsc.ar(EnvGen.ar(Env([360,180],[0.02])))*EnvGen.ar(Env.perc(0.001,0.12))*0.5;
        noise=BPF.ar(WhiteNoise.ar,5000,1.2)*EnvGen.ar(Env.perc(0.001,0.2),doneAction:2)*1.2;
        Out.ar(out,Pan2.ar((body+noise).tanh,pan)*amp*0.8);
    }),
    // Night Bus's kit: a tight snare, a metallic ride and a noisy ghost hit.
    SynthDef(\grv8BusSnare,{|out=0,amp=0.15,pan=0,seed=2600|
        var body,noise;
        RandSeed.ir(1,seed);
        body=SinOsc.ar(EnvGen.ar(Env([400,200],[0.02])))*EnvGen.ar(Env.perc(0.001,0.108))*0.6;
        noise=BPF.ar(WhiteNoise.ar,5000,1.2)*EnvGen.ar(Env.perc(0.001,0.18),doneAction:2)*1.6;
        Out.ar(out,Pan2.ar((body+noise).tanh,pan)*amp*1.2);
    }),
    SynthDef(\grv8Ride,{|out=0,amp=0.02,pan=0,seed=2600|
        var env=EnvGen.ar(Env.perc(0.0008,0.18,1,-6),doneAction:2),sig;
        RandSeed.ir(1,seed);
        sig=XFade2.ar(WhiteNoise.ar,Mix(Pulse.ar([1,1.3420,1.2312,1.6532,1.9523,2.1523]*379,0.5))*0.25,0.7);
        sig=HPF.ar(RHPF.ar(sig,7000,0.7)*env,5600);
        Out.ar(out,Pan2.ar(sig,pan)*amp*1.6);
    }),
    SynthDef(\grv8Ghost,{|out=0,amp=0.03,pan=0,seed=2600|
        var env=EnvGen.ar(Env.perc(0.001,0.05,1,-4),doneAction:2);
        var pitch=220*EnvGen.ar(Env([1.2,1],[0.03],-4)),sig;
        RandSeed.ir(1,seed);
        sig=SinOsc.ar(pitch)+(BPF.ar(WhiteNoise.ar,pitch*3,0.5)*1.6);
        Out.ar(out,Pan2.ar((sig*env).tanh,pan)*amp*1.5);
    }),
    // The note length is the decay, so the open-hat drum variant rings like the groovebox's open hat.
    SynthDef(\grv8Hat,{|out=0,amp=0.04,sustain=0.05,pan=0,seed=2600|
        var env=EnvGen.ar(Env.perc(0.0008,sustain.clip(0.025,0.4),1,-6),doneAction:2),sig;
        RandSeed.ir(1,seed);
        sig=XFade2.ar(WhiteNoise.ar,Mix(Pulse.ar([1,1.3420,1.2312,1.6532,1.9523,2.1523]*307.5,0.5))*0.25,0);
        sig=HPF.ar(RHPF.ar(sig,8000,0.7)*env,6400);
        Out.ar(out,Pan2.ar(sig,pan)*amp*1.16);
    }),
    SynthDef(\grv8Shaker,{|out=0,amp=0.02,pan=0,seed=2600|
        var env=EnvGen.ar(Env.perc(0.0008,0.03,1,-6),doneAction:2),sig;
        RandSeed.ir(1,seed);
        sig=XFade2.ar(WhiteNoise.ar,Mix(Pulse.ar([1,1.3420,1.2312,1.6532,1.9523,2.1523]*225.5,0.5))*0.25,-0.8);
        sig=HPF.ar(RHPF.ar(sig,11000,0.7)*env,8800);
        Out.ar(out,Pan2.ar(sig,pan)*amp*2.11);
    }),
    // Acid Rain's rim: a short ringing click.
    SynthDef(\grv8Rim,{|out=0,amp=0.03,pan=0,seed=2600|
        var env=EnvGen.ar(Env.perc(0.001,0.06,1,-4),doneAction:2);
        var pitch=820*EnvGen.ar(Env([1.5,1],[0.03],-4)),sig;
        RandSeed.ir(1,seed);
        sig=SinOsc.ar(pitch)+(Ringz.ar(Impulse.ar(0),pitch*2.4,0.03)*0.3)
            +(BPF.ar(WhiteNoise.ar,pitch*3,0.5)*0.2);
        Out.ar(out,Pan2.ar((sig*env).tanh,pan)*amp*1.67);
    }),
    // The same percussion voice, tuned by the note: the tribal drum variant's toms.
    SynthDef(\grv8Tom,{|out=0,freq=110,amp=0.04,sustain=0.15,pan=0|
        var env=EnvGen.ar(Env.perc(0.001,sustain.clip(0.08,0.4)+0.1,1,-4),doneAction:2);
        var pitch=freq.clip(50,400)*EnvGen.ar(Env([1.5,1],[0.03],-4));
        var sig=SinOsc.ar(pitch)+(Ringz.ar(Impulse.ar(0),pitch*2.4,0.05)*0.3);
        Out.ar(out,Pan2.ar((sig*env).tanh,pan)*amp*0.76);
    }),
    // A rising noise sweep as long as its note: the build's riser.
    SynthDef(\grv8Sweep,{|out=0,amp=0.2,sustain=4,pan=0,seed=2600|
        var length=sustain.max(0.2),sig;
        var env=EnvGen.ar(Env([0,1,0],[length*0.95,length*0.05],[3,-4]),doneAction:2);
        var cf=300*(30**EnvGen.ar(Env([0,1],[length],4)));
        RandSeed.ir(1,seed);
        sig=RLPF.ar(WhiteNoise.ar,cf.clip(40,18000),0.73)*env;
        Out.ar(out,[sig,DelayN.ar(sig,0.02,0.011)]*amp*0.25);
    }),
    SynthDef(\grv8Pad,{|out=0,freq=220,amp=0.02,sustain=1,pan=0,tone=0.16|
        var pitch=freq.clip(40,4000),spread=[-1,-0.3,0.4,1]*0.0036;
        var env=EnvGen.ar(Env([0,1,1,0],[0.4,sustain.max(0.1),1.2],[2,0,-3]),doneAction:2);
        var lfo=SinOsc.kr([0.13,0.17],[0,1]).range(0.7,1);
        var left=Mix(Saw.ar(pitch*(1+spread[[0,2]])))+Pulse.ar(pitch*0.5,0.3,0.4);
        var right=Mix(Saw.ar(pitch*(1+spread[[1,3]])))+Pulse.ar(pitch*0.501,0.3,0.4);
        var sig=RLPF.ar([left,right]*0.25,(1500*(2**((tone.clip(0,1)-0.16)*3))*lfo).clip(60,18000),0.92)*env;
        Out.ar(out,Balance2.ar(sig[0],sig[1],pan)*amp*2.77);
    }),
    // Glass House's arp: a two-operator FM pluck.
    SynthDef(\grv8Pluck,{|out=0,freq=440,amp=0.1,sustain=0.1,tone=0.3,pan=0|
        var pitch=freq.clip(40,6000);
        var env=EnvGen.ar(Env.perc(0.002,0.35+sustain.max(0.03),1,-5),doneAction:2);
        var mod=SinOsc.ar(pitch*2)*pitch*1.4*EnvGen.ar(Env.perc(0.001,0.175));
        var sig=LPF.ar(SinOsc.ar(pitch+mod),(5000*(2**((tone.clip(0,1)-0.3)*3))).clip(500,12000))*env;
        Out.ar(out,Pan2.ar(sig,pan)*amp*0.76);
    })
];
defs;
)
