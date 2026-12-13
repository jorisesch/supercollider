// Songs from the GRV-8 groovebox (First Light, Acid Rain, Glass House), requested on
// 2026-12-13: "Songs are great... inject some of them into my infinite dj repo".
// Song styles like the round 06 bangers in bangers.scd: each plays its own lead and answer
// voice and the banger or big-build form. The groovebox parts were written as fixed
// patterns; here their kick, bass rhythm and chords become the style, and the stab, acid
// and arp figures become four-bar hooks in scale degrees, kept within D4..F5 before the
// live key shift. Heard so far only in the groovebox's own sounds, not in these voices.
[
    // Bass on every offbeat sixteenth (the groovebox's octave bounce); hook from its stab rhythm.
    (id:"L",name:"First Light",channel:\edme,style:\trance,bpm:126,
        keyName:"A Aeolian",tonic:33,scale:[0,2,3,5,7,8,10],seed:1069003,
        paletteName:"Festival EDM / rolling sub / analog punch",drum:\djAnalogKick,
        bassVoice:\edmAnthemBass,leadVoice:\r06Supersaw,answerVoice:\neonCleanPluck,
        kicks:[[0,4,8,12]],bassSteps:[[1,2,3,5,6,7,9,10,11,13,14,15]],chords:[0,0,2,6],
        motif:[[[0,7,0.40],[3,7,0.20],[4,9,0.20],[6,7,0.40],[10,6,0.20],[12,7,0.40],[14,4,0.40]],
            [[0,7,0.40],[3,7,0.20],[4,9,0.20],[6,8,0.60],[10,7,0.20],[12,6,0.40],[14,4,0.40]],
            [[0,9,0.40],[3,9,0.20],[4,11,0.20],[6,9,0.40],[10,8,0.20],[12,9,0.40],[14,11,0.40]],
            [[0,10,0.40],[3,9,0.20],[4,8,0.20],[6,6,0.60],[10,4,0.20],[12,7,0.90]]]),
    // The acid line's accents and ghost notes set the bass steps; its contour is the hook.
    (id:"M",name:"Acid Rain",channel:\edme,style:\acid,bpm:134,
        keyName:"A Aeolian",tonic:33,scale:[0,2,3,5,7,8,10],seed:1079819,
        paletteName:"Acid techno / busy acid line / dry electro kick",drum:\djElectroKick,
        bassVoice:\djAcidBass,leadVoice:\r06SawPluck,answerVoice:\neonSoftKeys,
        kicks:[[0,4,8,12]],bassSteps:[[2,3,6,7,10,11,14],[2,3,6,9,10,14,15]],chords:[0,0,6,5],
        motif:[[[0,7,0.20],[2,7,0.20],[3,9,0.20],[6,7,0.20],[8,4,0.20],[10,6,0.20],[11,7,0.20],[14,4,0.40]],
            [[0,7,0.20],[2,7,0.20],[3,9,0.20],[6,7,0.20],[8,8,0.20],[10,7,0.20],[12,6,0.40],[14,4,0.40]],
            [[0,9,0.20],[2,9,0.20],[3,11,0.20],[6,9,0.20],[8,7,0.20],[10,8,0.20],[11,9,0.20],[14,7,0.40]],
            [[0,7,0.20],[2,7,0.20],[3,9,0.20],[6,7,0.20],[8,6,0.45],[11,5,0.20],[12,4,0.60]]]),
    // Dm - Bb - F - C with the 3-3-2 bass; the hook is the groovebox's rising arp.
    (id:"N",name:"Glass House",channel:\edme,style:\house,bpm:122,
        keyName:"D Aeolian",tonic:38,scale:[0,2,3,5,7,8,10],seed:1090643,
        paletteName:"Melodic house / 3-3-2 sub / tight house kick",drum:\djKick,
        bassVoice:\djBass,leadVoice:\neonCleanPluck,answerVoice:\neonSoftKeys,leadAmp:0.095,leadTone:0.3,
        kicks:[[0,4,8,12]],bassSteps:[[0,3,6,8,11,14],[0,3,6,8,11,14],[0,3,6,8,11,14],[0,3,6,8,11,14,15]],
        chords:[0,5,2,6],
        motif:[[[0,0,0.20],[2,2,0.20],[3,4,0.20],[5,7,0.20],[6,4,0.20],[8,0,0.20],[10,2,0.20],[11,5,0.20],[13,7,0.20],[14,5,0.40]],
            [[0,2,0.20],[2,4,0.20],[3,6,0.20],[5,9,0.20],[6,6,0.20],[8,1,0.20],[10,3,0.20],[11,6,0.20],[13,8,0.20],[14,6,0.40]],
            [[0,0,0.20],[2,2,0.20],[3,4,0.20],[5,7,0.20],[6,4,0.20],[8,0,0.20],[10,2,0.20],[11,5,0.20],[13,8,0.20],[14,7,0.40]],
            [[0,2,0.20],[2,4,0.20],[3,6,0.20],[5,9,0.20],[6,6,0.20],[8,4,0.75],[12,2,0.20],[14,0,0.40]]])
]
