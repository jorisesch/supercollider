// Listening round 06-b leads. The SynthDefs now live in melodic-round/bangers-leads/instruments.scd,
// which instruments.scd loads for the live engine; this file keeps the round's render working.
(
var root=thisProcess.nowExecutingPath.dirname;
if(~djDefs.any {|def|def.name.asSymbol==\r06Supersaw}.not){
    ~djDefs=~djDefs++(root.dirname+/+"melodic-round/bangers-leads/instruments.scd").load;
};
~djRound06Leads=~djSongStyleBangerLeads ? [(voice:\r06Supersaw,amp:0.095,tone:0.35,name:"Supersaw"),
    (voice:\r06SawPluck,amp:0.140,tone:0.30,name:"Saw pluck")];
)
