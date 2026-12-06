<script>
    let {
        opportunities = [
            { title: 'Bassist — band recruitment', org: 'The Velvet Static', location: 'Lisbon / Remote', href: '/opportunities/bassist-band-recruitment' },
            { title: 'Assistant engineer (part-time)', org: 'Northlight Studio', location: 'Manchester', href: '/opportunities/assistant-engineer' },
            { title: 'Session guitar — indie folk EP', org: 'Freelance', location: 'Remote', href: '/opportunities/session-guitar-indie-folk-ep' }
        ],
        moreHref = '/opportunities'
    } = $props();
</script>

<section class="overflow-hidden rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
    <div class="mb-2 flex items-baseline justify-between gap-2">
        <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Opportunities for you</h2>
        <a href={moreHref} class="text-xs font-medium text-blue-500 hover:underline dark:text-orange-400">More</a>
    </div>

    <ul class="flex flex-col">
        {#each opportunities as item}
            <li>
                <a href={item.href} class="block rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800">
                    <span class="block text-xs font-semibold leading-snug text-stone-900 dark:text-stone-100">{item.title}</span>
                    <span class="mt-0.5 block truncate text-[11px] text-stone-500 dark:text-stone-400">{item.org} · {item.location}</span>
                </a>
            </li>
        {/each}
    </ul>
</section>