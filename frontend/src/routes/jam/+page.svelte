<script>
    import Header from '../components/Header.svelte';
    import MusicianOnly from '../components/MusicianOnly.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import { songs, PARTS, PART_GROUP, continuePlaying, level, jammingNow } from '#lib/jam.js';

    // Sample data; the API returns songs, progress and XP for the signed-in musician only.
    const INSTRUMENTS = ['All instruments', 'Guitar', 'Bass', 'Drums', 'Keys & synth', 'Vocals', 'Strings'];

    let query = $state('');
    let sort = $state('popular');
    let instrument = $state('All instruments');
    let difficulty = $state('any');
    let tuning = $state('any');
    let lyricsOnly = $state(false);
    let verifiedOnly = $state(false);
    let mine = $state(false);
    let genres = $state(/** @type {string[]} */ ([]));
    let tempo = $state('any');

    const tunings = [...new Set(songs.map((s) => s.tuning))];
    const GENRES = [...new Set(songs.map((s) => s.genre))].sort();
    /** @param {string} g */
    const toggleGenre = (g) => (genres = genres.includes(g) ? genres.filter((x) => x !== g) : [...genres, g]);
    let activeFilters = $derived(
        [instrument !== 'All instruments', genres.length > 0, difficulty !== 'any', tuning !== 'any', tempo !== 'any', lyricsOnly, verifiedOnly, mine].filter(Boolean).length
    );

    let shown = $derived.by(() => {
        const q = query.trim().toLowerCase();
        const list = songs.filter((s) =>
            (!q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.genre.toLowerCase().includes(q) || s.techniques.some((t) => t.includes(q))) &&
            (!genres.length || genres.includes(s.genre)) &&
            (tempo === 'any' || (tempo === 'slow' ? s.bpm < 90 : tempo === 'medium' ? s.bpm >= 90 && s.bpm <= 120 : s.bpm > 120)) &&
            (instrument === 'All instruments' || s.parts.some((p) => PART_GROUP[p] === instrument)) &&
            (difficulty === 'any' || (difficulty === 'easy' ? s.difficulty <= 2 : difficulty === 'medium' ? s.difficulty === 3 : s.difficulty >= 4)) &&
            (tuning === 'any' || s.tuning === tuning) &&
            (!lyricsOnly || s.lyrics) &&
            (!verifiedOnly || s.verified) &&
            (!mine || s.artist === 'Mara Reyes')
        );
        const by = {
            popular: (/** @type {any} */ a, /** @type {any} */ b) => b.popular - a.popular,
            easy: (/** @type {any} */ a, /** @type {any} */ b) => a.difficulty - b.difficulty,
            hard: (/** @type {any} */ a, /** @type {any} */ b) => b.difficulty - a.difficulty,
            tempo: (/** @type {any} */ a, /** @type {any} */ b) => a.bpm - b.bpm,
            title: (/** @type {any} */ a, /** @type {any} */ b) => a.title.localeCompare(b.title)
        };
        return [...list].sort(by[/** @type {keyof typeof by} */ (sort)]);
    });

    function reset() {
        query = ''; instrument = 'All instruments'; genres = []; difficulty = 'any'; tuning = 'any'; tempo = 'any'; lyricsOnly = false; verifiedOnly = false; mine = false;
    }

    // Publish a tab (preview): pick a portfolio work and a file. The server must check the file
    // type and size again, scan it, and confirm you're credited on the work before publishing.
    let publishing = $state(false);
    let publishWork = $state('');
    let publishFile = $state(/** @type {File | null} */ (null));
    let publishError = $state('');
    let publishNote = $state('');
    const TAB_TYPES = ['.gp', '.gpx', '.gp5', '.musicxml', '.xml', '.mxl', '.mid', '.midi'];
    const MAX_TAB_BYTES = 10 * 1024 * 1024;
    const myWorks = ['Low Tide', 'Salt & Glass', 'Harbour Lights', 'Live at Sockpuppet Saloon'];

    /** @param {Event & { currentTarget: HTMLInputElement }} e */
    function pickFile(e) {
        const f = e.currentTarget.files?.[0] ?? null;
        publishError = '';
        if (f && !TAB_TYPES.some((t) => f.name.toLowerCase().endsWith(t))) { publishError = 'Use a Guitar Pro, MusicXML or MIDI file.'; publishFile = null; return; }
        if (f && f.size > MAX_TAB_BYTES) { publishError = 'Files can be up to 10 MB.'; publishFile = null; return; }
        publishFile = f;
    }
    /** @param {SubmitEvent} e */
    function publish(e) {
        e.preventDefault();
        if (!publishWork) { publishError = 'Choose a portfolio work.'; return; }
        publishNote = `Draft tab for “${publishWork}” saved. You can edit it before publishing. (Preview — nothing was uploaded.)`;
        publishing = false; publishWork = ''; publishFile = null;
    }

    const dots = (/** @type {number} */ n) => Array.from({ length: 5 }, (_, i) => i < n);
    const select = 'h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100';
    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const btnOutline = 'inline-flex h-9 cursor-pointer items-center rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
