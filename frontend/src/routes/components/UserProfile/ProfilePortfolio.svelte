<script>
    let {
        works = [
            { id: 1, title: 'Low Tide', type: 'Single', role: 'Producer, Guitar', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles', 'Productions'], href: '/works/low-tide' },
            { id: 2, title: 'Salt & Glass', type: 'EP', role: 'Producer', year: 2025, color: 'bg-orange-900', cover: null, categories: ['Albums & EPs', 'Productions'], href: '/works/salt-and-glass' },
            { id: 3, title: 'Harbour Lights', type: 'Album', role: 'Session guitar', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' },
            { id: 4, title: 'Live at Musicbox', type: 'Live', role: 'Guitar, MD', year: 2024, color: 'bg-stone-800', cover: null, categories: ['Live'], href: '/works/live-at-musicbox' }
        ],
        filters = ['All', 'Singles', 'Albums & EPs', 'Productions', 'Live', 'Videos'],
        isOwner = true,
        seeAllHref = '/works',
        onadd = () => {}
    } = $props();

    let filter = $state('All');

    let visible = $derived(filter === 'All' ? works : works.filter((work) => work.categories?.includes(filter)));
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Portfolio</h2>
        <div class="flex items-center gap-3">
            <a href={seeAllHref} class="text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">See all works</a>
            {#if isOwner}
                <button
                    type="button"
                    onclick={onadd}
                    class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                >
                    + Add work
                </button>
            {/if}
        </div>
    </div>

    <!-- Filters -->
    <div role="group" aria-label="Filter works" class="mt-4 flex flex-wrap gap-2">
        {#each filters as name}
            <button
                type="button"
                aria-pressed={filter === name}
                onclick={() => (filter = name)}
                class="cursor-pointer rounded-full border px-3.5 py-1 text-[13px] font-medium transition-colors
                    {filter === name
                        ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                        : 'border-stone-200 bg-stone-100 text-stone-800 hover:bg-stone-200 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700'}"
            >
                {name}
            </button>
        {/each}
    </div>

    <!-- Works -->
    {#if visible.length}
        <ul class="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {#each visible as work (work.id)}
                <li>
                    <a href={work.href} class="group block">
                        <div class="relative aspect-square overflow-hidden rounded-xl {work.color}">
                            {#if work.cover}
                                <img src={work.cover} alt="{work.title} cover" class="h-full w-full object-cover transition-transform group-hover:scale-105" />
                            {/if}
                            <span class="absolute bottom-3 left-3 text-xs font-semibold text-white drop-shadow">{work.type}</span>
                        </div>
                        <p class="mt-3 text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{work.title}</p>
                        <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">{work.role} · {work.year}</p>
                    </a>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-6 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
            No works in “{filter}” yet.
        </p>
    {/if}
</section>