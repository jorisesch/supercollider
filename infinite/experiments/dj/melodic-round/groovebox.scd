// Songs from the GRV-8 groovebox (First Light, Acid Rain, Glass House; then Aurora Line,
// Concrete and Neon Static, see below), requested on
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
// Aurora Line's ". n n n" on every beat, and Neon Static's eighths with a ghosted pickup.
var rolling=[0,4,8,12].collect {|beat|[1,2,3].collect {|i|[beat+i,0,0.2]}}.flatten(1);
var eighths=[0,2,4,6,8,10,12,14].collect {|step|[step,0,0.3,1.3]}++[[15,0,0.2,0.8]];
var rumble=[[1,0,0.2,0.75],[2,0,0.2,0.45],[5,0,0.2,0.75],[7,0,0.2,0.45],[9,0,0.2,0.75],[10,0,0.2,0.45],[13,0,0.2,0.75]];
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
            [[0,2,0.20],[2,4,0.20],[3,6,0.20],[5,9,0.20],[6,6,0.20],[8,4,0.75]]]),
    // Requested on 2026-12-13: "You have a few hours to code more features or better features.
    // More songs. More forms". Three of the four new groovebox songs (Low Tide is two-step
    // garage and stays in the groovebox). arp is new: [step, chord tone] hits on the FM pluck,
    // 0 the lowest note of the sounding chord and 3 that note an octave up.
    // F#m - D - A - E, the offbeat rolling bass, the up-and-down arp and the long lead.
    (id:"O",name:"Aurora Line",channel:\edme,style:\trance,bpm:138,
        keyName:"F# Aeolian",tonic:30,scale:[0,2,3,5,7,8,10],seed:1101467,
        paletteName:"Groovebox trance / rolling offbeat bass / supersaw lead over an FM arp",drum:\grv8TranceKick,
        bassVoice:\grv8TranceBass,bassTop:37,leadVoice:\grv8Lead,answerVoice:\grv8Pluck,
        voices:kit.copy.put(\eChord,[\grv8Stab,4]),
        kicks:[[0,4,8,12]],bassSteps:[[2,6,10,14]],bassLine:[rolling],chords:[0,5,2,6],
        arp:[[0,0],[2,1],[3,2],[5,3],[6,2],[8,1],[10,2],[11,3],[13,2],[14,1]],
        motif:[[[0,11,1.0],[6,10,0.5],[8,9,1.0],[14,8,0.25],[15,9,0.25]],
            [[0,7,1.5],[6,9,0.5],[8,7,1.0]],
            [[0,13,1.0],[6,11,0.5],[8,10,1.0],[14,9,0.25],[15,10,0.25]],
            [[0,8,1.5],[6,10,0.5],[8,6,1.5]]]),
    // One chord and its neighbour a semitone up: the rumble under the kick, the dub chord
    // as the hook, rim and toms from the kit.
    (id:"P",name:"Concrete",channel:\edme,style:\techno,bpm:130,
        keyName:"D Phrygian",tonic:38,scale:[0,1,3,5,7,8,10],seed:1112291,
        paletteName:"Groovebox hypnotic techno / sub rumble / dub chord",drum:\grv8TechnoKick,
        bassVoice:\grv8Rumble,bassTop:37,leadVoice:\grv8DubStab,answerVoice:\grv8Keys,leadChords:true,
        voices:kit.copy.put(\eChord,[\grv8DubStab,4]).put(\djKick,[\grv8TechnoKick,0.85]),
        kicks:[[0,4,8,12]],bassSteps:[[2,6,10,14]],bassLine:[rumble],chords:[0,0,0,1],
        motif:[[[3,4,0.25],[10,4,0.25]],
            [[3,4,0.25],[6,5,0.25],[10,4,0.25],[13,4,0.25]],
            [[3,4,0.25],[10,4,0.25]],
            [[2,4,0.25],[5,4,0.25],[10,5,0.40]]]),
    // Am - F - C - G with a half-time kick, a backbeat snare, eighth-note bass, the sixteenth
    // arp and the singing lead.
    (id:"Q",name:"Neon Static",channel:\edme,style:\synthwave,bpm:108,
        keyName:"A Aeolian",tonic:33,scale:[0,2,3,5,7,8,10],seed:1123115,
        paletteName:"Groovebox synthwave / eighth-note bass / singing lead over a sixteenth arp",drum:\grv8WaveKick,
        bassVoice:\grv8WaveBass,bassTop:40,leadVoice:\grv8Lead,answerVoice:\grv8Pluck,
        voices:kit.copy.put(\eChord,[\grv8Keys,4]).put(\djClap,[\grv8BusSnare,1.0]).put(\djKick,[\grv8WaveKick,1.2]),
        kicks:[[0,8,10]],bassSteps:[[0,4,8,12]],bassLine:[eighths],chords:[0,5,2,6],
        arp:[0,1,2,3,2,1,0,1,2,3,2,1,0,1,2,3].collect {|tone,step|[step,tone]},
        motif:[[[0,11,1.5],[6,10,0.5],[8,9,1.0],[12,8,0.5],[14,9,0.5]],
            [[0,7,2.0],[12,9,0.5],[14,10,0.5]],
            [[0,11,1.5],[6,13,0.5],[8,11,1.0],[12,10,0.5],[14,9,0.5]],
            [[0,10,2.0],[8,8,1.5]]])
]
)
