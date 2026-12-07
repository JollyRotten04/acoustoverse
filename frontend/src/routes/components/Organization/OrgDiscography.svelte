<script>
    let {
        releases = [],
        seeAllHref = null
    } = $props();
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex items-center justify-between gap-3">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Discography</h2>
        {#if seeAllHref}
            <a href={seeAllHref} class="text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">See all</a>
        {/if}
    </div>

    {#if releases.length}
        <ul class="mt-3 divide-y divide-stone-200 dark:divide-stone-800">
            {#each releases as release (release.id)}
                <li>
                    <svelte:element
                        this={release.href ? 'a' : 'div'}
                        href={release.href}
                        class="group flex items-center gap-4 py-3"
                    >
                        <span class="h-14 w-14 shrink-0 rounded-lg {release.color}" aria-hidden="true"></span>
                        <span class="min-w-0 flex-1">
                            <span class="block text-sm font-semibold text-stone-900 dark:text-stone-100 {release.href ? 'group-hover:underline' : ''}">{release.title}</span>
                            <span class="mt-0.5 block text-xs text-stone-500 dark:text-stone-400">{release.meta}</span>
                        </span>
                        {#if release.note}
                            <span class="hidden shrink-0 text-sm text-stone-500 sm:block dark:text-stone-400">{release.note}</span>
                        {/if}
                    </svelte:element>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No releases yet.</p>
    {/if}
</section>
