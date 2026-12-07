<script>
    let {
        title = 'People you may know',
        suggestions = [],
        limit = null,
        seeAllHref = null
    } = $props();

    // Per-card UI state; the real follow/connect calls go to the API.
    /** @type {Record<string, { following?: boolean, pending?: boolean }>} */
    let actions = $state({});

    let shown = $derived(limit ? suggestions.slice(0, limit) : suggestions);

    /** @param {string} id @param {'following' | 'pending'} key */
    function toggle(id, key) {
        actions[id] = { ...actions[id], [key]: !actions[id]?.[key] };
    }

    const outline =
        'h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700';
</script>

<section id="suggestions" class="w-full scroll-mt-4">
    <div class="flex items-baseline justify-between gap-3">
        <h2 class="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100">{title}</h2>
        {#if seeAllHref}
            <a href={seeAllHref} class="text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">See all</a>
        {/if}
    </div>

    <ul class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {#each shown as person (person.id)}
            {@const s = actions[person.id] ?? {}}
            <li class="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-5 text-center dark:border-stone-800 dark:bg-stone-900">
                <span class="flex h-16 w-16 items-center justify-center text-xl font-bold text-white {person.kind === 'organization' ? 'rounded-xl' : 'rounded-full'} {person.color}" aria-hidden="true">{person.initials}</span>
                {#if person.href}
                    <a href={person.href} class="mt-3 text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{person.name}</a>
                {:else}
                    <p class="mt-3 text-sm font-semibold text-stone-900 dark:text-stone-100">{person.name}</p>
                {/if}
                <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">{person.role}</p>
                <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">{person.meta}</p>

                <div class="mt-4 flex flex-wrap justify-center gap-2">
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
