// Drum variants for the EDM song styles, from listening round 06 (all six approved on
// 2026-12-09: "Keep all 6 drum variants!"). Pure events; no playback.
// A variant rewrites the hats, percussion and kick pickups of a song-style groove bar
// (the events of ~djSongStyleBar). Kick, clap and bass stay where they are, and bars
// without the groove (breakdowns, the second half of a big build), fills, rolls, risers
// and impacts are left alone. Each live EDM song style takes one variant for its whole length.
(
~djDrumVariants=[
    (id:\classic,name:"Classic",detail:"today's kit: four on the floor, clap on 2 and 4, short offbeat hats"),
    (id:\open,name:"Open hats",detail:"long open hats on the offbeats, quiet closed ticks between them"),
    (id:\rolling,name:"Rolling sixteenths",detail:"hats on every sixteenth, accented on the offbeat"),
    (id:\warehouse,name:"Warehouse",detail:"3-3-2 rim pattern, clap only on beat 4, shaker in the second half of the phrase"),
    (id:\skip,name:"Skipping kick",detail:"a soft extra kick before beat 3 or before the next bar, longer last hat"),
    (id:\tribal,name:"Tribal toms",detail:"a two-bar tom conversation on the chord's root and fifth, shaker in the second half")
];
// ctx: the context given to ~djSongStyleBar (section, local, partBar, degree, scale, tonic).
~djDrumVariantBar={|events,variant,spec,ctx|
    var grooving=events.any {|event|event.role==\djHat},out,add,count=0,local=ctx.local;
    var late=(local%8)>=4,settled=ctx.section!=\intro or:{ctx.partBar>=2};
    var accents=[1,0.70,0.88,0.74],pitch,low,fifth,shaker;
    if(~djDrumVariants.any {|item|item.id==variant}.not){Error("Unknown drum variant").throw};
    if(variant==\classic or:{grooving.not}){events}{
        out=events.asArray.as(List);
        add={|role,voice,step,note,span,gain,pan=0|
            out.add((lane:3,role:role,voice:voice,step:step,beat:step*0.25,midinote:note,
                duration:span,amp:gain,tone:0.3,pan:pan,drive:0.24,
                seed:spec.seed+(local*101)+7001+count));
            count=count+1;
        };
        pitch={|degree|ctx.tonic+ctx.scale.wrapAt(degree)+(12*(degree div:7))};
        shaker={
            if(late and:{settled} and:{out.any {|event|event.role==\eShaker}.not}){
                [1,3,5,7,9,11,13,15].do {|step|add.value(\eShaker,\edmEShaker,step,90,0.045,0.010,0.3)};
            };
        };
        switch(variant,
            \open,{
                out=out.reject {|event|event.role==\djHat};
                [2,6,10,14].do {|step,i|add.value(\djHat,\djAnalogHat,step,104,0.40,0.030*accents[i],0.22)};
                if(settled){[3,7,11,15].do {|step|add.value(\djHat,\djAnalogHat,step,104,0.05,0.013,-0.18)}};
            },
            \rolling,{
                out=out.reject {|event|event.role==\djHat};
                16.do {|step|
                    var off=step%4==2;
                    var gain=case {off}{0.036*accents[step div:4]} {step%4==0}{0.009} {step%4==3}{0.019} {true}{0.015};
                    if(off or:{settled}){
                        add.value(\djHat,\djAnalogHat,step,104,if(off){0.10}{0.05},gain,if(step.odd){-0.16}{0.22});
                    };
                };
            },
            \warehouse,{
                out=out.reject {|event|event.role==\djPerc or:{event.role==\djClap and:{event.step==4}}};
                if(settled){
                    [3,6,11,14].do {|step,i|
                        add.value(\djPerc,\djAnalogPerc,step,60,0.06,[0.030,0.022,0.030,0.024][i],-0.22);
                    };
                };
                shaker.value;
            },
            \skip,{
                var extra=[nil,7,nil,15][local%4];
                out=out.collect {|event|
                    if(event.role==\djHat and:{event.step==14}){event.copy.put(\duration,0.32)}{event};
                };
                if(settled and:{extra.notNil} and:{out.any {|event|event.role==\djKick and:{event.step==extra}}.not}){
                    add.value(\djKick,spec.drum,extra,36,0.30,0.27);
                };
            },
            \tribal,{
                out=out.reject {|event|event.role==\djPerc};
                low=pitch.value(ctx.degree);
                while {low>47}{low=low-12};
                low=low+12;
                fifth=pitch.value(ctx.degree+4);
                while {fifth>63}{fifth=fifth-12};
                while {fifth<52}{fifth=fifth+12};
                if(settled){
                    (if(local.even){[6,7,14]}{[3,11,14,15]}).do {|step,i|
                        add.value(\eTom,\edmETom,step,if(i.even){low}{fifth},if(i==0){0.23}{0.13},
                            if(i==0){0.042}{0.028},if(i.even){-0.30}{0.26});
                    };
                };
                shaker.value;
            }
        );
        out.asArray;
    };
};
)
