<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import Filter from '../components/Discover/Filter.svelte';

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
            name: 'Dae-jin Kim', initials: 'DK', color: 'bg-[#0f6b5c]', degree: '2nd', open: true,
            line: 'Mastering engineer · Mixing engineer — Seoul · Remote worldwide',
            bio: 'Stereo and Dolby Atmos masters for indie and electronic releases.',
            tags: ['Dolby Atmos', 'Analog chain', 'Indie', 'Electronic'],
            meta: '4 mutual connections · Credited on 2 works you follow'
        },
        {
            name: 'Luísa Ferreira', initials: 'LF', color: 'bg-[#8a5a00]', degree: '2nd', open: true,
            line: 'Mixing engineer · Recording engineer — Lisbon · Remote OK',
            bio: 'Band records, live-room tracking and hybrid mixing.',
            tags: ['Pro Tools', 'SSL', 'Indie rock'],
            meta: '6 mutual connections'
        },
        {
            name: 'Olu Adeyemi', initials: 'OA', color: 'bg-[#2f5da8]', degree: '3rd', open: false,
            line: 'Mixing engineer · Producer — Berlin · Remote OK',
            bio: 'Mixing for alt-pop and afro-electronic artists.',
            tags: ['Ableton Live', 'Stem mastering', 'Alt-pop'],
            meta: ''
        }
    ];

    let keyword = $state('mixing engineer');
    let place = $state('Europe');
    let activeTab = $state('People');
    let sort = $state('Most relevant');
    let chips = $state(['Mixing engineer', 'Mastering engineer', 'Indie', 'Remote']);

    function removeChip(chip) {
        chips = chips.filter((c) => c !== chip);
    }

    const card = 'rounded-[14px] border border-[#e5e3dd] bg-white dark:border-stone-700 dark:bg-stone-800';
    const field = 'h-11 rounded-[10px] border border-[#d6d4ce] bg-white px-3.5 text-sm text-[#17161c] outline-none placeholder:text-[#7a7882] focus:border-[var(--accent)] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outlineButton = 'h-10 cursor-pointer rounded-[10px] border border-[#d6d4ce] bg-white px-4 text-sm font-semibold hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primaryButton = 'h-10 cursor-pointer rounded-[10px] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:brightness-110';
    const muted = 'text-[#6b6973] dark:text-stone-400';
    const row = 'flex flex-col gap-4 border-b border-[#e5e3dd] p-[18px] last:border-b-0 sm:flex-row sm:items-start dark:border-stone-700';
    const pill = 'rounded-full bg-[#ecebe6] px-3 py-1 text-xs font-semibold text-[#45434d] dark:bg-stone-700 dark:text-stone-200';
    const pageButton = 'size-10 cursor-pointer rounded-[10px] border text-sm font-semibold disabled:cursor-default disabled:opacity-40';
    const pageIdle = 'border-[#d6d4ce] bg-white hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
</script>

<svelte:head>
    <title>Discover · Acoustoverse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
</svelte:head>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f6f5f1] font-['Inter',sans-serif] text-[#17161c] [--accent-soft:#fff3ea] [--accent:#c2410c] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:#3b2216] dark:[--accent:#ea580c]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto box-border w-full max-w-[1280px] px-6 pt-7 pb-12">

            <!-- Title -->
            <div>
                <h1 class="m-0 font-['Space_Grotesk',sans-serif] text-[28px] leading-9 font-bold">Discover</h1>
                <p class="m-0 text-[15px] {muted}">People, organizations, creative works and communities.</p>
            </div>

            <!-- ============ Search and filter container ============ -->
            <div class="{card} mt-5 p-3.5">
                <div class="flex flex-col gap-2.5 md:flex-row" role="search">
                    <input class="{field} min-w-0 flex-1" bind:value={keyword} placeholder="Role, instrument or keyword" aria-label="Keywords" />
                    <input class="{field} md:w-[372px]" bind:value={place} placeholder="Location" aria-label="Location" />
                    <button type="button" class="{primaryButton} !h-11 md:w-[192px]">Search</button>
                </div>

                <div class="mt-2.5 flex flex-wrap gap-2">
                    {#each tabs as tab}
                        <button
                            type="button"
                            aria-pressed={activeTab === tab.label}
                            onclick={() => (activeTab = tab.label)}
                            class="h-9 cursor-pointer rounded-full border px-4 text-[13px] font-semibold
                                {activeTab === tab.label
                                    ? 'border-[#17161c] bg-[#17161c] text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                                    : 'border-[#d6d4ce] bg-white text-[#34323b] hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700'}"
                        >
                            {tab.label} <span class="ml-1 font-normal opacity-60">{tab.count}</span>
                        </button>
                    {/each}
                </div>

                {#if chips.length}
                    <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e5e3dd] pt-3 dark:border-stone-700">
                        <span class="text-[13px] {muted}">Active filters</span>
                        {#each chips as chip (chip)}
                            <span class="flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] py-1 pr-2 pl-3 text-xs font-semibold text-[var(--accent)]">
                                {chip}
                                <button type="button" aria-label="Remove filter {chip}" onclick={() => removeChip(chip)} class="grid size-4 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-[var(--accent)]">×</button>
                            </span>
                        {/each}
                        <button type="button" onclick={() => (chips = [])} class="cursor-pointer border-0 bg-transparent p-0 text-[13px] hover:underline {muted}">Clear all</button>
                    </div>
                {/if}
            </div>

            <div class="mt-5 flex flex-col items-start gap-5 md:flex-row">

                <!-- ============ Sidebar filters ============ -->
                <div class="w-full shrink-0 md:w-[340px]">
                    <Filter />
                </div>

                <!-- ============ Results ============ -->
                <div class="w-full min-w-0 flex-1">
                    <section class="{card} overflow-hidden">
                        <div class="flex h-11 items-center justify-between border-b border-[#e5e3dd] px-[18px] text-[13px] dark:border-stone-700 {muted}">
                            <span>{people.length + 1} results</span>
                            <select bind:value={sort} aria-label="Sort" class="cursor-pointer border-0 bg-transparent text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:bg-stone-800">
                                <option>Most relevant</option>
                                <option>Most mutual connections</option>
                                <option>Name (A–Z)</option>
                            </select>
                        </div>

                        {#each people as p (p.name)}
                            <article class={row}>
                                <div class="flex min-w-0 flex-1 gap-3.5">
                                    <span class="{p.color} flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">{p.initials}</span>
                                    <div class="min-w-0 flex-1">
                                        <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                                            <h3 class="m-0 text-[15px] leading-5 font-bold">{p.name}</h3>
                                            <span class="text-xs {muted}">· {p.degree}</span>
                                            {#if p.open}
                                                <span class="rounded-full bg-[#e0f3ef] px-2.5 py-0.5 text-xs font-semibold text-[#0f6b5c] dark:bg-teal-950 dark:text-teal-200">Open to work</span>
                                            {/if}
                                        </div>
                                        <p class="m-0 mt-1 text-[13px] leading-6 {muted}">{p.line}</p>
                                        <p class="m-0 mt-1 text-[15px] leading-6 text-[#34323b] dark:text-stone-300">{p.bio}</p>
                                        <div class="mt-2.5 flex flex-wrap gap-2">
                                            {#each p.tags as tag}
                                                <span class={pill}>{tag}</span>
                                            {/each}
                                        </div>
                                        {#if p.meta}
                                            <p class="m-0 mt-2.5 text-[13px] {muted}">{p.meta}</p>
                                        {/if}
                                    </div>
                                </div>
                                <div class="flex gap-2">
                                    <button type="button" class={outlineButton}>Follow</button>
                                    <button type="button" class={primaryButton}>Connect</button>
                                </div>
                            </article>
                        {/each}

                        <!-- Organization -->
                        <article class={row}>
                            <div class="flex min-w-0 flex-1 gap-3.5">
                                <span class="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-[#17161c] text-sm font-bold text-white">NS</span>
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <h3 class="m-0 text-[15px] leading-5 font-bold">Northlight Studio</h3>
                                        <span class={pill}>Organization</span>
                                    </div>
                                    <p class="m-0 mt-1 text-[13px] leading-6 {muted}">Recording studio — Manchester, UK · Mixing &amp; mastering services</p>
                                    <p class="m-0 text-[13px] leading-6 {muted}">You are a member</p>
                                </div>
                            </div>
                            <a href="/organizations/northlight-studio" class="{outlineButton} box-border inline-flex items-center justify-center text-inherit no-underline">View</a>
                        </article>
                    </section>

                    <!-- Pagination -->
                    <nav class="mt-5 flex items-center justify-center gap-2" aria-label="Pagination">
                        <button type="button" aria-label="Previous page" disabled class="{pageButton} {pageIdle}">‹</button>
                        <button type="button" aria-current="page" class="{pageButton} border-[var(--accent)] bg-[var(--accent)] text-white">1</button>
                        <button type="button" class="{pageButton} {pageIdle}">2</button>
                        <button type="button" class="{pageButton} {pageIdle}">3</button>
                        <button type="button" aria-label="Next page" class="{pageButton} {pageIdle}">›</button>
                    </nav>
                </div>
            </div>
        </div>
    </main>
</div>