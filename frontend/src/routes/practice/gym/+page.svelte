<script>
    import Header from '../../components/Header.svelte';
    import MusicianOnly from '../../components/MusicianOnly.svelte';
    import { onDestroy } from 'svelte';
    import { page } from '$app/state';
    import { audio, click, note } from '#lib/audio.js';

    // Practice gym. Results here are for the player only; any XP from them would be checked
    // and awarded by the server.
    const TOOLS = [
        ['metronome', 'Metronome'], ['rhythm', 'Rhythm tap'], ['ear', 'Ear training'], ['fretboard', 'Fretboard'],
        ['keys', 'Keys & chords'], ['poly', 'Polyrhythm'], ['progress', 'My progress']
    ];
    const requested = page.url.searchParams.get('tool');
    let tool = $state(TOOLS.some(([id]) => id === requested) ? /** @type {string} */ (requested) : 'metronome');

    // ---------- Metronome (look-ahead scheduler on the audio clock) ----------
    let bpm = $state(92);
    let beatsPerBar = $state(4);
    let subdivision = $state(1); // 1 = quarters, 2 = eighths, 3 = triplets, 4 = sixteenths
    let running = $state(false);
    let beat = $state(-1);
    let gapOn = $state(false);
    let gapPlay = $state(2);
    let gapMute = $state(1);
    let builderOn = $state(false);
    let builderStep = $state(4);
    let builderEvery = $state(4);
    let builderMax = $state(140);
    let bars = $state(0);
    let muted = $state(false);

    /** @type {ReturnType<typeof setInterval> | undefined} */
    let sched;
    let nextTime = 0;
    let tickIndex = 0;
    /** @type {ReturnType<typeof setTimeout>[]} */
    let visuals = [];

    function startMetronome() {
        const a = audio();
        if (!a) return;
        stopTap();
        running = true;
        bars = 0;
        tickIndex = 0;
        nextTime = a.currentTime + 0.1;
        sched = setInterval(() => {
            while (nextTime < a.currentTime + 0.12) {
                const perBar = beatsPerBar * subdivision;
                const posInBar = tickIndex % perBar;
                if (posInBar === 0 && tickIndex > 0) {
                    bars += 1;
                    if (builderOn && bars % builderEvery === 0) bpm = Math.min(builderMax, bpm + builderStep);
                }
                const cycle = gapPlay + gapMute;
                const isMuted = gapOn && bars % cycle >= gapPlay;
                const kind = posInBar === 0 ? 'accent' : posInBar % subdivision === 0 ? 'beat' : 'sub';
                if (!isMuted) click(nextTime, kind);
                const b = Math.floor(posInBar / subdivision);
                const delay = Math.max(0, (nextTime - a.currentTime) * 1000);
                visuals.push(setTimeout(() => { beat = b; muted = isMuted; }, delay));
                if (visuals.length > 64) visuals = visuals.slice(-32);
                nextTime += 60 / bpm / subdivision;
                tickIndex += 1;
            }
        }, 25);
    }
    function stopMetronome() {
        clearInterval(sched);
        visuals.forEach(clearTimeout);
        visuals = [];
        running = false;
        beat = -1;
        muted = false;
    }
    const toggleMetronome = () => (running ? stopMetronome() : startMetronome());

    // Tap tempo: average of the last taps within 2 seconds of each other.
    /** @type {number[]} */
    let taps = [];
    function tapTempo() {
        const now = performance.now();
        taps = taps.filter((t) => now - t < 2000);
        taps.push(now);
        if (taps.length >= 2) {
            const gaps = taps.slice(1).map((t, i) => t - taps[i]);
            bpm = Math.max(30, Math.min(240, Math.round(60000 / (gaps.reduce((x, y) => x + y) / gaps.length))));
        }
    }
    const setBpm = (/** @type {number} */ v) => (bpm = Math.max(30, Math.min(240, v)));

    // ---------- Rhythm tap: hit Space or the pad on each click; measures your timing ----------
    let tapRunning = $state(false);
    let tapCount = $state(0);
    let offsets = $state(/** @type {number[]} */ ([]));
    let tapStart = 0;
    let tapBpm = $state(92);
    const TAP_BEATS = 16;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let tapEnd;
    function startTap() {
        const a = audio();
        if (!a) return;
        stopMetronome();
        offsets = [];
        tapCount = 0;
        tapRunning = true;
        tapStart = a.currentTime + 0.5;
        const spb = 60 / tapBpm;
        for (let i = 0; i < TAP_BEATS + 4; i++) click(tapStart + i * spb, i < 4 ? 'accent' : 'beat', i < 4 ? 0.7 : 0.5);
        tapEnd = setTimeout(() => (tapRunning = false), (0.5 + (TAP_BEATS + 4) * spb + 0.3) * 1000);
    }
    function stopTap() {
        clearTimeout(tapEnd);
        tapRunning = false;
    }
    function hit() {
        const a = audio();
        if (!tapRunning || !a) return;
        const spb = 60 / tapBpm;
        const t = a.currentTime - tapStart - 4 * spb; // the first 4 clicks are the count-in
        if (t < -spb / 2) return;
        const n = Math.round(t / spb);
        if (n >= TAP_BEATS) return;
        offsets = [...offsets, Math.round((t - n * spb) * 1000)];
        tapCount += 1;
    }
    let tapAvg = $derived(offsets.length ? Math.round(offsets.reduce((x, y) => x + Math.abs(y), 0) / offsets.length) : 0);
    let tapBias = $derived(offsets.length ? Math.round(offsets.reduce((x, y) => x + y, 0) / offsets.length) : 0);
    let within = $derived(offsets.filter((o) => Math.abs(o) <= 25).length);

    // ---------- Ear training: intervals ----------
    const INTERVALS = [['Minor 2nd', 1], ['Major 2nd', 2], ['Minor 3rd', 3], ['Major 3rd', 4], ['Perfect 4th', 5], ['Tritone', 6], ['Perfect 5th', 7], ['Octave', 12]];
    let earQ = $state(/** @type {{ root: number, size: number } | null} */ (null));
    let earPick = $state('');
    let earScore = $state({ right: 0, total: 0 });
    function newInterval() {
        earQ = { root: Math.floor(Math.random() * 10) - 5, size: /** @type {number} */ (INTERVALS[Math.floor(Math.random() * INTERVALS.length)][1]) };
        earPick = '';
        playInterval();
    }
    function playInterval() {
        const a = audio();
        if (!a || !earQ) return;
        note(a.currentTime + 0.05, earQ.root, 0.6);
        note(a.currentTime + 0.75, earQ.root + earQ.size, 0.8);
    }
    /** @param {string} name @param {number} size */
    function guess(name, size) {
        if (!earQ || earPick) return;
        earPick = name;
        earScore = { right: earScore.right + (size === earQ.size ? 1 : 0), total: earScore.total + 1 };
    }

    // ---------- Fretboard: name the note ----------
    const NOTE_NAMES = ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'];
    const STRINGS = [['e', 7], ['B', 2], ['G', 10], ['D', 5], ['A', 0], ['E', 7]]; // index into NOTE_NAMES
    let fq = $state({ s: 5, f: 3 });
    let fPick = $state('');
    let fScore = $state({ right: 0, total: 0 });
    let fAnswer = $derived(NOTE_NAMES[(/** @type {number} */ (STRINGS[fq.s][1]) + fq.f) % 12]);
    function newFret() {
        fq = { s: Math.floor(Math.random() * 6), f: Math.floor(Math.random() * 12) + 1 };
        fPick = '';
    }
    /** @param {string} n */
    function fretGuess(n) {
        if (fPick) return;
        fPick = n;
        fScore = { right: fScore.right + (n === fAnswer ? 1 : 0), total: fScore.total + 1 };
    }

    onDestroy(() => { stopMetronome(); stopTap(); });

    /** @param {KeyboardEvent} e */
    function onKey(e) {
        const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement;
        if (typing || e.code !== 'Space') return;
        if (tool === 'rhythm' && tapRunning) { e.preventDefault(); hit(); }
        else if (tool === 'metronome' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); toggleMetronome(); }
    }

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const field = 'h-9 rounded-lg border border-stone-300 bg-white px-2 text-sm text-stone-900 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100';
    const btn = 'h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primary = 'h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50';
