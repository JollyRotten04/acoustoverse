// Sample data for Jam and Practice. Replace with API data later.
// XP, levels, streaks and leaderboards must be calculated and stored by the server: anything
// computed in the browser can be edited by the player, so it's display-only here.

/** Part codes used in the song list. */
export const PARTS = /** @type {Record<string, string>} */ ({
    LG: 'Lead guitar', RG: 'Rhythm guitar', BS: 'Bass', DR: 'Drums', VO: 'Vocals',
    VN: 'Violin', PN: 'Piano', SY: 'Synth'
});

/** Which instrument filter each part belongs to. */
export const PART_GROUP = /** @type {Record<string, string>} */ ({
    LG: 'Guitar', RG: 'Guitar', BS: 'Bass', DR: 'Drums', VO: 'Vocals', VN: 'Strings', PN: 'Keys & synth', SY: 'Keys & synth'
});

export const songs = [
    { slug: 'low-tide', title: 'Low Tide', artist: 'Jonah Okafor', genre: 'Indie folk', parts: ['LG', 'RG', 'BS', 'DR', 'VO', 'VN'], difficulty: 3, tuning: 'Standard', bpm: 84, key: 'Dm', best: { pct: 64, part: 'Lead' }, xp: 60, color: 'bg-orange-600', lyrics: true, verified: true, popular: 98, techniques: ['hammer-on', 'pull-off', 'slide', 'bend'] },
    { slug: 'salt-and-glass', title: 'Salt & Glass', artist: 'The Velvet Static', genre: 'Alt rock', parts: ['LG', 'RG', 'BS', 'DR', 'VO', 'PN'], difficulty: 4, tuning: 'Drop D', bpm: 102, key: 'D', best: null, xp: 80, color: 'bg-orange-900', lyrics: true, verified: true, popular: 77, techniques: ['palm muting', 'power chords'] },
    { slug: 'harbour-lights', title: 'Harbour Lights', artist: 'Harbour Records sessions', genre: 'Lo-fi', parts: ['RG', 'BS', 'DR', 'PN', 'SY'], difficulty: 2, tuning: 'Standard', bpm: 92, key: 'G', best: null, xp: 40, color: 'bg-teal-700', lyrics: false, verified: true, popular: 64, techniques: ['strumming'] },
    { slug: 'greensleeves', title: 'Greensleeves', artist: 'Traditional · arr. Ana Lima', genre: 'Folk', parts: ['LG', 'VN', 'PN'], difficulty: 2, tuning: 'Standard', bpm: 70, key: 'Am', best: { pct: 81, part: 'Lead' }, xp: 40, color: 'bg-emerald-700', lyrics: true, verified: true, popular: 88, techniques: ['fingerstyle'] },
    { slug: 'scarborough-fair', title: 'Scarborough Fair', artist: 'Traditional · arr. community', genre: 'Folk', parts: ['LG', 'VO', 'VN'], difficulty: 2, tuning: 'DADGAD', bpm: 76, key: 'Dm', best: null, xp: 40, color: 'bg-stone-700', lyrics: true, verified: false, popular: 52, techniques: ['fingerstyle', 'open tuning'] },
    { slug: 'midnight-tram', title: 'Midnight Tram', artist: 'Kofi Mensah', genre: 'Electronic', parts: ['BS', 'DR', 'SY'], difficulty: 5, tuning: 'Standard', bpm: 128, key: 'Fm', best: null, xp: 100, color: 'bg-indigo-700', lyrics: false, verified: true, popular: 71, techniques: ['slap', 'syncopation'] },
    { slug: 'event-horizon', title: 'Event Horizon', artist: 'Abyssal Choir', genre: 'Metal', parts: ['LG', 'RG', 'BS', 'DR'], difficulty: 5, tuning: 'Standard', bpm: 162, key: 'Em', best: null, xp: 666, color: 'bg-stone-950', lyrics: false, verified: true, popular: 66, techniques: ['shred', 'sweep picking', 'tapping', 'pinch harmonics', 'harmonic minor', 'breakdown', 'whammy'] }
];

