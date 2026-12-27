# Saigon Street Chef

A cooking game for the browser. You run a small street stall in Saigon: read the order, cook it, serve it hot. Some days you ride the food across town on a scooter.

**[Play it here](https://buttaadem.github.io/saigon-street-chef/)**. Free, no download, no account. On a phone, turn it sideways.

[![Saigon Street Chef](assets/share.jpg)](https://buttaadem.github.io/saigon-street-chef/)

- 45 levels in three places: the Alley, the Market and the Riverside. Adding one takes a line, see `HOW TO ADD A LEVEL.md`
- 8 dishes (bánh mì, phở, bún chả, gỏi cuốn, cơm tấm, cà phê sữa đá, trà đá, nước mía) and 9 scooter rides
- **Two players on one screen:** one cooks and packs the boxes, one rides them to the door
- Six regulars with a favourite dish and a story, a shop where every upgrade shows in the kitchen, 20 badges
- Cosy mode without a clock, a special of the day, endless mode
- Real Vietnamese folk songs, played live by the game's own instruments
- English and Vietnamese
- Works with a finger or a mouse, best on a phone held sideways
- Plain JavaScript and Canvas 2D. No libraries, no build step

## Run it on your own computer

```
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. Any plain web server works, also from a subfolder. Opening the file directly doesn't work, because browsers block modules there.

The `--bind` part keeps it on your own computer. Leave it out only to try the game on a phone on your own Wi-Fi, because then everybody on that Wi-Fi can open this folder.

## Play

| | |
|---|---|
| Kitchen | Tap what you need, in order. A small hand shows you the first time. Take things out while the bar is green. Hold the pot to pour, let go in the green. Tap the finished dish to serve |
| Scooter | Buttons on the screen, or arrow keys / WASD. Down or space brakes, up or shift boosts. Stop in the green zone |
| Menus | Enter presses the green button |

## How it's put together

The rules and the pictures are kept apart.

```
index.html
src/
  main.js      starts the game, switches screens, runs every picture
  data/        all numbers (balance.js), the stories, where things stand, all words
  levels/      the levels, one line each. goals.js is written by the tool
  logic/       the rules. No drawing in here, so they can be tested without a browser
  view/        draws what the rules say
  screens/     title, map, shop, kitchen, ride, pop-ups
  audio/       every sound and the music, made live. No sound files
assets/        art and fonts
art-pipeline/  the scripts that made the art
test/          the tests
tools/         levels.mjs checks, tunes and adds levels. Bots play them to find fair goals
```

One tap goes like this:

1. `main.js` turns the finger position into a place in the game world.
2. The screen finds what is under it and tells the rules.
3. The rules move 60 steps a second. They decide if it was allowed, and send out an event like "bread is in the oven".
4. The view and the sound hear the event, and show it in the very next picture.

The test players use the same door as your finger, so they can play whole levels without a screen. That is also how the goals are found: a good cook, a slow cook and a relaxed person who makes mistakes play every level, and the money they make decides what one, two and three stars cost.

**The street has no 3D engine.** Every shop wall is one long flat picture, cut into thin strips. Strips further away are drawn smaller. That is enough to give real depth.

**The kitchen is drawn in layers.** The street far away, people walking, tables, the stall, pots and pans, the awning. So a pot can change when you buy a better one, and people can walk behind a table.

To make the game easier or harder, change `src/data/balance.js`, then run `node tools/levels.mjs tune`.

## Tests

```
node --test test/*.test.js        the rules
python3 test/art_check.py         the art files
python3 test/page/play.py         plays the game in a real Chrome
```

The other page tests are in `test/page/`: load, saving, words, sound, feel, speed, phone, shots. They need Chrome and `pip install playwright`. `art_check.py` needs Pillow.

`shots.py` saves its pictures in `test/shots/`, which git ignores. Set `SHOTS_DIR` to save them somewhere else.

## Credits

- Art: made from the project's own pictures and painted in code. The first pictures were made with an AI tool. `assets/ART.md` says where each piece came from
- Songs, all traditional, no known writer. Arranged and played live by this game, no recordings:
  - Lý cây bông, folk song from southern Vietnam
  - Trống cơm, folk song from northern Vietnam
  - Bắc kim thang, children's folk song from southern Vietnam
  - Lý ngựa ô, folk song from southern Vietnam
- Fonts: [Baloo 2](https://github.com/EkType/Baloo2) and [Bungee](https://github.com/djrrb/Bungee), both SIL Open Font License. The license texts are in `assets/fonts/`

## License

The fonts have their own license, see above. The rest is © 2026 Butta Adem. Please ask before you reuse the code or the art.
