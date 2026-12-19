# Infinite DJ in the browser

Choose **EDM**, **Pop**, **Soundscape**, **Rock** or **London Dubstep**, then press **Play**. **Next** starts a transition to another song or a fresh soundscape. **Energy** shapes the arrangement. Use your device’s volume controls to set the listening level.

Play requests audio access immediately. The synth reuses this audio context after the language and audio engines finish loading. If the browser asks for another tap, press **Enable audio**. If playback was interrupted while the page was in the background, press **Resume audio**. The status line identifies startup failures. **Retry** tries a failed download again in place or restarts the player if the audio engine failed.

Pop uses the strong compression setting selected in the listening comparison, with one shared gain envelope for the stereo mix.

After a deployment, an older tab reloads once if the page, player and music bundle have different versions. It keeps the selected channel and Energy setting. A set that is already playing continues with the music sources it loaded. The WebAssembly runtime has its own version, so music updates can reuse the cached runtime.

The audio engine holds only the selected channel's instruments: Rock's guitars, the shared DJ instruments for EDM, Pop and London Dubstep, or the Soundscape voices. Pressing Play or changing between those groups frees the previous channel's instruments after its fade and uploads the new ones, one at a time, so the fixed audio runtime can finish compiling each definition before receiving the next. A fatal worker error stops startup or displays a restart prompt during playback.

During startup, the browser forwards at most one status reply per poll and pauses status replies while login and server tree setup finish. This prevents queued replies during slow or paused audio startup from triggering repeated logins and duplicate server setup. Normal status updates resume after the server boots.

EDM and Pop choose a fresh first song, key and mode each time. Both open with eight bars of drums before the full song enters, then continue with randomly generated tracks. EDM and Pop also rotate five song styles approved in listening round 04, each played in a generated key, progression and form. Each of those songs also takes one of four arrangements approved in round 05: the classic form, a bigger build with a riser, roll and impact, a teased hook that pays off after the build, or a melody-only breakdown into a double drop. Every later EDM and Pop song, and every Rock and London Dubstep song, starts with four rhythm-only bars before its pitched parts enter. London Dubstep also chooses its first song randomly and rotates among dry half-step, sparse rim-and-sub, and a straight kick pattern that drops back into half-step. Each set starts with a fresh seed. The browser runs the same SuperCollider sources as the desktop app using WebAssembly. [Runtime source and licenses](runtime/SOURCE.txt).

EDM and Pop share the approved strong compressor: stereo-linked 4:1 compression with a 4 ms attack and 180 ms release, followed by makeup gain and the output safety limiter.

## MIDI export (hidden preview)

Add `?midi` to the page URL to show **Download MIDI** under Energy. It saves the song shown in the status line as a Standard MIDI File. The player replays the set's logged bars, including Energy changes and Next presses, in a private copy of the engine. It then finishes the song at the current Energy setting, so the file matches what was heard and how the song would continue. The button stays hidden by default until MIDI export is offered publicly.

## Preview locally

Run these commands from the repository root.

```sh
python3 scripts/build_site.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/_site/` and press **Play**. The page may reload once while its service worker enables cross-origin isolation for WebAssembly audio. Use a current browser on HTTPS or localhost. Press Ctrl+C to stop the preview server.

## Publish

In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. The Pages workflow packages the player, background artwork, SuperCollider sources and pinned WebAssembly runtime. It publishes automatically when the player or music sources change on `main`. The workflow injects the repository URL for the footer links.

For terminal launch commands, see the [desktop guide](../infinite/README.md).
