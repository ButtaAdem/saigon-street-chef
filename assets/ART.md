# Art notes

> Working notes from building the game, newest changes at the end of each part. Crossed out means it changed. The original pictures (`Assets/reference/`) are not in this repo.

World is 1344 x 756. Pictures are stored at 2x. All numbers below are world units.

## Files

| File | Size | What |
|---|---|---|
| ~~`plate-day.webp`, `plate-night.webp`~~ | 2688 x 1512 | ~~The empty stall~~ 2026-12-26: not used any more, now in `art-pipeline/old/`. The kitchen is drawn in layers |
| `kitchen.webp` + `kitchen.json` | 4096 x 1376 | Customers, food, tools, shop, icons |
| `cockpit.webp` | 2688 x 644 | Scooter front. Draw at (0,434), size 1344 x 322 |
| `facade-day.webp`, `facade-night.webp` | 4096 x 1280 | Street wall, repeats left to right. See "UI pass" at the end |
| `sky-day.webp`, `sky-night.webp` | 2688 x 1000 | Draw at 0,0, size 1344 x 500. Street's far point is (672,372) |
| `delivery.webp` + `delivery.json` | 4096 x 1168 | Riders, dog, cones, street things, people, pin |
| ~~`title.webp`~~ `title-clean.webp` | 2688 x 1512 | Title picture. 2026-12-26: the old one is in `art-pipeline/old/` |
| `thumb.png` | 1200 x 630 | Picture for sharing |

## The json

`"name": {x, y, w, h, lw, lh, ax, ay}`. x, y, w, h = box in the sheet, in pixels. lw, lh = size in the world. ax, ay = anchor, 0 to 1. To draw at (X, Y) with scale k:

`drawImage(sheet, x, y, w, h, X - ax*lw*k, Y - ay*lh*k, lw*k, lh*k)`

Always use lw and lh for the size, never w/2. A few sprites are stored sharper than 2x. `_size` is the sheet size, it's not a sprite.

## Kitchen

### Layer order, back to front

1. plate
2. `bike_couple`, `bike_man`, `bike_woman` on the road, wheels at y 330. Couple looks right, the other two look left
3. customers: body, then head, then face
4. `table_1`, `table_2`, `table_3` at their own `at` (top left corner). They cover the plate's tables exactly, so legs and laps go behind them
5. `cust_X_front` (hands on the table), then the kid
6. served dishes and money on the table
7. counter: tubs, food, tools
8. bubbles, tickets, buttons

### Customers

`cust_X_body` with X = student, driver, tourist, office, mom, kid, auntie_c. Faces: `happy`, `wait`, `worried`, `angry`, `eat`, `blink`.

- Body box in the json has extra fields: `at` = top left corner at the seat it was made for, `stool` = the stool's x at that seat, `head` = neck point measured from the body's corner, `front` = the hands' corner from the body's corner (student, driver, tourist, mom, auntie_c only), `looks` = right or left.
- **Seats (stool x):** 1 = 281.5, 2 = 594, 3 = 916, 4 = 1092.5. Seat 4 is on the right side of the blue table, so flip people who look right.
- Body corner: `x = seatX + (at.x - stool)`, `y = at.y`. Flipped: `x = seatX - (at.x - stool) - lw`.
- Head and face: both drawn with their anchor on the neck point, `x = bodyX + head.x`, `y = bodyY + head.y`. Flipped: `x = seatX - (at.x - stool) - head.x`. Same anchor and same size, so a mood is just a swap of the face. Turn the head around that point for nods.
- The kid sits across from the mom: x 766 (table 2) or 459 (table 1). He looks left already.
- Blink: swap `wait` or `happy` for `blink` for about 0.12 s.

### Food that stacks

Same box, same anchor, same scale. Draw all of them at the same spot.

| Set | Order | Spot used in the test picture |
|---|---|---|
| Phở | `bowl_empty`, `bowl_noodles`, `bowl_broth` (alpha 0 to .85), `beef_slices`, `herb_pinch` | (363,622) scale 1, (412,530) scale .8 |
| Bánh mì | `bread_open`, `fill_pate`, `fill_mayo`, `fill_chalua`, `fill_dochua`, `fill_cucumber`, `fill_cilantro` | (884,612) scale 1 |
| Bún chả | `buncha_plate`, `buncha_bun`, `buncha_pork`, `buncha_herbs` | (652,652) scale .8 |
| Gỏi cuốn | `mat`, `ricepaper`, `roll_lettuce`, `roll_bun`, `roll_shrimp`. Then `mat` + `roll_half`, then `mat` + `roll_done` | (1078,632) scale .92 |
| Coffee | `glass_empty`, `glass_milk`, `glass_coffee` (swap or fade), with `phin` 52 above | glass (1050,555), phin (1050,503) |

