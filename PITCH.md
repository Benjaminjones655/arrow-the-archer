# Arrow the Archer

A gentle archery game for the Cubby handheld, based on Worms, for one player or two players working together.

## The pitch

Arrow the Archer is a Robin Hood-like hero in a green feathered cap. His best friend, Fox the Archer, is just as good with a bow. Silly little dark knights have wandered out of their castle and into the forest. Tilt the bow, pull it back, and let go. The arrow sails over the hills and bonks a knight. His armor pops off, and he runs home in silly boxer briefs.

The journey starts on green hills, goes through the forest, and climbs through the dark castle to the throne room.

- **Keep from Worms:** arcing shots over lumpy ground, breaking things apart, taking turns, silly reactions.
- **Cut:** turn timers, health, weapon menus, wind, walking, losing.
- **Skill it teaches:** change one thing, see what happens, try again.
- **Why the skill wins:** a miss leaves its trail in the sky, so the next shot can be a little higher or a little stronger. In co-op, your partner's trail helps you.

## Decisions

| Choice | Decision |
|---|---|
| Hero | Arrow the Archer, a Robin Hood-like figure |
| Second archer | Fox the Archer, a cute blue-eyed fox |
| Targets | Little dark knights |
| Place | Green hills and forest, moving up through a dark castle |
| Controls | Up/Down tilts the bow. Left pulls back for more power, Right eases off. A shoots |
| After a miss | A knight throws a rock. It bonks harmlessly off the archer's cap |
| Aim and power | 5 steps of each |
| Levels | 9, each a bit harder |
| Players | One, or two working together |
| Game ID | `arrow-the-archer` (permanent after release) |

## Controls

| Button | What it does | What the child sees |
|---|---|---|
| Up / Down | Tilt the bow one step | The bow tilts. A short dotted line shows its direction |
| Left | Pull back one step: **more** power | The archer leans back, the string stretches, one more small arrow lights up |
| Right | Ease off one step: **less** power | The string relaxes, one small arrow goes dark |
| A | Shoot | The arrow flies and leaves a dotted trail |
| B | Nothing | Soft "nope" sound |
| Start | Pause | Pause menu |

- Aim and power have their own buttons, so there is nothing to lock and no order to remember. The child can change either one until they press A.
- The archer always faces right, so pressing Left matches pulling the string back.
- Levels 1 to 3 introduce the buttons one at a time. Buttons not used yet make the soft "nope" sound.
- At the last step in any direction, the bow gives a small wobble.
- **After a miss,** keep the aim and power, and leave the last trail on screen.

## Obvious defenses

From level 6, some defenses must be shot away. One rule covers all of them:

> **If it has a big red-and-white target painted on it, an arrow can break it. If it is plain gray stone, it can't.**

- Breakable things are bright, wobbly wood. Solid things are dull, still, gray stone. They never look alike.
- When the level opens, the knight behind the defense knocks on it. It wobbles and dust falls off.
- A defense that needs two hits shows big cracks after the first. The second brings it tumbling down.
- When an arrow hits gray stone, it goes "tink" and bounces off, and the stone doesn't move.
- The target marks are there from the start and never change to give hints about aim or power.

## Two archers, one team

The title shows two pictures: Arrow alone, or Arrow and Fox. Up and Down choose, and A starts.

1. **One Cubby, passed back and forth.** Both archers use the same buttons.
2. **One shot each, then pass,** hit or miss.
3. **Both shoot from the same spot.** The one whose turn it is steps up to the bow. The other stands behind and cheers.
4. **The partner starts with the same aim and power,** with the last trail still showing.
5. **Levels 1 to 3 need a hit from each side of the team.** The first hit knocks the knight's shield away, and he hops to a second spot. The next hit bonks him.
6. **Levels 4 to 9 are the same as solo.** There are enough knights and defenses to share.
7. **A shot that finishes off one knight never hits the next one too,** except on level 1. Something has to change, so both children make choices. Things that take two hits can be hit twice with the same shot. (The quiet help in rule 5 below can very rarely bend this on level 6, which is fine.)
8. **Passing is never rushed.** A picture shows the next archer reaching for the Cubby. The game waits until they press A, and that press does nothing else.
9. There is no score for either archer. The team wins together.
10. The next level starts with the other archer.

In solo play, Fox watches from behind and cheers for Arrow.

## Rules that are always true

