<script>
    let {
        experience = [],
        isOwner = true,
        onadd = () => {}
    } = $props();
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex items-center justify-between gap-4">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Experience</h2>
        {#if isOwner}
            <button type="button" onclick={onadd} aria-label="Add experience" class="cursor-pointer rounded-lg p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                </svg>
            </button>
        {/if}
    </div>

    {#if experience.length}
        <ul class="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
            {#each experience as item (item.id)}
                <li class="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white {item.color}" aria-hidden="true">
                        {item.initials}
                    </div>
                    <div class="min-w-0">
                        <p class="text-sm font-semibold text-stone-900 dark:text-stone-100">{item.title}</p>
                        {#if item.orgHref}
                            <a href={item.orgHref} class="text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">{item.org}</a>
                        {:else}
                            <p class="text-sm text-stone-900 dark:text-stone-100">{item.org}</p>
                        {/if}
                        <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{item.meta}</p>
                        {#if item.description}
                            <p class="mt-2 text-sm text-stone-800 dark:text-stone-200">{item.description}</p>
                        {/if}
                    </div>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No experience added yet.</p>
    {/if}
</section>
