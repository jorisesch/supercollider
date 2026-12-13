// Songs from the GRV-8 groovebox (First Light, Acid Rain, Glass House), requested on
// 2026-12-13: "Bring those songs to the repertoire of the infinite dj in supercollider.
// Fix or add synth defs as needed. The songs in the grv8 sound awesome".
// Song styles like the round 06 bangers in bangers.scd (own lead and answer voice, banger or
// big-build form), but played on the groovebox's own sounds (groovebox-instruments.scd):
// voices swaps the grammar's kit, pad, stabs and riser by role, bassLine is the song's
// written bass, leadChords makes the hook the song's chord stabs, and bassTop keeps the
// bass around A1 as in the groovebox. The lines follow the generated chords and scale,
// so the groovebox's one chromatic note (Acid Rain's D#) became a D.
(
var kit=(djClap:\grv8Clap,djHat:\grv8Hat,djSnare:\grv8Snare,djPerc:\grv8Rim,djPad:\grv8Pad,
    eShaker:\grv8Shaker,eTom:\grv8Tom,djRise:\grv8Sweep);
// The groovebox's ". a1 a2' a1" on every beat: root, a ghosted octave, root.
var bounce=[0,4,8,12].collect {|beat|[[beat+1,0,0.2],[beat+2,7,0.2,0.6],[beat+3,0,0.2]]}.flatten(1);
var pulse=[0,3,6,8,11,14].collect {|step|[step,0,0.3]};
[
    (id:"L",name:"First Light",channel:\edme,style:\festival,bpm:126,
        keyName:"A Aeolian",tonic:33,scale:[0,2,3,5,7,8,10],seed:1069003,
        paletteName:"Groovebox EDM / octave-bounce bass / supersaw stabs",drum:\grv8Kick,
        bassVoice:\grv8Bass,bassTop:40,leadVoice:\grv8Stab,answerVoice:\grv8Pluck,leadChords:true,
        voices:kit.copy.put(\eChord,[\grv8Stab,4]),
        kicks:[[0,4,8,12]],bassSteps:[[2,6,10,14]],bassLine:[bounce],chords:[0,0,2,6],
        motif:[[[2,11,0.25],[7,11,0.25],[10,13,0.25],[14,10,0.30]],
            [[2,11,0.25],[7,13,0.50]],
            [[2,11,0.25],[7,11,0.25],[10,13,0.25],[14,14,0.30]],
            [[2,11,0.25],[6,11,0.25],[10,11,0.25],[12,11,0.25],[14,13,0.40]]]),
    // The whole acid line is the bass: two bars, the groove and the peak, with their accents
    // and ghost notes. The filter opens through a build, as the groovebox's locks did.
    (id:"M",name:"Acid Rain",channel:\edme,style:\acid,bpm:134,
        keyName:"A Aeolian",tonic:33,scale:[0,2,3,5,7,8,10],seed:1079819,
        paletteName:"Groovebox acid techno / resonant acid line / hard kick",drum:\grv8AcidKick,
        bassVoice:\grv8AcidBass,bassTop:40,leadVoice:\grv8AcidStab,answerVoice:\grv8Pluck,leadChords:true,
        voices:kit.copy.put(\eChord,[\grv8AcidStab,4]),
        kicks:[[0,4,8,12]],bassSteps:[[2,6,10,14]],chords:[0,0,6,5],
        bassLine:[
            [[0,0,0.2],[1,0,0.2],[2,7,0.2,0.6],[3,0,0.2,1.25],[5,0,0.2],[6,2,0.2],[7,0,0.2,0.6],
                [8,0,0.2],[9,-1,0.2,1.25],[10,7,0.2],[11,0,0.2],[13,0,0.2],[14,3,0.2,1.25],[15,2,0.2]],
            [[0,0,0.2,1.25],[1,0,0.2],[2,7,0.2,0.6],[3,0,0.2,1.25],[4,2,0.2],[5,0,0.2],[6,9,0.2,1.25],[7,0,0.2,0.6],
                [8,0,0.2],[9,-1,0.2,1.25],[10,7,0.2],[11,0,0.2,1.25],[12,3,0.2],[13,0,0.2],[14,10,0.2,1.25],[15,2,0.2]]],
        motif:[[[6,4,0.30],[13,4,0.30]],
            [[6,4,0.30]],
            [[6,4,0.30],[13,6,0.30]],
            [[2,4,0.30],[6,4,0.50]]]),
    // Dm - Bb - F - C, the 3-3-2 bass with its pickup, shaker sixteenths; the hook is the arp.
    (id:"N",name:"Glass House",channel:\edme,style:\house,bpm:122,
        keyName:"D Aeolian",tonic:38,scale:[0,2,3,5,7,8,10],seed:1090643,
        paletteName:"Groovebox melodic house / 3-3-2 sub / FM pluck arp",drum:\grv8HouseKick,
        bassVoice:\grv8HouseBass,bassTop:40,leadVoice:\grv8Pluck,answerVoice:\grv8Keys,shaker:true,
        voices:kit.copy.put(\eChord,[\grv8Keys,4]),
        kicks:[[0,4,8,12]],bassSteps:[[0,3,6,8,11,14]],chords:[0,5,2,6],
        bassLine:[pulse,pulse,pulse,pulse++[[15,1,0.2,0.6]]],
        motif:[[[0,0,0.20],[2,2,0.20],[3,4,0.20],[5,7,0.20],[6,4,0.20],[8,0,0.20],[10,2,0.20],[11,5,0.20],[13,7,0.20],[14,5,0.40]],
            [[0,2,0.20],[2,4,0.20],[3,6,0.20],[5,9,0.20],[6,6,0.20],[8,1,0.20],[10,3,0.20],[11,6,0.20],[13,8,0.20],[14,6,0.40]],
            [[0,0,0.20],[2,2,0.20],[3,4,0.20],[5,7,0.20],[6,4,0.20],[8,0,0.20],[10,2,0.20],[11,5,0.20],[13,8,0.20],[14,7,0.40]],
            [[0,2,0.20],[2,4,0.20],[3,6,0.20],[5,9,0.20],[6,6,0.20],[8,4,0.75]]])
]
)
