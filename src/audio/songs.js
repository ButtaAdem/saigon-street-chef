// The four songs. All real Vietnamese folk songs with no known writer, so nobody owns them.
// `tune` is the song itself, note for note, and must stay the same as test/songs.json (a test checks it).
// Everything else (chords, second voice, fills, intro, turn, inter) was written for this game.
//
// How to read the notes: name:length in sixteenths. r is a rest. (X) is a quick note just before the next one.
// ~ goes on with the note before. | is a bar line. `bar` is how many sixteenths a bar has, `phrase` how many bars belong together.

export const SONGS = {
  'ly-cay-bong': {
    name: 'Lý cây bông', region: { en: 'Folk song, southern Vietnam', vi: 'Dân ca Nam Bộ' },
    bar: 8, bpm: 80, phrase: 4, root: 69, scale: [0, 3, 5, 7, 10],      // root: the home note, for sounds that have to fit
    tune: 'r:4 A4:2 G4:2 | A4:4 A4:2 G4:1 A4:1 | (A4) C5:2 (G4) E4:2 G4:2 E4:2 | G4:4 A4:1 G4:1 E4:1 G4:1 | A4:6 (G4) A4:2 | A4:2 G4:2 C4:2 G4:2 | E4:3 G4:1 A4:1 G4:1 E4:1 G4:1 | A4:6 D4:2 | E4:3 G4:1 E4:1 D4:1 C4:2 | A3:8 | (A3) C4:2 G3:2 A3:1 C4:1 D4:1 E4:1 | D4:6 D4:2 | E4:3 G4:1 E4:2 D4:1 C4:1 | A3:8 | (A3) C4:2 G3:2 A3:1 C4:1 D4:1 E4:1 | D4:6 D5:2 | E5:3 G5:1 E5:1 D5:1 C5:2 | A4:8 | (A4) C5:2 G4:2 A4:1 C5:1 D5:1 E5:1 | D5:6 D5:2 | E5:3 G5:1 E5:2 D5:1 C5:1 | A4:8 | (A4) C5:2 G4:2 A4:1 C5:1 D5:1 E5:1 | D5:8',
    chords: 'Am | Am | C | G | Am | C | C | Am | C | Am | C | Dm | C | Am | C | Dm | C | Am | C | Dm | C | Am | C | G',
    second: 'E4:4 C4:4 | C4:4 E4:4 | G4:4 C4:4 | D4:4 D4:2 C4:2 | C4:4 E4:4 | E4:4 E4:4 | C4:4 D4:2 C4:2 | E4:4 C4:2 A3:2 | G3:4 G3:4 | E4:2 G4:2 A4:4 | E4:4 E4:2 G4:2 | A4:4 G4:2 A4:2 | G4:4 C5:2 G4:2 | r:2 E4:2 A4:2 G4:2 | E4:4 E4:2 G4:2 | A4:4 G4:2 A4:2 | C5:4 G4:2 E4:2 | E4:4 C4:2 E4:2 | E4:4 E4:2 G4:2 | A4:4 G4:2 A4:2 | C5:4 C5:2 G4:2 | E4:4 G4:2 E4:2 | E4:4 D4:4 | A4:4 G4:4',
    fills: {
      5: 'r:2 C5:1 D5:1 E5:2 r:2',
      10: 'r:2 A4:1 C5:1 D5:1 E5:1 G5:2',
      12: 'r:2 A4:1 C5:1 D5:2 r:2',
      14: 'r:2 E5:1 D5:1 C5:1 A4:1 G4:2',
      16: 'r:2 A4:1 C5:1 D5:2 r:2',
      18: 'r:2 A5:1 G5:1 E5:1 D5:1 E5:2',
      20: 'r:2 A5:1 G5:1 A5:2 r:2',
      22: 'r:2 C5:1 D5:1 E5:1 G5:1 A5:2',
      24: 'r:2 D5:1 E5:1 G5:1 A5:1 C6:2',
    },
    intro: { chords: 'Am | C | G | Am', tune: 'E5:3 D5:1 C5:2 A4:2 | G4:4 A4:2 C5:2 | D5:3 C5:1 A4:2 G4:2 | A4:8' },
    turn: { chords: 'Dm | G', tune: 'r:2 E5:1 D5:1 C5:1 A4:1 G4:2 | A4:6 r:2' },
    inter: { chords: 'Am | Dm | C | G', tune: 'A4:2 C5:2 D5:2 E5:2 | D5:6 C5:1 D5:1 | E5:2 G5:2 E5:1 D5:1 C5:2 | D5:4 C5:1 A4:1 G4:2' },
  },
  'trong-com': {
    name: 'Trống cơm', region: { en: 'Folk song, northern Vietnam', vi: 'Dân ca Bắc Bộ' },
    bar: 16, bpm: 140, phrase: 4, root: 60, scale: [0, 2, 4, 7, 9],      // root: the home note, for sounds that have to fit
    tune: 'G3:4 G3:4 C4:4 C4:4 | C4:4 G3:6 G3:2 G3:4 | C4:4 C4:4 C4:2 C4:2 G3:2 F3:2 | G3:4 G3:4 C4:2 C4:2 G3:2 F3:2 | G3:4 G3:12 | C4:4 C4:6 D4:2 C4:4 | D4:4 E4:12 | C4:4 C4:6 D4:2 C4:4 | D4:4 E4:4 E4:2 E4:2 G3:4 | ~G3:4 G3:8 G3:2 A3:2 | G3:2 A3:2 C4:4 C4:2 C4:2 A3:2 G3:2 | A3:2 C4:2 G3:4 A3:4 C4:4 | A3:2 G3:2 G3:12 | G3:2 G3:2 C4:4 C4:2 C4:2 G3:2 A3:2 | G3:2 A3:2 C4:12 | G3:2 G3:2 C4:4 C4:2 C4:2 G3:2 A3:2 | G3:2 A3:2 C4:12 | C4:4 C4:4 D4:4 C4:4 | D4:4 G3:8 G4:4 | ~G4:2 A4:2 G4:4 E4:4 E4:2 G4:2 | E4:2 D4:2 E4:12 | E4:2 D4:2 E4:4 G4:4 G4:4 | E4:2 D4:2 C4:4 A3:4 A3:2 C4:2 | A3:2 G3:2 G3:12 | G3:4 E3:4 G3:4 E3:2 G3:2 | E3:2 D3:2 C3:12 | G3:4 E3:4 G3:4 E3:2 G3:2 | E3:2 D3:2 C3:12',
    chords: 'C | C | C F | C F | G C | F | G C | F | C | C | C Am | F C | C | C Am | Am | C Am | F | F | G | C | Am | C | Am F | C | C | G C | Am C | C',
    second: 'E3:8 G3:8 | E3:8 D3:4 E3:4 | E3:8 A3:4 D3:4 | E3:8 A3:4 D3:4 | D3:4 r:4 C4:2 D4:2 E4:4 | A3:8 G3:4 A3:4 | G3:4 G3:4 C4:4 G3:4 | A3:8 G3:4 A3:4 | G3:4 C4:4 C4:4 E3:4 | r:4 C4:2 D4:2 E4:4 E3:4 | E3:4 G3:4 A3:4 E3:4 | F3:4 E3:4 F3:4 G3:4 | F3:2 E3:2 r:4 G4:2 E4:2 D4:4 | E3:4 G3:4 A3:4 E3:4 | E3:4 A3:4 G3:4 A3:4 | E3:4 G3:4 A3:4 E3:4 | E3:4 F3:4 A3:4 G3:4 | A3:4 F3:4 G3:4 A3:4 | G3:4 D3:4 D4:4 C4:4 | E4:4 C4:4 G3:4 C4:4 | C4:2 G3:2 C4:4 A3:4 C4:4 | C4:2 G3:2 C4:4 E4:4 C4:4 | C4:2 G3:2 A3:4 A3:4 F3:4 | F3:2 E3:2 r:4 C4:2 D4:2 E4:4 | E4:4 C4:4 D4:4 C4:4 | C4:2 G3:2 G3:4 E3:4 G3:4 | C4:4 A3:4 D4:4 C4:4 | C4:2 G3:2 E4:2 D4:2 C4:4 G3:4',
    fills: {
      5: 'r:8 E4:2 G4:2 A4:2 G4:2',
      7: 'r:8 G4:2 A4:2 G4:2 E4:2',
      13: 'r:8 G4:1 A4:1 C5:2 A4:2 G4:2',
      15: 'r:8 E4:2 D4:2 C4:2 D4:2',
      17: 'r:8 A4:2 G4:2 E4:2 D4:2',
      21: 'r:8 G4:2 A4:2 C5:2 A4:2',
      24: 'r:8 C4:1 D4:1 E4:1 G4:1 A4:2 G4:2',
      26: 'r:8 E4:2 G4:2 A4:2 G4:2',
      28: 'r:8 C4:1 D4:1 E4:1 G4:1 A4:1 C5:1 D5:1 E5:1',
    },
    intro: { chords: 'C | G', tune: 'C4:2 D4:2 E4:2 G4:2 A4:4 G4:4 | E4:2 D4:2 C4:2 D4:2 G3:8' },
    turn: { chords: 'F | G', tune: 'A4:4 G4:2 E4:2 D4:4 C4:4 | D4:8 r:8' },
    inter: { chords: 'C | Am | F | G', tune: 'E4:2 G4:2 A4:4 G4:2 E4:2 D4:4 | E4:8 C4:2 D4:2 E4:4 | A4:2 G4:2 E4:4 D4:2 C4:2 A3:4 | D4:6 E4:2 D4:8' },
  },
  'bac-kim-thang': {
    name: 'Bắc kim thang', region: { en: 'Children\'s folk song, southern Vietnam', vi: 'Đồng dao Nam Bộ' },
    bar: 8, bpm: 96, phrase: 4, root: 67, scale: [0, 2, 4, 7, 9],      // root: the home note, for sounds that have to fit
    tune: 'r:4 B4:2 A4:2 | G4:3 D4:1 G4:2 A4:1 G4:1 | E4:4 E4:2 G4:2 | D4:3 D4:1 D4:2 G4:2 | E4:4 B4:2 B4:2 | D4:3 E4:1 D4:2 E4:2 | B4:4 B4:2 B4:2 | B4:3 B4:1 E4:2 E4:1 G4:1 | A4:4 A4:2 A4:2 | A4:3 B4:1 B4:2 E4:1 G4:1 | D4:4 G4:2 D4:2 | E4:2 E4:1 G4:1 D4:2 B4:2 | G4:2 D4:2 G4:2 r:2',
    chords: 'G | G | C | G | Em | G | G | Em | D | D Em | G | C G | G',
    second: 'D4:4 G4:2 E4:2 | B3:4 B3:2 D4:2 | C4:4 C4:2 B3:2 | B3:4 B3:2 D4:2 | B3:4 G4:2 E4:2 | B3:4 B3:2 G3:2 | G4:4 D4:2 G4:2 | G4:4 B3:2 B3:2 | D4:4 E4:2 D4:2 | D4:4 G4:2 B3:2 | B3:4 D4:2 B3:2 | C4:4 B3:2 G4:2 | B3:2 B3:2 D4:2 r:2',
    fills: {
      3: 'r:2 G4:1 B4:1 r:4',
      5: 'r:2 E5:1 D5:1 r:4',
      7: 'r:2 D5:1 E5:1 r:4',
      9: 'r:2 D5:1 B4:1 r:4',
      11: 'r:2 B4:1 D5:1 r:4',
      13: 'r:6 D5:1 E5:1',
    },
    intro: { chords: 'G | G', tune: 'D4:1 E4:1 G4:2 B4:2 A4:2 | G4:4 r:4' },
    turn: { chords: 'C | D', tune: 'E5:2 D5:2 B4:2 A4:2 | D5:2 r:2 D4:1 E4:1 G4:1 A4:1' },
    inter: { chords: 'G | Em | C | D', tune: 'G4:2 B4:2 D5:2 B4:2 | E5:3 D5:1 B4:2 G4:2 | A4:2 G4:1 A4:1 G4:2 E4:2 | D4:4 r:2 D5:1 B4:1' },
  },
  'ly-ngua-o': {
    name: 'Lý ngựa ô', region: { en: 'Folk song, southern Vietnam', vi: 'Dân ca Nam Bộ' },
    bar: 16, bpm: 110, phrase: 4, root: 67, scale: [0, 2, 5, 7, 9],      // root: the home note, for sounds that have to fit
    tune: 'r:4 E5:3 D5:1 C5:2 G5:2 A4:2 C5:2 | D5:16 | r:4 E5:3 D5:1 C5:2 G5:2 A4:2 C5:2 | D5:6 A4:1 C5:1 D5:4 E5:4 | r:2 G5:4 E5:2 G5:4 A4:2 C5:2 | D5:8 E5:3 D5:1 C5:2 E5:2 | D5:6 D5:2 D5:4 E5:2 G5:2 | r:2 (A4) C5:4 A4:2 A4:2 C5:2 (A4) G4:4 | r:2 D5:4 E5:2 D5:4 E5:2 G5:2 | r:2 (A4) C5:4 C5:2 C5:4 A4:2 G4:2 | E5:4 G5:2 D5:4 C5:2 A4:2 G4:2 | G4:12 D4:4 | (G4) A4:4 D5:2 C5:4 A4:4 G4:2 | D4:4 r:2 A4:4 G4:2 D4:4 | r:4 A4:2 G4:2 F4:4 (D4) C4:4 | G4:12 D4:4 | (G4) A4:4 D5:2 C5:4 A4:4 G4:2 | D4:4 r:2 A4:4 G4:2 D4:4 | r:4 A4:2 G4:2 F4:2 C5:2 (D4) C4:4 | G4:4 r:12',
    chords: 'C F | G | C F | G C | C F | G C | G | Am C | G | Am F | C G | G | Dm | Dm G | F F F C | G | Dm | Dm G | F F F C | G',
    second: 'G4:4 G4:4 E4:4 F4:4 | G4:4 A4:4 G4:4 D4:4 | G4:4 G4:4 E4:4 F4:4 | G4:4 F4:4 G4:4 C5:4 | C5:4 C5:4 E5:4 F4:4 | G4:4 A4:4 G4:4 G4:4 | A4:4 G4:4 G4:4 C5:4 | A4:2 E4:6 E4:4 E4:4 | G4:8 A4:4 C5:4 | A4:4 E4:4 F4:4 E4:4 | C5:4 C5:2 G4:4 E4:2 E4:2 D4:2 | D4:4 D5:2 E5:2 G5:4 G3:4 | F4:4 F4:2 E4:4 F4:4 D4:2 | A3:4 D4:6 D4:2 G3:4 | C4:4 C4:4 A3:4 E4:4 | D4:4 D5:2 E5:2 D5:4 G3:4 | F4:4 F4:2 E4:4 F4:4 D4:2 | A3:4 D4:6 D4:2 G3:4 | C4:4 C4:4 A3:4 E4:4 | D4:4 D5:2 E5:2 G5:2 E5:2 D5:4',
    fills: {
      2: 'r:4 D5:1 E5:1 G5:2 A5:2 G5:2 E5:2 r:2',
      6: 'r:2 G5:1 A5:1 G5:2 r:10',
      12: 'r:4 G4:1 A4:1 C5:1 D5:1 E5:2 D5:2 r:4',
      16: 'r:4 E5:1 D5:1 C5:1 A4:1 G4:2 A4:2 r:4',
      20: 'r:4 G4:1 A4:1 C5:1 D5:1 E5:1 G5:1 A5:1 C6:1 r:4',
    },
    intro: { chords: 'C | G', tune: 'C5:2 D5:2 E5:2 G5:2 A5:4 G5:4 | E5:2 D5:2 C5:2 A4:2 G4:8' },
    turn: { chords: 'F | G', tune: 'A4:2 C5:2 D5:4 C5:2 A4:2 G4:4 | D5:6 r:10' },
    inter: { chords: 'Am | F | C | G', tune: 'E5:2 D5:2 C5:4 A4:4 C5:2 D5:2 | C5:2 A4:2 G4:4 F4:4 A4:2 C5:2 | E5:6 G5:2 E5:2 D5:2 C5:4 | D5:8 A4:2 C5:2 D5:4' },
  },
};

