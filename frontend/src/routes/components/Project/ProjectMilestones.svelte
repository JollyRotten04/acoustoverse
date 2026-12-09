<script>
    /** @type {{ milestones: { id: number, title: string, done: boolean, date: string, detail?: string }[] }} */
    let { milestones } = $props();

    // The first unfinished milestone is the current one.
    let currentId = $derived(milestones.find((m) => !m.done)?.id);
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Milestones</h2>
    <ol class="mt-3">
        {#each milestones as m, i (m.id)}
            {@const current = m.id === currentId}
            <li class="relative flex gap-3 pb-4 last:pb-0">
                {#if i < milestones.length - 1}
                    <span class="absolute left-3 top-6 h-full w-px bg-stone-200 dark:bg-stone-800" aria-hidden="true"></span>
                {/if}
                <span
                    class="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold
                        {m.done ? 'bg-teal-700 text-white' : current ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}"
                    aria-hidden="true"
                >
                    {#if m.done}
                        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
                    {:else}
                        {i + 1}
                    {/if}
                </span>
                <div class="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
                    <div class="min-w-0">
                        <p class="text-sm font-semibold text-stone-900 dark:text-stone-100">
                            {m.title}<span class="sr-only">{m.done ? ' (done)' : current ? ' (in progress)' : ''}</span>
                        </p>
                        {#if m.detail}
                            <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{m.detail}</p>
                        {/if}
                    </div>
                    <span
                        class="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium
                            {m.done ? 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300' : current ? 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}"
                    >
                        {m.done ? `Done · ${m.date}` : `Due ${m.date}`}
                    </span>
                </div>
            </li>
        {/each}
    </ol>
</section>