1. Nobody can lose. There are no lives, timers, scores or arrow limits.
2. One press moves one step. Holding a direction does not race through the steps.
3. The same aim and power always make the same shot, for either archer.
4. The dotted aiming line is always the same short length. It never shows where the arrow will land, and nothing glows when the shot is right.
5. After 3 misses in a row, the knights quietly become easier to hit (6 pixels bigger on every side) until the next hit. The players are never told.
6. If nothing is pressed for 6 seconds, a picture of a button that works on this level bobs beside the bow. It shows the control, never the answer.
7. Knights and defenses that are gone stay gone until the level is finished.
8. No words during play. The title's lettering and version number are the only text.
9. Nobody is hurt. Rocks bounce, armor pops off, and knights run away giggling.
10. The castle is dark but never scary: warm torches, round shapes, sleepy bats.
11. A miss gets back to aiming, or to the passing picture, within 2 seconds.

## The nine levels

Aim runs from 1 (nearly flat) to 5 (nearly straight up). Power runs from 1 to 5. "Fewest hits" is the solo count.

| # | Place | Knights | Protection | New thing | Fewest hits |
|---|---|---|---|---|---|
| 1 | Green hills | 1 | None | Press A | 1 |
| 2 | Forest clearing | 1 | Far away | Left and Right | 1 |
| 3 | Old forest wall | 1 | Stone wall to shoot over | Up and Down | 1 |
| 4 | Forest edge | 2 | One hides behind a low wall | Two knights, all the controls | 2 |
| 5 | Castle wall | 2 | One stands up on the wall | Hit something high | 2 |
| 6 | Castle gate | 2 | **Wooden gate, 1 hit** | Break a defense | 3 |
| 7 | Courtyard | 3 | One between stone walls, one on a tower | Drop in from above | 3 |
| 8 | Great hall | 3 | One on a balcony, one below it behind a **barrel stack, 2 hits** | A defense that takes two hits | 5 |
| 9 | Throne room | 2, and the Big Knight | Stone wall in front and a **wooden roof, 2 hits**, over the Big Knight | Break in from above | 6 |

The Big Knight takes two hits: his crown pops off, then his armor. At the end, all the knights come back in their boxer briefs and everyone has a feast. Then the game can be replayed.

### Shots that work

Written as aim, power. For the build tool and testers only; never shown in the game.

| # | Target | Shots |
|---|---|---|
| 1 | Knight, and his co-op second spot | 3,3 |
| 2 | Knight | 3,4 / 3,5 |
| 2 | Co-op second spot | 3,2 / 3,3 |
| 3 | Knight | 4,4 |
| 3 | Co-op second spot | 5,4 |
| 4 | Far knight | 2,5 / 3,4 / 4,4 / 4,5 |
| 5 | High knight | 3,4 / 3,5 / 4,4 / 4,5 |
| 6 | Knight behind the gate, once it's broken | 2,4 / 2,5 / 3,4 |
| 7 | Knight between the walls | 4,3 / 5,4 / 5,5 |
| 7 | Knight on the tower | 3,5 / 4,5 |
| 8 | Knight on the balcony | 3,5 / 4,4 / 4,5 / 5,5 |
| 8 | Knight behind the barrels, once they're gone | 2,4 / 2,5 |
| 9 | Knight on the tower | 3,5 / 4,5 |
| 9 | Wooden roof | 3,4 / 3,5 / 4,4 / 5,5 |
| 9 | Big Knight, once the roof is gone | 3,4 / 4,4 / 5,5 |

The near knight on levels 4 to 9 can be hit with at least ten different shots, so everyone gets an early success.

## Art direction

**Overall look:** chunky 16-bit pixel art, like a Game Boy Advance game. Bright, round, friendly and funny, with clean dark outlines and simple shapes that read well on a small screen.

### Characters

| Character | Look |
|---|---|
| **Arrow the Archer** | A cheerful young archer with a Robin Hood-like look. Pointed green felt cap with a **red feather**. Short dirty blond hair peeking out from under the cap. Green tunic, brown belt and boots |
| **Fox the Archer** | A cute, round-faced orange fox with big **blue eyes**, a cream muzzle and a fluffy white-tipped tail. Same style of cap and tunic, but in **blue with a yellow feather** |
| **Dark knights** | Very silly. Slightly oversized helmets that wobble, big friendly eyes peeking out, round bodies and stubby legs. Charcoal and purple armor |
| **Knights without armor** | Still wearing the helmet, plus silly boxer briefs: hearts, stripes, polka dots or ducks. Embarrassed and giggling, never hurt |
| **Big Knight** | The same, but rounder, with an even bigger helmet and a tiny crown. His boxer briefs have little crowns on them |

