<script>
    let {
        integrations = [],
        isOwner = true,
        manageHref = '/settings?section=integrations'
    } = $props();
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Listen &amp; watch</h2>

    {#if integrations.length}
        <ul class="mt-3 space-y-2.5">
            {#each integrations as item (item.name)}
                <li class="flex items-center justify-between gap-3 text-sm">
                    <span class="flex items-center gap-2 text-stone-900 dark:text-stone-100">
                        <span class="h-2 w-2 rounded-full {item.connected ? 'bg-emerald-700' : 'bg-stone-300 dark:bg-stone-600'}" aria-hidden="true"></span>
                        {item.name}
                    </span>
                    <span class="text-xs text-stone-500 dark:text-stone-400">{item.connected ? 'Connected' : 'Not connected'}</span>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-3 text-sm text-stone-500 dark:text-stone-400">No platforms linked.</p>
    {/if}

    {#if isOwner}
        <a href={manageHref} class="mt-4 inline-block text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">Manage integrations</a>
    {/if}
</section>
