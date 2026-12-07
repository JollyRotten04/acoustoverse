<script>
    import { safeExternalUrl } from '#lib/safeUrl.js';

    let { shows = [] } = $props();
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Upcoming shows</h2>

    {#if shows.length}
        <ul class="mt-4 space-y-3">
            {#each shows as show (show.id)}
                {@const tickets = safeExternalUrl(show.ticketsUrl)}
                <li class="flex items-center gap-4 rounded-xl border border-stone-200 p-3 dark:border-stone-800">
                    <div class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-stone-900 text-white dark:bg-stone-950">
                        <span class="text-[10px] font-semibold uppercase text-amber-400">{show.month}</span>
                        <span class="text-xl font-bold leading-none">{show.day}</span>
                    </div>
                    <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-stone-900 dark:text-stone-100">{show.title}</p>
                        <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{show.venue}</p>
                    </div>
                    {#if tickets}
                        <a
                            href={tickets}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                        >
                            Tickets
                            <svg class="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
                        </a>
                    {/if}
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No upcoming shows.</p>
    {/if}
</section>
