<script>
    import { chip, chipRow } from '#lib/chips.js';
    import AddWorkDialog from './AddWorkDialog.svelte';

    // One Portfolio, two views:
    // - preview (the About tab): the most recent works, no filters, and "See all works";
    // - full (the Portfolio tab): every work with the filter chips.
    let {
        works = [
            { id: 1, title: 'Low Tide', type: 'Single', role: 'Producer, Guitar', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles', 'Productions'], href: '/works/low-tide' },
            { id: 2, title: 'Salt & Glass', type: 'EP', role: 'Producer', year: 2025, color: 'bg-orange-900', cover: null, categories: ['Albums & EPs', 'Productions'], href: '/works/salt-and-glass' },
            { id: 3, title: 'Harbour Lights', type: 'Album', role: 'Session guitar', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' },
            { id: 4, title: 'Live at Sockpuppet Saloon', type: 'Live', role: 'Guitar, MD', year: 2024, color: 'bg-stone-800', cover: null, categories: ['Live'], href: '/works/live-at-sockpuppet-saloon' }
        ],
        filters = ['All', 'Singles', 'Albums & EPs', 'Productions', 'Live', 'Videos'],
        isOwner = true,
        preview = false,
        previewCount = 4,
        onseeall = () => {},
        /** @type {(work: any) => void} */
        onadd = () => {}
    } = $props();

    let filter = $state('All');
    let adding = $state(false);
    let status = $state('');

    let filtered = $derived(filter === 'All' ? works : works.filter((work) => work.categories?.includes(filter)));
    let visible = $derived(preview ? works.slice(0, previewCount) : filtered);
    let hidden = $derived(Math.max(0, works.length - previewCount));

    /** @param {any} work */
    function added(work) {
        adding = false;
        filter = 'All';
        onadd(work);
        status = `“${work.title}” added to your portfolio.`;
        setTimeout(() => (status = ''), 4000);
    }
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900" aria-labelledby="portfolio-title">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 id="portfolio-title" class="text-base font-semibold text-stone-900 dark:text-stone-100">
            Portfolio <span class="ml-1 text-sm font-normal text-stone-500 dark:text-stone-400">{works.length}</span>
        </h2>
        <div class="flex items-center gap-3">
            {#if preview && works.length}
                <button type="button" onclick={() => onseeall()} class="cursor-pointer text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">
                    See all works{#if hidden} ({works.length}){/if}
                </button>
            {/if}
            {#if isOwner}
                <button
                    type="button"
                    onclick={() => (adding = true)}
                    class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
                >
                    + Add work
                </button>
            {/if}
        </div>
    </div>

    <p role="status" aria-live="polite" class="m-0 text-sm font-medium text-emerald-700 empty:hidden dark:text-emerald-400">{status}</p>

    {#if !preview}
        <div class="mt-4 {chipRow}" role="group" aria-label="Filter works">
            {#each filters as name}
                <button type="button" aria-pressed={filter === name} onclick={() => (filter = name)} class={chip(filter === name)}>{name}</button>
            {/each}
        </div>
    {/if}

    {#if visible.length}
        <!-- Compact cards: small cover thumbnail + details. 1 column on phones, 2 from sm. -->
        <ul class="m-0 mt-4 grid list-none gap-2.5 p-0 sm:grid-cols-2">
            {#each visible as work (work.id)}
                <li>
                    <svelte:element
                        this={work.href ? 'a' : 'div'}
                        href={work.href ?? undefined}
                        class="group flex items-center gap-3 rounded-xl border border-stone-200 p-2 pr-3 transition-colors dark:border-stone-800 {work.href ? 'hover:border-stone-300 hover:bg-stone-50 dark:hover:border-stone-700 dark:hover:bg-stone-800/60' : ''}"
                    >
                        <div class="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg {work.color}">
                            {#if work.cover}
                                <img src={work.cover} alt="" class="h-full w-full object-cover transition-transform group-hover:scale-105" />
                            {/if}
                        </div>
                        <div class="min-w-0 flex-1">
                            <p class="m-0 truncate text-sm font-semibold text-stone-900 dark:text-stone-100 {work.href ? 'group-hover:underline' : ''}">{work.title}</p>
                            <p class="m-0 mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">{work.role} · {work.year}</p>
                        </div>
                        <span class="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300">{work.type}</span>
                    </svelte:element>
                </li>
            {/each}
        </ul>
    {:else if works.length}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
            No works in “{filter}” yet.
        </p>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
            {isOwner ? 'Add your releases, productions and live recordings to show your work.' : 'No works yet.'}
        </p>
    {/if}
</section>

{#if isOwner}
    <AddWorkDialog bind:open={adding} onsave={added} />
{/if}