// For the credits screen. The law in Vietnam asks for the region of a folk song.
export const credits = lang => Object.values(SONGS).map(s => `${s.name}: ${s.region[lang] || s.region.en}`);
export const CREDIT_NOTE = {
  en: 'Traditional songs. Arranged and played live by this game, no recordings.',
  vi: 'Nhạc dân gian. Trò chơi tự hòa âm và tự chơi, không dùng bản thu nào.',
};

// ---- reading the notes
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midiOf = name => 12 * (+name.slice(-1) + 1) + NAMES[name[0]];

// One text to a list of bars. A note: { at, len, midi, grace }, all in sixteenths from the bar line.
export function readBars(text) {
  let before = null, grace = null;
  return text.split('|').map(part => {
    const bar = [];
    let at = 0;
    for (const word of part.trim().split(/\s+/)) {
      if (word[0] === '(') { grace = midiOf(word.slice(1, -1)); continue; }
      const [name, n] = word.split(':'), len = +n;
      if (name[0] === '~') before.len += len;
      else if (name !== 'r') { before = { at, len, midi: midiOf(name), grace }; grace = null; bar.push(before); }
      at += len;
    }
    bar.total = at;
    return bar;
  });
}

// Chords: open and simple, only notes the song itself has (and the bass note).
const CHORDS = { C: [0, 7, 4], G: [7, 2, 11], Am: [9, 4, 0], Dm: [2, 9, 5], Em: [4, 11, 7], F: [5, 0, 9], D: [2, 9, 6] };
export function readChords(text, song) {
  const inSong = new Set(song.scale.map(n => (n + song.root) % 12));
  return text.split('|').map(b => b.trim().split(/\s+/).map(name => ({ name, root: CHORDS[name][0], notes: CHORDS[name].filter((n, i) => i < 1 || inSong.has(n)) })));
}
