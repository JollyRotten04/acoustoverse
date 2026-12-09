<script>
    let {
        title = 'People you may know',
        suggestions = [],
        limit = null,
        seeAllHref = null,
        // 'row': one sideways-scrolling row of cards; 'grid': wrapping grid (the "See all" page).
        layout = 'grid'
    } = $props();

    let shown = $derived(limit ? suggestions.slice(0, limit) : suggestions);

    /** @type {HTMLUListElement | undefined} */
    let rowEl = $state();
    // The card nearest the row's centre is "in focus"; snapping settles it exactly there.
    let focusIndex = $state(0);
    let atStart = $derived(focusIndex <= 0);
    let atEnd = $derived(focusIndex >= shown.length - 1);
    // Card an arrow press is heading to, so quick repeated presses keep stepping.
    // It only counts while that scroll is likely still running (a time limit, not the
    // scrollend event, which browsers don't always fire when a scroll is interrupted).
    let target = 0;
    let steerUntil = 0;
    let frame = 0;
    const steering = () => performance.now() < steerUntil;

    function nearestIndex() {
        if (!rowEl) return 0;
        const box = rowEl.getBoundingClientRect();
        const mid = box.left + box.width / 2;
        let best = 0;
        let bestDist = Infinity;
        [...rowEl.children].forEach((el, i) => {
            const r = el.getBoundingClientRect();
            const d = Math.abs(r.left + r.width / 2 - mid);
            if (d < bestDist) { bestDist = d; best = i; }
        });
        return best;
    }

    function onRowScroll() {
        if (steering()) return; // an arrow press is steering; keep its target in focus
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => (focusIndex = nearestIndex()));
    }

    function onRowScrollEnd() {
        if (!steering()) focusIndex = nearestIndex();
    }

    /** @param {number} i */
    function centre(i) {
        const card = /** @type {HTMLElement | undefined} */ (rowEl?.children[i]);
        if (!rowEl || !card) return;
        const box = rowEl.getBoundingClientRect();
        const r = card.getBoundingClientRect();
        rowEl.scrollBy({ left: r.left + r.width / 2 - (box.left + box.width / 2), behavior: 'smooth' });
    }

    /** @param {1 | -1} dir */
    function scrollRow(dir) {
        const from = steering() ? target : nearestIndex();
        const next = Math.max(0, Math.min(shown.length - 1, from + dir));
        if (next === from) return;
        target = next;
        steerUntil = performance.now() + 600;
        focusIndex = next;
        centre(next);
    }

    $effect(() => {
        shown;
        focusIndex = nearestIndex();
    });

    const arrow =
        'hidden h-8 w-8 cursor-pointer place-items-center rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white sm:grid dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:disabled:hover:bg-stone-900';

    // Per-card UI state; the real follow/connect calls go to the API.
    /** @type {Record<string, { following?: boolean, pending?: boolean }>} */
    let actions = $state({});


    /** @param {string} id @param {'following' | 'pending'} key */
    function toggle(id, key) {
        actions[id] = { ...actions[id], [key]: !actions[id]?.[key] };
    }

    const outline =
        'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700';
</script>

<section id="suggestions" class="w-full scroll-mt-4">
    <div class="flex items-baseline justify-between gap-3">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">{title}</h2>
        <div class="flex shrink-0 items-center gap-2">
            {#if seeAllHref}
                <a href={seeAllHref} class="text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">See all</a>
            {/if}
            {#if layout === 'row'}
                <button type="button" class={arrow} onclick={() => scrollRow(-1)} disabled={atStart} aria-label="Scroll suggestions left" aria-controls="suggestions-row">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
                <button type="button" class={arrow} onclick={() => scrollRow(1)} disabled={atEnd} aria-label="Scroll suggestions right" aria-controls="suggestions-row">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                </button>
            {/if}
        </div>
    </div>

    <ul
        bind:this={rowEl}
        id={layout === 'row' ? 'suggestions-row' : undefined}
        onscroll={layout === 'row' ? onRowScroll : undefined}
        onscrollend={layout === 'row' ? onRowScrollEnd : undefined}
        class={layout === 'row'
            ? 'mt-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[calc(50%-6.75rem)] py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4 sm:px-[calc(50%-7rem)]'
            : 'mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'}
    >
        {#each shown as person, i (person.id)}
            {@const s = actions[person.id] ?? {}}
            <li class="flex flex-col items-center rounded-xl border border-stone-200 bg-white p-4 text-center dark:border-stone-800 dark:bg-stone-900 {layout === 'row' ? `w-[13.5rem] shrink-0 snap-center snap-always transition-[scale,opacity,box-shadow] duration-200 sm:w-56 ${i === focusIndex ? 'shadow-md' : 'scale-95 opacity-60'}` : ''}"
                onfocusin={layout === 'row' ? () => { if (i !== focusIndex) { target = i; steerUntil = performance.now() + 600; focusIndex = i; centre(i); } } : undefined}>
                <span class="flex h-16 w-16 items-center justify-center text-xl font-bold text-white {person.kind === 'organization' ? 'rounded-xl' : 'rounded-full'} {person.color}" aria-hidden="true">{person.initials}</span>
                {#if person.href}
                    <a href={person.href} class="mt-3 text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{person.name}</a>
                {:else}
                    <p class="mt-3 text-sm font-semibold text-stone-900 dark:text-stone-100">{person.name}</p>
                {/if}
                <p class="mt-1 text-sm text-stone-500 dark:text-stone-400 {layout === 'row' ? 'line-clamp-1' : ''}">{person.role}</p>
                <p class="mt-1 text-sm text-stone-500 dark:text-stone-400 {layout === 'row' ? 'line-clamp-2' : ''}">{person.meta}</p>

                <div class="mt-auto flex flex-wrap justify-center gap-2 pt-4">
                    {#if person.kind === 'organization'}
                        <button type="button" aria-pressed={!!s.following} class={outline} onclick={() => toggle(person.id, 'following')}>
                            {s.following ? 'Following' : 'Follow organization'}
                        </button>
                    {:else}
                        <button type="button" aria-pressed={!!s.following} class={outline} onclick={() => toggle(person.id, 'following')}>
                            {s.following ? 'Following' : 'Follow'}
                        </button>
                        <button type="button" aria-pressed={!!s.pending} class={s.pending ? outline : primary} onclick={() => toggle(person.id, 'pending')}>
                            {s.pending ? 'Pending' : 'Connect'}
                        </button>
                    {/if}
                </div>
            </li>
        {/each}
    </ul>
</section>
