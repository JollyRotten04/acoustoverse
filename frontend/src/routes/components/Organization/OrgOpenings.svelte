<script>
    // Used both as a sidebar card (compact) and as the "Openings" tab body.
    let {
        openings = [],
        compact = true
    } = $props();
</script>

<section class="rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900 {compact ? 'p-4' : 'w-full p-4'}">
    <h2 class={compact ? 'text-sm font-semibold text-stone-900 dark:text-stone-100' : 'text-base font-semibold text-stone-900 dark:text-stone-100'}>Openings</h2>

    {#if openings.length}
        <ul class="mt-3 space-y-3">
            {#each openings as opening (opening.id)}
                <li>
                    <svelte:element this={opening.href ? 'a' : 'div'} href={opening.href} class="group block rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/30 {opening.href ? 'hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50' : ''}">
                        <span class="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">{opening.kind}</span>
                        <p class="mt-3 text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{opening.title}</p>
                        <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">{opening.meta}</p>
                        {#if opening.href}
                            <span class="mt-2 inline-block text-xs font-semibold text-orange-700 group-hover:underline dark:text-orange-400">View opportunity →</span>
                        {/if}
                    </svelte:element>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-3 text-sm text-stone-500 dark:text-stone-400">No openings right now.</p>
    {/if}
</section>