Arrow and Fox are the same height and use the same poses. Their ears, tail, hair, cap color and feather make them easy to tell apart.

### Places

| Levels | Colors and mood |
|---|---|
| 1 to 2 | Sunny, bright green hills, blue sky, puffy clouds. Level 2 has the first trees around its edges |
| 3 to 4 | Forest. Slightly darker, richer greens with golden sunbeams. Cozy, not scary |
| 5 to 6 | Outside the castle at dusk. Purple sky and castle, with the first warm torches |
| 7 to 9 | Inside the castle. Deep purples with warm orange torchlight. The throne room is the grandest and glows the most |

Knights, arrows, trails and defenses must stand out clearly from every background, especially in the castle. Give the dark knights a light edge there. Purple is for backgrounds only: solid walls in the way of an arrow stay plain gray, and breakable things stay bright wood with a red-and-white target.

### Avoid

- Realistic weapons. Arrows have soft, round tips, and bows look like toys. Knights carry no swords, only shields and rocks.
- Scary faces, skulls, blood, or anyone looking hurt.
- Clutter behind the arrow's path. Keep the sky or wall between the archer and the knights plain, and put details around the edges.
- Copying any film or cartoon Robin Hood. These are original characters. Take extra care with Fox: no green outfit, and no resemblance to Disney's fox.
- Words or letters in any picture except the title and store cover.

### Style description for every image prompt

> Chunky 16-bit pixel art for a young children's game, Game Boy Advance style. Bright, round, friendly and funny. Clean dark outlines, simple readable shapes, limited color palette, large characters, plain uncluttered background behind the action. No text, no realistic weapons, nothing scary.

For the title and store cover, replace "No text" with the exact title: "Arrow the Archer".

### Cubby rules that matter most

- Every picture comes from an image model. No emoji, placeholder boxes or shapes drawn in code.
- The mock sets the style only. Never crop it or use it as a game picture.
- Paint each background from a flat block sketch of the level, so walls and ground land exactly where the numbers below put them.
- Make characters separately, with all of one character's poses at the same scale, on a plain background color that appears nowhere in the character.
- Shrink pictures by whole numbers so the pixels stay crisp.
- Look at every picture at real game size before using it.

