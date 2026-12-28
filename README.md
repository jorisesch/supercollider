# SuperCollider

> **[Play it in your browser](https://jorisesch.github.io/supercollider/)**
>
> A groovebox that runs the SuperCollider synthesis engine in the browser. Everything you hear is synthesized on your device, and it works offline after the first visit.

It comes with eight classical pieces remade as club tracks, two songs that play forever and two endless soundscapes:

- **REMAKES**: GROUND BASS, FÜR ELISE, ACID KING, WELL TEMPERED, VIVALDI, BACH, WAGNER, TCHAIKOVSKY
- **UMBRA** and **INFINITY**: written afresh every time they play
- **AETHER**: the soundscapes REVERIE and SIROCCO

Open a song with a link such as [VIVALDI](https://jorisesch.github.io/supercollider/?song=vivaldi). Change every sound with a kit, edit the 16-step grid or the live code, and save your own songs and sets on your device. The [manual](https://jorisesch.github.io/supercollider/manual/) shows how.

## Build the browser app

```sh
cd web
npm ci
npm test
npm run dev      # http://localhost:5173
npm run build    # web/dist, published by .github/workflows/pages.yml
```

The app is in `web/` and its SynthDef sources in `synthdefs/`. Both are under the [AGPL-3.0-or-later](web/LICENSE).

# Infinite DJ (desktop)

An endless set for the SuperCollider desktop app that creates and mixes new tracks as it goes. The recordings in `audio/` give an idea: [EDM](audio/edm-e-set.m4a), [Pop](audio/dj-pop-preview.m4a), [Rock](audio/rock-blues.m4a), [Soundscapes](audio/infinite-soundscape.m4a).

## Run it

1. Install **[SuperCollider](https://supercollider.github.io/downloads)**. It is free.
2. On this repository's GitHub page, choose **Code → Download ZIP**, then unzip it.
3. Open **Terminal**, type `cd ` (with a space), drag the unzipped folder into Terminal, and press Return.

On macOS, paste this command and press Return:

```sh
/Applications/SuperCollider.app/Contents/MacOS/sclang -D infinite/infinite-edm.scd
```

You can also run `./bin/mobius.sh` from the repository folder. Add `pop`, `soundscape`, `rock` or `dubstep` to start in that channel.

The control window opens and music starts. No sample packs, SuperDirt setup or manual server start are needed.

For Windows/Linux instructions, other channels and help starting, follow the **[Infinite DJ run guide](infinite/experiments/dj/README.md)**.

## Make it your own

Move **Chaos**, **Density**, **Mutation** or **Tension** to change the music. Try **Fill**, request the **Next** track, or switch channels from the DJ window. Changes may take a few seconds to enter with the music.

Each launch starts a freshly seeded set. **Auto / varied songs** changes scales between songs, with rarer modes available at higher **Tension**. Choose a named mode to keep one scale, then press **Apply mode**. The **👍 / 👎** buttons under each deck save your ratings for later training.

To use an effect, select it and press **Start FX**. Press **Stop FX** to release it.

**Close the window to fade out and exit.** The STOP / START button pauses and continues the set; Ctrl+C in its Terminal stops it immediately.

![Infinite DJ playing with active stereo spectrum displays](docs/images/infinite-dj-controls.png)

For **infinitely evolving soundscapes**, use the [separate Soundscape launcher](infinite/experiments/dj/README.md#soundscapes).

## More to explore

- [Composed tracks](infinite/studies/README.md)
- [Sound effects and patches](patches/README.md), including Quindar tones, rocket launch and sonar
- [Neon Rush](neon-rush/README.md), a short dance track
- [SuperCollider music skill](skill/supercollider-music/SKILL.md), for creating more music and sounds

Technical details and rendering commands live in the [development notes](infinite/experiments/dj/TECHNICAL.md). Custom startup behavior is explained in the [startup guide](docs/startup.md).
