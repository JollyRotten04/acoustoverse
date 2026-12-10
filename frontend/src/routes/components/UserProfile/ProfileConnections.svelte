<script>
    // Connections tab on a profile.
    // Who can see the list follows the owner's "Who can see your connections" setting. That check
    // must happen on the server: when a viewer isn't allowed, the API must not send the list at
    // all (hiding it here would still leak it to anyone reading the page data).

    let {
        /** @type {{ id: string, name: string, initials: string, color: string, href: string | null, meta: string }[]} */
        connections = [],
        total = connections.length,
        firstName = 'This member',
        /** Whether the current viewer may see the list. */
        canSee = false,
        /** 'everyone' | 'connections' | 'only-me' */
        audience = 'connections',
        isOwner = false
    } = $props();

    let query = $state('');
    let shown = $derived(
        connections.filter((c) => {
            const q = query.trim().toLowerCase();
            return !q || c.name.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q);
        })
    );

    const audienceText = /** @type {Record<string, string>} */ ({
        everyone: 'Everyone',
        connections: 'Your connections',
        'only-me': 'Only you'
    });
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900" aria-labelledby="connections-title">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h2 id="connections-title" class="m-0 text-base font-semibold text-stone-900 dark:text-stone-100">Connections</h2>
            {#if canSee}
                <p class="m-0 mt-0.5 text-sm text-stone-500 dark:text-stone-400">{total} connections</p>
            {/if}
        </div>
        {#if isOwner}
            <a href="/network?view=connections" class="inline-flex h-9 items-center rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700">Manage connections</a>
        {/if}
    </div>

    {#if isOwner}
        <p class="m-0 mt-3 flex flex-wrap items-center gap-x-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-600 dark:bg-stone-800/60 dark:text-stone-300">
            <span>Who can see this list: <strong class="font-semibold">{audienceText[audience] ?? audience}</strong></span>
            <a href="/settings?section=visibility#vis-contact" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Change</a>
        </p>
    {/if}

    {#if canSee}
        {#if connections.length}
            <label for="connections-search" class="sr-only">Search connections</label>
            <div class="relative mt-4">
                <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                <input id="connections-search" type="search" bind:value={query} maxlength="80" placeholder="Search connections"
                    class="h-10 w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100" />
            </div>

            <ul class="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {#each shown as c (c.id)}
                    <li>
                        <svelte:element this={c.href ? 'a' : 'div'} href={c.href ?? undefined}
                            class="flex items-center gap-3 rounded-xl border border-stone-200 p-3 dark:border-stone-800 {c.href ? 'hover:bg-stone-50 dark:hover:bg-stone-800' : ''}">
                            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white {c.color}" aria-hidden="true">{c.initials}</span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{c.name}</span>
                                <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{c.meta}</span>
                            </span>
                        </svelte:element>
                    </li>
                {:else}
                    <li class="col-span-full py-6 text-center text-sm text-stone-500 dark:text-stone-400">No connections match “{query.trim()}”.</li>
                {/each}
            </ul>
            {#if total > connections.length && !query.trim()}
                <p class="m-0 mt-4 text-center text-xs text-stone-500 dark:text-stone-400">Showing {connections.length} of {total}.</p>
            {/if}
        {:else}
            <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No connections to show yet.</p>
        {/if}
    {:else}
        <div class="mt-4 flex flex-col items-center rounded-lg bg-stone-100 px-4 py-8 text-center dark:bg-stone-800">
            <svg class="h-8 w-8 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>
            <p class="m-0 mt-2 text-sm font-semibold text-stone-800 dark:text-stone-200">{firstName}’s connections are private</p>
            <p class="m-0 mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">
                {audience === 'connections' ? `Only ${firstName}’s connections can see this list.` : `Only ${firstName} can see this list.`}
            </p>
        </div>
    {/if}
</section>