### Other spots in the test picture

Noodles in the basket (256,488) x.95. Oven (770,600). Chili (540,492) x.8, lime (580,482) x.9. Tubs on the shelf (495,655) and (575,655) x.86. Shrimp (1172,592) x.8, rice paper stack (1168,655) x.85. Milk can (1005,560). Ready tray (1265,634).
Grill spots: x 515, 560, 610, 655, y about 556 for skewers and 575 / 540 for patties.
Dish on a table: about (352,352) and (690,352), scale .5. In a bubble: plates .5, glasses .66.

`lucky_cat` and `lucky_cat_arm` share one box and anchor. Turn the arm around its `pivot` (fraction of the box), -18 to +16 degrees looks good. Lanterns hang from their top middle, so swing them around the anchor.

## Delivery

- **100 units = 1 metre.** At distance z metres with focal length F: scale k = F / z / 100. The test picture uses F 640, camera 1.7 m up, horizon y 372, middle x 672, road 3.3 m to each side, sidewalk 2.3 m, walls 9 m high.
- Anchor is on the ground, bottom middle. `ob_pothole` is flat, its anchor is the middle.
- **Walls:** one picture is 9 m high and 36 m long. Left wall: picture runs left to right as you go **away** from the camera. Right wall: the other way round. Do it wrong and the signs are mirrored. The bottom 12 units are pavement.
- Order: sky, road and sidewalk, walls, then everything by distance (far first) with a soft shadow, pin, cockpit, then map, needle and mirrors.
- Far things look better with a bit of haze (day `#fae8be`, night `#965c60`, up to 60%).
- Night: multiply the sprites by about (.74, .68, .84) and the cockpit by (.84, .80, .92). There are no separate night versions of them.
- `cockpit` in the json: `phone` = screen box, `lcd` = number box, `needle` = pivot, length, `from_deg` 198 (zero) to `to_deg` 342 (full), clockwise, 0 = right. `mirrors` = middle and radius of the glass.
- `ob_dog_1` and `ob_dog_2`: swap every 0.1 to 0.12 s. The dog looks right, flip it for the other way.
- `customer_vy`, `customer_man`, `customer_grandma` wave. `_happy` ones hold the bag and have hearts. `ob_driver_back` goes your way, `ob_scooter_red` and `_white` come at you.
- `arrow_turn` points right. Flip for left. `pin` anchor is its tip.

## Title

- Quiet part of `title.webp` for the name and buttons: x 440 to 900, y 60 to 530. The phở bowl starts at y 552, the counter at y 640. Up high (y 60 to 250) it's free from x 340 to 1000.
- `thumb.png` already has the name on it, in the game's own fonts (Bungee and Baloo 2, both OFL, in `fonts/`).
- `kitchen.webp` and `kitchen.json` belong together. If one is rebuilt, take both.

## Where it came from

