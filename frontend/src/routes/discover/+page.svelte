<script>
    const nav = [
        { href: '/dashboard', label: 'Home', active: false, icon: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>' },
        { href: '/network', label: 'Network', active: false, icon: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c1.7.8 3 2.7 3 5.7"/>' },
        { href: '/discover', label: 'Discover', active: true, icon: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>' },
        { href: '/opportunities', label: 'Opportunities', active: false, icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>' },
        { href: '/messages', label: 'Messages', active: false, badge: '3', icon: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' },
        { href: '/notifications', label: 'Alerts', active: false, dot: true, icon: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>' }
    ];

    const tabs = [
        { label: 'People', count: 128, active: true },
        { label: 'Organizations', count: 14 },
        { label: 'Creative works', count: 342 },
        { label: 'Opportunities', count: 27 },
        { label: 'Communities', count: 9 }
    ];

    const roles = [
        { label: 'Mixing engineer', count: 42, checked: true },
        { label: 'Mastering engineer', count: 31, checked: true },
        { label: 'Producer', count: 87, checked: false },
        { label: 'Recording engineer', count: 38, checked: false }
    ];
    const genres = [
        { label: 'Indie / alternative', checked: true },
        { label: 'Electronic', checked: false },
        { label: 'Jazz', checked: false },
        { label: 'Classical', checked: false }
    ];
    const relationships = ['Anyone', '2nd-degree connections', 'Members of my communities'];
    const chips = ['Mixing engineer', 'Mastering engineer', 'Indie', 'Remote'];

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
        }
    ];

    const card = 'rounded-2xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800';
    const input = 'w-full rounded-lg border border-stone-300 bg-white py-2.5 text-sm text-[#17161c] outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900';
    const heading = 'mb-2 text-[13px] font-semibold text-stone-800 dark:text-stone-200';
    const row = 'flex cursor-pointer items-center justify-between gap-2 py-1.5 text-sm text-stone-800 dark:text-stone-200';
    const btnPrimary = 'flex-1 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700';
    const btnOutline = 'flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-[#17161c] transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:hover:bg-stone-700';
</script>

<svelte:head><title>Discover · Acoustoverse</title></svelte:head>

<div class="min-h-screen bg-[#f6f4f0] font-[Inter,system-ui,sans-serif] text-[#17161c] antialiased dark:bg-stone-900 dark:text-stone-100">
    <!-- ============ Header ============ -->
    <header class="sticky top-0 z-20 border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <div class="mx-auto flex h-[60px] max-w-6xl items-center gap-4 px-4 sm:px-6">
            <a href="/dashboard" class="flex shrink-0 items-center gap-2.5">
                <span class="grid h-8 w-8 place-items-center rounded-lg bg-orange-600">
                    <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                        <circle cx="6" cy="12" r="1.6" fill="white" stroke="none" />
                        <path d="M10.5 8.5a5 5 0 0 1 0 7" />
                        <path d="M14 5.5a9 9 0 0 1 0 13" />
                    </svg>
                </span>
                <span class="hidden font-[Space_Grotesk,sans-serif] text-base font-semibold tracking-tight sm:inline">Acoustoverse</span>
            </a>

            <div class="relative hidden w-72 lg:block">
                <svg viewBox="0 0 24 24" class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input type="search" placeholder="Search people, organizations, works" aria-label="Search"
                       class="w-full rounded-lg border border-transparent bg-[#ebe9e4] py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-stone-500 focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-200 dark:bg-stone-800 dark:focus:ring-orange-900" />
            </div>

            <nav class="ml-auto flex items-center" aria-label="Main">
                {#each nav as n}
                    <a href={n.href} aria-current={n.active ? 'page' : undefined} aria-label={n.label}
                       class="relative flex h-[60px] flex-col items-center justify-center gap-0.5 px-2.5 text-[11px] font-medium transition lg:px-3
                              {n.active ? 'text-[#17161c] dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">
                        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{@html n.icon}</svg>
                        <span class="hidden md:block">{n.label}</span>
                        {#if n.badge}
                            <span class="absolute left-1/2 top-2 ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{n.badge}</span>
                        {/if}
                        {#if n.dot}
                            <span class="absolute left-1/2 top-3 ml-1.5 h-2 w-2 rounded-full bg-red-600"></span>
                        {/if}
                        {#if n.active}
                            <span class="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-orange-600"></span>
                        {/if}
                    </a>
                {/each}
            </nav>

            <a href="/profile" aria-label="Your profile" class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-700 text-xs font-bold text-white">MR</a>
            <button type="button" onclick={() => document.documentElement.classList.toggle('dark')} aria-label="Toggle theme"
                    class="hidden shrink-0 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 sm:block">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            </button>
        </div>
    </header>

    <!-- ============ Title, search, tabs ============ -->
    <div class="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <div class="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
            <h1 class="font-[Space_Grotesk,sans-serif] text-3xl font-bold tracking-tight">Discover</h1>

            <div class="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_auto]" role="search">
                <div class="relative">
                    <svg viewBox="0 0 24 24" class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    <input type="text" value="mixing engineer" aria-label="Keywords" class="{input} pl-10 pr-3.5" />
                </div>
                <div class="relative">
                    <svg viewBox="0 0 24 24" class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                    <input type="text" value="Europe" aria-label="Location" class="{input} pl-10 pr-3.5" />
                </div>
                <button type="button" class="rounded-lg bg-orange-600 px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700">Search</button>
            </div>

            <div class="mt-5 flex gap-6 overflow-x-auto" role="tablist">
                {#each tabs as t}
                    <button type="button" role="tab" aria-selected={!!t.active}
                            class="-mb-px shrink-0 border-b-2 pb-3 pt-1 text-sm font-semibold transition
                                   {t.active ? 'border-orange-600 text-[#17161c] dark:text-white' : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">
                        {t.label} <span class="ml-0.5 font-normal text-stone-400">{t.count}</span>
                    </button>
                {/each}
            </div>
        </div>
    </div>

    <div class="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[250px_1fr]">
        <!-- ============ Filters ============ -->
        <aside class="{card} h-fit p-4" aria-label="Filters">
            <div class="mb-3 flex items-center justify-between">
                <h2 class="font-[Space_Grotesk,sans-serif] text-base font-semibold">Filters</h2>
                <button type="button" class="text-[13px] font-semibold text-orange-700 hover:underline dark:text-orange-400">Clear all</button>
            </div>

            <fieldset class="mb-5">
                <legend class={heading}>Professional role</legend>
                {#each roles as r}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="checkbox" checked={r.checked} class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                            {r.label}
                        </span>
                        <span class="text-xs text-stone-400">{r.count}</span>
                    </label>
                {/each}
                <button type="button" class="mt-1 text-[13px] font-semibold text-orange-700 hover:underline dark:text-orange-400">Show all roles</button>
            </fieldset>

            <fieldset class="mb-5">
                <legend class={heading}>Genre</legend>
                {#each genres as g}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="checkbox" checked={g.checked} class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                            {g.label}
                        </span>
                    </label>
                {/each}
            </fieldset>

            <div class="mb-5">
                <label for="skills" class={heading}>Skills &amp; tools</label>
                <input id="skills" type="text" placeholder="e.g. Dolby Atmos, Pro Tools" class="{input} px-3 text-[13px]" />
            </div>

            <fieldset class="mb-5">
                <legend class={heading}>Availability</legend>
                <label class={row}>
                    <span class="flex items-center gap-2.5">
                        <input type="checkbox" checked class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                        Open to work now
                    </span>
                </label>
                <label class={row}>
                    <span class="flex items-center gap-2.5">
                        <input type="checkbox" checked class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                        Works remotely
                    </span>
                </label>
            </fieldset>

            <fieldset>
                <legend class={heading}>Relationship</legend>
                {#each relationships as r, i}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="radio" name="relationship" checked={i === 0} class="h-4 w-4 accent-orange-600" />
                            {r}
                        </span>
                    </label>
                {/each}
            </fieldset>
        </aside>

        <!-- ============ Results ============ -->
        <main class="min-w-0">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap gap-2">
                    {#each chips as c}
                        <span class="flex items-center gap-1.5 rounded-full bg-orange-100 py-1 pl-3 pr-2 text-[13px] font-medium text-orange-800 dark:bg-orange-950/50 dark:text-orange-200">
                            {c}
                            <button type="button" aria-label="Remove filter {c}" class="grid h-4 w-4 place-items-center rounded-full text-orange-700 hover:bg-orange-200 dark:text-orange-300 dark:hover:bg-orange-900">×</button>
                        </span>
                    {/each}
                </div>
                <label class="flex items-center gap-2 text-[13px] text-stone-500 dark:text-stone-400">
                    Sort
                    <select class="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-[#17161c] outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900">
                        <option>Most relevant</option>
                        <option>Most mutual connections</option>
                        <option>Name (A–Z)</option>
                    </select>
                </label>
            </div>

            <div class="space-y-3">
                {#each people as p}
                    <article class="{card} flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                        <div class="flex min-w-0 flex-1 gap-4">
                            <div class="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full text-base font-bold text-white {p.color}">{p.initials}</div>
                            <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <h3 class="font-[Space_Grotesk,sans-serif] text-base font-bold">{p.name}</h3>
                                    <span class="text-xs text-stone-500 dark:text-stone-400">· {p.degree}</span>
                                    {#if p.open}
                                        <span class="rounded-full bg-[#dff3ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#1c7a57] dark:bg-emerald-950/50 dark:text-emerald-300">Open to work</span>
                                    {/if}
                                </div>
                                <p class="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{p.line}</p>
                                <p class="mt-1 text-sm">{p.bio}</p>
                                <div class="mt-2 flex flex-wrap gap-1.5">
                                    {#each p.tags as tag}
                                        <span class="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600 dark:bg-stone-700 dark:text-stone-300">{tag}</span>
                                    {/each}
                                </div>
                                {#if p.meta}
                                    <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">{p.meta}</p>
                                {/if}
                            </div>
                        </div>
                        <div class="flex gap-2 sm:w-28 sm:shrink-0 sm:flex-col">
                            <button type="button" class={btnPrimary}>Connect</button>
                            <button type="button" class={btnOutline}>Follow</button>
                        </div>
                    </article>
                {/each}

                <!-- Organization -->
                <article class="{card} flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <div class="flex min-w-0 flex-1 gap-4">
                        <div class="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-xl bg-[#17161c] text-base font-bold text-white">NS</div>
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <h3 class="font-[Space_Grotesk,sans-serif] text-base font-bold">Northlight Studio</h3>
                                <span class="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-stone-700 dark:text-stone-300">Organization</span>
                            </div>
                            <p class="mt-0.5 text-sm text-stone-500 dark:text-stone-400">Recording studio — Manchester, UK · Mixing &amp; mastering services</p>
                            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">You are a member</p>
                        </div>
                    </div>
                    <a href="/organizations/northlight-studio" class="{btnOutline} text-center sm:w-28 sm:flex-none">View</a>
                </article>
            </div>

            <!-- Pagination -->
            <nav class="mt-6 flex items-center justify-center gap-2" aria-label="Pagination">
                <button type="button" aria-label="Previous page" disabled class="h-9 w-9 rounded-lg border border-stone-300 bg-white text-sm opacity-40 dark:border-stone-700 dark:bg-stone-800">‹</button>
                <button type="button" aria-current="page" class="h-9 w-9 rounded-lg border border-orange-600 bg-orange-600 text-sm font-semibold text-white">1</button>
                <button type="button" class="h-9 w-9 rounded-lg border border-stone-300 bg-white text-sm font-semibold hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">2</button>
                <button type="button" class="h-9 w-9 rounded-lg border border-stone-300 bg-white text-sm font-semibold hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">3</button>
                <button type="button" aria-label="Next page" class="h-9 w-9 rounded-lg border border-stone-300 bg-white text-sm hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">›</button>
            </nav>
        </main>
    </div>
</div>