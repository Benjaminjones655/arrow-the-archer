# Arrow the Archer

[Play locally](http://127.0.0.1:8336/?bare) · [Cubby shell](http://127.0.0.1:8336/) · [Watch the gameplay trailer](art/trailer.webm) · [Handoff notes](HANDOFF.md)

The knights have captured 20 animals. Help Arrow and Fox bring them home for the castle feast. All 20 rooms support solo and pass-and-play co-op. You can take as many shots as you need. Each mode saves its own progress on this device.

## Play

Press **Z** on the title, choose one or two archers with Up or Down, and press **Z** to confirm. Press **Z** again to leave the opening illustration. The stars along the ground show your progress.

| Keyboard | Cubby | Action |
| --- | --- | --- |
| Z | A | Continue, accept a handoff or shoot |
| X | B | Open or close the level map |
| Left / Right | D-pad | Pull harder / ease off |
| Up / Down | D-pad | Raise / lower the bow |
| Enter | Start | Pause or resume |

Use Left and Right to adjust power in the first two rooms. In room three, power stays fixed so you can practice changing the angle. All controls work together from the forest edge onward. A miss leaves a dotted trail. The outlined dots show the start of the flight. They curve with the shot and spread farther apart as you draw harder. With a triple shot, follow the center arrow.

In co-op, each person takes one shot. Pass the device to the archer shown receiving it. Press Z once to accept the turn and again when ready to shoot. Both players must hit the knight in each of the first three rooms. The first hit knocks the shield off. The other archer gets the finishing hit.

## Replay a level

Press **X** while choosing archers, aiming or celebrating at the feast. Move left or right one room, or up or down five rooms, to cross between the two map pages and pick a level, then press **Z** to play or **X** to cancel. Stars mark completed levels and locks mark levels you haven't reached yet.

Replaying an earlier level leaves your campaign save intact. Finish the replay to return automatically, or choose your current level on the map to go back sooner. After the feast, all 20 levels stay available in that mode even when you start a new run.

## Rescue the animals

Look at the animal beside the empty slots. Shoot the gold keys to spell its name from left to right. Each correct letter flies into its slot. An out-of-order key sends the letters back to their original spots. An ordinary miss keeps the letters you already collected.

Listen for the name of each letter you hit, even if it's out of order. When the word is complete, the letters bounce as the game spells it again and says the animal's name, as in “O, W, L, owl.”

The first five rescues are **CAT, DOG, BUG, BAT** and **OWL**. Rooms 6–9 are **FROG, DUCK, BIRD** and **BEAR**. A complete word makes a magic key that opens the cage. The animal joins the archers and stays with them until the room ends.

Rooms 10–11 introduce an extra key with **FOX** and **HEN**. Rooms 12–15 add **FISH, WOLF, HARE** and **LAMB**. Rooms 16–20 feature **SNAIL, MOUSE, HORSE, ROBIN** and **TIGER**. Listen for the animal’s name when you enter these rooms. One or two spare letters can send your keys back. They disappear once you rescue the animal.

Both the rescue and the knights count. You can work on either goal at any time. In co-op both archers build the same word. If a volley touches several keys, only the first one struck counts.

## Music

Press Z to start audio in the browser. [Through the Greenwood](audio/forest.mp3) plays in rooms 1–4. At the rampart in room 5, the music shifts to [Lanterns at the Gate](audio/castle.mp3) for the climb to the throne room. The woodland theme returns for rooms 10–16 and the castle theme for rooms 17–20.

## Special arrows

Shoot the floating badge to upgrade all subsequent shots in that room. Both archers share it, even after a miss or a reload.

| Room | Badge | Effect |
| --- | --- | --- |
| 7 · Courtyard | Winged arrow | Extends your range to reach the distant tower. |
| 8 · Great hall | Hammer | Breaks the orange-cracked stone behind the barrels. Plain gray stone stays solid. |
| 9 · Throne room | Three arrows | Fires a fan of arrows. Land at least two on the roof together to crack it, then do it again to open it. |

The same upgrades return in rooms 13, 19 and 20, respectively. Press B during flight to fast-forward that shot only. This skips the spoken recap if the shot completes the word.

The Big Knight loses his crown before his armor. Press Z at the feast to replay. To switch modes, pause and choose the house.

## Run and test

All game assets are local. From this folder, start a server and use either play link above.

```sh
python3 tools/serve.py
```

Run `node --test` with Node 24 or newer. The tests exercise both campaigns, save migration, every letter with and without available upgrades, spelling mistakes, the original shots once the keys are gone, and all 25 settings against each power-up puzzle. Use [the automated playthrough](http://127.0.0.1:8336/?bare&bot) for a throwaway test. A regular URL with a level shortcut such as `#gate` or `#team` replaces the local save.

The game uses the [Cubby starter](https://github.com/davidguttman/cubby-game-starter). The original [pitch](PITCH.md) and [design notes](DESIGN.md) describe the progression and subsequent playtest changes. The [approved mock](art/reference/level-6-v4.png) guides the style. Prompts and layouts are in `art/recipes`. Run `node tools/ground.mjs` for the screens and `python3 tools/cut.py .` with Pillow, NumPy and SciPy for the sprite atlas. The 1620 × 1080 store cover lives in `art/cover.png`.
