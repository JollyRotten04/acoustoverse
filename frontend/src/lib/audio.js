// Tiny browser synth for the Jam and Practice prototypes: a metronome click and simple chords.
// The real player would stream recorded stems. Audio only starts after a user gesture.

/** @type {AudioContext | null} */
let ctx = null;

/** Returns the shared AudioContext (created on first use, after a click). */
export function audio() {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
        const AC = window.AudioContext ?? /** @type {any} */ (window).webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
}

/**
 * Metronome click.
 * @param {number} when  AudioContext time
 * @param {'accent' | 'beat' | 'sub'} kind
 * @param {number} [volume]
 */
export function click(when, kind = 'beat', volume = 0.6) {
    const a = audio();
    if (!a) return;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.frequency.value = kind === 'accent' ? 1500 : kind === 'beat' ? 1000 : 700;
    const v = (kind === 'sub' ? 0.35 : 1) * volume;
    gain.gain.setValueAtTime(v, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
    osc.connect(gain).connect(a.destination);
    osc.start(when);
    osc.stop(when + 0.06);
}

/**
 * A soft chord: semitone offsets above A3 (220 Hz).
 * @param {number} when
 * @param {number[]} semitones
 * @param {number} duration seconds
 * @param {number} [volume]
 * @param {number} [transpose] semitones
 * @param {OscillatorType} [wave]
 */
export function chord(when, semitones, duration, volume = 0.18, transpose = 0, wave = 'triangle') {
    const a = audio();
    if (!a) return;
    for (const s of semitones) {
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = wave;
        osc.frequency.value = 220 * Math.pow(2, (s + transpose) / 12);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(volume, when + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
        osc.connect(gain).connect(a.destination);
        osc.start(when);
        osc.stop(when + duration + 0.05);
    }
}

/**
 * A single note, semitones above A3. A bend glides the pitch by `bend` semitones
 * (negative for a whammy dive).
 * @param {number} when @param {number} semitone @param {number} duration
 * @param {{ wave?: OscillatorType, bend?: number, volume?: number }} [opts]
 */
export function note(when, semitone, duration = 0.6, { wave = 'triangle', bend = 0, volume = 0.25 } = {}) {
    const a = audio();
    if (!a) return;
    const osc = a.createOscillator();
    const gain = a.createGain();
    const f = 220 * Math.pow(2, semitone / 12);
    osc.type = wave;
    osc.frequency.setValueAtTime(f, when);
    if (bend) osc.frequency.exponentialRampToValueAtTime(f * Math.pow(2, bend / 12), when + duration * (bend < 0 ? 0.9 : 0.35));
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain).connect(a.destination);
    osc.start(when);
    osc.stop(when + duration + 0.05);
}
