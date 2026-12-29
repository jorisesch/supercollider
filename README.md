# SuperCollider

**[Play in your browser](https://jorisesch.github.io/supercollider/)** · [Run Infinite DJ on desktop](#infinite-dj-on-desktop) · [Build locally](#build-the-browser-app)

The browser groovebox runs SuperCollider’s synthesis engine on your device. Program drums, bass and synths on a 16-step grid or edit the same patterns as live code. Arrange parts into songs, switch kits and save songs and sets locally. The app works offline after the first visit.

## Pick a set

| Set | What you’ll hear |
| --- | --- |
| REMAKES | Eight classical pieces arranged as club tracks. Start with [Vivaldi](https://jorisesch.github.io/supercollider/?song=vivaldi) or [Für Elise](https://jorisesch.github.io/supercollider/?song=fur-elise). |
| [UMBRA](https://jorisesch.github.io/supercollider/?song=umbra) | An endless set of dark melodic techno. |
| AETHER | Two evolving soundscapes. Choose [Reverie](https://jorisesch.github.io/supercollider/?song=reverie) for a dreamy texture or [Sirocco](https://jorisesch.github.io/supercollider/?song=sirocco) for tension. |
| [INFINITY](https://jorisesch.github.io/supercollider/?song=infinity) | An endless mix that changes styles as it plays. |

## Infinite DJ on desktop

Infinite DJ generates and mixes new tracks as it plays. Listen to a recording of [EDM](audio/edm-e-set.m4a), [Pop](audio/dj-pop-preview.m4a), [Rock](audio/rock-blues.m4a) or [Soundscapes](audio/infinite-soundscape.m4a).

Install [SuperCollider](https://supercollider.github.io/downloads) and clone this repository or download and unzip it. On macOS, open Terminal in the repository folder and run:

```sh
./bin/mobius.sh
```

The controls open and the EDM channel starts playing. To start on another channel, add `pop`, `rock`, `dubstep` or `soundscape` to the command. Close the window to fade out and exit.

See the [run guide](infinite/experiments/dj/README.md) for Windows and Linux setup, [controls](infinite/experiments/dj/README.md#use-the-controls) and troubleshooting.

## Build the browser app

Use Node.js 22, the version used by the [Pages workflow](.github/workflows/pages.yml). From the repository folder, run:

```sh
cd web
npm ci
npm test
npm run dev
```

Open [localhost:5173](http://localhost:5173/). To build the production files in `web/dist/`, run `npm run build` from `web/`.

The [browser app](web/) and [SynthDef sources](synthdefs/) are licensed under [AGPL-3.0-or-later](web/LICENSE).

## Explore the repository

- [Composed tracks](infinite/studies/README.md) and [Neon Rush](neon-rush/README.md)
- [Sound effects and patches](patches/README.md), including Quindar tones, rocket launch and sonar
- [SuperCollider music skill](skill/supercollider-music/SKILL.md)
- [Infinite DJ development and rendering notes](infinite/experiments/dj/TECHNICAL.md) and [startup guide](docs/startup.md)
