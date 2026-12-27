# Saigon Street Chef

A cooking game for the browser. You run a small street stall in Saigon: read the order, cook it, serve it hot. Some days you ride the food across town on a scooter.

## ▶ [Play it: buttaadem.github.io/saigon-street-chef](https://buttaadem.github.io/saigon-street-chef/)

Free, no download, no account. On a phone, turn it sideways.

<p align="center"><a href="https://buttaadem.github.io/saigon-street-chef/"><img src="docs/pictures/cooking.gif" width="600" alt="Cooking on a busy day: guests sit down, order tickets come in, and dishes get cooked and served"></a></p>

The pictures on this page are the real game, set up with a test save. In the moving picture and the kitchen shots a test player does the cooking.

## What you can do

**Cook 8 dishes:** bánh mì, phở, bún chả, gỏi cuốn, cơm tấm, cà phê sữa đá, trà đá and nước mía. There are 45 levels in three places.

![The Alley by day: phở pot, charcoal grill, bánh mì station and drinks, with guests waiting](docs/pictures/day-kitchen.jpg)

![The same stall at night with string lights and lanterns, and a x5 combo](docs/pictures/night-kitchen.jpg)

<p align="center">
<img src="docs/pictures/market.jpg" width="49%" alt="The Market: the stall in front of a row of market shops with striped umbrellas">
<img src="docs/pictures/river.jpg" width="49%" alt="The Riverside at sunset, with boats on the water and the city behind">
</p>

**Ride the food across town.** 9 of the levels are scooter rides. Keep the food hot, watch the road, stop at the door.

![First person scooter ride down a street, with the order, a small map, a speedometer, BRAKE and BOOST](docs/pictures/scooter.jpg)

**Build up your stall.** Cô Ba sells better pots, grills and pretty things. Almost every upgrade shows in the kitchen.

<p align="center">
<img src="docs/pictures/upgrades-before.jpg" width="49%" alt="Before upgrades: a clay pot, a small grill and a simple coffee filter">
<img src="docs/pictures/upgrades-after.jpg" width="49%" alt="The same level after upgrades: a steel pot, a big grill, a pink oven and a coffee machine">
</p>

<p align="center">
<img src="docs/pictures/map.jpg" width="49%" alt="The map of the Alley: a road with 15 numbered levels and their stars">
<img src="docs/pictures/shop.jpg" width="49%" alt="Cô Ba's shop with kitchen upgrades and their prices">
</p>

**Make friends.** Six regulars have a favourite dish and a story that opens up as they like you more. There are 20 badges too.

<p align="center"><img src="docs/pictures/regulars.jpg" width="70%" alt="Friends of the stall: the six regulars, with Bé Na's stars and the first parts of her story"></p>

**Play with a friend on one screen.** One cooks and packs the boxes, one rides them to the door.

![Two players: the cook's counter with three boxes on the left, the rider's scooter view on the right](docs/pictures/two-players.jpg)

Also:

- Cosy mode without a clock, a special of the day, endless kitchen and endless ride
- Real Vietnamese folk songs, played live by the game's own instruments
- English and Vietnamese

## How to play

| Where | What to do |
|---|---|
| Kitchen | Tap what you need, in order. A small hand shows you the first time. Take things out while the bar is green. Hold the pot to pour, let go in the green. Tap the finished dish to serve |
| Scooter | Buttons on the screen, or arrow keys / WASD. Down or space brakes, up or shift boosts. Stop in the green zone |
| Menus | Enter presses the green button |

It works with a finger or a mouse, best on a phone held sideways.

<p align="center"><img src="docs/pictures/phone.jpg" width="70%" alt="The kitchen on a phone held sideways, with the boosters and pause button at the edges"></p>

## Run it yourself

```bash
git clone https://github.com/ButtaAdem/saigon-street-chef.git
cd saigon-street-chef
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. There is nothing to install or build. Any plain web server works, also from a subfolder. Opening the file directly doesn't work, because browsers block modules there.

The `--bind` part keeps it on your own computer. Leave it out only to try the game on a phone on your own Wi-Fi, because then everybody on that Wi-Fi can open this folder.

## How it works

Plain JavaScript and Canvas 2D. No libraries, no build step. The rules and the pictures are kept apart.

```mermaid
flowchart LR
  F["Finger or mouse"] --> SC["Screen<br>what is under it?"]
  SC --> R["Rules<br>60 steps a second"]
  R --> E["Events<br>'bread is in the oven'"]
  E --> V["View<br>draws it"]
  E --> S["Sound<br>plays it"]
  R --> SV[("Save<br>in your browser")]