</script>

<svelte:window onkeydown={onKey} />

<Header />

<MusicianOnly feature="Practice">
<main class="w-full p-4 px-4 lg:px-16 space-y-4">
    <a href="/practice" class="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Practice</a>
    <div>
        <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Practice gym</h1>
        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Metronome, timing, ear-training and fretboard tools.</p>
    </div>

    <div class="-mx-4 flex gap-1 overflow-x-auto border-b border-stone-200 px-4 sm:mx-0 sm:px-0 dark:border-stone-800" role="tablist" aria-label="Tools">
        {#each TOOLS as [id, label]}
            <button type="button" role="tab" aria-selected={tool === id} onclick={() => { tool = id; stopMetronome(); stopTap(); }} class="shrink-0 cursor-pointer border-b-2 px-3 py-2 text-sm font-semibold {tool === id ? 'border-orange-600 text-orange-700 dark:text-orange-400' : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}">{label}</button>
        {/each}
    </div>

    {#if tool === 'metronome'}
        <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <section class={card} aria-label="Metronome">
                <div class="text-center">
                    <p class="m-0 text-6xl font-bold tabular-nums">{bpm}</p>
                    <p class="m-0 text-xs uppercase tracking-widest text-stone-500">BPM</p>
                </div>
                <div class="mt-4 flex items-center gap-3">
                    <button type="button" onclick={() => setBpm(bpm - 1)} aria-label="Slower" class="{btn} w-10 !px-0 text-lg">−</button>
                    <input type="range" min="30" max="240" bind:value={bpm} aria-label="Tempo" class="flex-1 accent-orange-600" />
                    <button type="button" onclick={() => setBpm(bpm + 1)} aria-label="Faster" class="{btn} w-10 !px-0 text-lg">+</button>
                </div>
                <div class="mt-5 flex justify-center gap-3" aria-hidden="true">
                    {#each Array(beatsPerBar) as _, i}
                        <span class="h-8 w-8 rounded-full border-2 transition {beat === i ? (muted ? 'border-orange-400 bg-transparent' : i === 0 ? 'border-orange-600 bg-orange-600' : 'border-orange-400 bg-orange-400') : 'border-stone-300 dark:border-stone-600'}"></span>
                    {/each}
                </div>
                <p class="m-0 mt-2 h-4 text-center text-xs text-stone-500" aria-live="polite">{running && muted ? 'Silent bar: keep time' : running ? `Bar ${bars + 1}` : ''}</p>
                <div class="mt-4 flex flex-wrap justify-center gap-2">
                    <button type="button" onclick={toggleMetronome} class="{primary} min-w-28">{running ? 'Stop' : 'Start'}</button>
                    <button type="button" onclick={tapTempo} class={btn}>Tap tempo</button>
                </div>
                <div class="mt-5 grid gap-3 sm:grid-cols-2">
                    <label class="text-sm font-medium">Time signature
                        <select bind:value={beatsPerBar} class="{field} mt-1 w-full">{#each [2, 3, 4, 5, 6, 7] as n}<option value={n}>{n}/4</option>{/each}</select>
                    </label>
                    <label class="text-sm font-medium">Subdivision
                        <select bind:value={subdivision} class="{field} mt-1 w-full"><option value={1}>Quarter notes</option><option value={2}>Eighth notes</option><option value={3}>Triplets</option><option value={4}>Sixteenth notes</option></select>
                    </label>
                </div>
                <p class="m-0 mt-3 text-center text-xs text-stone-500 dark:text-stone-400">Press Space to start or stop.</p>
            </section>
            <aside class="space-y-4">
                <section class={card} aria-labelledby="gap-title">
                    <label class="flex items-center justify-between gap-2"><span id="gap-title" class="text-sm font-semibold">Gap trainer</span><input type="checkbox" bind:checked={gapOn} class="h-4 w-4 accent-orange-600" /></label>
                    <p class="m-0 mt-1 text-xs text-stone-500 dark:text-stone-400">The click drops out for some bars. Keep time on your own.</p>
                    <div class="mt-3 flex items-center gap-2 text-sm">Play <select bind:value={gapPlay} disabled={!gapOn} class={field}>{#each [1, 2, 3, 4] as n}<option value={n}>{n}</option>{/each}</select> mute <select bind:value={gapMute} disabled={!gapOn} class={field}>{#each [1, 2, 3, 4] as n}<option value={n}>{n}</option>{/each}</select> bars</div>
                </section>
                <section class={card} aria-labelledby="builder-title">
                    <label class="flex items-center justify-between gap-2"><span id="builder-title" class="text-sm font-semibold">Speed builder</span><input type="checkbox" bind:checked={builderOn} class="h-4 w-4 accent-orange-600" /></label>
                    <p class="m-0 mt-1 text-xs text-stone-500 dark:text-stone-400">Raise the tempo automatically as you go.</p>
                    <div class="mt-3 flex flex-wrap items-center gap-2 text-sm">+<select bind:value={builderStep} disabled={!builderOn} class={field}>{#each [2, 4, 5, 8, 10] as n}<option value={n}>{n}</option>{/each}</select> BPM every <select bind:value={builderEvery} disabled={!builderOn} class={field}>{#each [2, 4, 8] as n}<option value={n}>{n}</option>{/each}</select> bars, up to <input type="number" min="40" max="240" bind:value={builderMax} disabled={!builderOn} class="{field} w-16" aria-label="Maximum tempo" /></div>
                </section>
            </aside>
        </div>
    {:else if tool === 'rhythm'}
        <section class={card} aria-labelledby="tap-title">
            <h2 id="tap-title" class="m-0 text-base font-bold">Metronome tap-off</h2>
            <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">After 4 count-in clicks, tap Space (or the pad) on each of the next {TAP_BEATS} clicks. Goal: within ±25 ms. Use headphones for the best timing.</p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
                <label class="flex items-center gap-2 text-sm">Tempo <input type="number" min="40" max="200" bind:value={tapBpm} disabled={tapRunning} class="{field} w-20" /> BPM</label>
                <button type="button" onclick={tapRunning ? stopTap : startTap} class={primary}>{tapRunning ? 'Stop' : offsets.length ? 'Try again' : 'Start'}</button>
            </div>
            <button type="button" onpointerdown={hit} disabled={!tapRunning} class="mt-4 grid h-32 w-full cursor-pointer place-items-center rounded-xl border-2 border-dashed text-sm font-semibold transition active:scale-[0.99] {tapRunning ? 'border-orange-400 bg-orange-50 text-orange-800 dark:bg-orange-950/30 dark:text-orange-300' : 'border-stone-300 text-stone-400 dark:border-stone-700'}">
                {tapRunning ? `Tap here or press Space · ${tapCount}/${TAP_BEATS}` : 'Press Start'}
            </button>
            {#if offsets.length}
                <div class="mt-4 flex h-16 items-center gap-1" aria-label="Your timing per tap: early below the line, late above">
                    {#each offsets as o}<span class="relative h-full flex-1"><span class="absolute left-0 right-0 top-1/2 h-px bg-stone-300 dark:bg-stone-700"></span><span class="absolute left-0 right-0 rounded-sm {Math.abs(o) <= 25 ? 'bg-emerald-500' : 'bg-amber-500'}" style="{o >= 0 ? `bottom:50%;height:${Math.min(50, Math.abs(o) / 2)}%` : `top:50%;height:${Math.min(50, Math.abs(o) / 2)}%`}"></span></span>{/each}
                </div>
                <dl class="m-0 mt-3 grid grid-cols-3 gap-3 text-center">
                    <div><dt class="text-xs text-stone-500">Within ±25 ms</dt><dd class="m-0 text-xl font-bold">{within}/{offsets.length}</dd></div>
                    <div><dt class="text-xs text-stone-500">Average error</dt><dd class="m-0 text-xl font-bold">{tapAvg} ms</dd></div>
                    <div><dt class="text-xs text-stone-500">Tendency</dt><dd class="m-0 text-xl font-bold">{Math.abs(tapBias) < 8 ? 'On time' : tapBias < 0 ? `${-tapBias} ms early` : `${tapBias} ms late`}</dd></div>
                </dl>
                <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">Bars above the line are late, below are early. Includes your device’s audio delay.</p>
            {/if}
        </section>
    {:else if tool === 'ear'}
        <section class={card} aria-labelledby="ear-title">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="ear-title" class="m-0 text-base font-bold">Interval sprint</h2>
                <span class="text-sm text-stone-500" aria-live="polite">Score {earScore.right}/{earScore.total}</span>
            </div>
            <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">Listen to two notes, then name the distance between them.</p>
            <div class="mt-3 flex gap-2">
                <button type="button" onclick={newInterval} class={primary}>{earQ ? 'Next interval' : 'Play an interval'}</button>
                {#if earQ}<button type="button" onclick={playInterval} class={btn}>Play again</button>{/if}
            </div>
            {#if earQ}
                <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {#each INTERVALS as [name, size]}
                        {@const isAnswer = earPick && size === earQ.size}
                        {@const wrong = earPick === name && size !== earQ.size}
                        <button type="button" onclick={() => guess(/** @type {string} */ (name), /** @type {number} */ (size))} disabled={!!earPick} class="h-11 cursor-pointer rounded-lg border text-sm font-semibold {isAnswer ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' : wrong ? 'border-red-600 bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300' : 'border-stone-300 hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-800'}">{name}</button>
                    {/each}
                </div>
                {#if earPick}<p role="status" class="m-0 mt-2 text-sm">{INTERVALS.find(([, s]) => s === earQ?.size)?.[0] === earPick ? 'Correct!' : `It was a ${INTERVALS.find(([, s]) => s === earQ?.size)?.[0]}.`}</p>{/if}
            {/if}
        </section>
    {:else if tool === 'fretboard'}
        <section class={card} aria-labelledby="fret-title">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="fret-title" class="m-0 text-base font-bold">Name the note</h2>
                <span class="text-sm text-stone-500" aria-live="polite">Score {fScore.right}/{fScore.total}</span>
            </div>
            <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">Standard tuning. Which note is marked?</p>
            <div class="mt-3 overflow-x-auto">
                <svg viewBox="0 0 520 110" class="min-w-[32rem]" role="img" aria-label="Fretboard: {STRINGS[fq.s][0]} string, fret {fq.f}">
                    {#each STRINGS as [name], s}
                        <line x1="30" x2="515" y1={10 + s * 18} y2={10 + s * 18} class="stroke-stone-400 dark:stroke-stone-500" stroke-width={1 + s * 0.3} />
                        <text x="10" y={14 + s * 18} font-size="11" class="fill-stone-500">{name}</text>
                    {/each}
                    <line x1="30" x2="30" y1="10" y2="100" class="stroke-stone-900 dark:stroke-stone-100" stroke-width="4" />
                    {#each Array(12) as _, f}
                        <line x1={30 + (f + 1) * 40} x2={30 + (f + 1) * 40} y1="10" y2="100" class="stroke-stone-300 dark:stroke-stone-600" />
                    {/each}
                    {#each [3, 5, 7, 9] as f}<circle cx={30 + f * 40 - 20} cy="55" r="4" class="fill-stone-200 dark:fill-stone-700" />{/each}
                    <circle cx={30 + 12 * 40 - 20} cy="37" r="4" class="fill-stone-200 dark:fill-stone-700" /><circle cx={30 + 12 * 40 - 20} cy="73" r="4" class="fill-stone-200 dark:fill-stone-700" />
                    <circle cx={30 + fq.f * 40 - 20} cy={10 + fq.s * 18} r="8" class="fill-orange-600" />
                </svg>
            </div>
            <div class="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-12">
                {#each NOTE_NAMES as n}
                    <button type="button" onclick={() => fretGuess(n)} disabled={!!fPick} class="h-10 cursor-pointer rounded-lg border text-sm font-semibold {fPick && n === fAnswer ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' : fPick === n ? 'border-red-600 bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300' : 'border-stone-300 hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-800'}">{n}</button>
                {/each}
            </div>
            {#if fPick}<div class="mt-3 flex items-center gap-3"><p role="status" class="m-0 text-sm">{fPick === fAnswer ? 'Correct!' : `It was ${fAnswer}.`}</p><button type="button" onclick={newFret} class={primary}>Next</button></div>{/if}
        </section>
    {:else if tool === 'progress'}
        <section class={card} aria-labelledby="prog-title">
            <h2 id="prog-title" class="m-0 text-base font-bold">My progress</h2>
            <dl class="m-0 mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {#each [['This session · taps', offsets.length ? `${within}/${offsets.length} on time` : '—'], ['Intervals', earScore.total ? `${earScore.right}/${earScore.total}` : '—'], ['Fretboard', fScore.total ? `${fScore.right}/${fScore.total}` : '—'], ['Metronome tempo', `${bpm} BPM`]] as [k, v]}
                    <div class="rounded-lg bg-stone-50 p-3 dark:bg-stone-800/60"><dt class="text-xs text-stone-500">{k}</dt><dd class="m-0 mt-1 text-lg font-bold">{v}</dd></div>
                {/each}
            </dl>
            <p class="m-0 mt-3 text-xs text-stone-500 dark:text-stone-400">History across sessions: [TBC — stored on the server per account].</p>
        </section>
    {:else}
        <section class={card}>
            <h2 class="m-0 text-base font-bold">{TOOLS.find(([id]) => id === tool)?.[1]}</h2>
            <p class="m-0 mt-2 text-sm text-stone-500 dark:text-stone-400">{tool === 'keys' ? 'Chord-shape and piano-keys drills' : 'Play 3 against 2 and 4 against 3 with two clicks'}: [TBC — next iteration].</p>
        </section>
    {/if}
</main>
</MusicianOnly>
