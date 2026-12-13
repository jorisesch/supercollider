// Round 04 song styles, round 06 bangers and the groovebox songs in the live EDM/Pop rotation. Pure engine check; no audio.
(
var root=thisProcess.nowExecutingPath.dirname,drums=Set.new,neonLeads=Set.new,bare=Set.new,forms=Set.new,features=Set.new,assert={|ok,message|if(ok.not){Error(message).throw}};
try {
    (root+/+"engine.scd").load;(root+/+"instruments.scd").load;
    // Five round 04 songs, six round 06 bangers (approved 2026-12-09) and six groovebox songs (2026-12-13).
    assert.value(~djSongStyles.size==17,"Expected seventeen song styles");
    [\edme,\pop].do {|channel|
        var expected=~djSongStyles.select {|spec|spec.channel==channel}.collect(_.name).asSet;
        var heard=Set.new,keys=Set.new,bpms=Set.new,lengths=Set.new,modes=Set.new,seen=Set.new;
        // Eleven styles share the rotation since round 06, so listen to more records.
        [11,2600,4242,90001,123,777,31337,5150].do {|seed|
            var engine=~makeDJEngine.value(seed,128,(channel:channel,autoStutter:false));
            500.do {
                var frame=engine[\nextBar].value;
                frame.decks.do {|plan|
                    if(plan.notNil and:{plan.palette[\songStyle].notNil}){
                        var spec=plan.palette.songStyle,mine=frame.events.select {|e|e.deck==plan.deck};
                        var local=(plan.position-1)%plan.length,degree=plan.schedule[local].degree;
                        var tones=[0,2,4].collect {|o|plan.scale.wrapAt(degree+o)};
                        heard.add(spec.name);
                        if(seen.includes([seed,plan.serial]).not){
                            seen.add([seed,plan.serial]);keys.add(plan.key);bpms.add(plan.targetBpm);
                            lengths.add(plan.length);modes.add(plan.baseTonality);
                        };
                        assert.value(spec.channel==channel,"Style played on the wrong channel");
                        neonLeads.add(plan[\styleLead] !? {|lead|lead.voice} ? \none);
                        if(plan[\styleLead].isNil){
                            assert.value(mine.every {|e|e.lane!=1},"No-lead version played a lead");
                        };
                        forms.add(plan.styleForm.id);
                        // Round 06 drum variants: EDM styles only, one per song.
                        drums.add([channel,plan.styleDrums]);
                        if(channel!=\edme){assert.value(plan.styleDrums==\classic,"A Pop style played a drum variant")};
                        if(plan.styleDrums==\tribal and:{mine.any {|e|e.role==\eTom}}){drums.add(\toms)};
                        if(plan.styleDrums!=\tribal){assert.value(mine.every {|e|e.role!=\eTom},"Toms outside the tribal variant")};
                        if(spec[\answerVoice].notNil){
                            assert.value(plan.styleLead.voice==spec.leadVoice and:{plan.styleAnswer.voice==spec.answerVoice},"Banger lost its approved lead or answer");
                            assert.value(plan.styleForm[\bigBuild]==true and:{plan.styleForm[\banger]==true or:{plan.styleForm.id==\build}},"Banger played a form without the big build");
                            // The two groovebox forms are for the groovebox songs only.
                            assert.value(plan.styleForm[\groovebox]!=true or:{spec[\voices].notNil},"A round 06 banger played a groovebox form");
                        }{
                            assert.value(plan.styleForm[\banger]!=true,"Round 04 style played a banger form");
                        };
                        // Round 05 forms: each feature only where its form allows it.
                        mine.do {|e|
                            if(e.voice==\djRise){features.add(\riser);assert.value(plan.styleForm[\bigBuild]==true and:{plan.section==\buildup},"Riser outside a big build")};
                            if(e.voice==\djImpact){features.add(\impact);assert.value(plan.styleForm[\bigBuild]==true and:{plan.section==\drop},"Impact outside a drop")};
                            if(e.voice==\edmEStab){features.add(\stabs);assert.value(plan.styleForm[\stabs]==true and:{plan.section==\drop},"Stabs outside a drop")};
                            if(e.voice==\edmEShaker){
                                // The warehouse and tribal drum variants bring their own late-phrase shaker.
                                if([\warehouse,\tribal].includes(plan.styleDrums).not){
                                    features.add(\shaker);assert.value(plan.styleForm[\late]==true and:{plan.section==\drop},"Shaker outside a double drop");
                                };
                            };
                            if(e.role==\djAnswer){
                                features.add(\answer);
                                assert.value(plan.section==\drop and:{e.voice==plan.styleAnswer.voice} and:{e.voice!=plan.styleLead.voice},"Answer in the wrong place or voice");
                                assert.value(tones.includes((e.midinote-plan.key)%12),"Answer left the chord");
                            };
                        };
                        if(plan.styleForm[\bigBuild]==true and:{plan.section==\buildup} and:{plan.sectionProgress>=0.5} and:{local>=plan.openingBars}){
                            assert.value(mine.every {|e|e.role!=\djKick},"Big build kept its kick");
                        };
                        mine.select {|e|e.lane==1 and:{e.role!=\djAnswer}}.do {|e|
                            assert.value(e.voice==plan.styleLead.voice,"Lead changed sound mid-song");
                            assert.value(e.midinote>=57 and:{e.midinote<=83},"Lead left its range");
                        };
                        if(plan.styleBare==true){
                            bare.add(spec.id);
                            assert.value((spec.id=="C" and:{plan.styleLead.voice==\neonSoftKeys}) or:{plan.styleForm[\bare]==true},"Wrong style dropped its groove");
                            if([\space,\breakdown].includes(plan.section) and:{local>=plan.openingBars}){
                                assert.value(mine.every {|e|[1,2].includes(e.lane)},"Groove-free breakdown kept drums or bass");
                            };
                        };
                        mine.select {|e|e.lane==2}.do {|e|
                            assert.value(tones.includes((e.midinote-plan.key)%12),"Pad left the generated chord");
                        };
                        if(local<plan.openingBars){assert.value(mine.every {|e|e.lane==3},"Style intro has pitched parts")};
                        mine.do {|e|assert.value(~djDefs.any {|d|d.name==e.voice},"Unknown style voice")};
                    };
                };
            };
        };
        assert.value(heard==expected,"Rotation missed an approved "++channel++" style");
        // Styles are generated like any other record: keys, tempo, form and mode vary.
        assert.value(keys.size>=3 and:{bpms.size>=3} and:{lengths.size>=2} and:{modes.size>=2},
            "Song styles did not vary key, tempo, form and mode");
    };
    // Bangers add the supersaw and saw pluck; they always play their own approved lead.
    // The groovebox songs add their own stabs and FM pluck.
    assert.value(neonLeads==Set[\neonSoftKeys,\neonCleanPluck,\none,\r06Supersaw,\r06SawPluck,\grv8Stab,\grv8AcidStab,\grv8Pluck,\grv8Lead,\grv8DubStab],
        "Styles did not rotate soft keys, clean pluck, the banger and groovebox leads and no lead: "++neonLeads.asString);
    // A groovebox song keeps the groovebox kit whatever drum variant it takes.
    ~djSongStyles.select {|spec|spec[\voices].notNil}.do {|spec|
        ~djDrumVariants.do {|variant|
            var state=~djSongStyleState.value;
            16.do {|bar|
                var ctx=(section:\hook,local:bar,partBar:bar,partBars:16,degree:0,scale:spec.scale,tonic:spec.tonic,
                    hook:true,fill:false,patternID:0,stabs:true,lift:true);
                var events=~djSongStyleVoices.value(~djDrumVariantBar.value(~djSongStyleBar.value(spec,ctx,state).events,variant.id,spec,ctx),spec);
                assert.value(events.every {|e|e.voice.asString.beginsWith("grv8") or:{e.voice==\djImpact}},
                    "A groovebox song played a voice from another kit: "++spec.name);
                assert.value(events.select {|e|e.lane==0}.every {|e|spec.scale.includes((e.midinote-spec.tonic)%12)},
                    "A written bass line left the scale: "++spec.name);
            };
        };
    };
    assert.value(~djDrumVariants.every {|v|drums.includes([\edme,v.id])},"EDM styles did not rotate the six drum variants: "++drums.asString);
    assert.value(drums.includes(\toms),"The tribal variant never played its toms");
    assert.value(bare.includes("C"),"Night Signal never played a groove-free breakdown");
    assert.value(forms==Set[\classic,\build,\payoff,\journey,\banger,\tease,\rising],"Styles did not rotate the seven forms: "++forms.asString);
    assert.value(features==Set[\riser,\impact,\stabs,\shaker,\answer],"A form feature never played: "++features.asString);
    // The approved arrangement still uses the same grammar.
    ~djSongStyles.do {|spec|
        var state=~djSongStyleState.value;
        32.do {|bar|
            var events=~djSongStyleSourceBar.value(spec,bar,state).events;
            if(bar<4){assert.value(events.every {|e|e.lane==3},"Approved intro has pitched parts")};
        };
    };
    // Original-grammar checks and other EDM variants leave the styles out.
    [(songStyles:false),(eMode:\percussion)].do {|settings|
        var engine=~makeDJEngine.value(11,128,(channel:\edme,autoStutter:false).putAll(settings));
        300.do {
            engine[\nextBar].value.decks.do {|plan|
                assert.value(plan.isNil or:{plan.palette[\songStyle].isNil},"Style ignored "++settings.asString);
            };
        };
    };
    "Song styles OK".postln;
    0.exit;
} {|error|error.reportError;1.exit};
)
