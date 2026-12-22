# Arrow the Archer · 0.1.0

**Local handoff for independent testing and publication.** No repository was created, nothing was pushed or deployed, and no release snapshot was prepared. There is no `releases/` directory. The planned host and repository in [hosting.toml](hosting.toml) are configuration only.

## Run locally

From the folder containing this file, run the following with Python 3.

```sh
python3 tools/serve.py
```

Open [the Cubby browser shell](http://127.0.0.1:8336/) or [the game alone](http://127.0.0.1:8336/?bare). If 8336 is busy, use `python3 tools/serve.py 8348` and change the port in the URL. Opening the HTML as a local file can block JavaScript modules. The handheld entry is `play.html`. All assets ship locally.

Press Z (A) to start. Choose solo or co-op with Up or Down and confirm with Z. Press Z again to leave the story. Left increases power, Right decreases it, Up and Down change the angle, and Z shoots. In co-op, press Z to accept a handoff before aiming. X (B) opens the level map while choosing archers, aiming or celebrating at the feast. Select with the D-pad and press Z to replay or X to cancel. Enter (Start) pauses. See [README.md](README.md) for room-specific controls.

Save data stays local and is separate for each mode and browser origin. Replays leave the campaign checkpoint intact. Use a fresh browser profile for a clean run. The public level shortcuts in `src/passwords.js` are Cubby test fixtures for selecting levels. Using a level shortcut in a normal preview replaces that profile's save.

## Verification

| Check | Result |
| --- | --- |
| Setup and identity | Ran `node tools/setup.mjs`. Both version values and the rendered title show 0.1.0. Save format 6 is independent of the product version. |
| Starter integrity | Compared the full kit with the starting copy and ran the drift tests. No differences. No starter game files matched the game art, music or source by hash. |
| Automated tests | `node --test` on Node 26.4.0 passed all 169 tests with no skips. Coverage includes save migration, level replay, out-of-order resets, speech timing, shields and upgrades. |
| Solo and co-op | Two complete runs per mode in real headless Google Chrome using keyboard events. Each began on the title and ended at the feast. The recorded runs took 59 solo shots and 62 team shots. Both players' turns were automated. |
| Offline | Each browser context went offline after initial images, scripts and audio loaded and before the first shot. Both campaigns finished with no subsequent requests, page errors, failed loads or missing sounds. All four music cues and all nine words were logged. The repeat run verified the complete sequence of letter and word cues. |
| Other entry points | In separate offline Chrome sessions, both the shell and `play.html` reached level 1 and collected C. Full campaigns used the bare browser canvas with audio capture. |
| Store assets | [Cover](art/cover.png) is a 1620 × 1080 PNG. [Trailer](art/trailer.webm) is 38.3 seconds, 720 × 480, 30 fps VP9 with stereo Opus. Decoded the entire file, listened to the mix and checked the last frame for the title and version. |
| File inventory | The kit's read-only payload listing reported 80 files and 12,877,906 bytes, including all 24 speech clips and four music tracks. No snapshot was written. |
| Privacy | Reviewed source, prompts and media metadata. Found no private credentials, personal photos, or personal contact information. The requested hosting coordinates and public source references remain. |

To repeat the offline campaigns, start the server above. With Google Chrome installed and Playwright available on Node's module path, run `node tools/check-offline.cjs` in another terminal. It uses isolated profiles, sends keyboard events following `tests/player.js`, and fails on unexpected requests, missing audio, incorrect spoken sequences or an incomplete rescue. Pass a custom port as the first argument if needed. Ordinary play and `node --test` do not require Playwright.

## Known issues and untested areas

- Simultaneous cold starts dropped requests on the default Python 3.12 development server. Use the included preview server, which has a larger request queue. The final simultaneous loads passed.
- Offline play requires the initial load to finish. A cold offline browser reload is outside this test. The web preview has no service worker.
- No physical Cubby, handheld speaker, hardware gamepad, device sleep cycle, real two-person pass-and-play or first-time child usability test was available. Check frame rate, memory, speech clarity, readability, the older screen crop and whether new players recognize breakable targets. The cover lettering is close to the top, so also check the store's back-button overlay.
- Hosted URLs, store installation, release packaging and publishing were intentionally left to the next agent. No blocking gameplay defect is known from the tested paths.

## Changes from the [pitch](PITCH.md)

- The knights hold an animal in each room. Rescuing it **and** clearing the knights are required. Spell CAT, DOG, BUG, BAT, OWL, FROG, DUCK, BIRD and BEAR in sequence across the campaign. A wrong letter resets just the word. Each letter is spoken on contact and the completed word is spelled aloud and named again.
- The title leads to an archer selector and story. B now opens a replay map. The original wordless HUD gained letter tiles, numbered levels, a labeled power bar and an angle in degrees. The aim dots follow the curve and spread with power.
- Rooms 1–2 teach power, room 3 isolates angle and later rooms combine both. Room 5 has five clear opening shots for O. One tested route uses 70° at 3/5 power, 55° at full power, then 40° at 3/5.
- Rooms 7–9 require a range boost, a wall breaker and a triple shot respectively. Cracked orange masonry can be broken. A volley counts only its first key and needs two roof impacts together to damage the roof. The pitch's original shot table and minimum counts predate the keys, new geometry and upgrades.
- Knights have visible bodies and oversized visors. On a miss, the struck archer looks sad and holds their head. Solo alternates rock reactions between Arrow and Fox. The castle theme is a darker variation, and many comic effects use short pitched sounds.

## Asset origins and rights

- **Starter and sound effects.** The [Cubby starter](https://github.com/davidguttman/cubby-game-starter) includes the [MIT license](LICENSE). Retain the copyright and permission notice when distributing copies or substantial portions. The Cubby shell assets retain their [provenance](kit/shell/assets/provenance.json). Game-specific cues in `src/sounds.js` use Cubby's synthesized instruments. No separate effects library is required.
- **Art.** OpenAI image generation produced the original mockups, cover, characters, scenes and interface sheets for this project. See `art/reference/`, `art/src/`, `art/recipes/` and `tools/cut.py`. Under the applicable [OpenAI terms](https://openai.com/policies/terms-of-use/), the user owns output as between the user and OpenAI to the extent allowed by law. The terms allow similar output for other users. No stock art or personal photos were used.
- **Music.** Four original compositions were written for this game. `tools/score/themes.py` contains the two area scores and `tools/score/bookends.py` contains the title and feast scores. They were rendered with the [macOS default instrument bank](https://developer.apple.com/documentation/avfaudio/avmidiplayer/init%28data%3Asoundbankurl%3A%29) via AVFoundation and encoded as MP3s. Only the finished music is included. No third-party song, sound bank or isolated instrument samples are bundled. The system instruments remain subject to [Apple's software terms](https://www.apple.com/legal/sla/). No separate license for the bank is granted here.
- **Narration.** The 15 letter names and nine words are offline WAV renders made with [Piper LJ Speech High](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/high/MODEL_CARD). Its [source dataset](https://keithito.com/LJ-Speech-Dataset/) is public domain in the US and requires no attribution. The model and Piper software are external production tools and are absent from the handoff. The finished clips were trimmed and leveled locally.
- **Trailer.** The footage is from the final Chrome playthroughs, captured with the kit recorder. The edit uses the game's own mix and title music. FFmpeg cut the real-time clips and enlarged them 2× with nearest-neighbor scaling. No external footage or music was added.

The root MIT notice covers software and associated documentation. The project contains no separate public asset license for the original artwork, recordings or trailer. Keep these with the game and confirm any standalone relicensing with the rights holder.
