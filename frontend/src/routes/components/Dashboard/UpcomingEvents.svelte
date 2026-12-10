<script>
    let {
        events = [
            { month: 'JAN', day: '18', title: 'Producers’ Night', location: 'Lisbon', host: 'Noodle Avalanche', href: '/events/producers-night' }
        ],
        moreHref = '/events'
    } = $props();
</script>

<section class="overflow-hidden rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
    <div class="mb-2 flex items-baseline justify-between gap-2">
        <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Upcoming events</h2>
        <a href={moreHref} class="text-xs font-medium text-orange-700 hover:underline dark:text-orange-400">More</a>
    </div>

    <ul class="flex flex-col">
        {#each events as event}
            <li>
                <a href={event.href} class="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800">
                    <span class="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-md border border-stone-200 bg-stone-50 leading-none dark:border-stone-700 dark:bg-stone-800">
                        <span class="text-[9px] font-bold tracking-wide text-orange-700 dark:text-orange-400">{event.month}</span>
                        <span class="mt-0.5 text-sm font-bold text-stone-900 dark:text-stone-100">{event.day}</span>
                    </span>
                    <span class="min-w-0">
                        <span class="block truncate text-xs font-semibold text-stone-900 dark:text-stone-100">{event.title}</span>
                        <span class="block truncate text-[11px] text-stone-500 dark:text-stone-400">{event.location}</span>
                        <span class="block truncate text-[11px] text-stone-500 dark:text-stone-400">Hosted by {event.host}</span>
                    </span>
                </a>
            </li>
        {/each}
    </ul>
</section>