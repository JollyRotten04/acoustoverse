<script>
    let {
        items = [],
        active = 'invitations'
    } = $props();

    // Below lg the menu is a sideways-scrolling row; keep the current section in view
    // (scrolling only the row, never the page).
    /** @type {HTMLUListElement | undefined} */
    let row = $state();
    $effect(() => {
        active;
        const link = /** @type {HTMLElement | null | undefined} */ (row?.querySelector('[aria-current="page"]'));
        if (!row || !link || row.scrollWidth <= row.clientWidth) return;
        row.scrollLeft = link.offsetLeft - 8;
    });
</script>

<div class="flex flex-col gap-4">
    <nav aria-label="Manage network" class="rounded-xl border border-stone-200 bg-white p-2 dark:border-stone-800 dark:bg-stone-900">
        <p class="hidden px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-stone-500 lg:block dark:text-stone-400">Manage</p>
        <ul bind:this={row} class="relative flex gap-1 overflow-x-auto [scrollbar-width:none] lg:block">
            {#each items as item (item.id)}
                {#if item.separated}
                    <li class="mx-2 my-1 hidden border-t border-stone-200 lg:block dark:border-stone-800" aria-hidden="true"></li>
                {/if}
                <li class="shrink-0">
                    <a
                        href="?view={item.id}"
                        aria-current={active === item.id ? 'page' : undefined}
                        class="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors lg:justify-between lg:py-2.5
                            {active === item.id
                                ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-400'
                                : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'}"
                    >
                        {item.label}
                        {#if item.count !== undefined}
                            <span class="text-xs {active === item.id ? 'text-orange-700 dark:text-orange-400' : 'text-stone-500 dark:text-stone-400'}">{item.count}</span>
                        {/if}
                    </a>
                </li>
            {/each}
        </ul>
    </nav>

    <aside class="hidden rounded-xl border border-stone-200 bg-white p-4 text-sm dark:border-stone-800 dark:bg-stone-900 lg:block">
        <h2 class="font-semibold text-stone-900 dark:text-stone-100">Follow vs. connect</h2>
        <p class="mt-2 text-stone-600 dark:text-stone-400"><strong class="font-semibold text-stone-900 dark:text-stone-100">Follow</strong> to see someone’s public posts. No approval needed.</p>
        <p class="mt-2 text-stone-600 dark:text-stone-400"><strong class="font-semibold text-stone-900 dark:text-stone-100">Connect</strong> for a mutual working relationship. Both agree, and you can message freely.</p>
    </aside>
</div>
