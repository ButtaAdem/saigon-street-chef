# How to add a level

You need Node (nodejs.org). Open a terminal in the folder of the game, where this file is.

1. Let the tool write the line: `node tools/levels.mjs new river "Lucky Friday"`
   It says which file and which line. The new level is the last one there, right above `],`.
2. Open that file and change what you like in that one line:
   ```js
   { n: 46, title: { en: 'Lucky Friday', vi: 'Thứ Sáu may mắn' }, menu: { pho: 3, banhmi: 2, trada: 1 }, guests: 15, pace: 'normal' },
   ```
   Keep the quotes, the commas and the number after `n`. The Vietnamese title is the same as the English one until you change it.
3. Run `node tools/levels.mjs tune`. It takes about 20 seconds. Three bots play everything and write the money goals.
4. Run `node tools/levels.mjs check`. It says "All 46 levels are fine", or in plain words which line to change. Then do step 3 again.

Done. The map, the card, the goals and the order all come from that line. Want to play it right now? Put `?level=46` behind the address of the game. Nothing is saved then.

**The words**
- `menu`: how often each dish is ordered. `banhmi trada pho caphe buncha goicuon comtam nuocmia`
- `pace`: `breather`, `easy`, `normal`, `rush` or `boss`. It sets how fast people come.
- `guests`: how many come, 8 to 22.

**If you want more, add it before the last `}`**
- `sky: 'night'` (or `'day'`, `'sunset'`, `'rain'`), `two: 0.4` (40 of 100 order two things), `news: { en: '...', vi: '...' }` (the line on the card)
- `families: true` (moms and kids), `boss: 'tu'` (Ông Tư comes last), `guestsNamed: [{ id: 'na', at: 4 }]`, `song: 'night'`
- `seed: 7` gives you other guests, when `tune` says the pace is off or the crowd feels wrong
- A ride is short: `{ n: 46, title: { en: '...', vi: '...' }, ride: true, stops: 3 },`

Add at the end of `river`, the last place. In `alley` or `market` it works too, but every later level gets a new number and old saves are off by one there.

Level files are code. Only use files you wrote or read yourself, not ones from strangers.
