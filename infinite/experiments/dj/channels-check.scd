// Current channel aliases, freshly seeded launch paths and fixed-mode flags.
(
var root=thisProcess.nowExecutingPath.dirname,assert={|ok,msg|if(ok.not){Error(msg).throw}};
try {
    var captured,seeds=Set.new;
    (root+/+"engine.scd").load;(root+/+"recall.scd").load;
    [\edm,\edme,\classic].do {|alias|
        var a=~makeDJEngine.value(2600,128,(channel:alias)),b=~makeDJEngine.value(2600);
        32.do {var f=a[\nextBar].value,g=b[\nextBar].value;
            assert.value(a.channel==\edme and:{f.events==g.events} and:{f.automation==g.automation},"An EDM alias selected a different grammar");
        };
    };
    ~djRecipeDir=Platform.defaultTempDir+/+"dj-current-channel-recipes";~djRecipeDir.mkdir;
    {
        var spec=[7,1995479297,2600,128,2,[0.25,0.55,0.3,0.2,0,1,-1],0,0,[],0,"original","full","tension",0,0,0];
        var name=~djRecipeName.value(spec),rejected=false;
        File.use(~djRecipeDir+/+(name++".json"),"w",{|file|file.write(spec.asCompileString)});
        try {~djReadRecipe.value(name)} {|error|rejected=true};
        assert.value(rejected,"An older name was replayed with a different generator");
    }.value;
    (root+/+"launch.scd").load;
    ~djStart={|seed,bpm,server|captured=(seed:seed,bpm:bpm,settings:~djSettings.copy)};
    ["edm","edme","classic","pop","rock","dubstep"].do {|name|
        ~djRun.value([name,"mode=harmonicMinor","melody=pentatonic","nogui"]);
        assert.value(captured.seed>0 and:{captured.seed<=2147483646},"Invalid generated seed");
        seeds.add(captured.seed);
        assert.value(captured.bpm==~djDefaultBpm.value(name.asSymbol),"Wrong channel tempo");
        assert.value(captured.settings.channel==~djResolveChannel.value(name.asSymbol),"Wrong CLI channel");
        assert.value(captured.settings.tonality==\harmonicMinor and:{captured.settings.melody==\pentatonic}
            and:{captured.settings.modalPolicy==\fixed},"CLI lost a pinned mode");
    };
    assert.value(seeds.size==6,"Normal launches reused their seed");
    {
        var session=~makeDJSession.value(140207,140,(channel:\dubstep),false), frame=session[\nextBar].value;
        var replay=~djSessionFromRecipe.value(session.recipeSpecs[0]);
        var palettes=Set[frame.decks[0].palette.id], relay, groove=frame, introBars=0, reese;
        assert.value([0,3].includes(frame.decks[0].palette.id),"London Dubstep should open with an acid palette");
        assert.value(replay.channel==\dubstep and:{replay[\nextBar].value.events==frame.events},"London Dubstep recipe did not round-trip");
        // Songs open with a drums-only intro; the acid riff must enter on the first groove bar.
        while {groove.decks[0].section==\intro and:{introBars<8}} {
            assert.value(groove.events.every {|e|[\djHat,\djDustKick,\djDustSnare].includes(e.voice)},"London Dubstep intro was not drums only");
            introBars=introBars+1;groove=session[\nextBar].value;
        };
        assert.value(introBars==4 and:{groove.events.any {|e|e.voice==\djDubAcid}},"London Dubstep did not open its groove with acid");
        320.do {
            frame=session[\nextBar].value;
            frame.decks.do {|deck|if(deck.notNil){palettes.add(deck.palette.id)}};
        };
        // Night Bus (palette 4, the groovebox song) joined the rotation on 2026-12-13; it never opens a set.
        assert.value(palettes==Set[0,1,3,4],
            "London Dubstep rotation should include Acid Relay and Night Bus and exclude the swung audition");
        relay=~makeDJEngine.value(140207,140,(channel:\dubstep,palette:4,hold:true));
        // A pinned palette skips the drums-only intro (variety-check covers the intro).
        reese=false;
        16.do {frame=relay[\nextBar].value;
            reese=reese or:{frame.events.any {|e|e.voice==\grv8Reese}};
            assert.value(frame.events.every {|e|e.voice.asString.beginsWith("grv8")},"Night Bus played a voice from another kit");
            assert.value(frame.events.select {|e|e.lane<3}.every {|e|frame.decks[0].scale.includes((e.midinote-frame.decks[0].key)%12)},"Night Bus left the scale")};
        assert.value(reese,"Night Bus lost its reese bass");
        relay=~makeDJEngine.value(140207,140,(channel:\dubstep,palette:3,hold:true));
        frame=relay[\nextBar].value;
        assert.value(frame.events.select {|e|e.role==\djKick}.collect(_.step)==[0,4,8,12],"Acid Relay lost its straight opening");
        8.do {frame=relay[\nextBar].value};
        assert.value(frame.events.any {|e|e.role==\djSnare and:{e.step==8}},"Acid Relay did not return to half-step");
        frame=~makeDJEngine.value(140207,140,(channel:\dubstep,palette:2))[\nextBar].value;
        assert.value(frame.decks[0].palette.id==2,"The swung audition palette should remain available when pinned");
    }.value;
    ~djRun.value(["rock","731","96","0.1","0.6","0.2","0.3","nogui"]);
    assert.value(captured.seed==731 and:{captured.bpm==96} and:{captured.settings.density==0.6},"Explicit rehearsal options broke");
    "PASS: channel aliases, new seed per launch, fixed new modes, numeric options and clean rejection of older names".postln;
    0.exit;
} {|error|error.reportError;1.exit};
)
