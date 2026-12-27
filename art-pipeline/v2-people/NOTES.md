# People, regulars, riders

World units, stored at 2x, same json as `kitchen.json`. Everything here is drawn by code, so any size or new pose is one run away.

| File | Size | What |
|---|---|---|
| `people.webp` + `.json` | 4096 x 2472, 1.3 MB | 13 people without heads: walk, stand, crouch, hop, cheer. Waving arms, two riders from the side, two parked scooters |
| `regulars.webp` + `.json` | 4096 x 1720, 690 KB | All 13 at the table in parts, heads and faces for all 13, photos |
| `riders.webp` + `.json` | 4096 x 1784, 285 KB | Scooters, dog, tree, pole, three people at the door |

## People

- X = student, office, driver, tourist, mom, kid, auntie_c, na, tuan, hoa, minh, ben, tu.
- `walk_X_0` to `_7`, `stand_X`, `crouch_X` (squash before a jump), `hop_X` (knees up), `cheer_X`. Also `snap_tourist` and `snap_ben` (camera up, for the flash).
- Everybody looks right. Mirror to walk left.
- Anchor = the ground under the hips. For `hop_X` it's the lowest shoe, so move it along the arc.
- All points are from the anchor, y up is minus:
  - `head` = [dx, dy, turn]. Put the anchor of `cust_X_head` and the face there and turn both (radians, clockwise). Draw the head after the body.
  - `hip`, `hand` (near hand), `hand2` (far hand). A takeaway bag hangs from a hand.
- `flip: 1` (kid only): his old head looks left, so mirror head and face when the body looks right.
- `step` = one step in world units, `fps` = pictures a second that look natural.
  - Picture = `floor(walked / (step / 4)) % 8`. Speed = `step / 4 * fps`.
  - Feet stay fully locked when x also moves in steps of `step / 4`, like a drawn cartoon. That's how `walk-test.mp4` does it. With a smooth x a foot drifts up to `step / 4` and jumps back at the next picture.
- Mom and kid: same picture number for both, kid 62.8 in front of mom. Then they hold hands in every picture.
- `ay` a bit over 1 (kid 2 and 6, na 6) means both feet are in the air. The normal drawing sum just works.
- Shadow under the feet is not painted.

| Who | Step | Pictures a second | How |
|---|---|---|---|
| student | 50 | 10 | bouncy, backpack jumps late |
| office | 36 | 10 | short steps, arm comes up with the watch, head looks down at it |
| driver | 52 | 10 | leans back, loose arms |
| tourist | 50 | 10 | loose, camera swings |
| mom, kid | 44 | 10 | mom steady, kid skips |
| auntie_c | 36 | 10 | calm, hips sway |
| na | 38 | 10 | hops on every second step |
| tuan | 52 | 9 | easy swagger |
| hoa | 28 | 12 | small quick steps, basket on her arm |
| minh | 40 | 12 | always late: watch, tie flies, briefcase swings |
| ben | 50 | 9 | strolls, camera swings |
| tu | 24 | 7 | bent forward, the cane goes first and stays on its spot |

## Waving, riding

- `arm_X`: the old waving arm. `sarm_X_wave` replaces it.
- `ride_driver`, `ride_tuan`: on the scooter, about 168 high, head and happy face are painted in, so one picture is enough. `head` = [dx, dy, turn] and `headSize` 0.78, if you want another face on top.
- `bike_green` (driver), `bike_blue` (Tuấn): the same scooters parked. Same anchor as the rider picture, so swapping one for the other doesn't move the scooter.

## At the table (all 13)

Everything comes from one skeleton per person, so the parts always fit. Same measuring as before: `at`, `stool`, `head`, `front` from the body's corner.