export const continuePlaying = [
    { slug: 'low-tide', title: 'Low Tide', meta: 'Jonah Okafor · Lead guitar', pct: 64, color: 'bg-orange-600' },
    { slug: 'greensleeves', title: 'Greensleeves', meta: 'Traditional · Fingerstyle', pct: 81, color: 'bg-emerald-700' },
    { slug: 'salt-and-glass', title: 'Sundays in Alfama', meta: 'The Velvet Static · Bass', pct: 92, color: 'bg-purple-700' }
];

/** The player's level (display only; from the server in production). */
export const level = { n: 7, name: 'Groove Builder', xp: 2340, next: 3000, nextName: 'Pocket Player', streak: 6, multiplier: 1.2, goalMin: 18, goalTarget: 25, lessonsDone: 14 };

export const jammingNow = [
    { initials: 'AL', name: 'Ana Lima', color: 'bg-purple-700', what: 'Greensleeves · Violin', href: '/profile/ana-lima' },
    { initials: 'KM', name: 'Kofi Mensah', color: 'bg-blue-700', what: 'Midnight Tram · Drums', href: null }
];

/** Low Tide: chords per bar and section markers (16-bar excerpt). */
export const lowTide = {
    chords: ['Dm', 'Bb', 'Dm', 'Bb', 'F', 'C', 'Gm', 'Bb', 'F', 'A', 'Bb', 'C', 'Dm', 'Bb', 'F', 'Dm'],
    sections: [
        { name: 'Intro', from: 1, to: 2 },
        { name: 'Verse', from: 3, to: 6 },
        { name: 'Chorus', from: 7, to: 10 },
        { name: 'Bridge', from: 11, to: 12 },
        { name: 'Outro', from: 13, to: 16 }
    ],
    // Lead guitar notes per bar: [string (0 = high e), fret, technique?]. Eight eighth-note slots.
    riffs: /** @type {Record<string, ([number, number, string?] | null)[]>} */ ({
        Dm: [[1, 3], [0, 1, 'h'], [0, 3], [0, 5, '/'], null, [0, 3, 'p'], [0, 1], null],
        Bb: [[1, 3], [0, 1, 'h'], [0, 3], [0, 6], [0, 5], [0, 3, 'p'], [0, 1], null],
        F: [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], null, [0, 5, 'full'], null],
        C: [[1, 1], [0, 0], [1, 1], [2, 0], [0, 3, '~'], null, [0, 0], null],
        Gm: [[1, 3], [0, 3, '/'], [0, 6], [0, 10, 'full'], [0, 8], [0, 6], [0, 6], [0, 3]],
        A: [[0, 5], [0, 9, '/'], [0, 8], [0, 9, 'h'], [0, 12, '~'], null, null, null]
    })
};

/** Chord shapes: frets from low E to high e (-1 = muted), and a starting fret. */
export const chordShapes = /** @type {Record<string, { frets: number[], base?: number }>} */ ({
    Dm: { frets: [-1, -1, 0, 2, 3, 1] },
    Bb: { frets: [-1, 1, 3, 3, 3, 1] },
    F: { frets: [1, 3, 3, 2, 1, 1] },
    C: { frets: [-1, 3, 2, 0, 1, 0] },
    Gm: { frets: [3, 5, 5, 3, 3, 3], base: 3 },
    A: { frets: [-1, 0, 2, 2, 2, 0] },
    Em: { frets: [0, 2, 2, 0, 0, 0] },
    E: { frets: [0, 2, 2, 1, 0, 0] },
    Am: { frets: [-1, 0, 2, 2, 1, 0] },
    B: { frets: [-1, 2, 4, 4, 4, 2], base: 2 },
    E5: { frets: [0, 2, 2, -1, -1, -1] },
    F5: { frets: [1, 3, 3, -1, -1, -1] }
});

