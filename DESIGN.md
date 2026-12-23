# Arrow the Archer
Store ID `arrow-the-archer`. See PITCH.md for the original nine-room plan.

“Change one thing, see what happens, try again.” From Worms we keep arcing shots, breakable cover and funny turns. The player never walks, races a clock or loses health.

The approved Game Boy Advance style reference is [mock 4](art/reference/level-6-v4.png). Fixed side view, 360×240 rendered at 2× on the new Buddy. Scenery continues past the central x 20–340 range from kit/canvas.js. Older screens crop those edges. Heroes are roughly 48 pixels tall beside an 80-pixel gate.

| Button | Worms mechanic | Here |
|---|---|---|
| Up/down | aim | tilt one step |
| Left/right | movement | draw/ease one step |
| A | charged shot | fire immediately |
| B | weapon choice | open or close the level map |
| Start | pause | kit pause |

Up to seven outlined dots follow the start of the arrow’s arc. They spread apart as power increases and stop before impact. The guide, flying arrow and trail share the same bow release and flight curve. For a volley the guide follows the center arrow. The upper left now has two labeled rows. Power shows a green bar that fills in five steps. Angle shows the launch angle in degrees. These labels and the degree value are exceptions to the original wordless interface.

## Campaign decisions

A opens the player selector. A second press confirms and a fresh game starts with an illustrated story. The stars show the current room and the completed route. Players can adjust power in the first two rooms and angle in the third. Each spelling puzzle needs at least three distinct shots, so power is available from the start. The stand-alone castle gate prototype is now the sixth room. The starter handles pause, title input and saves.

In solo, the archer hit by the rock alternates between Arrow and Fox on consecutive misses. In co-op, the rock bounces off the shooter's cap. The recipient flinches and holds their head, and the shot returns to aiming or the handoff within two seconds. A knight's collision box expands by six pixels on each side after three misses until the next successful shot.

The incoming archer inherits the angle, power and trail. Every handoff waits for A, including the handoff to start a new room. The shield in rooms 1–3 remembers which teammate knocked it off. After a miss, that same teammate cannot also take the finishing shot. A shield appears in front of the knight on their turn.

Each save slot keeps the room and the last shot's inputs and obstacles. Replaying its deterministic collision restores progress, including the partial word, rescued animal, shield, crown, fractures and shared arrow upgrade. Saves before version 4 reconstruct the previous shot without keys, then start the room’s spelling challenge. Version 4 saves replay one shot against the former key and triple-shot badge positions. The last shot in a room commits the next room immediately. Old unfinished gate saves reappear when the corresponding mode reaches room 6.

Version 5 saves reconstruct the last shot in room 5 with the old OWL positions. In the current layout, five opening shots can hit O before W. One route uses 70° at three bars for O, 55° at full draw for W and 40° at three bars for L.

Format 7 continues completed format 6 saves at room 10. A restarted run retains its original nine replay choices. Press B during flight to fast-forward that shot only. This skips the spoken recap if the shot completes the word.

B opens the level map from the archer selector, aiming or the feast. A confirms the highlighted room. Each mode unlocks rooms independently. Replays use a temporary room and return to the saved campaign on completion. After the feast, starting a fresh run keeps all rooms unlocked in that mode.

## Spelling rescues

The animal portrait and empty slots form the prompt. Each key has a 32-pixel head with a 15-pixel capital letter. The centers are at least 47 pixels apart. In room 3, B and U sit at different heights in front of the wall and G is on the far side. Rooms 10–11 introduce an extra key with **FOX** and **HEN**. Rooms 12–15 add **FISH, WOLF, HARE** and **LAMB**. Rooms 16–20 feature **SNAIL, MOUSE, HORSE, ROBIN** and **TIGER**. Listen for the animal’s name when you enter these rooms. One or two spare letters can send your keys back. They disappear once you rescue the animal. Every word uses distinct letters. The order of entries in the level’s key array is the spelling order, followed by any spare letters. A collected prefix removes those keys from the arrow path.

A correct key travels to the next slot. An out-of-order key bounces off that slot and all collected letters fly back. A reset leaves the knight and obstacle progress intact. A volley counts the earliest key contact once, so a side arrow cannot erase a letter from the same volley. Regular misses preserve the word. When the last knight has left there is no rock throw.

The last letter creates a heart key. The key travels to the lock, the door slides up, and the animal jumps to the archers. The next level begins only when both the name and the knight challenge are complete. Rescued animals return at the feast.

## Castle puzzles

Letter keys can intercept shots. The original target routes below are available after the animal is free.

Shoot each badge to change every remaining arrow in that room. A badge flies to the upper right when collected. A miss never consumes the upgrade. The first hit on each two-hit defense leaves cracks.

* Courtyard. The tower and knight moved to the far right to put them beyond normal reach, including the six-pixel help. Extra range adds 5, 10, 15, 35 or 70 to R, according to the draw. The middle knight accepts 5,5 before collection and 4,3 or 5,4 after it.
* Great hall. The barrel stack takes two hits. A hammer arrow then breaks the orange-cracked pillar behind it. Unmarked gray stone always deflects the shot.
* Throne room. Two side arrows fly at four degrees either side of the center arrow. Each follows its own path and stops at the first obstacle. The roof needs two volleys with at least two arrows hitting it in each volley. A single volley can only remove one layer from a target, so the Big Knight needs a separate crown hit and armor hit.

## Sound

The 20 letter names and 20 animal names in `audio/speech/` are local English WAV clips made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) using af_heart. The first key struck in a shot speaks even on a spelling mistake. Completing the word triggers a second reading of the letters followed by the animal name. The tile animation and voice cues share the timing in `src/reading.js`, including extra time for W.

The two original area themes share a rising call in 6/8. Through the Greenwood uses flute, fiddle and plucked strings in C major for rooms 1–4 and 10–16. Lanterns at the Gate answers in A minor with low reeds and marching drums for rooms 5–9 and 17–20. The themes last 70 and 80 seconds, respectively. The kit crossfades them at the rampart. The title and feast retain their own music.

Both themes are local mono MP3s. To rebuild them on macOS with the Swift compiler, NumPy, SciPy and lameenc installed, run `python3 tools/score/themes.py`. The score uses sampled instruments and trims the loop points to whole measures. The shipped game needs only the audio files.
