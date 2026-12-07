<script>
    let {
        recommendations = [],
        endorsements = [],
        isOwner = true,
        onask = () => {}
    } = $props();
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Recommendations</h2>
        {#if isOwner}
            <button
                type="button"
                onclick={onask}
                class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            >
                Ask for a recommendation
            </button>
        {/if}
    </div>

    {#if recommendations.length}
        <ul class="mt-4 space-y-4">
            {#each recommendations as rec (rec.id)}
                <li class="flex gap-3">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {rec.color}" aria-hidden="true">
                        {rec.initials}
                    </div>
                    <div class="min-w-0">
                        <p class="text-sm">
                            {#if rec.href}
                                <a href={rec.href} class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{rec.author}</a>
                            {:else}
                                <span class="font-semibold text-stone-900 dark:text-stone-100">{rec.author}</span>
                            {/if}
                            <span class="text-xs text-stone-500 dark:text-stone-400"> · {rec.context}</span>
                        </p>
                        <p class="mt-1 text-sm text-stone-600 dark:text-stone-300">{rec.text}</p>
                    </div>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No recommendations yet.</p>
    {/if}

    {#if endorsements.length}
        <div class="mt-4 flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">Endorsed for</span>
            <ul class="flex flex-wrap gap-1.5">
                {#each endorsements as e}
                    <li class="rounded-full bg-stone-200/70 px-3 py-1 text-[13px] text-stone-800 dark:bg-stone-800 dark:text-stone-200">{e.skill} · {e.count}</li>
                {/each}
            </ul>
        </div>
    {/if}
</section>