/** Note names of chord roots, for the browser synth (semitones above A3 = 220 Hz). */
export const CHORD_NOTES = /** @type {Record<string, number[]>} */ ({
    Dm: [5, 9, 12], Bb: [1, 5, 8], F: [-4, 0, 3], C: [3, 7, 10], Gm: [-2, 1, 5], A: [0, 4, 7],
    Em: [-5, -2, 2], E: [-5, -1, 2], Am: [0, 3, 7], B: [2, 6, 9], E5: [-5, 2], F5: [-4, 3]
});

export const skillPaths = [
    { id: 'timing', name: 'Timing & rhythm', done: 6, total: 8, color: 'bg-blue-700', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2' },
    { id: 'syncopation', name: 'Syncopation & groove', done: 1, total: 6, color: 'bg-orange-700', icon: 'M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0' },
    { id: 'theory', name: 'Music theory', done: 4, total: 12, color: 'bg-indigo-700', icon: 'M5 4h14v16H5zM9 8h6M9 12h6M9 16h4' },
    { id: 'ear', name: 'Ear training', done: 2, total: 10, color: 'bg-purple-700', icon: 'M8 10a4 4 0 118 0c0 3-3 3-3 6a2 2 0 01-4 0' },
    { id: 'technique', name: 'Technique', done: 1, total: 9, color: 'bg-teal-700', icon: 'M6 4v16M10 4v16M14 4v16M18 4v16' },
    { id: 'sight', name: 'Sight-reading', done: 0, total: 8, color: 'bg-amber-700', icon: 'M3 7h18M3 12h18M3 17h18' },
    { id: 'improv', name: 'Improvisation', done: 0, total: 7, color: 'bg-rose-700', icon: 'M3 12h4l3-7 4 14 3-7h4' },
    { id: 'harmony', name: 'Harmony & songwriting', done: 0, total: 6, color: 'bg-emerald-700', icon: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3' }
];

export const syncopationLessons = [
    { n: 1, title: 'Syncopation 1: What is an off-beat?', sub: 'Counting “&” and feeling the gap', state: 'done', earned: 150 },
    { n: 2, title: 'Syncopation 2: Off-beat eighths', sub: 'Accents on the “&” while the pulse stays steady', state: 'current', theory: true, runs: 2 },
    { n: 3, title: 'Syncopation 3: Anticipations & ties', sub: 'Pushing chords ahead of the bar line', state: 'locked' },
    { n: 4, title: 'Syncopation 4: Sixteenth-note funk', sub: 'The “e” and “a” of the beat', state: 'locked' },
    { n: 5, title: 'Syncopation 5: Swing vs. straight', sub: 'Triplet feel and shuffle', state: 'locked' }
];

export const drills = [
    { title: 'Metronome tap-off', sub: 'Hold 92 BPM for 32 beats within ±25 ms', href: '/practice/gym?tool=rhythm' },
    { title: 'Interval sprint', sub: 'Name 20 intervals by ear, any instrument', href: '/practice/gym?tool=ear' },
    { title: 'Chord-change race', sub: 'Dm → Bb → F → C, clean, at rising tempo', href: '/practice/gym?tool=metronome' },
    { title: 'Sight-read a bar', sub: 'One new random bar every day', href: '/practice/gym?tool=fretboard' }
];

export const quests = [
    { title: 'Clear 3 song playthroughs', xp: 120, done: 2, total: 3 },
    { title: 'Pass an ear-training assessment', xp: 80, done: 0, total: 1 },
    { title: 'Practise 5 of 7 days', xp: 100, done: 4, total: 5 }
];

export const leaderboard = [
    { initials: 'AL', name: 'Ana Lima', xp: 1120, color: 'bg-purple-700' },
    { initials: 'KM', name: 'Kofi Mensah', xp: 940, color: 'bg-blue-700' },
    { initials: 'MR', name: 'You', xp: 815, color: 'bg-orange-700', me: true },
    { initials: 'JO', name: 'Jonah Okafor', xp: 610, color: 'bg-teal-700' }
];

export const badges = [
    { name: 'On the grid', earned: true }, { name: 'Off-beat', earned: true }, { name: '7-day streak', earned: true },
    { name: 'First clear', earned: true }, { name: 'Perfect pitch-ish', earned: true }, { name: 'Polyrhythm', earned: false },
    { name: 'Modal master', earned: false }, { name: 'Band-ready', earned: false }
];

export const xpRules = [
    ['Finish a theory section', '+10'], ['Pass practice (3 runs ≥ 80%)', '+40'], ['Pass the assessment', '+100'],
    ['…first try bonus', '+50'], ['Song playthrough ≥ 80%', '+20 to +100'], ['Quick drill', '+15'], ['Daily streak multiplier', '×1.1 → ×1.5']
];

// ---------------------------------------------------------------------------------------------
// Tabs. Every song in this prototype plays the Low Tide excerpt, except Event Horizon below.

/** @typedef {[number, number, string?]} TabNote  string (0 = high e), fret, technique */
/**
 * A bar: its chord, how many slots it's split into (8 = eighth notes, 16 = sixteenths),
 * whether it's in half time (each slot lasts twice as long), and a note, a chord of notes,
 * or a rest (null) in each slot.
 * @typedef {{ chord: string, div?: number, half?: boolean, notes: (TabNote | TabNote[] | null)[] }} TabBar
 */
/**
 * @typedef {{ keySig: string, wave?: OscillatorType, sections: { name: string, from: number, to: number }[], bars: TabBar[] }} Tab
 */

/**
 * Technique tags: h hammer-on, p pull-off, / slide, ~ vibrato, full / half bend, t tap,
 * PH pinch harmonic, PM palm mute, sw sweep, dive and squeal whammy.
 */
export const TECHNIQUE_LABEL = /** @type {Record<string, string>} */ ({
    h: 'h', p: 'p', '/': '/', '~': '~', full: 'full', half: '½', t: 'T', PH: 'P.H.', PM: 'PM', sw: 'sweep', dive: 'dive', squeal: 'squeal'
});

/** @type {Tab} */
export const lowTideTab = {
    keySig: 'F',
    sections: lowTide.sections,
    bars: lowTide.chords.map((c) => ({ chord: c, notes: /** @type {(TabNote | null)[]} */ (lowTide.riffs[c]) }))
};

// Easter egg: an original shred piece in E harmonic minor (with an E Phrygian-dominant run).
/** @type {TabNote} */ const C0 = [5, 0, 'PM']; // palm-muted open low E chug

/** @type {Tab} */
export const eventHorizonTab = {
    keySig: 'G',
    wave: 'sawtooth',
    sections: [
        { name: 'Intro', from: 1, to: 2 },
        { name: 'Shred', from: 3, to: 6 },
        { name: 'Sweeps', from: 7, to: 8 },
        { name: 'Tapping', from: 9, to: 10 },
        { name: 'Breakdown', from: 11, to: 12 },
        { name: 'Bends', from: 13, to: 14 },
        { name: 'Outro', from: 15, to: 16 }
    ],
    bars: [
        // Intro: galloping chugs with Phrygian F and G# passing notes
        { chord: 'Em', div: 16, notes: [C0, null, C0, C0, C0, null, C0, C0, [5, 1], null, C0, C0, [5, 3], null, C0, C0] },
        { chord: 'Em', div: 16, notes: [C0, null, C0, C0, C0, null, C0, C0, [5, 1], null, [5, 4], [5, 3], [3, 5, 'PH'], null, null, null] },
        // Shred: three-notes-per-string E harmonic minor, up then down
        { chord: 'Em', div: 16, notes: [[5, 12], [5, 14], [5, 15], [4, 12], [4, 14], [4, 15], [3, 13], [3, 14], [3, 16], [2, 12], [2, 14], [2, 16], [1, 13], [1, 16], [1, 17], [0, 15]] },
        { chord: 'Em', div: 16, notes: [[0, 17], [0, 15], [0, 14], [0, 12], [1, 17], [1, 16], [1, 13], [2, 16], [2, 14], [2, 12], [3, 16], [3, 14], [3, 13], [4, 15], [4, 14], [4, 12]] },
        // E Phrygian dominant sequence in fours
        { chord: 'E', div: 16, notes: [[1, 5], [1, 6], [0, 4], [0, 5], [1, 6], [0, 4], [0, 5], [0, 7], [0, 4], [0, 5], [0, 7], [0, 8], [0, 5], [0, 7], [0, 8], [0, 10]] },
        { chord: 'Am', div: 16, notes: [[0, 12], [0, 10], [0, 8], [0, 7], [1, 8], [1, 6], [1, 5], [2, 7], [2, 5], [2, 4], [2, 7, 'full'], null, null, null, C0, C0] },
        // Sweeps: E minor, then B major (with the harmonic-minor D#)
        { chord: 'Em', div: 16, notes: [[4, 7, 'sw'], [3, 9], [2, 9], [1, 8], [0, 7], [0, 12], [0, 7], [1, 8], [2, 9], [3, 9], [4, 7], [3, 9], [2, 9], [1, 8], [0, 7], [0, 12]] },
        { chord: 'B', div: 16, notes: [[4, 2, 'sw'], [3, 4], [2, 4], [1, 4], [0, 2], [0, 7], [0, 2], [1, 4], [2, 4], [3, 4], [4, 2], [3, 4], [2, 4], [1, 4], [0, 2], [0, 7]] },
        // Tapping: tap, pull, pull, hammer, with a groovier, gappier second bar
        { chord: 'Em', div: 16, notes: [[1, 17, 't'], [1, 13, 'p'], [1, 8, 'p'], [1, 13, 'h'], [1, 17, 't'], [1, 13, 'p'], [1, 8, 'p'], [1, 13, 'h'], [1, 19, 't'], [1, 16, 'p'], [1, 13, 'p'], [1, 16, 'h'], [1, 19, 't'], [1, 16, 'p'], [1, 13, 'p'], [1, 16, 'h']] },
        { chord: 'C', div: 16, notes: [[0, 15, 't'], [0, 12, 'p'], [0, 8, 'p'], null, [0, 17, 't'], [0, 12, 'p'], null, [0, 8, 'p'], [0, 19, 't'], [0, 15, 'p'], [0, 12, 'p'], [0, 8, 'p'], [0, 20, 't'], null, [0, 12, 'p'], [0, 11, 'p']] },
        // Breakdown out of nowhere: half time, chugs, F5 stabs, pinch-harmonic squeal
        { chord: 'E5', div: 8, half: true, notes: [C0, C0, null, C0, [[5, 1], [4, 3]], null, C0, [[5, 0], [4, 2]]] },
        { chord: 'F5', div: 8, half: true, notes: [C0, null, C0, C0, [[5, 1], [4, 3]], null, [2, 9, 'PH'], null] },
        // Melodic bends
        { chord: 'Em', div: 8, notes: [[1, 15, 'full'], null, null, [0, 12], [1, 13], [1, 16, 'half'], null, [0, 12, '~']] },
        { chord: 'B', div: 8, notes: [[0, 15, 'full'], null, [0, 17], [0, 15], [0, 14], [0, 12], [1, 16, 'half'], [0, 11, '~']] },
        // Outro: gallop, whammy squeal, and a dive on the last chord
        { chord: 'Em', div: 16, notes: [C0, null, C0, C0, C0, null, C0, C0, C0, null, C0, C0, [3, 5, 'PH'], null, [2, 12, 'squeal'], null] },
        { chord: 'E5', div: 8, notes: [[[5, 0, 'dive'], [4, 2], [3, 2]], null, null, null, null, null, null, null] }
    ]
};


/** @param {string} slug */
export const findSong = (slug) => songs.find((s) => s.slug === slug);
/** @param {string} slug @returns {Tab} */
export const tabFor = (slug) => (slug === 'event-horizon' ? eventHorizonTab : lowTideTab);
