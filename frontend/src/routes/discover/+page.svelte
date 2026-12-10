<script>
    import { chip, chipRow } from '#lib/chips.js';
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import Filter from '../components/Discover/Filter.svelte';
    import Pager, { pageOf } from '#lib/Pager.svelte';
    import { useAccount } from '#lib/accountType.svelte.js';

    // Organizations come here to find talent, so they start on People.
    const isOrg = useAccount().type === 'organization';

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    const tabs = [
        { label: 'People', count: 128 },
        { label: 'Organizations', count: 14 },
        { label: 'Creative works', count: 342 },
        { label: 'Opportunities', count: 27 },
        { label: 'Communities', count: 9 }
    ];

    const people = [
        {
            name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', degree: '2nd', open: true,
            line: 'Mastering engineer · Mixing engineer — Seoul · Remote worldwide',
            bio: 'Stereo and Dolby Atmos masters for indie and electronic releases.',
            tags: ['Dolby Atmos', 'Analog chain', 'Indie', 'Electronic'],
            meta: '4 mutual connections · Credited on 2 works you follow'
        },
        {
            name: 'Luísa Ferreira', initials: 'LF', color: 'bg-amber-800', degree: '2nd', open: true,
            line: 'Mixing engineer · Recording engineer — Lisbon · Remote OK',
            bio: 'Band records, live-room tracking and hybrid mixing.',
            tags: ['Pro Tools', 'SSL', 'Indie rock'],
            meta: '6 mutual connections'
        },
        {
            name: 'Olu Adeyemi', initials: 'OA', color: 'bg-blue-700', degree: '3rd', open: false,
            line: 'Mixing engineer · Producer — Berlin · Remote OK',
            bio: 'Mixing for alt-pop and afro-electronic artists.',
            tags: ['Ableton Live', 'Stem mastering', 'Alt-pop'],
            meta: ''
        },
        {
            name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', degree: '2nd', open: true,
            line: 'Mixing engineer — Manchester · Remote OK',
            bio: 'Rock and folk mixes with a live-room feel.',
            tags: ['Pro Tools', 'Neve', 'Folk'],
            meta: '3 mutual connections'
        },
        {
            name: 'Lena Schulz', initials: 'LS', color: 'bg-amber-800', degree: '2nd', open: false,
            line: 'Mastering engineer — Berlin',
            bio: 'Vinyl and streaming masters for electronic labels.',
            tags: ['Vinyl cutting', 'Electronic'],
            meta: '2 mutual connections'
        },
        {
            name: 'Tomás Moreira', initials: 'TM', color: 'bg-emerald-700', degree: '3rd', open: true,
            line: 'Mixing engineer · Bassist — Porto · Remote OK',
            bio: 'Funk, soul and jazz mixes, plus session bass.',
            tags: ['Logic Pro', 'Soul', 'Jazz'],
            meta: '1 mutual connection'
        },
        {
            name: 'Omar Khalil', initials: 'OK', color: 'bg-indigo-700', degree: '2nd', open: true,
            line: 'Mixing engineer · Sound designer — Remote worldwide',
            bio: 'Mixes for film scores and ambient records.',
            tags: ['Dolby Atmos', 'Film', 'Ambient'],
            meta: '5 mutual connections'
        },
        {
            name: 'Marta Figueira', initials: 'MF', color: 'bg-pink-700', degree: '3rd', open: false,
            line: 'Recording engineer — Lisbon',
            bio: 'Choirs, chamber ensembles and acoustic sessions.',
            tags: ['Classical', 'Location recording'],
            meta: ''
        },
        {
            name: 'Chloe Wright', initials: 'CW', color: 'bg-orange-700', degree: '2nd', open: true,
            line: 'Mixing engineer · Songwriter — Bristol · Remote OK',
            bio: 'Indie and bedroom-pop mixes with a warm, small-room sound.',
            tags: ['Ableton Live', 'Indie', 'Bedroom pop'],
            meta: '4 mutual connections'
        },
        {
            name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', degree: '3rd', open: false,
            line: 'Mixing engineer · Drummer — London',
            bio: 'Afrobeats and highlife mixes, with live drum tracking.',
            tags: ['Afrobeats', 'Studio One'],
            meta: '1 mutual connection'
        },
        {
            name: 'Yara Alves', initials: 'YA', color: 'bg-rose-700', degree: '2nd', open: true,
            line: 'Mastering engineer — Coimbra · Remote OK',
            bio: 'Stem mastering for indie and fado releases.',
            tags: ['Stem mastering', 'Fado', 'Indie'],
            meta: '2 mutual connections'
        }
    ];

    /** Organizations in the same results list. */
    const organizations = [
        { name: 'Kazoo Lagoon', initials: 'KL', line: 'Recording studio — Manchester, UK · Mixing & mastering services', meta: 'You are a member', href: '/organizations/kazoo-lagoon' }
    ];

    let keyword = $state('mixing engineer');
    let place = $state('Europe');
    let activeTab = $state(isOrg ? 'People' : 'All');
    let showFilters = $state(false);
    let sort = $state('Most relevant');
    // 5 results per page; sorting or a new search goes back to page 1.
    const PER_PAGE = 5;
    let page = $state(1);

    /** @param {string} meta */
    const mutualCount = (meta) => Number(meta.match(/(\d+) mutual/)?.[1] ?? 0);

    let results = $derived.by(() => {
        /** @type {any[]} */
        const all = [
            ...people.map((p) => ({ ...p, key: `p-${p.name}`, kind: 'person' })),
            ...organizations.map((o) => ({ ...o, key: `o-${o.name}`, kind: 'organization' }))
        ];
        // The chips narrow results by type. Only people and organizations have sample results so far.
        /** @type {Record<string, string>} */
        const kindFor = { People: 'person', Organizations: 'organization' };
        if (activeTab !== 'All') {
            const kind = kindFor[activeTab];
            for (let i = all.length - 1; i >= 0; i--) if (all[i].kind !== kind) all.splice(i, 1);
        }
        if (sort === 'Name (A–Z)') return all.sort((a, b) => a.name.localeCompare(b.name));
        if (sort === 'Most mutual connections') return all.sort((a, b) => mutualCount(b.meta ?? '') - mutualCount(a.meta ?? ''));
        return all;
    });
    let shown = $derived(pageOf(results, page, PER_PAGE));

    /** @type {HTMLElement | undefined} */
    let resultsTop = $state();
    const toResults = () => resultsTop?.scrollIntoView({ block: 'start', behavior: 'smooth' });

    let chips = $state(['Mixing engineer', 'Mastering engineer', 'Indie', 'Remote']);

    function removeChip(chip) {
        chips = chips.filter((c) => c !== chip);
    }

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const field = 'h-10 w-full rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm md:h-11 text-stone-900 outline-none placeholder:text-stone-500 focus:border-[var(--accent)] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outlineButton = 'h-10 cursor-pointer rounded-[10px] border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primaryButton = 'h-10 cursor-pointer rounded-[10px] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:brightness-110';
    const muted = 'text-stone-500 dark:text-stone-400';
    const row = 'flex flex-col gap-2 border-b border-stone-200 px-4 py-3 last:border-b-0 sm:flex-row sm:items-start sm:gap-4 sm:p-[18px] dark:border-stone-700';
    const pill = 'rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 sm:px-3 sm:py-1 sm:text-xs dark:bg-stone-700 dark:text-stone-200';
    // Row buttons: small like Network's Delete / Accept on phones, full size from sm.
    const rowActions = 'flex shrink-0 justify-end gap-1.5 sm:gap-2';
    const rowGhost = 'h-8 cursor-pointer rounded-md px-3 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 sm:h-10 sm:rounded-[10px] sm:border sm:border-stone-300 sm:bg-white sm:px-4 sm:text-sm sm:font-semibold sm:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 sm:dark:border-stone-600 sm:dark:bg-stone-800 sm:dark:text-stone-100 sm:dark:hover:bg-stone-700';
    const rowPrimary = 'h-8 cursor-pointer rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-white shadow-sm hover:brightness-110 sm:h-10 sm:rounded-[10px] sm:px-4 sm:text-sm sm:shadow-none';
    const rowOutline = 'inline-flex h-8 items-center justify-center rounded-md border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-900 no-underline hover:bg-stone-100 sm:h-10 sm:rounded-[10px] sm:px-4 sm:text-sm dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