- **Cut from Butta's own pictures** (`Assets/reference/`), sharpened with Real-ESRGAN: the stall, customers, pot, tubs, tables, stools, the six finished dishes except the edges, bread, skewers, cooked patty, phin, oven, lanterns, cat, trophy, chef, auntie, upgrades, boosters, cockpit, parked scooters, cart, sleeping cat, Vy, the riders, cones, helmet, box.
- **Painted new in the same style** (cairo, code in `art-pipeline/`): all faces, hidden legs, second floors and awning edge behind the tickets, grate and coals, steel shelf, cutting board, signs, bulbs, coin, stars, lock, glasses, milk can, tray, mat, rolls, shrimp, fillings, raw patty, bowl, water bowl, dog, tree, pole, pothole, pin, arrow, customer man and grandma bodies, facades, skies.
- `cust_auntie_c` is the shopkeeper's head on the mom's body in a purple blouse.
- No outside art. No CC0 packs. Nothing from other games. Blender wasn't needed.
- Tools: [LaMa](https://github.com/advimman/lama) (Apache 2.0), [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) anime model (BSD 3), [ISNet](https://github.com/xuebinqin/DIS) (Apache 2.0), [anime-segmentation](https://github.com/SkyTNT/anime-segmentation) by SkyTNT (Apache 2.0) for the people, both through [rembg](https://github.com/danielgatis/rembg) (MIT). They only made the pictures, nothing of them ships with the game. Sign lettering is Fira Sans (OFL), drawn as shapes.

## Known flaws

- The brick shelves under the counters and the shop insides across the street are a bit soft. They are far or in shadow.
- `ob_driver_back` and the two riders coming at you are made from very small parts of the mockup. Good up to about 200 px high, soft above that.
- `dish_buncha` and `dish_goicuon` come from the sheet and have a thinner outline than the mockup dishes.
- The dog, tree, pole and facades are cleaner and flatter than the painted mockup.
- `xeom_side` and `xeom_speed` have almost no face. Fine as icons, not for close-ups.

# Big upgrade (v2)

Same world (1344 x 756), same 2x, same json. The old files above stay as they are. New sheets win over old ones with the same name.

## Layers

Draw in this order. Everything starts at x 0.

| Layer | y, height | Notes |
|---|---|---|
| `street-<place>-<light>` | 0, 440 | alley and market: day, night. river: day, sunset, night. Soft and a bit hazy up to y 298, clearer on the road, sharp on the sidewalk. No tables, no hanging lanterns |
| bikes, walkers | | they go behind the tables |
| `furniture-day`, `furniture-night` | 296, 140 | tables, stools, cups and their floor shadows. `furniture-bamboo-*` is the bamboo set |
| decor on the sidewalk, seated people, `table_1..3` or `deco_bamboo_table_1..3` | | |
| `awning-day`, `awning-night` | 0, 116 | wave only from y 73 down. 20 bows, 46.2 wide, from x 209 to 1133. Rail for the tickets at y 15, x 316 to 1050. The night one has its bulbs painted in |
| `stall-day`, `stall-night` | 0, 756 | posts, ledge, counters, shelves, food in tubs. No pot, grill, oven, coffee or tea jug |
| `gear_*` | `at` | |

- Sunset uses the day stall, awning and furniture.
- **Lantern hooks** (alley and river): (1068,134) yellow .44, (1096,140.5) red .44, (1126,143.5) blue .46, (1162,141) red .5, (1224,124) yellow .62, (1311,104) red .70. The number is the scale of `lantern_X`. Cord and night glow are painted.
- At night multiply gear by about (.95, .89, .86), so it sits in the light of the stall. Food sprites stay as they are.

## `gear`

- `at` = where the anchor goes. All levels of one thing have the same foot point.
- `gear_pot_1..3`: ladle and noodle basket are part of it, noodles go at (262,487). Each has its own lid.
- `gear_grill_1..3`: `spots` = where meat lies. 2 and 3 also cover the shelf below.
- `gear_oven_1..3`: `window` = middle of the opening.
- `gear_coffee_1..3`: `glass` = bottom of each glass. `phin` 0 = has its own brew heads, draw no phin.
- `gear_fan`, then `gear_fan_blades` turning around the same point, then `gear_fan_front`.
- `gear_jug`, or `gear_cooler` (covers the jug), or `gear_cane` with `gear_cane_wheel` at `at` + `wheel`. `feed` = where cane goes in, `spout` = where juice falls, both from the anchor.
- `gear_dochua` covers the small tub. `gear_rice` is the rice cooker, place it where you like.
- `food_X`: the food from the stall as own pieces, for the squish. `at` = top left corner. Day colours.

## `food2`

- `tam_plate, tam_rice, tam_chop, tam_egg, tam_pickle` share one box and stack, like the bún chả set. `mia_glass, mia_half, dish_nuocmia` too.
- `tub_chop, tub_rice, tub_egg` have the size of the old tubs. `chop_raw, _cooked, _burnt` for the grill.
- `hero_X`: about 218 wide, stored 2.7x. Anchor = foot of the plate or glass. No steam painted, use `fx_steam_1..3`.
- `dish_pho, _banhmi, _buncha, _goicuon, _caphe, _trada`, `bowl_broth` and `beef_slices` have the same names, sizes and foot points as in `kitchen`. Load `food2` after `kitchen` and let the later one win.

## `decor`

- `at` = place, or a list of places. `deco_plants` has a second place in `also`.
- Before the awning: bamboo, cloth, `deco_caddy`, plants, board, bulbs, `sea_tree`, `sea_mai`. The ledge hides their feet.
- After it: wood sign, neon (`_on` = lit), lanterns.
- `deco_bulbs`: draw it `count` times, `step` apart.
- `deco_cloth`: `wide` = stretch in x for each table. `deco_caddy` goes on top of cloth and bamboo, it covers the old chopstick cup.
- `sea_santa`: anchor = middle of the hat's rim.

## `fx`

`stamp_perfect` and `stamp_ngon` are empty badges for the game's own words. `badge_1..20` in the order of the art list. `place_X` for the map, anchor = middle of the ground.

## `title-clean`

`title-clean.webp` (2688 x 1512, draw at 0,0, size 1344 x 756) is the title without food, drinks, coins, steam and riders. The game puts its own dishes and people there. Guests, tables with chopsticks, oven, sauce bottle and lucky cat are painted in, at the same spots as in `title.webp`.

- Nothing was erased. `title.py` builds the same scene as `step12_title.py` again and leaves those things out, so road and wood are the real thing. New: the far end of the road is a cross street now, and a gap between two far buildings is closed.
- Counter: back edge y 640, front edge y 724. Road between the guests: x 416 to 938.
- Dishes (anchor x, y, scale), back to front: `dish_pho` 183,562,.66. `dish_banhmi` 1119,572,.68. `hero_pho` 673,699,1.13. `hero_buncha` 318,717,.66. `hero_goicuon` 470,716,.62. `hero_banhmi` 886,722,.7. `hero_trada` 1008,717,.6. `hero_caphe` 1084,714,.6.

## People

See `art-pipeline/v2-people/NOTES.md`.

## Where v2 came from

- **From Butta's own pictures** (`Assets/reference/`): the alley street (houses, awnings, signs, middle tree), noodles, beef, herbs, the six tubs and the ice bucket in the stall, plastic tables, stools, cups, the hanging lanterns, parked scooters. In the badges: helmet, trophy, rider.
- **Painted new in his style** (cairo, code in `art-pipeline/v2-places/`): stall, awning, shop insides and small people, big trees, the whole market and river walk, all gear, tea jug, all new food and big dishes, effects, badges, map buildings, decor, season.
- LaMa erased posts and lanterns from the alley. Letters are Fira Sans (OFL), drawn as shapes. No outside art, nothing from other games. No picture generator was used for v2. Butta's first pictures in `Assets/reference/` were made with an AI picture tool. They are not in this repo.

Make it again, with `ART_HOME` set and the first pipeline done: `gear.py`, `stall.py out`, `awning.py out`, `decor.py`, `place.py`, `alley.py out`, `market.py out`, `river.py out`, `food2.py`, `fx.py`, `pack.py gear food2 fx decor`, `title.py out`. Then `contact.py` builds `art-places.jpg` from the finished files only.

## Known flaws in v2

- Far away people have very simple faces. Fine at game size, not for close-ups.
- The street signs are soft on purpose, with the haze.
- The bamboo table is a closed front, so you don't see knees under it.
- The bowl, the noodles in it and the bread halves on the counter are still from the first version. They fit, but are a bit softer.

# UI pass (2026-12-26)

Butta did this in another chat, straight on the live page. This look wins over everything above.

**Where it came from:** drawn in code by Claude in Butta's UI chat, or repaired from art that was already in the game. No outside art, nothing from other games or sites.

New files:

| File | Size | What |
|---|---|---|
| `props.webp` + `props.json` | 1600 x 1379 | 40 pieces, list below |
| `shop-room.webp` | 2016 x 1134 | Cô Ba's shop. Draw at 0,0, size 1344 x 756 |

What is in `props`:

- `cover_pot`, `cover_flat`, `cover_glass`, `cover_jug`: cloths over what opens later. They stand on their bottom edge. The wooden level sign on top is drawn by the game.
- `tray_wood`: the tray for drinks, at (1213,592).
- `map_*`: houses, market stalls, church, pagoda, palm, boats, pond and bush. The map puts them down by itself and keeps away from roads, levels, water and buttons.
- `auntie`, `chef`: new pictures of both. They win over the ones in `kitchen`.
- `up_*`: the shop pictures. They show the equipment you really get.

Changed files:

| File | What changed |
|---|---|
| `facade-day`, `facade-night` | 1280 high, not 1024. Roofs, water tanks and terraces on top, see-through above them. Every house is solid up to 8.46 m, the ride uses that to skip hidden sky |
| `sky-night` | A proper moon, before there was a black disc on it |
| `stall-day`, `stall-night` | No painted bowls on the counter any more, they are own pieces with shadows |
| `street-alley-day`, `-night`, `street-river-day`, `-sunset`, `-night` | Clean top floors, real trees, no floating wire |
| `title-clean` | Clean roof edges with water tanks |

Good to know:

- `stall-*` has a few see-through gaps between the tubs, 1 to 2 units high at y 497. The game paints wood behind them.
- `street-river-*` has a tree and a pole in front of the skyline. The river ride cuts its skyline between them, the numbers are in `src/view/river.js`.
