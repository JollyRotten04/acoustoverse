<script>
    import { recommendedOpportunities, opportunityHref } from '#lib/opportunities.js';

    let {
        opportunities = recommendedOpportunities.map((o) => ({
            title: o.title,
            org: o.publisher,
            location: o.place,
            href: opportunityHref(o.slug)
        })),
        moreHref = '/opportunities'
    } = $props();
</script>

<section class="overflow-hidden rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
    <div class="mb-2 flex items-baseline justify-between gap-2">
        <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Opportunities for you</h2>
        <a href={moreHref} class="text-xs font-medium text-orange-700 hover:underline dark:text-orange-400">More</a>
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