</script>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden text-stone-900 [--accent-soft:var(--color-orange-50)] [--accent:var(--color-orange-700)] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:var(--color-orange-950)] dark:[--accent:var(--color-orange-600)]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="box-border w-full p-4 px-4 lg:px-16">

            <!-- Title -->
            <div>
                <h1 class="m-0 text-2xl leading-9 font-bold">{isOrg ? 'Find talent' : 'Discover'}</h1>
                <p class="m-0 text-sm {muted}">{isOrg ? 'Musicians, engineers and crew for your listings, plus organizations, works and communities.' : 'People, organizations, creative works and communities.'}</p>
            </div>

            <!-- ============ Search and filter container ============ -->
            <div class="{card} mt-5 p-3.5">
                <!-- Phones: keyword on its own row, then location + Search. md and up: one row. -->
                <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 md:flex md:gap-2.5" role="search">
                    <div class="relative col-span-2 min-w-0 md:flex-1">
                        <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                        <input type="search" enterkeyhint="search" class="{field} !pl-9" bind:value={keyword} placeholder="Role, instrument or keyword" aria-label="Keywords" />
                    </div>
                    <div class="relative min-w-0 md:w-56 lg:w-[372px]">
                        <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                        <input class="{field} !pl-9" bind:value={place} placeholder="Location" aria-label="Location" />
                    </div>
                    <button type="button" class="{primaryButton} !h-10 shrink-0 px-5 md:!h-11 md:w-32 lg:w-[192px]">Search</button>
                </div>

                <!-- One swipeable line on phones; wraps from sm. -->
                <div class="-mx-3.5 mt-2 flex gap-1.5 overflow-x-auto px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    {#each [{ label: 'All', count: tabs.reduce((n, t) => n + t.count, 0) }, ...tabs] as tab}
                        <button
                            type="button"
                            aria-pressed={activeTab === tab.label}
                            onclick={() => { activeTab = tab.label; page = 1; }}
                            class={chip(activeTab === tab.label)}
                        >
                            {tab.label} <span class="ml-0.5 font-normal opacity-60">{tab.count}</span>
                        </button>
                    {/each}
                </div>

                {#if chips.length}
                    <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-3 dark:border-stone-700">
                        <span class="text-xs {muted}">Active filters</span>
                        {#each chips as chip (chip)}
                            <span class="flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] py-1 pr-2 pl-3 text-xs font-semibold text-[var(--accent)]">
                                {chip}
                                <button type="button" aria-label="Remove filter {chip}" onclick={() => removeChip(chip)} class="grid size-4 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-[var(--accent)]">×</button>
                            </span>
                        {/each}
                        <button type="button" onclick={() => (chips = [])} class="cursor-pointer border-0 bg-transparent p-0 text-xs hover:underline {muted}">Clear all</button>
                    </div>
                {/if}
            </div>

            <!-- Below lg the filters fold away behind a button, so results come first. -->
            <button
                type="button"
                onclick={() => (showFilters = !showFilters)}
                aria-expanded={showFilters}
                aria-controls="discover-filters"
                class="mt-4 flex h-10 w-full cursor-pointer items-center justify-between rounded-[10px] border border-stone-300 bg-white px-4 text-sm font-semibold lg:hidden dark:border-stone-600 dark:bg-stone-800"
            >
                <span class="flex items-center gap-2">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
                    {showFilters ? 'Hide filters' : 'Filters'}
                </span>
                <svg class="h-4 w-4 transition-transform {showFilters ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>

            <div class="mt-4 flex flex-col items-start gap-5 lg:mt-5 lg:flex-row">

                <!-- ============ Sidebar filters ============ -->
                <div id="discover-filters" class="{showFilters ? '' : 'hidden'} w-full shrink-0 lg:block lg:w-[300px] xl:w-[340px]">
                    <Filter />
                </div>

                <!-- ============ Results ============ -->
                <div class="w-full min-w-0 flex-1">
                    <section bind:this={resultsTop} class="{card} scroll-mt-4 overflow-hidden">
                        <div class="flex h-11 items-center justify-between border-b border-stone-200 px-[18px] text-xs dark:border-stone-700 {muted}">
                            <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
                            <select bind:value={sort} onchange={() => (page = 1)} aria-label="Sort" class="cursor-pointer border-0 bg-transparent text-xs outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:bg-stone-800">
                                <option>Most relevant</option>
                                <option>Most mutual connections</option>
                                <option>Name (A–Z)</option>
                            </select>
                        </div>

                        {#each shown as p (p.key)}
                            {#if p.kind === 'person'}
                            <article class={row}>
                                <div class="flex min-w-0 flex-1 gap-3 sm:gap-3.5">
                                    <span class="{p.color} flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white sm:size-12" aria-hidden="true">{p.initials}</span>
                                    <div class="min-w-0 flex-1">
                                        <div class="flex flex-wrap items-center gap-x-1.5 gap-y-1 sm:gap-x-2">
                                            <h3 class="m-0 text-sm leading-5 font-semibold sm:font-bold">{p.name}</h3>
                                            <span class="text-xs {muted}">· {p.degree}</span>
                                            {#if p.open}
                                                <span class="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 sm:px-2.5 sm:text-xs dark:bg-teal-950 dark:text-teal-200">Open to work</span>
                                            {/if}
                                        </div>
                                        <p class="m-0 mt-0.5 truncate text-xs {muted} sm:mt-1 sm:whitespace-normal sm:leading-6">{p.line}</p>
                                        <p class="m-0 mt-2 line-clamp-2 border-l-2 border-stone-300 pl-2.5 text-xs leading-relaxed text-stone-600 sm:mt-1 sm:line-clamp-none sm:border-l-0 sm:pl-0 sm:text-sm sm:leading-6 sm:text-stone-700 dark:border-stone-600 dark:text-stone-300">{p.bio}</p>
                                        <div class="mt-2 flex flex-wrap gap-1.5 sm:mt-2.5 sm:gap-2">
                                            {#each p.tags as tag}
                                                <span class={pill}>{tag}</span>
                                            {/each}
                                        </div>
                                        {#if p.meta}
                                            <p class="m-0 mt-2 text-xs sm:mt-2.5 {muted}">{p.meta}</p>
                                        {/if}
                                    </div>
                                </div>
                                <div class={rowActions}>
                                    <button type="button" class={rowGhost}>Follow</button>
                                    <button type="button" class={rowPrimary}>Connect</button>
                                </div>
                            </article>
                            {:else}
                        <article class={row}>
                            <div class="flex min-w-0 flex-1 gap-3 sm:gap-3.5">
                                <span class="flex size-11 shrink-0 items-center justify-center rounded-lg bg-stone-900 text-sm font-bold text-white sm:size-12 sm:rounded-[10px]" aria-hidden="true">{p.initials}</span>
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                        <h3 class="m-0 text-sm leading-5 font-semibold sm:font-bold">{p.name}</h3>
                                        <span class={pill}>Organization</span>
                                    </div>
                                    <p class="m-0 mt-0.5 text-xs {muted} sm:mt-1 sm:leading-6">{p.line}</p>
                                    <p class="m-0 mt-0.5 text-xs {muted} sm:mt-0 sm:leading-6">{p.meta}</p>
                                    {#if p.href}
                                        <a href={p.href} class="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-orange-700 hover:underline sm:hidden dark:text-orange-400" aria-label="View page: {p.name}">
                                            View page
                                            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                                        </a>
                                    {/if}
                                </div>
                            </div>
                            <a href={p.href} class="{rowOutline} hidden sm:inline-flex">View</a>
                        </article>
                            {/if}
                        {:else}
                            <p class="m-0 p-[18px] text-center text-sm {muted}">No {activeTab.toLowerCase()} match your search yet.</p>
                        {/each}
                    </section>

                    <div class="mt-4">
                        <Pager bind:page total={results.length} perPage={PER_PAGE} label="Search results pages" onchange={toResults} />
                    </div>
                </div>
            </div>
        </div>
    </main>
</div>