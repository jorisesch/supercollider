# SuperCollider

**[Play in your browser](https://jorisesch.github.io/supercollider/)** · [Build locally](#build-the-browser-app)

The browser groovebox runs SuperCollider’s synthesis engine on your device. Program drums, bass and synths on a 16-step grid or edit the same patterns as live code. Arrange parts into songs, switch kits and save songs and sets locally. The app works offline after the first visit.

## Pick a set

| Set | What you’ll hear |
| --- | --- |
| REMAKES | Eight classical pieces arranged as club tracks. Start with [Vivaldi](https://jorisesch.github.io/supercollider/?song=vivaldi) or [Für Elise](https://jorisesch.github.io/supercollider/?song=fur-elise). |
| [UMBRA](https://jorisesch.github.io/supercollider/?song=umbra) | An endless set of dark melodic techno. |
| AETHER | Two evolving soundscapes. Choose [Reverie](https://jorisesch.github.io/supercollider/?song=reverie) for a dreamy texture or [Sirocco](https://jorisesch.github.io/supercollider/?song=sirocco) for tension. |
| [INFINITY](https://jorisesch.github.io/supercollider/?song=infinity) | An endless mix that changes styles as it plays. |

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

- [Sound effects and patches](patches/README.md), including Quindar tones, rocket launch and sonar
- [SuperCollider music skill](skill/supercollider-music/SKILL.md)