</script>

<Header />

<MusicianOnly feature="Jam">
<main class="w-full p-4 px-4 lg:px-16">
    <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0">
            <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Jam</h1>
            <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Play along with interactive tabs, chords and multitrack parts. Earn XP for clean playthroughs.</p>
        </div>
            <div class="flex shrink-0 flex-wrap gap-2">
                <button type="button" onclick={() => (mine = !mine)} aria-pressed={mine} class="{btnOutline} {mine ? '!border-orange-600 !bg-orange-50 !text-orange-800 dark:!bg-orange-950/40 dark:!text-orange-300' : ''}">My tabs</button>
                <a href="/jam/room" class={btnOutline}>Start a jam room</a>
                <button type="button" onclick={() => (publishing = !publishing)} aria-expanded={publishing} class="inline-flex h-9 cursor-pointer items-center rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white hover:bg-orange-700">+ Publish a tab</button>
            </div>
    </div>
    {#if publishNote}<p role="status" class="m-0 mb-4 text-sm text-emerald-700 dark:text-emerald-400">{publishNote}</p>{/if}

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
    <div class="min-w-0 space-y-5">

        {#if publishing}
            <form onsubmit={publish} class="{card} grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" aria-label="Publish a tab">
                <label class="text-sm font-medium text-stone-900 dark:text-stone-100">Portfolio work
                    <select bind:value={publishWork} class="{select} mt-1 w-full"><option value="">Choose…</option>{#each myWorks as w}<option>{w}</option>{/each}</select>
                </label>
                <label class="text-sm font-medium text-stone-900 dark:text-stone-100">Tab file <span class="font-normal text-stone-500">(optional)</span>
                    <input type="file" accept={TAB_TYPES.join(',')} onchange={pickFile} class="mt-1 block w-full text-sm text-stone-600 file:mr-3 file:h-9 file:cursor-pointer file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:text-sm file:font-semibold dark:text-stone-300 dark:file:bg-stone-800 dark:file:text-stone-100" />
                </label>
                <button type="submit" class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Save draft</button>
                <p class="m-0 text-xs text-stone-500 sm:col-span-3 dark:text-stone-400">Guitar Pro, MusicXML or MIDI, up to 10 MB. Contributors on the work are credited automatically.</p>
                {#if publishError}<p role="alert" class="m-0 text-sm text-red-700 sm:col-span-3 dark:text-red-400">{publishError}</p>{/if}
            </form>
        {/if}

        <!-- Search and filters -->
        <section class={card} aria-label="Find songs">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label class="relative min-w-0 flex-1">
                    <span class="sr-only">Search songs</span>
                    <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                    <input type="search" bind:value={query} maxlength="80" placeholder="Search songs, artists or techniques (e.g. “palm muting”)"
                        class="h-10 w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100" />
                </label>
                <label class="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-400">Sort
                    <select bind:value={sort} class={select}>
                        <option value="popular">Popular this week</option>
                        <option value="easy">Easiest first</option>
                        <option value="hard">Hardest first</option>
                        <option value="tempo">Slowest first</option>
                        <option value="title">Title A–Z</option>
                    </select>
                </label>
            </div>
            <div class="mt-3 {chipRow}" role="group" aria-label="Instrument">
                {#each INSTRUMENTS as i}
                    <button type="button" aria-pressed={instrument === i} onclick={() => (instrument = i)} class={chip(instrument === i)}>{i}</button>
                {/each}
            </div>
            <div class="mt-2 {chipRow}" role="group" aria-label="Genre (pick one or more)">
                <button type="button" aria-pressed={!genres.length} onclick={() => (genres = [])} class={chip(!genres.length)}>All genres</button>
                {#each GENRES as g}
                    <button type="button" aria-pressed={genres.includes(g)} onclick={() => toggleGenre(g)} class={chip(genres.includes(g))}>{g}</button>
                {/each}
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-stone-700 dark:text-stone-300">
                <label class="flex items-center gap-2">Difficulty
                    <select bind:value={difficulty} class={select}><option value="any">Any</option><option value="easy">Easy (1–2)</option><option value="medium">Medium (3)</option><option value="hard">Hard (4–5)</option></select>
                </label>
                <label class="flex items-center gap-2">Tuning
                    <select bind:value={tuning} class={select}><option value="any">Any</option>{#each tunings as t}<option>{t}</option>{/each}</select>
                </label>
                <label class="flex items-center gap-2">Tempo
                    <select bind:value={tempo} class={select}><option value="any">Any</option><option value="slow">Slow (under 90 BPM)</option><option value="medium">Medium (90–120)</option><option value="fast">Fast (over 120)</option></select>
                </label>
                <label class="flex cursor-pointer items-center gap-2"><input type="checkbox" bind:checked={lyricsOnly} class="h-4 w-4 accent-orange-600" /> Has lyrics &amp; chords</label>
                <label class="flex cursor-pointer items-center gap-2"><input type="checkbox" bind:checked={verifiedOnly} class="h-4 w-4 accent-orange-600" /> Verified tabs only</label>
            </div>
            {#if activeFilters || query}
                <p class="m-0 mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    {activeFilters} filter{activeFilters === 1 ? '' : 's'} on{query ? ' · searching' : ''}
                    <button type="button" onclick={reset} class="cursor-pointer font-semibold text-orange-700 hover:underline dark:text-orange-400">Clear all</button>
                </p>
            {/if}
        </section>

        <!-- Continue playing -->
        <section aria-labelledby="continue-title">
            <h2 id="continue-title" class="m-0 mb-2 text-base font-bold text-stone-900 dark:text-stone-100">Continue playing</h2>
            <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
                {#each continuePlaying as c}
                    <li>
                        <a href="/jam/{c.slug}" class="{card} block hover:border-orange-300 dark:hover:border-orange-800">
                            <span class="flex items-center gap-3">
                                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white {c.color}" aria-hidden="true">
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12M9 18a2 2 0 11-4 0 2 2 0 014 0zM19 16a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                </span>
                                <span class="min-w-0">
                                    <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{c.title}</span>
                                    <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{c.meta}</span>
                                </span>
                            </span>
                            <span class="mt-3 flex justify-between text-xs text-stone-600 dark:text-stone-400"><span>Best accuracy</span><strong class="text-stone-900 dark:text-stone-100">{c.pct}%</strong></span>
                            <span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"><span class="block h-full rounded-full bg-orange-600" style="width:{c.pct}%"></span></span>
                        </a>
                    </li>
                {/each}
            </ul>
        </section>

        <!-- Songs -->
        <section class="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900" aria-labelledby="songs-title">
            <div class="flex items-center justify-between px-4 py-3">
                <h2 id="songs-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Songs</h2>
                <span class="text-xs text-stone-500 dark:text-stone-400" aria-live="polite">Showing {shown.length} of {songs.length}</span>
            </div>

            {#if shown.length}
                <!-- Table from md -->
                <table class="hidden w-full text-left text-sm md:table">
                    <thead class="border-y border-stone-200 text-xs uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:text-stone-400">
                        <tr><th class="px-4 py-2 font-semibold">Song</th><th class="py-2 font-semibold">Parts</th><th class="py-2 font-semibold">Difficulty</th><th class="py-2 font-semibold">Tuning · tempo</th><th class="py-2 font-semibold">Your best</th><th class="py-2 font-semibold">Reward</th><th class="py-2"><span class="sr-only">Play</span></th></tr>
                    </thead>
                    <tbody>
                        {#each shown as s (s.slug)}
                            <tr class="border-t border-stone-100 first:border-t-0 dark:border-stone-800">
                                <td class="px-4 py-3"><span class="block font-semibold text-stone-900 dark:text-stone-100">{s.title}</span><span class="text-xs text-stone-500 dark:text-stone-400">{s.artist} · {s.genre}</span></td>
                                <td class="py-3"><span class="flex flex-wrap gap-1">{#each s.parts as p}<abbr title={PARTS[p]} class="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold no-underline text-stone-700 dark:bg-stone-800 dark:text-stone-300">{p}</abbr>{/each}</span></td>
                                <td class="py-3"><span class="flex gap-0.5" role="img" aria-label="Difficulty {s.difficulty} of 5">{#each dots(s.difficulty) as on}<span class="h-2 w-2 rounded-full {on ? 'bg-orange-600' : 'bg-stone-200 dark:bg-stone-700'}"></span>{/each}</span></td>
                                <td class="py-3 text-stone-700 dark:text-stone-300">{s.tuning}<span class="block text-xs text-stone-500 dark:text-stone-400">{s.bpm} BPM</span></td>
                                <td class="py-3 text-stone-700 dark:text-stone-300">{s.best ? `${s.best.pct}% · ${s.best.part}` : '—'}</td>
                                <td class="py-3"><span class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">+{s.xp} XP</span></td>
                                <td class="py-3 pr-4 text-right"><a href="/jam/{s.slug}" class={btnOutline} aria-label="Play {s.title}">Play</a></td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
                <!-- Cards on phones -->
                <ul class="m-0 list-none p-0 md:hidden">
                    {#each shown as s (s.slug)}
                        <li class="flex items-center gap-3 border-t border-stone-100 px-4 py-3 dark:border-stone-800">
                            <span class="min-w-0 flex-1">
                                <span class="block truncate font-semibold text-stone-900 dark:text-stone-100">{s.title}</span>
                                <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{s.artist} · {s.genre} · {s.bpm} BPM</span>
                                <span class="mt-1 flex items-center gap-2 text-xs">
                                    <span class="flex gap-0.5" role="img" aria-label="Difficulty {s.difficulty} of 5">{#each dots(s.difficulty) as on}<span class="h-1.5 w-1.5 rounded-full {on ? 'bg-orange-600' : 'bg-stone-200 dark:bg-stone-700'}"></span>{/each}</span>
                                    <span class="rounded-full bg-amber-100 px-1.5 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">+{s.xp} XP</span>
                                    {#if s.best}<span class="text-stone-500 dark:text-stone-400">Best {s.best.pct}%</span>{/if}
                                </span>
                            </span>
                            <a href="/jam/{s.slug}" class={btnOutline} aria-label="Play {s.title}">Play</a>
                        </li>
                    {/each}
                </ul>
            {:else}
                <div class="border-t border-stone-200 px-4 py-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    {mine ? 'You haven’t published any tabs yet.' : 'No songs match these filters.'}
                    <button type="button" onclick={reset} class="ml-1 cursor-pointer font-semibold text-orange-700 hover:underline dark:text-orange-400">Clear filters</button>
                </div>
            {/if}
            <p class="m-0 border-t border-stone-200 px-4 py-3 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">Tabs here are original works by Acoustoverse members (linked to their portfolio credits) or public-domain songs. Licensed commercial catalogue: [TBC — requires publisher agreements].</p>
        </section>
    </div>

    <!-- Side column -->
    <aside class="space-y-4">
        <section class={card} aria-labelledby="level-title">
            <div class="flex items-center justify-between">
                <h2 id="level-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Your level</h2>
                <span class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">{level.streak}-day streak</span>
            </div>
            <p class="m-0 mt-2"><span class="text-3xl font-bold text-stone-900 dark:text-stone-100">Lv {level.n}</span> <span class="text-sm text-stone-600 dark:text-stone-400">{level.name}</span></p>
            <div class="mt-2 h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" role="progressbar" aria-label="XP to next level" aria-valuemin="0" aria-valuemax={level.next} aria-valuenow={level.xp}><div class="h-full rounded-full bg-orange-600" style="width:{(level.xp / level.next) * 100}%"></div></div>
            <p class="m-0 mt-1.5 flex justify-between text-xs text-stone-500 dark:text-stone-400"><span>{level.xp.toLocaleString('en')} / {level.next.toLocaleString('en')} XP</span><span>{level.next - level.xp} to Lv {level.n + 1}</span></p>
        </section>

        <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30" aria-labelledby="challenge-title">
            <div class="flex items-center justify-between">
                <h2 id="challenge-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">Daily challenge</h2>
                <span class="text-xs font-semibold text-amber-900 dark:text-amber-300">+60 XP</span>
            </div>
            <p class="m-0 mt-2 font-semibold text-stone-900 dark:text-stone-100">Low Tide — rhythm guitar at ≥ 85% accuracy</p>
            <p class="m-0 mt-1 text-xs text-stone-600 dark:text-stone-400">Any tempo from 70 BPM up. Resets at midnight.</p>
            <a href="/jam/low-tide?part=RG&mode=playthrough" class="mt-3 flex h-10 items-center justify-center rounded-lg bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700">Start challenge</a>
        </section>

        <section class={card} aria-labelledby="jamming-title">
            <h2 id="jamming-title" class="m-0 text-sm font-semibold text-stone-900 dark:text-stone-100">Connections jamming now</h2>
            <ul class="m-0 mt-3 list-none space-y-3 p-0">
                {#each jammingNow as p}
                    <li class="flex items-center gap-3">
                        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white {p.color}" aria-hidden="true">{p.initials}</span>
                        <span class="min-w-0 text-sm">
                            {#if p.href}<a href={p.href} class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{p.name}</a>{:else}<span class="font-semibold text-stone-900 dark:text-stone-100">{p.name}</span>{/if}
                            <span class="block text-xs text-stone-500 dark:text-stone-400">{p.what}</span>
                        </span>
                    </li>
                {/each}
            </ul>
            <p class="m-0 mt-3 text-xs text-stone-500 dark:text-stone-400">Only connections who share their activity appear here.</p>
        </section>

        <section class={card} aria-labelledby="publish-title">
            <h2 id="publish-title" class="m-0 text-sm font-semibold text-stone-900 dark:text-stone-100">Publish your own tab</h2>
            <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">Write or import (Guitar Pro, MusicXML, MIDI) tabs for works in your portfolio. Contributors are credited automatically.</p>
            <button type="button" onclick={() => { publishing = true; scrollTo({ top: 0, behavior: 'smooth' }); }} class="mt-2 cursor-pointer text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">Choose a portfolio work</button>
        </section>
    </aside>
    </div>
</main>
</MusicianOnly>