| Picture | What |
|---|---|
| `cust_X_sit` | Body with the far arm, without the near arm. `shoulder` = where every `sarm_X_*` goes |
| `cust_X_sit_eat` | Only student, office, driver, tourist, mom, auntie_c, kid: the far arm is put down for eating (camera on the chest, no pointing). Use it for `eat0`, `eat0_near`, `eat1` |
| `cust_X_sit_front`, `cust_X_sit_eat_front` | Far hand and Ông Tư's cane, for in front of the table. Place = `front` in the sit picture. The kid has none |
| `sarm_X_rest` | The arm as in the normal pose |
| `sarm_X_wave` | Up, open hand. Same thing in two parts: `sarm_X_wave_up` (upper arm) and `sarm_X_wave_fore` (forearm, anchor = elbow) |
| `sarm_X_eat0`, `sarm_X_eat1` | Chopsticks in the dish, chopsticks at the mouth |
| `sarm_X_eat0_near` | Like `eat0`, for seat 4, where the dish stands closer. Not for the kid |
| `sarm_X_tap`, `sarm_X_thumb` | Fingers on the table, thumb up |
| `cust_X_body`, `cust_X_front` | The same parts put together, for the old way |

- Anchor of every arm = shoulder. `elbow` and `tip` (hand) are measured from the shoulder, y up is minus.
- **Order:** sit, table, sit_front, dish, arm, head and face. Two exceptions, both marked `over: 1` in the json: an arm with `over` goes after the head, a front with `over` (student, tourist) goes right after the head.
- **Wave:** draw `wave_up`, then `wave_fore` at shoulder + `elbow`, turned by up to 0.3 each way. Round on round, so there's never a gap.
- **Tap:** turn the whole arm around the shoulder by 0 to -0.06.
- `bend` = hip line, front feet, shoulder, sleeve and skin colour, in the same shape as `BEND` in `people.js`.
- Drinks: use `rest`, nobody eats coffee with chopsticks.

## Regulars

- `cust_X_body`, `_head`, `_front`, six faces and `_joy`. Same fields as the old customers (`at`, `stool` 281.5, `head`, `front`), same drawing code.
- Basket, briefcase and cane are part of the sitting body.
- **New heads for the old seven** (student, office, driver, tourist, mom, kid, auntie_c): `_head`, six faces and `_joy`, under the same names as in `kitchen.json`, with the same size and anchor. Load `regulars` after `kitchen` and let the later one win. Always take head and face from the same sheet.
- `photo_X`: 92 x 92, wooden frame included, anchor in the middle.

## Riders

- Same names as in `delivery.json`, use these instead. 100 units = 1 metre, anchor on the ground.
- The scooters are 101 wide with mirrors, the old ones were 74. The body is about 60.
- No shadow is painted on the dog any more.

## Make them again

`python build.py` (people), `python regulars.py`, `python riders.py`. Then `python check.py` (feet, heads, holding hands), `python tables.py out.png` (at the real tables, add `old` for old next to new), `python check_seats.py` (parts = whole body, no gap at the shoulder), `python poses.py out.jpg` (all arms at the table), `python scene.py contact out.jpg`, `python scene.py video out.mp4 -snap`. Needs numpy, opencv, pillow, cairocffi, and ffmpeg for the video.

| File | What |
|---|---|
| `rig.py` | skeleton, walk, legs and arms that bend the right way, outline and shadow |
| `wear.py` | shoes, hands, clothes |
| `cast.py` | who wears what and how each one moves. A new person = one new block here |
| `show.py` | quick look at one walk before building, needs `ART_HOME` from the first pipeline |
| `heads.py` | faces for everybody, heads of the regulars |
| `old7.py` | heads of the old seven, traced over the old ones |
| `seats.py` | everybody at the table: body, far hand, all arms |
| `rides.py` | scooters from the side, old waving arm |

Only shapes drawn in code, colours taken from Butta's pictures. No outside art.

## Known flaws

- The people at the door look at you, but their bodies still stand 3/4 to the side.
- 8 pictures per walk is a cartoon walk, not film smooth.
