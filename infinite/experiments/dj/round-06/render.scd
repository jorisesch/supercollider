// Listening round 06. Offline only; the live generator is unchanged.
// sclang render.scd <output-dir> bangers   Six new EDM and techno songs in the approved song-style grammar
// sclang render.scd <output-dir> bangers-b Revision after the first listen: new hooks and leads, a later, fuller space
// sclang render.scd <output-dir> groovebox The three GRV-8 groovebox songs (melodic-round/groovebox.scd) in the 06-b arrangement
// sclang render.scd <output-dir> drums     Drum variants on the approved Violet Afterburn (soft keys)
(
var root=thisProcess.nowExecutingPath.dirname,dj=root.dirname,output=thisProcess.argv.at(0);
var study=(thisProcess.argv.at(1) ? "bangers").asSymbol,clips,index=0,render,record,options;
var buildBars,scoreFor;
try {
    if(output.isNil or:{File.exists(output).not}){Error("Provide an existing output directory").throw};
    if([\bangers,'bangers-b',\groovebox,\drums].includes(study).not){Error("Choose bangers, bangers-b, groovebox or drums").throw};
    (dj+/+"engine.scd").load;(dj+/+"instruments.scd").load;(dj+/+"feedback.scd").load;
    (root+/+"drums.scd").load;(root+/+"leads.scd").load;
    if(~djDrumVariantBar.isNil){Error("drums.scd did not load").throw};
    TempoClock.default.tempo=1;
    options=ServerOptions.new.numInputBusChannels_(0).numOutputBusChannels_(2)
        .numWireBufs_(256).memSize_(65536).loadDefs_(false);
    record={|score,path,duration,meta|
        File.use(path++".json","w",{|file|file.write(~djJSON.value(meta)++"\n")});
        ("Rendering "++meta.id++" / "++meta.name++" / "++duration.round(0.1)++" s").postln;
        Score(score.asArray.sort {|a,b|a[0]<b[0]}).recordNRT(
            oscFilePath:path++".osc",outputFilePath:path++".wav",sampleRate:48000,
            headerFormat:"WAV",sampleFormat:"int24",duration:duration,options:options,
            action:{|code|
                File.delete(path++".osc");if(code!=0){code.exit};index=index+1;
                if(index<clips.size){try{render.value}{|error|error.reportError;1.exit}}{0.exit};
            });
    };
    // Each part: [section, bars, options]. Harmony starts with the first pitched part;
    // restart:true begins the eight-bar progression again (a drop lands on its first chord).
    buildBars={|spec,parts,lead,answer,drums=\classic|
        var events=List.new,state=~djSongStyleState.value,bar=0,harmony=0,total=parts.collect {|p|p[1]}.sum;
        parts.do {|part|
            var section=part[0],bars=part[1],flags=part[2] ? ();
            if(flags[\restart]==true){harmony=0};
            bars.do {|partBar|
                var degree=if(bar==(total-1)){0}{spec.chords.wrapAt(harmony div:2)};
                var ctx=(section:section,local:bar,partBar:partBar,partBars:bars,degree:degree,
                    scale:spec.scale,tonic:spec.tonic,hook:section==\hook,fill:false,patternID:0,
                    lead:lead,final:bar==(total-1),returning:flags[\returning]==true,
                    bare:flags[\bare]==true,bigBuild:flags[\bigBuild]==true,tease:flags[\tease]==true,
                    stabs:flags[\stabs]==true,drop:(flags[\drop]==true) and:{partBar==0},
                    lift:(flags[\lift]==true) and:{partBar>=(flags[\liftFrom] ? 0)},
                    answer:if((flags[\answer]==true) and:{partBar>=(flags[\answerFrom] ? 0)}){answer});
                var barEvents=~djSongStyleBar.value(spec,ctx,state).events;
                ~djSongStyleVoices.value(~djDrumVariantBar.value(barEvents,drums,spec,ctx),spec).do {|event|
                    // 06-b: the breakdown's chord bed swells and the melody comes forward.
                    if(flags[\swell]==true){
                        if(event.role==\djPad){event.amp=event.amp*2.4};
                        if(event.role==\djHook){event.amp=event.amp*1.35};
                    };
                    events.add(event.putAll((bar:bar,deck:0,color:0)));
                };
                if(section!=\intro and:{flags[\static]!=true}){harmony=harmony+1};
                bar=bar+1;
            };
        };
        (events:events,bars:total);
    };
    scoreFor={|spec,built|
        var score=List.new,beat=60/spec.bpm,node=2000,mix=~djMixSpec.value(spec.channel);
        var duration=0.11+(built.bars*4*beat)+4;
        ~djDefs.do {|def|score.add([0,[\d_recv,def.asBytes]])};
        score.add([0.01,[\g_new,100,0,1],[\g_new,110,0,100],
            [\s_new,mix.deck,800,1,100,\in,16,\out,28,\bpm,spec.bpm,
                \musicGain,1,\bassGain,1,\drumsGain,1,\fxEcho,0.045,\fxDelay,0.75,\fxReverb,0.11],
            [\s_new,mix.master,900,1,100,\in,28,\drive,mix.drive]]);
        built.events.do {|event|
            if(~djDefs.any {|def|def.name.asSymbol==event.voice}.not){Error("Unknown voice "++event.voice).throw};
            if(event.step<0 or:{event.step>15}){Error("Event outside its bar").throw};
            if(event.lane<3 and:{spec.scale.includes((event.midinote-spec.tonic)%12).not}){
                Error("A pitched note left the scale").throw;
            };
            if(event.lane==1 and:{event.midinote<57 or:{event.midinote>83}}){Error("Lead left its range").throw};
            score.add([0.11+((event.bar*4+event.beat)*beat),~djMessage.value(event,node,110,16,spec.bpm)]);
            node=node+1;
        };
        if(built.events.select {|event|event.bar<4}.any {|event|event.lane!=3}){Error("Drum intro has pitched parts").throw};
        score.add([duration-4,[\n_set,900,\gate,0]]);score.add([duration,[\c_set,0,0]]);
        (score:score,duration:duration);
    };
    if(study==\bangers){
        var songs=(root+/+"recipes.scd").load,leads=~djSongStyleLeadChoices,ids="ABCDEFGH";
        var parts=[[\intro,4],[\groove,4,(static:true)],[\hook,8],[\space,4],[\build,8,(bigBuild:true)],
            [\hook,8,(restart:true,returning:true,drop:true,stabs:true,answer:true)]];
        if(songs.isNil){Error("recipes.scd did not load").throw};
        clips=songs.collect {|spec,i|(id:ids[i].asString,spec:spec)};
        render={
            var clip=clips[index],spec=clip[\spec];
            var lead=leads.detect {|item|item.voice==spec.leadVoice},answer=leads.detect {|item|item.voice!=spec.leadVoice};
            var built=buildBars.value(spec,parts,lead,answer),made=scoreFor.value(spec,built);
            var notes=built.events.select {|event|event.lane==1}.collect(_.midinote);
            ("  "++spec.name++" / lead "++notes.minItem++".."++notes.maxItem++" / "++built.events.size++" events").postln;
            record.value(made.score,output+/+clip.id,made.duration,(id:clip.id,file:clip.id++".wav",name:spec.name,
                channel:spec.channel,bpm:spec.bpm,keyName:spec.keyName,bars:built.bars,seconds:made.duration,
                paletteName:spec.paletteName++" / "++lead.name,songID:spec.id,
                sections:[[0,"drums"],[4,"bass groove"],[8,"hook"],[16,"space"],[20,"8-bar build"],[28,"drop with answers and stabs"]],
                study:"bangers"));
        };
    };
    if(study=='bangers-b' or:{study==\groovebox}){
        var songs=if(study==\groovebox){(dj+/+"melodic-round/groovebox.scd").load}{(root+/+"recipes-b.scd").load},leads=~djSongStyleLeadChoices++~djRound06Leads++~djSongStyleGrooveboxLeads,ids="ABCDEFGH";
        // Longer groove, so the space comes later, and the space is a real breakdown:
        // no drums or bass, the whole melody over a swelling chord bed.
        var parts=[[\intro,4],[\groove,8,(static:true)],[\hook,8],[\space,8,(bare:true,swell:true)],
            [\build,8,(bigBuild:true)],[\hook,8,(restart:true,returning:true,drop:true,stabs:true,answer:true)]];
        if(songs.isNil){Error("The song specs did not load").throw};
        clips=songs.collect {|spec,i|(id:ids[i].asString,spec:spec)};
        render={
            var clip=clips[index],spec=clip[\spec];
            var lead=leads.detect {|item|item.voice==spec.leadVoice},answer=leads.detect {|item|item.voice==spec.answerVoice};
            var built,made,notes;
            if(lead.isNil or:{answer.isNil}){Error("Unknown lead or answer voice").throw};
            built=buildBars.value(spec,parts,lead,answer);made=scoreFor.value(spec,built);
            notes=built.events.select {|event|event.lane==1}.collect(_.midinote);
            ("  "++spec.name++" / lead "++notes.minItem++".."++notes.maxItem++" / "++built.events.size++" events").postln;
            record.value(made.score,output+/+clip.id,made.duration,(id:clip.id,file:clip.id++".wav",name:spec.name,
                channel:spec.channel,bpm:spec.bpm,keyName:spec.keyName,bars:built.bars,seconds:made.duration,
                paletteName:spec.paletteName++" / "++lead.name,songID:spec.id,
                sections:[[0,"drums"],[4,"bass groove"],[12,"hook"],[20,"breakdown"],[28,"8-bar build"],[36,"drop with answers and stabs"]],
                study:study.asString));
        };
    };
    if(study==\drums){
        var spec=~djSongStyles.detect {|s|s.id=="B"},keys=~djSongStyleLeadChoices[0],ids="ABCDEFGH";
        var parts=[[\intro,4],[\groove,4,(static:true)],[\hook,8],[\space,4],[\build,4],[\hook,8,(returning:true)]];
        var reference=buildBars.value(spec,parts,keys,nil,\classic).events.collect {|event|
            [event.bar,event.lane,event.voice,event.step,event.midinote,event.duration,event.amp]};
        clips=~djDrumVariants.collect {|variant,i|(id:ids[i].asString,variant:variant)};
        render={
            var clip=clips[index],built=buildBars.value(spec,parts,keys,nil,clip[\variant].id),made=scoreFor.value(spec,built);
            var pitched={|list|list.select {|event|event.lane<3}.collect {|event|[event.bar,event.voice,event.step,event.midinote,event.amp]}};
            var drums=built.events.select {|event|event.lane==3};
            // Only the drums may differ from the approved arrangement.
            if(pitched.value(built.events)!=reference.select {|row|row[1]<3}.collect {|row|[row[0],row[2],row[3],row[4],row[6]]}){
                Error("A drum variant changed bass, chords or melody").throw;
            };
            if(clip[\variant].id==\classic and:{built.events.collect {|event|
                [event.bar,event.lane,event.voice,event.step,event.midinote,event.duration,event.amp]}!=reference}){
                Error("The reference clip is not the approved arrangement").throw;
            };
            ("  "++clip[\variant].name++" / "++drums.size++" drum events / kicks "
                ++drums.count {|event|event.role==\djKick}++" / hats "++drums.count {|event|event.role==\djHat}).postln;
            record.value(made.score,output+/+clip.id,made.duration,(id:clip.id,file:clip.id++".wav",
                name:clip[\variant].name++": "++clip[\variant].detail,
                channel:spec.channel,bpm:spec.bpm,keyName:spec.keyName,bars:built.bars,seconds:made.duration,
                paletteName:"Violet Afterburn / soft keys / "++clip[\variant].name,drums:clip[\variant].id.asString,
                sections:[[0,"drums"],[4,"bass groove"],[8,"hook"],[16,"space"],[20,"build"],[24,"hook returns"]],
                study:"drums"));
        };
    };
    render.value;
} {|error|error.reportError;1.exit};
)