The full process is in the [Cubby game starter](https://github.com/davidguttman/cubby-game-starter) and the [game author guide](https://play.cubbyarcade.com/docs/game-authoring.md).

## Numbers for the builder

The shots above were simulated with these numbers, treating the arrow as a single point. If any number changes, check the levels again.

- Canvas 360 x 240. Everything important stays between x 20 and x 340; the sides are scenery.
- The arrow starts at (56, 166), whatever the aim or pull. Ground level is y 196. Gravity is 280 pixels per second squared.
- Aim angles in degrees: 10, 25, 40, 55, 70.
- Power as distance `R`: 70, 120, 170, 220, 270. Launch speed is `sqrt(280 * R)`.
- An arrow stops at the first thing it touches. The help in rule 5 makes only the knights bigger, not the defenses.
- Boxes are `[left, top, width, height]`. `solid` is gray stone, `guards` can be broken, and `second` is the co-op second spot. `hits` is 1 unless given. `start` is `[aim, power]`.

```js
export const LEVELS = [
  { id: 'hills', change: 'none', start: [3, 3], knights: [{ box: [190, 156, 40, 40] }], second: [190, 156, 40, 40] },
  { id: 'clearing', change: 'power', start: [3, 1], knights: [{ box: [270, 156, 40, 40] }], second: [190, 156, 40, 40] },
  { id: 'wall', change: 'aim', start: [2, 4], knights: [{ box: [226, 156, 40, 40] }], second: [176, 156, 40, 40], solid: [[146, 110, 18, 86]] },
  { id: 'edge', change: 'both', start: [2, 1], knights: [{ box: [150, 156, 36, 40] }, { box: [270, 156, 36, 40] }], solid: [[214, 156, 22, 40]] },
  { id: 'rampart', change: 'both', start: [2, 1], knights: [{ box: [150, 156, 36, 40] }, { box: [220, 96, 36, 40] }], solid: [[210, 136, 90, 60]] },
  { id: 'gate', change: 'both', start: [1, 1], knights: [{ box: [140, 156, 36, 40] }, { box: [262, 156, 36, 40] }], solid: [[196, 56, 28, 60]], guards: [{ box: [200, 116, 20, 80], hits: 1 }] },
  { id: 'courtyard', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [192, 156, 36, 40] }, { box: [240, 96, 36, 40] }], solid: [[168, 132, 16, 64], [236, 136, 46, 60]] },
  { id: 'hall', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [206, 84, 36, 40] }, { box: [270, 156, 36, 40] }], solid: [[196, 124, 120, 10]], guards: [{ box: [206, 134, 22, 62], hits: 2 }] },
  { id: 'throne', change: 'both', start: [5, 1], knights: [{ box: [130, 156, 36, 40] }, { box: [262, 92, 36, 40] }, { box: [206, 148, 44, 48], hits: 2 }], solid: [[180, 126, 16, 70], [256, 132, 54, 64]], guards: [{ box: [190, 112, 64, 12], hits: 2 }] }
]
```

## Pictures to make

Follow the art direction above. Make one mock of level 6 with both archers first, approve it, and use it as the style reference for everything else.

- **Full screens, 360 x 240:** title, nine level backgrounds, feast. Paint breakable defenses separately, never into a background.
- **Arrow and Fox, about 48 pixels tall, same poses each:** idle, every aim with every pull (or a body with separate bow arms), shoot, dance, cheer, rock bouncing off cap, reaching for the Cubby.
- **Dark knight, about 36 pixels wide:** idle with shield, idle without, shield knocked away, hop, giggle, throw, knock on a defense, armor popping off, running in silly boxer briefs.
- **Big Knight, about 44 pixels wide:** the same, plus crown popping off.
- **Defenses with a red-and-white target:** wooden gate (whole, broken), barrel stack and wooden roof (whole, cracked, broken).
- **Gray stone:** low wall, tall wall, tower, gate arch, balcony.
- **Pieces:** arrow, trail dot, rock, five power arrows (lit and dark), shield, dust.
- **Buttons and menus:** Up/Down, Left/Right, A, one archer, two archers, passing the Cubby, a play sign, a little house sign.
- **Store cover, 1620 x 1080,** with the title inside the middle two thirds.

## Music and sounds to make

Save music as looping MP3 files. Keep effects short and soft, in the same key as the music.

| File | Feel |
|---|---|
| `title.mp3` | Merry forest adventure with lute and flute, 30 to 60 seconds |
| `forest.mp3` | Levels 1 to 4. Calm and bouncy, 60 to 90 seconds |
| `castle.mp3` | Levels 5 to 9. The same tune, sneaky and playful, 60 to 90 seconds |
| `feast.mp3` | Happy village dance, 20 to 30 seconds |
| `aim-step` | Soft wooden click |
| `pull`, `ease` | Stretchy creak that rises with power; the same creak falling |
| `shoot`, `land`, `tink` | Springy twang and whoosh; soft thunk; tiny ping off stone |
| `knock`, `crack`, `tumble` | Knuckles on wood; wood cracking; planks and barrels falling |
| `giggle`, `rock-bonk` | Silly giggle in a helmet; hollow little bonk |
| `shield`, `armor-pop` | Bright clang and wobble; pots and pans tumbling |
| `your-turn` | Two friendly notes, a different pair for Arrow and Fox |
| `win`, `nope` | Three rising marimba notes; two soft low notes |

## Instructions for the build tool

1. Start from the [Cubby game starter](https://github.com/davidguttman/cubby-game-starter). Read its README and the [game author guide](https://play.cubbyarcade.com/docs/game-authoring.md). Never edit its `kit/` folder.
2. Set the title to "Arrow the Archer" and the ID to `arrow-the-archer`.
3. Show the level 6 mock and get approval before writing code.
4. **Build level 6 in solo play first**, with real art. It has the bow, two knights and a breakable gate. Stop there so it can be tried.
5. Add co-op to level 6 and try it with two people.
6. Add levels 1 to 5, then 7 to 9. Then add sound, title, pause and the feast.
7. Play offline from the installed files. No downloads, accounts, ads or tracking.
8. Arrow is a fictional hero. Don't add any real person's name, photo or details to the game, its files or its image prompts.

**It is done when:**

- `node --test` passes.
- Every listed shot works, and no level's starting shot hits anything except on level 1.
- All nine levels can be finished in solo and co-op using only the D-pad and A.
- Someone who has never seen the game can point to what is breakable on levels 6, 8 and 9.
- Leaving the controls alone never causes a loss or passes a turn.
- It plays well on the real Cubby, alone and with two people.

## Ideas for later

- Special arrows: bouncy, splitting into three, or tunnelling through dirt.
- A friendly contest between Arrow and Fox.
- Caps and feathers to collect.