```

One level's money goals come from test players:

```mermaid
flowchart LR
  L["Level<br>one line"] --> G["Good cook"]
  L --> W["Slow cook who<br>makes mistakes"]
  L --> P["120 relaxed<br>people"]
  G --> ST["Money needed for<br>1, 2 and 3 stars"]
  W --> ST
  P --> ST
```

The ideas you have to get:

**1. Slow things cook alone.** Noodles, bread, meat and coffee run on their own timers. The game is about starting them early and coming back in time. That is why one pair of hands can stay busy.

**2. Rules apart from drawing.** `src/logic/` never draws anything. It takes a tap, moves time forward and says what happened. So it can run and be tested without a browser, and test players can play whole levels through the same door as your finger.

**3. Levels are one line of data.** Menu, number of guests, pace. The map, the card, the goals and the order all come from that line.

**4. Test players that play badly find the unfair levels.** A good cook decides what three stars cost. A slow cook and relaxed people who make mistakes keep one star within reach. Scooter rides are different: their goals are worked out from the ride itself.

**5. Depth without a 3D engine.** On the scooter, every shop wall is one long flat picture, drawn smaller the further away it is. Your graphics card draws it in perspective with a little WebGL. If it can't, the game cuts the picture into thin strips in plain Canvas 2D.

The kitchen is drawn in layers: the street far away, people walking, tables, the stall, pots and pans, the awning. So a pot can change when you buy a better one, and people can walk behind a table.

```
index.html
src/
  main.js      starts the game, switches screens, runs every picture
  data/        all numbers (balance.js), the stories, where things stand, words
  levels/      the levels, one line each. goals.js is written by the tool
  logic/       the rules. No drawing in here
  view/        draws what the rules say
  screens/     title, map, shop, kitchen, ride, pop-ups
  audio/       every sound and the music, made live. No sound files
assets/        art and fonts
art-pipeline/  the scripts that made the art
test/          the tests
tools/         levels.mjs checks, tunes and adds levels
```

## Make it yours

### Add a level

You need [Node](https://nodejs.org).

```bash
node tools/levels.mjs new river "Lucky Friday"
```

It tells you which file and line it wrote. Change the dishes, guests or pace in that line if you like. Then let the test players set the goals, and check:

```bash
node tools/levels.mjs tune
node tools/levels.mjs check
```

Play it right away by adding `?level=46` behind the address. All the words you can use are in [HOW TO ADD A LEVEL.md](HOW%20TO%20ADD%20A%20LEVEL.md).

### Change the balance

Cook times, prices, how long guests wait and how hard the stars are all live in [src/data/balance.js](src/data/balance.js). After a change, run `node tools/levels.mjs tune`, so the goals still fit.

### Change the words

The game speaks English and Vietnamese. Lines are in [src/data/text.js](src/data/text.js) and [src/view/words.js](src/view/words.js), with each key once per language. Change both, then run the tests: they fail if a line is missing in one of them. A third language needs more: `setLang()` and the two language buttons only know these two.

Found a bug or made a good level? Open an issue or send a pull request.

## Tests

```bash
node --test test/*.test.js
```

329 tests of the rules, levels and words. They need only Node and take about 3 minutes, because test players play many whole levels.

The page tests play the game in a real Chrome. They need Python, `pip install playwright pillow`, and Chrome at `/usr/bin/google-chrome`.

```bash
python3 test/art_check.py         # the art files
python3 test/page/play.py         # plays the game
```

The others are in `test/page/`: load, saving, words, sound, feel, speed, phone, screenshots. `shots.py` saves its pictures in `test/shots/`, which git ignores. Set `SHOTS_DIR` to save them somewhere else.

## Known limits

- Not tried much on real phones yet.
- Only tried in Chrome.
- Two players needs a bigger screen, like a tablet or a laptop.
- Your save stays in one browser.

## Credits and license

- Art: made from the project's own pictures and painted in code. The first pictures were made with an AI tool. [assets/ART.md](assets/ART.md) says where each piece came from
- Songs, all traditional, no known writer. Arranged and played live by this game, no recordings:
  - Lý cây bông, folk song from southern Vietnam
  - Trống cơm, folk song from northern Vietnam
  - Bắc kim thang, children's folk song from southern Vietnam
  - Lý ngựa ô, folk song from southern Vietnam
- Built with Claude
- Fonts: [Baloo 2](https://github.com/EkType/Baloo2) and [Bungee](https://github.com/djrrb/Bungee), both SIL Open Font License

The code and art made for this game are MIT, see [LICENSE](LICENSE). Download it, change it, share it. The fonts keep their own license, which is in `assets/fonts/`.
