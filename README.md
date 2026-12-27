# Saigon Street Chef (Hương Vị Việt)

A cooking game for the browser. You run a small street stall in Saigon: read the order, cook it, serve it hot. Some days you ride the food across town on a scooter.

## ▶ [Play it: buttaadem.github.io/saigon-street-chef](https://buttaadem.github.io/saigon-street-chef/)

Free, no download, no account. On a phone, turn it sideways.

<p align="center"><img src="docs/pictures/cooking.gif" width="640" alt="Cooking on a busy day: guests sit down, order tickets come in, and dishes get cooked and served"></p>

| Levels | Places | Dishes | Scooter rides | Regulars | Badges | Languages |
|---|---|---|---|---|---|---|
| 45 | 3 | 8 | 9 | 6 | 20 | English, Vietnamese |

Built on 2026-12-26 in plain JavaScript. I brought the idea, a 24-page design doc, the mockups and the calls. My crew of Claude agents did the study, the plan, the art work, the code, the tests and the security check.

The pictures on this page are the game itself, set up with a test save (and a few are pieces of its art). In the moving pictures a test player does the cooking.

## Contents

1. [My goal](#my-goal)
2. [What made it hard](#what-made-it-hard)
3. [A tour of every screen](#a-tour-of-every-screen)
4. [The eight dishes](#the-eight-dishes)
5. [Places and times of day](#places-and-times-of-day)
6. [Rides](#rides)
7. [Two players](#two-players)
8. [How I built it](#how-i-built-it)
9. [How it works](#how-it-works)
10. [Problems and fixes](#problems-and-fixes)
11. [Key numbers](#key-numbers)
12. [Tests](#tests)
13. [Run it and rebuild it](#run-it-and-rebuild-it)
14. [Make it yours](#make-it-yours)
15. [What I learned](#what-i-learned)
16. [Credits and license](#credits-and-license)

## My goal

- A customer sits, orders and loses patience. I cook, serve, earn đồng and upgrade the stall.
- Part two: I ride the scooter and deliver the food myself.
- It has to look like my mockups, but cuter.
- It has to feel like a real cooking game: smooth, and fast when it needs to be.
- Study real cooking games first. Don't start from nothing.
- Free. No accounts, no server. The save stays in your browser.

## What made it hard

| Risk | What I did |
|---|---|
| Keeping hands busy without being unfair (the hardest part) | A bot cook tried the timing before the game was built |
| My mockups had one face per person | The face became its own layer, swapped by mood |
| Real depth on the street with no 3D engine | Flat walls drawn in perspective |
| Smooth on a normal laptop and phone | Limits on script time and memory, measured by tests |
| Vietnamese spelled right | All names typed fresh and tested. The mockup pictures had AI typos |
| Phones are small, the game is wide | A turn-your-phone note and bigger words on small screens |

## A tour of every screen

### Title and first level

The title has Play, the language button and Two Players. On the very first level a hand shows each tap.

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/title.jpg" alt="Game screen: Title screen"><br><sub>Title screen</sub></td><td width="50%" valign="top"><img src="docs/pictures/first-level.jpg" alt="Game screen: First level: everything goes dark except what to tap"><br><sub>First level: everything goes dark except what to tap</sub></td></tr>
</table>

### On a phone

Works with a finger or a mouse, best on a phone held sideways.

<p align="center"><img src="docs/pictures/phone.jpg" width="640" alt="The kitchen on a phone held sideways"></p>

### The three maps

Each place has its own page of 15 levels. The bar at the bottom opens the special of the day, endless kitchen, endless ride, friends, badges, the recipe book, settings and the shop.

<table>
<tr><td width="33%" valign="top"><img src="docs/pictures/map-alley.jpg" alt="Game screen: The Alley, levels 1 to 15"><br><sub>The Alley, levels 1 to 15</sub></td><td width="33%" valign="top"><img src="docs/pictures/map-market.jpg" alt="Game screen: The Market, levels 16 to 30"><br><sub>The Market, levels 16 to 30</sub></td><td width="33%" valign="top"><img src="docs/pictures/map-river.jpg" alt="Game screen: The Riverside, levels 31 to 45"><br><sub>The Riverside, levels 31 to 45</sub></td></tr>
</table>

### Before a level

The card shows what is on the menu, who is coming and the money needed for one, two and three stars. **Cosy mode** turns off the clock: nobody leaves and nothing burns. The **special of the day** gives a gift.

<table>
<tr><td width="33%" valign="top"><img src="docs/pictures/level-card.jpg" alt="Game screen: A scooter level card"><br><sub>A scooter level card</sub></td><td width="33%" valign="top"><img src="docs/pictures/cosy-card.jpg" alt="Game screen: Cosy mode switched on"><br><sub>Cosy mode switched on</sub></td><td width="33%" valign="top"><img src="docs/pictures/special.jpg" alt="Game screen: Special of the day"><br><sub>Special of the day</sub></td></tr>
</table>

### After a level

Three stars, a gift and your numbers. If you miss, you keep the money and see how close you were.

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/win.jpg" alt="Game screen: Level done, three stars"><br><sub>Level done, three stars</sub></td><td width="50%" valign="top"><img src="docs/pictures/lost.jpg" alt="Game screen: Not today: what was missing"><br><sub>Not today: what was missing</sub></td></tr>
</table>

### Cô Ba's shop

Three shelves: kitchen upgrades, pretty things and helpers.

<table>
<tr><td width="33%" valign="top"><img src="docs/pictures/shop-kitchen.jpg" alt="Game screen: Kitchen: pot, grill, bánh mì cart, coffee phins and more"><br><sub>Kitchen: pot, grill, bánh mì cart, coffee phins and more</sub></td><td width="33%" valign="top"><img src="docs/pictures/shop-decor.jpg" alt="Game screen: Pretty things: each makes guests wait 2% longer"><br><sub>Pretty things: each makes guests wait 2% longer</sub></td><td width="33%" valign="top"><img src="docs/pictures/shop-boost.jpg" alt="Game screen: Helpers: speed chili, tea freeze, cash ticket"><br><sub>Helpers: speed chili, tea freeze, cash ticket</sub></td></tr>
</table>

### What the upgrades look like

Almost every upgrade shows in the kitchen. Same level, three stalls.

<table>
<tr><td width="33%" valign="top"><img src="docs/pictures/upgrades-none.jpg" alt="Game screen: Nothing bought"><br><sub>Nothing bought</sub></td><td width="33%" valign="top"><img src="docs/pictures/upgrades-half.jpg" alt="Game screen: Halfway"><br><sub>Halfway</sub></td><td width="33%" valign="top"><img src="docs/pictures/upgrades-full.jpg" alt="Game screen: Everything"><br><sub>Everything</sub></td></tr>
</table>

### Decor and holidays

The decor stands in the street. The game also dresses up for Christmas and Tết.

<p align="center"><img src="docs/pictures/decor-all.jpg" width="760" alt="The stall with all eight pretty things"></p>
<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/season-xmas.jpg" alt="Game screen: December: tree and Santa hats"><br><sub>December: tree and Santa hats</sub></td><td width="50%" valign="top"><img src="docs/pictures/season-tet.jpg" alt="Game screen: Tết: apricot blossoms and lucky envelopes"><br><sub>Tết: apricot blossoms and lucky envelopes</sub></td></tr>
</table>

### Friends and badges

Six regulars have a name, a favourite dish and a story that opens as they like you more: Bé Na, Anh Tuấn, Cô Hoa, Chú Minh, Ben and Ông Tư. There are 20 badges.

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/friends.jpg" alt="Game screen: Friends of the stall"><br><sub>Friends of the stall</sub></td><td width="50%" valign="top"><img src="docs/pictures/badges.jpg" alt="Game screen: Badges"><br><sub>Badges</sub></td></tr>
</table>

### Endless, pause and settings

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/endless.jpg" alt="Game screen: Endless kitchen: three hearts, no end"><br><sub>Endless kitchen: three hearts, no end</sub></td><td width="50%" valign="top"><img src="docs/pictures/pause.jpg" alt="Game screen: Pause"><br><sub>Pause</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/settings.jpg" alt="Game screen: Settings: language, music, sound, less motion, full screen"><br><sub>Settings: language, music, sound, less motion, full screen</sub></td><td width="50%" valign="top"><img src="docs/pictures/credits.jpg" alt="Game screen: Song credits"><br><sub>Song credits</sub></td></tr>
</table>

## The eight dishes

Each page comes from the recipe book inside the game. "In the green" means: let the bar reach the green part, then act.

### Bánh mì

<p align="center"><img src="docs/pictures/dish-banhmi.jpg" width="640" alt="Recipe book page for Bánh mì with its steps"></p>

### Phở bò

<p align="center"><img src="docs/pictures/dish-pho.jpg" width="640" alt="Recipe book page for Phở bò with its steps"></p>

### Bún chả

<p align="center"><img src="docs/pictures/dish-buncha.jpg" width="640" alt="Recipe book page for Bún chả with its steps"></p>

### Gỏi cuốn

<p align="center"><img src="docs/pictures/dish-goicuon.jpg" width="640" alt="Recipe book page for Gỏi cuốn with its steps"></p>

### Cơm tấm

<p align="center"><img src="docs/pictures/dish-comtam.jpg" width="640" alt="Recipe book page for Cơm tấm with its steps"></p>

### Cà phê sữa đá

<p align="center"><img src="docs/pictures/dish-caphe.jpg" width="640" alt="Recipe book page for Cà phê sữa đá with its steps"></p>

### Trà đá

<p align="center"><img src="docs/pictures/dish-trada.jpg" width="640" alt="Recipe book page for Trà đá with its steps"></p>

### Nước mía

<p align="center"><img src="docs/pictures/dish-nuocmia.jpg" width="640" alt="Recipe book page for Nước mía with its steps"></p>

## Places and times of day

Three places, seen at different hours. The Riverside also has rain.

### The Alley

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/place-alley.jpg" alt="Game screen: Day"><br><sub>Day</sub></td><td width="50%" valign="top"><img src="docs/pictures/place-alley-night.jpg" alt="Game screen: Night, with string lights and lanterns"><br><sub>Night, with string lights and lanterns</sub></td></tr>
</table>

### The Market

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/place-market-day.jpg" alt="Game screen: Day"><br><sub>Day</sub></td><td width="50%" valign="top"><img src="docs/pictures/place-market-night.jpg" alt="Game screen: Night"><br><sub>Night</sub></td></tr>
</table>

### The Riverside

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/place-river-day.jpg" alt="Game screen: Day"><br><sub>Day</sub></td><td width="50%" valign="top"><img src="docs/pictures/place-river-sunset.jpg" alt="Game screen: Sunset"><br><sub>Sunset</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/place-river-night.jpg" alt="Game screen: Night"><br><sub>Night</sub></td><td width="50%" valign="top"><img src="docs/pictures/place-river-rain.jpg" alt="Game screen: Rain"><br><sub>Rain</sub></td></tr>
</table>

## Rides

9 of the levels are scooter rides. The food cools with time and bumps. Steer around traffic and brake at the green pin. Arrow keys, WASD or the buttons.

<p align="center"><img src="docs/pictures/ride.gif" width="600" alt="Riding the green scooter down a night street"></p>
<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/ride-alley.jpg" alt="Game screen: Alley streets"><br><sub>Alley streets</sub></td><td width="50%" valign="top"><img src="docs/pictures/ride-market.jpg" alt="Game screen: Past the market"><br><sub>Past the market</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/ride-river.jpg" alt="Game screen: Along the river"><br><sub>Along the river</sub></td><td width="50%" valign="top"><img src="docs/pictures/ride-night.jpg" alt="Game screen: City of lights"><br><sub>City of lights</sub></td></tr>
</table>

## Two players

One screen, two halves, one pot of money. The cook fills boxes, the rider takes them to the door. It needs a bigger screen, like a laptop or a tablet.

<p align="center"><img src="docs/pictures/duo.gif" width="640" alt="Two players: cooking on the left while the other half gets ready to ride"></p>
<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/duo-card.jpg" alt="Game screen: Three two-player levels"><br><sub>Three two-player levels</sub></td><td width="50%" valign="top"><img src="docs/pictures/duo-play.jpg" alt="Game screen: Cook on the left, rider on the right"><br><sub>Cook on the left, rider on the right</sub></td></tr>
</table>

## How I built it

### 1. Study first

I told the crew to study real cooking games before building. It changed my timing. My design doc had guests waiting 60 to 90 seconds. A bot cook showed that my hands would be busy only **17%** of the time. With real-game timing it was **53% to 86%**.

The main lesson: slow things cook by themselves, and you do something else while they do.

### 2. Cut the mockups into art

My mockups were AI-made pictures from my design doc. The art pipeline sharpens them, erases people and food to get an empty stall, cuts out each thing, and paints the missing parts in code.

### 3. Draw the kitchen in layers

This is the real art of the Alley, added one layer at a time.

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/layer-1.jpg" alt="Game screen: 1. The street far away"><br><sub>1. The street far away</sub></td><td width="50%" valign="top"><img src="docs/pictures/layer-2.jpg" alt="Game screen: 2. + stools and tables"><br><sub>2. + stools and tables</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/layer-3.jpg" alt="Game screen: 3. + the stall"><br><sub>3. + the stall</sub></td><td width="50%" valign="top"><img src="docs/pictures/layer-4.jpg" alt="Game screen: 4. + the awning"><br><sub>4. + the awning</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/place-alley.jpg" alt="Game screen: 5. + people, pots, food and buttons"><br><sub>5. + people, pots, food and buttons</sub></td></tr>
</table>

Because every layer is its own picture, a pot can change when you buy a better one, and people can walk behind a table.

### 4. Faces and walking

One body, six moods: happy, waiting, worried, angry, eating, blinking. Here are the six regulars.

<p align="center"><img src="docs/pictures/faces.jpg" width="900" alt="Six regulars, each with six faces and a photo"></p>
People walk in, sit, wait, eat and leave.

<p align="center"><img src="docs/pictures/walking.gif" width="720" alt="Guests walking in, eating and leaving"></p>

### 5. Before and after

Version 1 had one flat empty stall and a title with everything painted into it. Version 2 split things apart.

<table>
<tr><td width="50%" valign="top"><img src="docs/pictures/old-stall.jpg" alt="Game screen: Before: one flat picture for the stall"><br><sub>Before: one flat picture for the stall</sub></td><td width="50%" valign="top"><img src="docs/pictures/layer-4.jpg" alt="Game screen: After: layers, with room for people and upgrades"><br><sub>After: layers, with room for people and upgrades</sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/pictures/old-title.jpg" alt="Game screen: Before: the old title picture"><br><sub>Before: the old title picture</sub></td><td width="50%" valign="top"><img src="docs/pictures/new-title-art.jpg" alt="Game screen: After: clean title art, food and words are added by the game"><br><sub>After: clean title art, food and words are added by the game</sub></td></tr>
</table>

### 6. The day, hour by hour (2026-12-26)

| Time | What |
|---|---|
| 04:48 | Design doc and pictures in the project |
| 04:59 | Study of cooking games, bot test of the timing |
| 05:10 | Plan: 32 requirements, 43 tests |
| 05:26 | First code: rules, balance, both languages |
| 07:32 | First build done |
| 08:06 | Security check passed |
| 08:39 | Tester: 16 bugs and 14 test gaps |
| 09:26 | All tests run again after fixes |
| 12:02 | Version 2 starts |
| 12:56 | Four folk songs play |
| 13:31 | 45 levels, regulars, shop |
| 14:49 | No level is a wall any more |
| 15:03 | Two players |
| 16:03 | A second chat works only on the looks |
| 18:24 | Second test round, then the last fixes |
| 21:04 | Uploaded to GitHub |
| 22:22 | Play link checked |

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

A level is one line in a file. Test players work out the goals.

```js
{ n: 46, title: { en: 'Lucky Friday', vi: 'Thứ Sáu may mắn' }, menu: { pho: 3, banhmi: 2, trada: 1 }, guests: 15, pace: 'normal' },
```

```mermaid
flowchart LR
  L["Level line"] --> G["Good cook bot"]
  L --> W["Slow cook bot"]
  L --> P["Relaxed person bot<br>forgets, mixes up"]
  G --> ST["Money needed for<br>1, 2 and 3 stars"]
  W --> ST
  P --> ST
```

The ideas you have to get:

1. **Slow things cook alone.** The fun is starting them early and coming back in time.
2. **Rules apart from drawing.** `src/logic/` never draws. So test players can play whole levels without a screen.
3. **Levels are data.** One line in, and the map, the card, the goals and the order all come out.
4. **The view never decides.** It only shows what the rules say. That is why two players could reuse everything.
5. **Feet follow the way walked,** not the time, so they do not slide.
6. **A bot that plays badly is worth more than one that plays well.** It finds the unfair levels.

On the scooter, every shop wall is one long flat picture, drawn smaller the further away it is. WebGL draws it in perspective. Without WebGL the game cuts it into thin strips in plain Canvas 2D.

### Three loops

```mermaid
flowchart LR
  A["One order<br>seconds"] --> B["One level<br>a minute or two"]
  B --> C["The long game<br>days"]
  A -->|coins| B
  B -->|stars and upgrades| C
  C -->|new dish, place, story| A
```

There is always a next small thing close by. I left out spin wheels, mystery boxes, waiting timers and hurry offers on purpose.

### Music

Four Vietnamese folk songs, played live by the game with its own zither, flute, one-string and drums. No sound files. A song has two rights, the tune and the recording. These tunes are old with no known writer, and the game plays them itself. This is not legal advice.

| Song | From | Where you hear it |
|---|---|---|
| Lý cây bông | Southern Vietnam | Title, night |
| Trống cơm | Northern Vietnam | Day, rush |
| Bắc kim thang | Southern children's song | Easy days, map, shop |
| Lý ngựa ô | Southern Vietnam | Scooter rides |

## Problems and fixes

| Problem | Why | Fix | Lesson |
|---|---|---|---|
| My timing was about 3 times too slow | Long patience, long gaps | Timing from real cooking games | Measure before building |
| The ride took 36 ms per picture | Too much art in one picture | Smaller copies for far things | Big art costs time even drawn small |
| "BRAKE!" came too early | Obeying it stopped you short | The sign works from your speed | A hint must be true |
| The day ran behind the turn-your-phone note | The note did not pause | It pauses now | What hides the game must pause it |
| A pause ruined the broth | Pause ended the pour | The broth stays | Test pause in every hold |
| Tests that could not fail | Broken code stayed green | A test for every gap | A test must be able to turn red |
| A new level crashed the map | 15 spots were drawn by hand | The road comes from a function | Test the way the user will use it |
| Six late levels were a wall | Goals came from a perfect bot | A relaxed person bot | Tune for real people |
| A waving guest had three arms | An arm on top of two arms | Bodies painted again | Decide what moves before painting |
| The pot hid its own green bar | Pressed pot drawn on top | Only the pot gives way | Bots have no fingers |
| Guests flew across the street | Their seat was far away | They walk early to it | Watch it, do not only test it |
| A broken save could lock the game | A strange value caused an error | Any save opens now | Never trust stored data |
| Two chats changed the same page | One saved over the other | Both merged with git | One chat updates the live page |

## Key numbers

| Thing | Value |
|---|---|
| Rules | 60 steps a second |
| Noodles, bread, pork per side, coffee drip | 3.2, 2.6, 3, 5 seconds |
| Start money | 300,000đ |
| Prices | phở 45,000 · bún chả 50,000 · cơm tấm 55,000 · gỏi cuốn 35,000 · bánh mì 30,000 · cà phê 25,000 · nước mía 15,000 · trà đá 5,000đ |
| Dish score | 40 for the right things + 30 timing + 30 patience left |
| Combo | Next serve within 5 seconds, up to x5 |
| Places open | Market at 20 stars, Riverside at 45 stars |
| Levels that were a wall | 6 before the fix, 0 after |

All the balance numbers live in [src/data/balance.js](src/data/balance.js).

## Tests

```bash
node --test test/*.test.js
```

329 tests of the rules, levels and words. They need only Node and take a few minutes, because test players play many whole levels. The page tests in `test/page/` play the game in a real Chrome (`pip install playwright pillow`, Chrome at `/usr/bin/google-chrome`).

```bash
python3 test/art_check.py         # the art files
python3 test/page/play.py         # plays the game
```

The testers also broke the code on purpose to see if the tests notice, pressed with ten fingers at once, used bad saves, and added a level using only the how-to page.

**Not checked yet:** a real phone, two real people playing together, my own ears on the songs, and a Vietnamese reader for the newer lines. Only tried in Chrome.

## Run it and rebuild it

```bash
git clone https://github.com/ButtaAdem/saigon-street-chef.git
cd saigon-street-chef
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. There is nothing to install or build. Opening the file directly does not work, because browsers block modules there. `--bind` keeps it on your own computer. Leave it out only to try it on a phone on your own Wi-Fi.

To build a game like this from zero:

1. Draw mockups first: the kitchen by day and night, the ride, the food.
2. Study the genre. Write down patience, gaps and cook times, and try them with a small bot.
3. Write requirements with numbers, and a test for each one.
4. Write the rules with no drawing. Put every number in one file.
5. Write bots that tap like a finger, and tune until the numbers feel right.
6. Make the art in layers. The scripts and their order are in [art-pipeline/README.md](art-pipeline/README.md).
7. Draw the kitchen from the rules' events, then add sound.
8. Build the ride: flat walls, things sorted far to near.
9. Test in a real browser, at phone size, with bad saves.

```
index.html
src/
  main.js      starts the game and switches screens
  data/        all numbers, stories, places and words
  levels/      one line per level
  logic/       the rules, no drawing
  view/        draws what the rules say
  screens/     title, map, shop, kitchen, ride, pop-ups
  audio/       every sound and the music
assets/        art and fonts (ART.md says where each piece came from)
art-pipeline/  the scripts that made the art
test/          the tests
tools/         checks, tunes and adds levels
```

## Make it yours

### Add a level

You need [Node](https://nodejs.org).

```bash
node tools/levels.mjs new river "Lucky Friday"
node tools/levels.mjs tune
node tools/levels.mjs check
```

Play it right away by adding `?level=46` behind the address. All the words you can use are in [HOW TO ADD A LEVEL.md](HOW%20TO%20ADD%20A%20LEVEL.md).

### Change the balance or the words

Numbers are in [src/data/balance.js](src/data/balance.js). After a change, run `node tools/levels.mjs tune`. Words are in [src/data/text.js](src/data/text.js) and [src/view/words.js](src/view/words.js), once per language. A third language also needs changes to `setLang()` and the language buttons.

## What I learned

- The fun of a cooking game is in the waiting: something cooks while your hands do something else.
- Feel can be measured. A bot turns "too slow" into a percent.
- Keep rules and drawing apart, and testing gets easy.
- A system is only done when somebody adds something with it and it works.
- Prompting: saying "study first" early changed the whole timing. "Look at it and say what's wrong" found things no test saw.

## Credits and license

- Art: made from the project's own pictures and painted in code. The first pictures were made with an AI tool. [assets/ART.md](assets/ART.md) says where each piece came from
- Songs: all traditional, no known writer. Arranged and played live by this game, no recordings
- Built with Claude
- Fonts: [Baloo 2](https://github.com/EkType/Baloo2) and [Bungee](https://github.com/djrrb/Bungee), both SIL Open Font License

**The code is MIT**, see [LICENSE](LICENSE). Download it, change it, share it. **The art is not covered yet:** please ask before you reuse the pictures in `assets/`, `art-pipeline/` and `docs/pictures/`. The fonts keep their own license, which is in `assets/fonts/`.
