# Listening round 06 — new EDM songs and drum variants

Two offline studies. The live generator does not use any of this until clips are approved.

```sh
mkdir -p audio/listening-round/06-bangers audio/listening-round/06-drums
/Applications/SuperCollider.app/Contents/MacOS/sclang -D infinite/experiments/dj/round-06/render.scd "$PWD/audio/listening-round/06-bangers" bangers
/Applications/SuperCollider.app/Contents/MacOS/sclang -D infinite/experiments/dj/round-06/render.scd "$PWD/audio/listening-round/06-drums" drums
python3 infinite/experiments/dj/package-audition.py audio/listening-round/06-bangers 06-bangers
python3 infinite/experiments/dj/package-audition.py audio/listening-round/06-drums 06-drums
```

Status: both studies rendered on 2026-12-09. The bangers were revised once (`render.scd <dir> bangers-b`: new hooks on a supersaw or saw pluck, an 8-bar groove and an 8-bar groove-free breakdown) and all six revised songs are approved and live; see FEEDBACK.md. All six drum variants are approved too and live on the EDM song styles (`../drum-variants.scd`). `render.scd <dir> groovebox` renders the three groovebox songs of `../melodic-round/groovebox.scd` in the same 06-b arrangement. The render script checks every clip (known voices, notes in the scale, lead range, drums-only intro) before it writes audio.

## 06-bangers: six new EDM and techno songs

The songs are specs in [recipes.scd](recipes.scd), in the same format as the round 04 songs, and play through the unchanged `~djSongStyleBar` grammar with today's drums. Each uses one approved lead (soft keys or clean pluck); the other one answers in the drop.

Every clip has the same 36 bars: drums (4), bass groove (4), hook (8), space (4), the approved 8-bar build, then an 8-bar drop with answers and chord stabs. The drop starts the chord progression again, so it lands on the first chord.

| Clip | Song | Direction |
| --- | --- | --- |
| A | Iron Halo (F) | E Phrygian peak-time techno, 134 BPM; FM bass rumble, dust kick, clean pluck |
| B | Carbon Sunrise (G) | C# minor melodic techno, 124 BPM; Reese bass, soft keys |
| C | Pulse Cathedral (H) | G minor trance, 138 BPM; rolling sub, soft keys |
| D | Chrome Jackal (I) | C Dorian acid techno, 132 BPM; syncopated acid line, dry electro kick, clean pluck |
| E | Midnight Voltage (J) | F minor electro house, 128 BPM; 3-3-2 pulse bass, kick pickup every fourth bar, clean pluck |
| F | Glass Engine (K) | B minor driving progressive, 130 BPM; classic sub, tight house kick, soft keys |

The letter in brackets is the song's style ID, continuing after the five round 04 styles (A to E). All six leads stay between E4 and Eb5, so a style can move to any generated key and mode without leaving the lead register.

## 06-drums: drum variants on Violet Afterburn (soft keys)

The approved one-minute arrangement, bar for bar; only the drums change. The variants are in [drums.scd](drums.scd): `~djDrumVariantBar` rewrites the hats, percussion and kick pickups of a groove bar. Kick, clap, bass, chords and melody stay as they are (the render fails if they differ), and so do breakdowns, fills, the build's snare roll, risers and impacts.

| Clip | Variant | What changes |
| --- | --- | --- |
| A | Classic | Reference: today's kit, identical to the approved arrangement. |
| B | Open hats | Long open hats on the offbeats, quiet closed ticks between them. |
| C | Rolling sixteenths | Hats on every sixteenth, accented on the offbeat. |
| D | Warehouse | A 3-3-2 rim pattern in every bar, clap only on beat 4, shaker in the second half of each eight-bar phrase. |
| E | Skipping kick | A soft extra kick before beat 3 (second bar) or before the next bar (fourth bar), and a longer last hat. |
| F | Tribal toms | A two-bar tom conversation on the chord's root and fifth, shaker in the second half of each phrase. |

Variants B to F come in after the first two intro bars, so the opening is still the plain kit.

## Going live after approval

- Songs: move the approved specs into `melodic-round/recipes.scd`, add `djFMBass`, `djBass` and `djElectroKick` to the names in `song-styles.scd`, and update the style count in `song-styles-check.scd`.
- Drums: load `drums.scd` from `engine.scd`, pick one approved variant per song in `~djSongStyleLiveBar`, and register the file in `scripts/build_site.py` (`DJ_SOURCES`) and the `recall.scd` fingerprint list.
