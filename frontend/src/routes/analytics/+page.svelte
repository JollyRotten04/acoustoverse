<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';

    // ANALYTICS — SAMPLE LAYOUT, NO REAL DATA.
    // Numbers are placeholders ([n], [±%], [%]) pending product decisions; bar heights are
    // illustrative. In production:
    // - the server decides which profiles/organizations this user may view (their own profile,
    //   and organizations where they are owner/admin) and returns only those figures;
    // - audience data is aggregated server-side. Individual viewers are never sent to the
    //   browser unless they chose to be visible.

    const subjects = [
        { id: 'me', label: 'My profile — Mara Reyes' },
        { id: 'velvet', label: 'The Velvet Static (organization)' }
    ];
    let subject = $state('me');

    let range = $state(/** @type {7 | 28 | 90} */ (28));
    const ranges = /** @type {const} */ ([7, 28, 90]);

    const stats = ['Profile views', 'Search appearances', 'Post impressions', 'New followers'];

    // ---- Illustrative series (deterministic shape; not data) ----
    const END = Date.UTC(2026, 11, 2); // 2 Dec 2026
    const DAY = 86_400_000;
    const RELEASE = Date.UTC(2026, 10, 14); // "Low Tide" release, 14 Nov
    /** @param {number} t */
    function shape(t) {
        const d = Math.round((t - END) / DAY);
        const base = 40 + 12 * Math.sin(d / 2.3) + 8 * Math.sin(d / 5.1 + 1);
        const sinceRelease = (t - RELEASE) / DAY;
        const spike = sinceRelease >= 0 ? 55 * Math.exp(-sinceRelease / 3) : 0;
        return Math.max(8, Math.round(base + spike));
    }
    /** @param {number} t */
    const fmt = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

    /** 7 and 28 days: one bar per day. 90 days: one bar per week (13 bars), so bars stay readable. */
    let bars = $derived.by(() => {
        if (range === 90) {
            return Array.from({ length: 13 }, (_, i) => {
                const end = END - (12 - i) * 7 * DAY;
                const start = end - 6 * DAY;
                let v = 0;
                for (let k = 0; k < 7; k++) v += shape(start + k * DAY);
                return { t: start, label: `${fmt(start)} – ${fmt(end)}`, v, release: RELEASE >= start && RELEASE <= end };
            });
        }
        return Array.from({ length: range }, (_, i) => {
            const t = END - (range - 1 - i) * DAY;
            return { t, label: fmt(t), v: shape(t), release: t === RELEASE };
        });
    });
    let max = $derived(Math.max(...bars.map((b) => b.v)));
    let ticks = $derived.by(() => {
        const n = bars.length;
        const idx = n <= 7 ? bars.map((_, i) => i) : [0, Math.round((n - 1) / 4), Math.round((n - 1) / 2), Math.round((3 * (n - 1)) / 4), n - 1];
        return idx.map((i) => ({ i, text: fmt(bars[i].t) }));
    });
    let unit = $derived(range === 90 ? 'week' : 'day');

    /** @type {number | null} */
    let active = $state(null);
    let showTable = $state(false);

    /** Keyboard: arrows move the highlighted bar; Escape clears. */
    /** @param {KeyboardEvent} e */
    function onChartKey(e) {
        const last = bars.length - 1;
        if (e.key === 'ArrowRight') active = active === null ? 0 : Math.min(last, active + 1);
        else if (e.key === 'ArrowLeft') active = active === null ? last : Math.max(0, active - 1);
        else if (e.key === 'Home') active = 0;
        else if (e.key === 'End') active = last;
        else if (e.key === 'Escape') active = null;
        else return;
        e.preventDefault();
    }

    const audience = [
        { role: 'Producers', share: 0.88 },
        { role: 'Vocalists', share: 0.65 },
        { role: 'Songwriters', share: 0.53 },
        { role: 'Labels & A&R', share: 0.3 },
        { role: 'Venues & promoters', share: 0.22 }
    ];

    const top = [
        { title: 'Low Tide', href: '/works/low-tide', type: 'Creative work' },
        { title: '“Live Room B is back…” (reshare)', href: null, type: 'Post' },
        { title: 'Salt & Glass', href: '/works/salt-and-glass', type: 'Creative work' }
    ];

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const th = 'py-2 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400';
    const ph = 'font-mono text-stone-400 dark:text-stone-500';
