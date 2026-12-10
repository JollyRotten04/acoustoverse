<script>
    import Icon from '#lib/Icon.svelte';
    import Header from '../../components/Header.svelte';
    import MusicianOnly from '../../components/MusicianOnly.svelte';
    import { onDestroy, onMount, untrack } from 'svelte';
    import { page } from '$app/state';
    import { chordShapes, CHORD_NOTES, PARTS, tabFor, TECHNIQUE_LABEL } from '#lib/jam.js';
    import { audio, click, chord, note } from '#lib/audio.js';
    import SheetMusic from '../../components/Jam/SheetMusic.svelte';
    import SpeedMenu from '../../components/Jam/SpeedMenu.svelte';

    let { data } = $props();
    let song = $derived(data.song);

    // Each song's tab (most songs share the Low Tide excerpt in this prototype).
    let tab = $derived(tabFor(song.slug));
    let BARS = $derived(tab.bars.length);
    /** Slots in a bar: 8 = eighth notes, 16 = sixteenths. @param {number} b */
    const divOf = (b) => tab.bars[b]?.div ?? 8;
    /** The notes in a slot, as a list (a chord, one note, or none for a rest). @param {number} b @param {number} i */
    function notesAt(b, i) {
        const n = tab.bars[b]?.notes[i];
        if (!n) return [];
        return /** @type {import('#lib/jam.js').TabNote[]} */ (Array.isArray(n[0]) ? n : [n]);
    }
    const TRACKS = [
        { code: 'LG', name: 'Lead guitar', sub: 'Electric · clean', color: 'bg-orange-600' },
        { code: 'RG', name: 'Rhythm guitar', sub: 'Acoustic · strummed', color: 'bg-blue-700' },
        { code: 'BS', name: 'Bass', sub: '4-string · fingers', color: 'bg-teal-700' },
        { code: 'DR', name: 'Drums', sub: 'Kit · 4 voices', color: 'bg-red-700' },
        { code: 'VO', name: 'Vocals', sub: 'Lead vocal · lyrics', color: 'bg-purple-700' },
        { code: 'PN', name: 'Piano', sub: 'Grand · chords', color: 'bg-amber-700' },
        { code: 'VN', name: 'Violin', sub: 'Bowed · chorus & bridge', color: 'bg-emerald-700' },
        { code: 'SY', name: 'Synth pad', sub: 'Analog · sustained', color: 'bg-indigo-700' }
    ];
    // Track mixer state: volume 0–100, mute, solo.
    let mixer = $state(Object.fromEntries(TRACKS.map((t) => [t.code, { vol: t.code === 'LG' ? 80 : 60, mute: false, solo: false }])));
    const requestedPart = page.url.searchParams.get('part');
    let part = $state(TRACKS.some((t) => t.code === requestedPart) ? /** @type {string} */ (requestedPart) : 'LG');
    let anySolo = $derived(Object.values(mixer).some((m) => m.solo));
    /** @param {string} code */
    const audible = (code) => (anySolo ? mixer[code].solo : !mixer[code].mute) && mixer[code].vol > 0;

    // Transport
    let playing = $state(false);
    let bar = $state(0); // 0-based
    let slot = $state(0);
    let SLOTS = $derived(divOf(bar));
    let speed = $state(1);
    let transpose = $state(0);
    let capo = $state(0);
    let clickOn = $state(true);
    let countIn = $state(true);
    let counting = $state(0); // beats left in count-in
    let mode = $state(page.url.searchParams.get('mode') === 'playthrough' ? 'playthrough' : 'practice');
    let loopOn = $state(false);
    let pickingLoop = $state(false);
    let loopFrom = $state(0);
    let loopTo = $state(untrack(() => BARS - 1));
    let speedTrainer = $state(false);
    let view = $state('tab');
    let size = $state('M');
    let showRhythm = $state(true);
    let liked = $state(false);
    let showCredits = $state(false);
    let audioOn = $state(true);

    let bpm = $derived(song.bpm);
    let beatSec = $derived(60 / bpm / speed);
    /** Seconds per bar; half-time bars last twice as long. @param {number} b */
    const barSec = (b) => 4 * beatSec * (tab.bars[b]?.half ? 2 : 1);
    let slotSec = $derived(barSec(bar) / SLOTS);
    let totalSec = $derived(tab.bars.reduce((t, _, b) => t + barSec(b), 0));
    let elapsed = $derived(tab.bars.slice(0, bar).reduce((t, _, b) => t + barSec(b), 0) + (slot / SLOTS) * barSec(bar));
    const fmt = (/** @type {number} */ s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    const NAMES = ['A', 'Bb', 'B', 'C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab'];
    /** Transposed chord name. @param {string} c */
    function tName(c) {
        if (!transpose) return c;
        const m = c.match(/^([A-G][b#]?)(.*)$/);
        if (!m) return c;
        const alias = /** @type {Record<string, string>} */ ({ 'A#': 'Bb', Db: 'C#', 'D#': 'Eb', Gb: 'F#', 'G#': 'Ab' });
        const i = NAMES.indexOf(alias[m[1]] ?? m[1]);
        return NAMES[(((i + transpose) % 12) + 12) % 12] + m[2];
    }
    let currentChord = $derived(tab.bars[bar]?.chord ?? '');
    let uniqueChords = $derived([...new Set(tab.bars.map((b) => b.chord))]);
    let sectionAt = (/** @type {number} */ b) => tab.sections.find((s) => s.from === b + 1);
    let currentNote = $derived(notesAt(bar, slot)[0] ?? null);
    let usedTechniques = $derived([...new Set(tab.bars.flatMap((tb, b) => tb.notes.flatMap((_, i) => notesAt(b, i).map((n) => n[2] ?? ''))).filter(Boolean))]);

    // Open-string pitches, semitones from A3 (high e first).
    const OPEN = [7, 2, -2, -7, -12, -17];
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;

    // Playhead: how far through the current bar we are (0–1), animated between eighth notes.
    let progress = $state(0);
    let slotStartedAt = 0;
    let raf = 0;
    function animate() {
        const within = counting ? 0 : Math.min(1, (performance.now() - slotStartedAt) / (slotSec * 1000));
        progress = (slot + within) / SLOTS;
        if (playing) raf = requestAnimationFrame(animate);
    }
    let cursorPos = $derived(playing ? progress : slot / SLOTS);
    // In the tab's drawing, slot i's note sits at x = 12 + 19i (of 160), so the cursor crosses each note as it sounds.
    let cursorPct = $derived.by(() => {
        const W = (160 * SLOTS) / 8;
        return (Math.min(W - 2, 12 + cursorPos * 19 * SLOTS) / W) * 100;
    });

    // Keep the playing bar on screen.
    /** @type {HTMLElement[]} */
    let barEls = $state([]);
    $effect(() => {
        if (playing) barEls[bar]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    let due = 0;

    function tick() {
        const a = audio();
        const now = a ? a.currentTime + 0.02 : 0;
        if (counting > 0) {
            if (audioOn) click(now, counting === 4 ? 'accent' : 'beat');
            counting -= 1;
            timer = setTimeout(tick, beatSec * 1000);
            return;
        }
        // Sounds for this slot
        if (audioOn && a) {
            const perBeat = SLOTS / 4;
            if (clickOn && slot % perBeat === 0) click(now, slot === 0 ? 'accent' : 'beat', 0.4);
            const wave = tab.wave ?? 'triangle';
            if (slot === 0 && (audible('RG') || audible('PN'))) chord(now, CHORD_NOTES[currentChord] ?? [], barSec(bar) * 0.9, (wave === 'triangle' ? 0.12 : 0.05) * ((mixer.RG.vol + mixer.PN.vol) / 120), transpose, wave);
            if (audible(part === 'LG' || part === 'RG' ? part : 'LG')) {
                // A note rings through the rests after it.
                let ring = 1;
                while (slot + ring < SLOTS && !tab.bars[bar].notes[slot + ring]) ring++;
                for (const [str, fret, tech] of notesAt(bar, slot)) {
                    const bend = tech === 'full' ? 2 : tech === 'half' ? 1 : tech === 'dive' ? -12 : tech === 'squeal' ? 12 : tech === 'PH' ? 19 : 0;
                    const pitch = OPEN[str] + fret + capo + transpose;
                    const dur = tech === 'PM' ? slotSec * 0.7 : Math.min(2.5, slotSec * ring * 1.1);
                    note(now, tech === 'PH' ? pitch + 12 : pitch, dur, { wave, bend: tech === 'PH' ? 0 : bend, volume: wave === 'triangle' ? 0.25 : tech === 'PM' ? 0.08 : 0.1 });
                }
            }
        }
        // Schedule against the intended time, not "now", so timer lag doesn't add up at high speeds.
        const t = performance.now();
        if (!due || t - due > 100) due = t;
        slotStartedAt = due;
        due += slotSec * 1000;
        timer = setTimeout(advance, Math.max(0, due - t));
    }

    function advance() {
        slot += 1;
        if (slot >= divOf(bar)) {
            slot = 0;
            const end = loopOn ? loopTo : BARS - 1;
            if (bar >= end) {
                if (loopOn) {
                    bar = loopFrom;
                    if (speedTrainer && speed < 1) speed = Math.min(1, Math.round((speed + 0.05) * 100) / 100);
                } else {
                    stop();
                    bar = 0;
                    return;
                }
            } else {
                bar += 1;
            }
        }
        tick();
    }

    function play() {
        if (playing) return stop();
        audio();
        playing = true;
        counting = countIn ? 4 : 0;
        if (loopOn && (bar < loopFrom || bar > loopTo)) { bar = loopFrom; slot = 0; }
        tick();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(animate);
    }
    function stop() {
        due = 0;
        playing = false;
        counting = 0;
        clearTimeout(timer);
        if (raf) cancelAnimationFrame(raf); // also runs during server rendering, where there's no animation frame
        raf = 0;
    }
    function restart() {
        bar = loopOn ? loopFrom : 0;
        slot = 0;
    }
    /** @param {number} b */
    function goTo(b) {
        if (pickingLoop) {
            if (loopFrom === -1 || loopTo !== -1) { loopFrom = b; loopTo = -1; }
            else { loopTo = Math.max(b, loopFrom); loopFrom = Math.min(b, loopFrom); pickingLoop = false; loopOn = true; }
            return;
        }
        bar = b;
        slot = 0;
    }
    /** Jump to a section: move the playhead there and scroll it to the top of the screen. @param {number} b */
    function jumpToSection(b) {
        goTo(b);
        barEls[b]?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function startPicking() {
        pickingLoop = true;
        loopFrom = -1;
        loopTo = -1;
    }
    function loopOff() {
        loopOn = false;
        pickingLoop = false;
        loopFrom = 0;
        loopTo = BARS - 1;
    }
    /** @param {number} b */
    const inLoop = (b) => loopOn && b >= loopFrom && b <= loopTo;

    onDestroy(stop);
    // Moving to another song resets the transport.
    $effect(() => {
        void song.slug;
        untrack(() => { stop(); bar = 0; slot = 0; loopOff(); });
    });
    // Tracks start open on laptops and collapsed on phones, where they'd fill the first screen.
    let tracksOpen = $state(true);
    onMount(() => { tracksOpen = matchMedia('(min-width: 64rem)').matches; });

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const pill = (/** @type {boolean} */ on) =>
        `inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition ${on ? 'border-orange-600 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300' : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200'}`;
    const seg = (/** @type {boolean} */ on) =>
        `h-8 cursor-pointer px-3 text-xs font-semibold ${on ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'bg-white text-stone-700 hover:bg-stone-50 dark:bg-stone-800 dark:text-stone-200'}`;
    const fontSize = $derived(size === 'S' ? 10 : size === 'L' ? 14 : 12);
    const TECHNIQUE_NAME = /** @type {Record<string, string>} */ ({
        h: 'hammer-on', p: 'pull-off', '/': 'slide', '~': 'vibrato', full: 'bend', half: 'half bend', t: 'tap',
        PH: 'pinch harmonic', PM: 'palm mute', sw: 'sweep pick', dive: 'whammy dive', squeal: 'whammy squeal'
    });
</script>

<svelte:window onkeydown={(e) => { if (e.code === 'Space' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLButtonElement)) { e.preventDefault(); play(); } }} />

<Header />

<MusicianOnly feature="Jam">
<main class="w-full p-4 px-4 pb-44 short:pb-16 lg:px-16 lg:pb-24">
    <a href="/jam" class="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Jam</a>

    <div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_17rem]">
        <!-- ============ Tracks ============ -->
        <details class="{card} group p-3 lg:row-span-3" bind:open={tracksOpen}>
            <summary class="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Tracks <span class="normal-case tracking-normal">{TRACKS.length} parts <Icon name="chevron-down" class="lg:hidden" /></span>
            </summary>
            <ul class="m-0 mt-2 grid list-none gap-1 p-0 sm:grid-cols-2 lg:grid-cols-1">
                {#each TRACKS as t}
                    {@const m = mixer[t.code]}
                    <li class="rounded-lg p-2 {part === t.code ? 'bg-orange-50 ring-1 ring-orange-200 dark:bg-orange-950/30 dark:ring-orange-900' : ''}">
                        <button type="button" onclick={() => (part = t.code)} aria-pressed={part === t.code} class="flex w-full cursor-pointer items-center gap-2 text-left">
                            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold text-white {t.color}" aria-hidden="true">{t.code}</span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{t.name}</span>
                                <span class="block truncate text-[11px] text-stone-500 dark:text-stone-400">{t.sub}</span>
                            </span>
                        </button>
                        <div class="mt-1.5 flex items-center gap-1.5 pl-10">
                            <input type="range" min="0" max="100" bind:value={m.vol} aria-label="{t.name} volume" class="h-1 min-w-0 flex-1 accent-orange-600" />
                            <button type="button" onclick={() => (m.mute = !m.mute)} aria-pressed={m.mute} aria-label="Mute {t.name}" title="Mute" class="h-6 w-6 cursor-pointer rounded border text-[10px] font-bold {m.mute ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900' : 'border-stone-300 text-stone-600 dark:border-stone-600 dark:text-stone-300'}">M</button>
                            <button type="button" onclick={() => (m.solo = !m.solo)} aria-pressed={m.solo} aria-label="Solo {t.name}" title="Solo" class="h-6 w-6 cursor-pointer rounded border text-[10px] font-bold {m.solo ? 'border-orange-600 bg-orange-600 text-white' : 'border-stone-300 text-stone-600 dark:border-stone-600 dark:text-stone-300'}">S</button>
                        </div>
                    </li>
                {/each}
            </ul>
            <dl class="m-0 mt-3 space-y-1.5 border-t border-stone-200 pt-3 text-xs dark:border-stone-800">
                <div class="flex justify-between"><dt class="text-stone-500 dark:text-stone-400">Tuning</dt><dd class="m-0 font-semibold tracking-widest">{song.tuning === 'Standard' ? 'EADGBE' : song.tuning}</dd></div>
                <div class="flex justify-between"><dt class="text-stone-500 dark:text-stone-400">Capo</dt><dd class="m-0 font-semibold">{capo ? `Fret ${capo}` : 'None'}</dd></div>
                <div class="flex justify-between"><dt class="text-stone-500 dark:text-stone-400">Sounding key</dt><dd class="m-0 font-semibold">{tName(song.key)}</dd></div>
                <div class="flex items-center justify-between"><dt class="text-stone-500 dark:text-stone-400">Audio</dt><dd class="m-0"><button type="button" onclick={() => (audioOn = !audioOn)} aria-pressed={audioOn} class={pill(audioOn)}>{audioOn ? 'On' : 'Off'}</button></dd></div>
            </dl>
            <p class="m-0 mt-2 text-[11px] text-stone-500 dark:text-stone-400">Prototype audio is a basic browser synth. The real player would stream recorded stems.</p>
        </details>

        <!-- ============ Song header ============ -->
        <section class="{card} p-4" aria-labelledby="song-title">
            <div class="flex flex-wrap items-start gap-4">
                <span class="grid h-14 w-14 shrink-0 place-items-center rounded-xl text-white {song.color}" aria-hidden="true">
                    <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12M9 18a2 2 0 11-4 0 2 2 0 014 0zM19 16a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </span>
                <div class="min-w-0 flex-1">
                    <h1 id="song-title" class="m-0 flex flex-wrap items-center gap-2 text-2xl font-bold text-stone-900 dark:text-stone-100">
                        {song.title}
                        {#if song.verified}<span class="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">Verified by artist</span>{/if}
                        <span class="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">Tab v7</span>
                    </h1>
                    <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">{song.artist} · updated 2 days ago · rated 4.8 by [n] players</p>
                    <p class="m-0 mt-2 flex flex-wrap gap-1.5 text-xs">
                        {#each [`Key ${tName(song.key)}`, `${song.bpm} BPM`, '4/4', '16-bar excerpt', `Difficulty ${song.difficulty}/5`] as t}<span class="rounded-full bg-stone-100 px-2 py-0.5 font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{t}</span>{/each}
                    </p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <a href="/jam/room" class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700">Jam with others</a>
                    <button type="button" onclick={() => (liked = !liked)} aria-pressed={liked} aria-label={liked ? 'Remove from favourites' : 'Add to favourites'} title="Favourite" class="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800 {liked ? 'text-orange-600' : 'text-stone-600 dark:text-stone-300'}">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
                    </button>
                    <button type="button" onclick={() => print()} aria-label="Print tab" title="Print" class="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-stone-300 bg-white text-stone-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-300">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" /></svg>
                    </button>
                    <button type="button" onclick={() => (showCredits = !showCredits)} aria-expanded={showCredits} class="inline-flex h-9 cursor-pointer items-center rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700">Credits</button>
                </div>
            </div>
            {#if showCredits}
                <dl class="m-0 mt-3 grid gap-x-6 gap-y-1 rounded-lg bg-stone-50 p-3 text-sm sm:grid-cols-2 dark:bg-stone-800/60">
                    <div class="flex justify-between gap-2"><dt class="text-stone-500 dark:text-stone-400">Written by</dt><dd class="m-0 font-medium">{song.artist}</dd></div>
                    <div class="flex justify-between gap-2"><dt class="text-stone-500 dark:text-stone-400">Tab by</dt><dd class="m-0 font-medium">{song.artist.split(' · ')[0]}</dd></div>
                    <div class="flex justify-between gap-2"><dt class="text-stone-500 dark:text-stone-400">Producer</dt><dd class="m-0 font-medium"><a href="/profile" class="hover:underline">Mara Reyes</a></dd></div>
                    <div class="flex justify-between gap-2"><dt class="text-stone-500 dark:text-stone-400">Licence</dt><dd class="m-0 font-medium">[TBC]</dd></div>
                </dl>
            {/if}
        </section>

        <!-- ============ Practice panel (right on xl) ============ -->
        <aside class="space-y-4 xl:col-start-3 xl:row-span-3 xl:row-start-1">
            <section class="{card} p-4" aria-label="Mode">
                <div class="grid grid-cols-2 overflow-hidden rounded-lg border border-stone-300 dark:border-stone-600" role="tablist">
                    <button type="button" role="tab" aria-selected={mode === 'practice'} onclick={() => (mode = 'practice')} class={seg(mode === 'practice')}>Practice</button>
                    <button type="button" role="tab" aria-selected={mode === 'playthrough'} onclick={() => { mode = 'playthrough'; loopOff(); speed = 1; }} class={seg(mode === 'playthrough')}>Playthrough</button>
                </div>
                {#if mode === 'practice'}
                    <p class="m-0 mt-3 text-sm text-stone-600 dark:text-stone-400">Loop the hard bars, slow down and switch parts freely. Practice mode doesn’t score.</p>
                    <p class="m-0 mt-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Loop</p>
                    <div class="mt-1.5 flex flex-wrap gap-2">
                        <button type="button" onclick={loopOff} class={pill(!loopOn && !pickingLoop)}>Loop off</button>
                        <button type="button" onclick={startPicking} class={pill(pickingLoop || loopOn)}>{loopOn ? `Bars ${loopFrom + 1}–${loopTo + 1}` : pickingLoop ? (loopFrom === -1 ? 'Click first bar…' : 'Click last bar…') : 'Pick bars'}</button>
                    </div>
                    <p class="m-0 mt-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Helpers</p>
                    <div class="mt-1.5 flex flex-wrap gap-2">
                        <button type="button" onclick={() => { speedTrainer = !speedTrainer; if (speedTrainer && speed === 1) speed = 0.75; }} aria-pressed={speedTrainer} class={pill(speedTrainer)} title="Starts slower and adds 5% each loop">Speed trainer</button>
                        <button type="button" onclick={() => (countIn = !countIn)} aria-pressed={countIn} class={pill(countIn)}>Count-in</button>
                        <button type="button" onclick={() => (clickOn = !clickOn)} aria-pressed={clickOn} class={pill(clickOn)}>Metronome</button>
                    </div>
                {:else}
                    <p class="m-0 mt-3 text-sm text-stone-600 dark:text-stone-400">Play the whole excerpt at full speed for a score and XP (+{song.xp} XP at ≥ 80%).</p>
                    {#if speed !== 1}
                        <p class="m-0 mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"><Icon name="alert" class="mt-0.5" />Playing at {Number(speed.toFixed(2))}×: this run won’t be scored. Scores and XP count at 1× only (the server checks the tempo too).</p>
                    {/if}
                    <p class="m-0 mt-2 rounded-lg bg-stone-50 p-2 text-xs text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">Scoring needs your instrument’s audio or MIDI input: [TBC — input analysis]. Scores are checked on the server before XP is given.</p>
                {/if}
            </section>

            <section class="{card} p-4" aria-labelledby="now-title">
                <div class="flex items-center justify-between">
                    <h2 id="now-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Now playing</h2>
                    <span class="font-mono text-xs text-stone-600 dark:text-stone-300">Bar {bar + 1} · beat {Math.floor(slot / 2) + 1}</span>
                </div>
                <svg viewBox="0 0 220 84" class="mt-2 w-full" role="img" aria-label={currentNote ? `String ${currentNote[0] + 1}, fret ${currentNote[1]}` : 'Rest'}>
                    {#each [0, 1, 2, 3, 4, 5] as s}
                        <line x1="14" x2="216" y1={8 + s * 13} y2={8 + s * 13} class="stroke-stone-300 dark:stroke-stone-600" stroke-width="1" />
                        <text x="2" y={11 + s * 13} class="fill-stone-500" font-size="8">{['e', 'B', 'G', 'D', 'A', 'E'][s]}</text>
                    {/each}
                    <line x1="14" x2="14" y1="8" y2="73" class="stroke-stone-900 dark:stroke-stone-100" stroke-width="3" />
                    {#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as f}
                        <line x1={14 + f * 13.4} x2={14 + f * 13.4} y1="8" y2="73" class="stroke-stone-200 dark:stroke-stone-700" />
                    {/each}
                    {#each [3, 5, 7, 9, 12, 15] as f}<text x={14 + f * 13.4 - 6.7} y="83" text-anchor="middle" font-size="7" class="fill-stone-400">{f}</text>{/each}
                    {#if currentNote}
                        <circle cx={currentNote[1] === 0 ? 8 : 14 + currentNote[1] * 13.4 - 6.7} cy={8 + currentNote[0] * 13} r="6" class="fill-orange-600" />
                        <text x={currentNote[1] === 0 ? 8 : 14 + currentNote[1] * 13.4 - 6.7} y={11 + currentNote[0] * 13} text-anchor="middle" font-size="7" class="fill-white font-bold">{currentNote[1]}</text>
                    {/if}
                </svg>
                <p class="m-0 mt-1 text-[11px] text-stone-500 dark:text-stone-400">Frets shown relative to the capo.</p>
                <dl class="m-0 mt-2 space-y-1 text-sm">
                    <div class="flex justify-between"><dt class="text-stone-500 dark:text-stone-400">Chord</dt><dd class="m-0 text-lg font-bold">{tName(currentChord)}</dd></div>
                    <div class="flex justify-between"><dt class="text-stone-500 dark:text-stone-400">Lyric</dt><dd class="m-0">—</dd></div>
                </dl>
            </section>

            <section class="{card} p-4" aria-labelledby="learn-title">
                <h2 id="learn-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Learn the hard parts</h2>
                <ul class="m-0 mt-2 list-none space-y-1.5 p-0 text-sm">
                    <li><a href="/practice/lesson" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Syncopation 2: Off-beat eighths</a></li>
                    <li><a href="/practice/gym?tool=rhythm" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Practice gym: rhythm tap and metronome</a></li>
                    <li><a href="/practice/gym?tool=ear" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Ear training: minor vs. major chords</a></li>
                </ul>
            </section>
        </aside>

        <!-- ============ Chords ============ -->
        <section class="{card} p-4 lg:col-start-2" aria-labelledby="chords-title">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="chords-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Chords in this song</h2>
                <span class="text-xs text-stone-500 dark:text-stone-400">Names follow the transposer · current chord highlighted</span>
            </div>
            <ul class="m-0 mt-3 flex list-none gap-3 overflow-x-auto p-0 pb-1">
                {#each uniqueChords as c}
                    {@const shape = chordShapes[c]}
                    <li class="shrink-0 rounded-lg p-2 {c === currentChord ? 'bg-orange-50 ring-1 ring-orange-300 dark:bg-orange-950/40 dark:ring-orange-800' : ''}">
                        <p class="m-0 text-center text-sm font-bold">{tName(c)}</p>
                        <svg viewBox="0 0 64 74" class="h-[74px] w-16" role="img" aria-label="{c} chord shape">
                            {#if shape.base}<text x="0" y="20" font-size="8" class="fill-stone-500">{shape.base}fr</text>{/if}
                            {#each [0, 1, 2, 3, 4, 5] as s}<line x1={12 + s * 9} x2={12 + s * 9} y1="14" y2="70" class="stroke-stone-400 dark:stroke-stone-500" />{/each}
                            {#each [0, 1, 2, 3, 4] as f}<line x1="12" x2="57" y1={14 + f * 14} y2={14 + f * 14} class="stroke-stone-400 dark:stroke-stone-500" stroke-width={f === 0 && !shape.base ? 3 : 1} />{/each}
                            {#each shape.frets as fr, s}
                                {#if fr === -1}<text x={12 + s * 9} y="10" text-anchor="middle" font-size="8" class="fill-stone-500">×</text>
                                {:else if fr === 0}<circle cx={12 + s * 9} cy="7" r="2.5" fill="none" class="stroke-stone-500" />
                                {:else}<circle cx={12 + s * 9} cy={14 + (fr - (shape.base ?? 1)) * 14 + 7} r="3.5" class={c === currentChord ? 'fill-orange-600' : 'fill-stone-800 dark:fill-stone-200'} />{/if}
                            {/each}
                        </svg>
                    </li>
                {/each}
            </ul>
        </section>

        <!-- ============ Tab ============ -->
        <section class="{card} min-w-0 lg:col-start-2" aria-labelledby="tab-title">
            <div class="flex flex-wrap items-center gap-2 border-b border-stone-200 p-3 dark:border-stone-800">
                <h2 id="tab-title" class="m-0 mr-auto text-sm font-semibold text-stone-900 dark:text-stone-100">{PARTS[part] ?? TRACKS.find((t) => t.code === part)?.name} <span class="font-normal text-stone-500 dark:text-stone-400">{part === 'LG' || part === 'RG' ? '6-string tab' : 'chord chart'}</span></h2>
                <span class="text-xs text-stone-500 dark:text-stone-400">View as</span>
                <div class="flex overflow-hidden rounded-lg border border-stone-300 dark:border-stone-600" role="group" aria-label="View as">
                    {#each [['tab', 'Tab'], ['chords', 'Chords'], ['sheet', 'Sheet music'], ['sheettab', 'Sheet + tab']] as [v, l]}<button type="button" aria-pressed={view === v} onclick={() => (view = v)} class={seg(view === v)}>{l}</button>{/each}
                </div>
                <button type="button" onclick={() => (showRhythm = !showRhythm)} aria-pressed={showRhythm} class={pill(showRhythm)}>Rhythm</button>
                <div class="flex overflow-hidden rounded-lg border border-stone-300 dark:border-stone-600" role="group" aria-label="Text size">
                    {#each ['S', 'M', 'L'] as v}<button type="button" aria-pressed={size === v} onclick={() => (size = v)} class="{seg(size === v)} !px-2.5">{v}</button>{/each}
                </div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 px-3 pt-3 text-xs">
                <span class="text-stone-500 dark:text-stone-400">Sections</span>
                {#each tab.sections as s}<button type="button" onclick={() => jumpToSection(s.from - 1)} class="h-7 cursor-pointer rounded-lg border border-stone-300 px-2 font-medium hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-800">{s.name} · {s.from}–{s.to}</button>{/each}
            </div>

            {#if view === 'sheet' || view === 'sheettab'}
                <div class="overflow-x-auto p-3">
                    <SheetMusic {tab} bpm={song.bpm}
                        withTab={view === 'sheettab'} scale={size === 'S' ? 0.8 : size === 'L' ? 1.2 : 1} {transpose}
                        {bar} position={cursorPos} {playing} onseek={(b) => goTo(b)} />
                </div>
                <p class="m-0 border-t border-stone-200 px-3 py-2 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">Click a note to jump to its bar. Notation follows the transposer. Press Space to play or pause.</p>
            {:else}
                <ol class="m-0 grid list-none grid-cols-1 gap-x-0 gap-y-4 p-3 sm:grid-cols-2 short:grid-cols-4 short:gap-y-2 xl:grid-cols-4" style="font-size:{fontSize}px">
                    {#each tab.bars as tb, b}
                        {@const c = tb.chord}
                        {@const div = tb.div ?? 8}
                        {@const sp = 19}
                        {@const W = (160 * div) / 8}
                        {@const sec = sectionAt(b)}
                        <li bind:this={barEls[b]} class="scroll-mt-20 scroll-mb-48 {div > 8 ? 'sm:col-span-2' : ''}">
                            <button type="button" onclick={() => goTo(b)} aria-current={b === bar ? 'step' : undefined} aria-label="Bar {b + 1}, {tName(c)}{sec ? `, ${sec.name}` : ''}{tb.half ? ', half time' : ''}"
                                class="relative block w-full cursor-pointer overflow-hidden rounded-md px-1 pb-1 text-left transition {b === bar ? 'bg-orange-50 ring-1 ring-orange-300 dark:bg-orange-950/40 dark:ring-orange-800' : inLoop(b) ? 'bg-stone-100 dark:bg-stone-800/70' : 'hover:bg-stone-50 dark:hover:bg-stone-800/50'}">
                                {#if b === bar}
                                    <!-- Playhead, drawn behind the tab so fret numbers stay readable: a tint over the part of the
                                         bar already played, and a highlighted column about one note wide that follows the beat. -->
                                    <span class="pointer-events-none absolute inset-y-0 left-1 right-1" aria-hidden="true">
                                        <span class="absolute inset-y-0 left-0 bg-orange-200/50 dark:bg-orange-900/30" style="width:{cursorPct}%"></span>
                                        <span data-playhead class="absolute inset-y-0 -translate-x-1/2 border-x-2 border-orange-500 bg-orange-300/70 dark:border-orange-400 dark:bg-orange-700/50" style="left:{cursorPct}%;width:{(sp / W) * 95}%"></span>
                                    </span>
                                {/if}
                                <span class="relative flex items-center gap-1.5 text-[10px] text-stone-500">{b + 1}{#if sec}<span class="rounded bg-amber-100 px-1 font-semibold uppercase text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">{sec.name}</span>{/if}{#if tb.half}<span class="rounded bg-stone-200 px-1 font-semibold text-stone-700 dark:bg-stone-700 dark:text-stone-200">½ time</span>{/if}</span>
                                <span class="relative block font-bold text-orange-700 dark:text-orange-400" style="font-size:1.1em">{tName(c)}</span>
                                {#if view === 'tab' && (part === 'LG' || part === 'RG')}
                                    <svg viewBox="0 0 {W} {showRhythm ? 74 : 62}" class="relative w-full overflow-visible" aria-hidden="true">
                                        {#each [0, 1, 2, 3, 4, 5] as str}<line x1="0" x2={W} y1={10 + str * 9} y2={10 + str * 9} class="stroke-stone-300 dark:stroke-stone-600" />{/each}
                                        <line x1="0.5" x2="0.5" y1="10" y2="55" class="stroke-stone-400" /><line x1={W - 0.5} x2={W - 0.5} y1="10" y2="55" class="stroke-stone-400" />
                                        {#each tb.notes as _, i}
                                            {@const x = 12 + i * sp}
                                            {@const now = b === bar && i === slot && playing}
                                            {#each notesAt(b, i) as n, k}
                                                {@const w = 10}
                                                <rect x={x - w / 2} y={10 + n[0] * 9 - 5} width={w} height="10" class={now ? 'fill-orange-600' : 'fill-white dark:fill-stone-900'} />
                                                <text {x} y={10 + n[0] * 9 + 3} text-anchor="middle" font-size="8.5" font-weight="600" class={now ? 'fill-white' : 'fill-stone-900 dark:fill-stone-100'}>{n[1]}</text>
                                                {#if k === 0 && n[2] && !((n[2] === 'PM' || n[2] === 'sw') && i > 0 && notesAt(b, i - 1)[0]?.[2] === n[2])}
                                                    <text {x} y="5" text-anchor="middle" font-size="6.5" class="fill-stone-500">{TECHNIQUE_LABEL[n[2]] ?? n[2]}</text>
                                                {/if}
                                            {/each}
                                            {#if showRhythm}<line x1={x} x2={x} y1="60" y2="70" class="stroke-stone-500" />{/if}
                                        {/each}
                                        {#if showRhythm}
                                            {#each [0, 1, 2, 3] as beat}
                                                {@const x0 = 12 + beat * (div / 4) * sp}
                                                {@const x1 = 12 + ((beat + 1) * (div / 4) - 1) * sp}
                                                <line x1={x0} x2={x1} y1="70" y2="70" class="stroke-stone-500" stroke-width="2" />
                                                {#if div > 8}<line x1={x0} x2={x1} y1="67" y2="67" class="stroke-stone-500" stroke-width="2" />{/if}
                                            {/each}
                                        {/if}
                                    </svg>
                                {:else}
                                    <span class="relative mt-1 flex gap-2 text-stone-500" aria-hidden="true">{#each [1, 2, 3, 4] as beat}<span class="{b === bar && Math.floor(slot / (div / 4)) + 1 === beat && playing ? 'font-bold text-orange-700 dark:text-orange-400' : ''}">/</span>{/each}</span>
                                {/if}
                            </button>
                        </li>
                    {/each}
                </ol>
                <p class="m-0 border-t border-stone-200 px-3 py-2 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">Click a bar to jump there. {usedTechniques.map((t) => `${TECHNIQUE_LABEL[t] ?? t} ${TECHNIQUE_NAME[t] ?? ''}`).join(' · ')}. Press Space to play or pause.</p>
            {/if}
        </section>
    </div>
</main>

<!-- ============ Transport ============ -->
<div class="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] short:bottom-[calc(2.75rem+env(safe-area-inset-bottom))] z-30 border-t border-stone-200 bg-white/95 backdrop-blur lg:bottom-0 dark:border-stone-800 dark:bg-stone-900/95" role="region" aria-label="Player controls">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 short:flex-nowrap short:gap-x-2 short:py-1.5 lg:px-16">
        <button type="button" onclick={play} aria-label={playing ? 'Pause' : 'Play'} class="grid h-10 w-10 short:h-8 short:w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-orange-600 text-white hover:bg-orange-700">
            {#if playing}<svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
            {:else}<svg class="ml-0.5 h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>{/if}
        </button>
        <button type="button" onclick={restart} aria-label="Back to start" class="grid h-9 w-9 short:h-8 short:w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-stone-300 text-stone-700 dark:border-stone-600 dark:text-stone-200">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5v14M18 5l-9 7 9 7z" /></svg>
        </button>
        <span class="font-mono text-xs tabular-nums" aria-live="off">{counting ? `Count-in ${5 - counting}` : fmt(elapsed)}</span>
        <input type="range" min="0" max={BARS - 1} value={bar} oninput={(e) => goTo(Number(e.currentTarget.value))} aria-label="Position (bar)" aria-valuetext="Bar {bar + 1} of {BARS}" class="h-1 min-w-24 flex-1 accent-orange-600 short:min-w-16" />
        <span class="font-mono text-xs tabular-nums text-stone-500">{fmt(totalSec)}</span>

        <div class="flex w-full items-center gap-2 overflow-x-auto sm:w-auto short:min-w-0">
            <SpeedMenu value={speed} bpm={song.bpm} onchange={(v) => { speed = v; speedTrainer = false; }} />
            <span class="mx-1 h-5 w-px shrink-0 bg-stone-200 dark:bg-stone-700" aria-hidden="true"></span>
            <button type="button" onclick={() => (transpose = Math.max(-6, transpose - 1))} aria-label="Transpose down" class="h-8 w-8 shrink-0 cursor-pointer rounded-lg border border-stone-300 font-bold dark:border-stone-600">−</button>
            <span class="w-10 shrink-0 text-center leading-tight"><span class="block text-sm font-bold">{tName(song.key)}</span><span class="block text-[10px] text-stone-500">{transpose > 0 ? '+' : ''}{transpose} st</span></span>
            <button type="button" onclick={() => (transpose = Math.min(6, transpose + 1))} aria-label="Transpose up" class="h-8 w-8 shrink-0 cursor-pointer rounded-lg border border-stone-300 font-bold dark:border-stone-600">+</button>
            <label class="flex shrink-0 items-center gap-1 text-xs text-stone-500 dark:text-stone-400">Capo
                <select bind:value={capo} class="h-8 rounded-lg border border-stone-300 bg-white px-1.5 text-xs text-stone-900 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100">
                    <option value={0}>None</option>{#each [1, 2, 3, 4, 5, 6, 7] as c}<option value={c}>{c}</option>{/each}
                </select>
            </label>
            <button type="button" onclick={() => (loopOn ? loopOff() : startPicking())} aria-pressed={loopOn} class="{pill(loopOn)} shrink-0">Loop</button>
            <button type="button" onclick={() => (clickOn = !clickOn)} aria-pressed={clickOn} class="{pill(clickOn)} shrink-0">Click</button>
            <button type="button" onclick={() => (countIn = !countIn)} aria-pressed={countIn} class="{pill(countIn)} shrink-0">Count-in</button>
        </div>
    </div>
</div>
</MusicianOnly>