</script>

<Header />

<main class="mx-auto w-full max-w-7xl p-4 px-4 sm:px-6 lg:px-16">
    <!-- Title row -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
                <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Analytics</h1>
                <span class="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">Sample layout — no real data</span>
            </div>
            <label class="mt-2 flex items-center gap-2 text-sm text-stone-600 dark:text-stone-400">
                Viewing
                <select bind:value={subject} class="h-9 min-w-0 cursor-pointer rounded-lg border border-stone-300 bg-white px-2.5 text-sm font-medium text-stone-900 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100">
                    {#each subjects as s}<option value={s.id}>{s.label}</option>{/each}
                </select>
            </label>
        </div>
        <div role="radiogroup" aria-label="Time range" class="inline-flex self-start rounded-lg bg-stone-200/70 p-1 dark:bg-stone-800">
            {#each ranges as r}
                <button type="button" role="radio" aria-checked={range === r} onclick={() => { range = r; active = null; }}
                    class="h-8 cursor-pointer rounded-md px-3 text-sm font-medium {range === r ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-stone-100' : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}">{r} days</button>
            {/each}
        </div>
    </div>

    <!-- Stat tiles -->
    <ul class="m-0 mt-5 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4 lg:gap-4">
        {#each stats as s}
            <li class={card}>
                <p class="m-0 text-sm text-stone-600 dark:text-stone-400">{s}</p>
                <p class="m-0 mt-2 text-3xl font-bold {ph}">[n]</p>
                <p class="m-0 mt-2 text-xs font-semibold text-stone-500 dark:text-stone-400"><span class={ph}>[±%]</span> vs previous {range} days</p>
            </li>
        {/each}
    </ul>

    <div class="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <!-- Views over time -->
        <section class={card} aria-labelledby="views-title">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 id="views-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Profile views per {unit}</h2>
                <div class="flex items-center gap-3">
                    <span class="text-xs text-stone-500 dark:text-stone-400">Illustrative bars</span>
                    <button type="button" onclick={() => (showTable = !showTable)} aria-pressed={showTable} class="cursor-pointer text-xs font-semibold text-orange-700 hover:underline dark:text-orange-400">{showTable ? 'Show chart' : 'Show table'}</button>
                </div>
            </div>

            {#if showTable}
                <div class="mt-3 max-h-80 overflow-y-auto">
                    <table class="w-full border-collapse text-sm">
                        <thead><tr class="border-b border-stone-200 text-left dark:border-stone-800"><th scope="col" class={th}>{range === 90 ? 'Week' : 'Date'}</th><th scope="col" class="{th} text-right">Views</th></tr></thead>
                        <tbody>
                            {#each bars as b}
                                <tr class="border-b border-stone-100 dark:border-stone-800"><td class="py-1.5 text-stone-800 dark:text-stone-200">{b.label}{#if b.release} · “Low Tide” released{/if}</td><td class="py-1.5 text-right {ph}">[n]</td></tr>
                            {/each}
                        </tbody>
                    </table>
                </div>
            {:else}
                <!-- The chart is one tab stop: arrow keys move the highlighted bar (announced via the
                     tooltip text), and "Show table" gives the full values to screen readers. -->
                <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
                <div
                    class="relative mt-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    role="img"
                    tabindex="0"
                    aria-label="Profile views per {unit} over the last {range} days. Sample layout; values not yet available. Use arrow keys to step through {unit}s, or Show table."
                    onkeydown={onChartKey}
                    onmouseleave={() => (active = null)}
                    onblur={() => (active = null)}
                >
                    <!-- recessive grid -->
                    <div class="pointer-events-none absolute inset-x-0 top-0 h-48 sm:h-56" aria-hidden="true">
                        {#each [0, 1, 2, 3] as g}
                            <div class="absolute inset-x-0 border-t border-stone-200/80 dark:border-stone-800" style="top: {g * 33.333}%"></div>
                        {/each}
                    </div>

                    {#if bars.some((b) => b.release)}
                        {@const ri = bars.findIndex((b) => b.release)}
                        <span class="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-stone-900 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-stone-100 dark:text-stone-900" style="left: {((ri + 0.5) / bars.length) * 100}%" aria-hidden="true">“Low Tide” release</span>
                    {/if}

                    <div class="relative flex h-48 items-end gap-0.5 border-b border-stone-300 sm:h-56 dark:border-stone-700" aria-hidden="true">
                        {#each bars as b, i}
                            <!-- Hit target is the full column; the visible bar is inside it. -->
                            <div class="flex h-full min-w-0 flex-1 items-end" role="presentation" onmouseenter={() => (active = i)}>
                                <div class="w-full rounded-t-[4px] bg-[#ea580c] transition-opacity {active !== null && active !== i ? 'opacity-40' : ''}" style="height: {(b.v / max) * 92}%"></div>
                            </div>
                        {/each}
                    </div>

                    {#if active !== null}
                        {@const b = bars[active]}
                        <div class="pointer-events-none absolute top-2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs shadow-md dark:border-stone-700 dark:bg-stone-800"
                             style="left: clamp(4.5rem, {((active + 0.5) / bars.length) * 100}%, calc(100% - 4.5rem))">
                            <p class="m-0 font-semibold text-stone-900 dark:text-stone-100">{b.label}</p>
                            <p class="m-0 text-stone-600 dark:text-stone-300"><span class={ph}>[n]</span> views{#if b.release} · “Low Tide” released{/if}</p>
                        </div>
                    {/if}

                    <!-- x axis -->
                    <div class="relative mt-1.5 h-4 text-[11px] text-stone-500 dark:text-stone-400" aria-hidden="true">
                        {#each ticks as tk, k}
                            <span class="absolute whitespace-nowrap {k === 0 ? '' : k === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}"
                                  style="left: {k === 0 ? 0 : k === ticks.length - 1 ? 100 : ((tk.i + 0.5) / bars.length) * 100}%">{tk.text}</span>
                        {/each}
                    </div>
                </div>
                <p class="sr-only" aria-live="polite">{active !== null ? `${bars[active].label}: value not yet available${bars[active].release ? ', “Low Tide” released' : ''}` : ''}</p>
                <p class="m-0 mt-3 text-xs text-stone-500 dark:text-stone-400">Spikes are labelled with the post or release that caused them.</p>
            {/if}
        </section>

        <!-- Audience by role -->
        <section class={card} aria-labelledby="who-title">
            <h2 id="who-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Who’s viewing — by role</h2>
            <ul class="m-0 mt-4 list-none space-y-3 p-0">
                {#each audience as a}
                    <li>
                        <div class="flex items-baseline justify-between gap-2 text-sm">
                            <span class="text-stone-800 dark:text-stone-200">{a.role}</span>
                            <span class={ph}>[%]</span>
                        </div>
                        <div class="mt-1 h-2 rounded-full bg-stone-100 dark:bg-stone-800" aria-hidden="true">
                            <div class="h-full rounded-full bg-[#ea580c]" style="width: {a.share * 100}%"></div>
                        </div>
                    </li>
                {/each}
            </ul>
            <p class="m-0 mt-4 text-xs text-stone-500 dark:text-stone-400">Aggregated only — individual viewers aren’t shown unless they choose to be.</p>
        </section>
    </div>

    <!-- Top content -->
    <section class="{card} mt-4" aria-labelledby="top-title">
        <h2 id="top-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Top content</h2>
        <div class="mt-3 overflow-x-auto">
            <table class="w-full min-w-[34rem] border-collapse text-sm">
                <thead>
                    <tr class="border-b border-stone-200 text-left dark:border-stone-800">
                        <th scope="col" class={th}>Content</th><th scope="col" class={th}>Type</th>
                        <th scope="col" class="{th} text-right">Impressions</th><th scope="col" class="{th} text-right">Reactions</th><th scope="col" class="{th} text-right">Profile visits</th>
                    </tr>
                </thead>
                <tbody>
                    {#each top as c}
                        <tr class="border-b border-stone-100 dark:border-stone-800">
                            <th scope="row" class="py-3 pr-3 text-left font-semibold">
                                {#if c.href}<a href={c.href} class="text-orange-700 hover:underline dark:text-orange-400">{c.title}</a>{:else}<span class="text-stone-900 dark:text-stone-100">{c.title}</span>{/if}
                            </th>
                            <td class="py-3 pr-3 text-stone-700 dark:text-stone-300">{c.type}</td>
                            <td class="py-3 text-right {ph}">[n]</td><td class="py-3 text-right {ph}">[n]</td><td class="py-3 text-right {ph}">[n]</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    </section>
</main>
