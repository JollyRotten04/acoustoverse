<script>
    import Icon from '#lib/Icon.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import '../layout.css';
    import Header from '../components/Header.svelte';

    import { page } from '$app/state';
    import { goto } from '$app/navigation';
    import { MediaQuery } from 'svelte/reactivity';
    import { opportunities, opportunityHref } from '#lib/opportunities.js';

    const filters = ['All', 'Auditions', 'Band recruitment', 'Gigs', 'Session work', 'Employment', 'Freelance', 'Teaching', 'Internships'];

    let keyword = $state('');
    let place = $state('Lisbon + Remote');
    let compensation = $state('Any pay');
    let activeFilter = $state('All');
    let savedIds = $state([]);

    let results = $derived(
        opportunities.filter((o) => {
            const matchesType = activeFilter === 'All' || o.types.includes(activeFilter);
            const text = [o.title, o.publisher, o.tag, ...(o.skills ?? [])].join(' ').toLowerCase();
            return matchesType && text.includes(keyword.trim().toLowerCase());
        })
    );

    // The chosen listing lives in the URL (?id=slug) so the dashboard can link straight to it.
    // Unknown slugs fall back to the first result; the slug is only used as a lookup key.
    let selectedSlug = $derived(page.url.searchParams.get('id') ?? '');
    let selected = $derived(results.find((o) => o.slug === selectedSlug) ?? results[0]);

    // Keep the selected opportunity visible inside the list (e.g. when opened from the dashboard),
    // scrolling only the list, never the page.
    /** @type {HTMLDivElement | undefined} */
    let listBox = $state();
    $effect(() => {
        const id = selected?.id;
        if (!listBox || id == null) return;
        const row = /** @type {HTMLElement | null} */ (listBox.querySelector('[aria-current="true"]'));
        if (!row) return;
        const top = row.offsetTop, bottom = top + row.offsetHeight;
        if (top < listBox.scrollTop) listBox.scrollTop = top;
        else if (bottom > listBox.scrollTop + listBox.clientHeight) listBox.scrollTop = bottom - listBox.clientHeight;
    });

    // Phones (below md) show the list or one opportunity, not both. A phone gets a history
    // entry per opening, so the back button returns to the list; wider screens swap in place.
    const wide = new MediaQuery('min-width: 48rem', true);
    let showingDetail = $derived(page.url.searchParams.has('id'));

    /** @param {string} slug */
    function select(slug) {
        goto(opportunityHref(slug), wide.current ? { replaceState: true, reset: false } : {});
    }

    function backToList() {
        goto('/opportunities');
    }

    function toggleSave(id) {
        savedIds = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    }

    const publisherLine = (o) =>
        o.publisherNote === '(individual)' ? `${o.publisher} (individual)` : o.publisher;

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const field = 'h-10 w-full rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm md:h-11 text-stone-900 outline-none placeholder:text-stone-500 focus:border-[var(--accent)] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outlineButton = 'h-10 cursor-pointer rounded-[10px] border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primaryButton = 'h-10 cursor-pointer rounded-[10px] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:brightness-110';
</script>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden text-stone-900 [--accent-soft:var(--color-orange-50)] [--accent:var(--color-orange-700)] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:var(--color-orange-950)] dark:[--accent:var(--color-orange-600)]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="box-border w-full p-4 px-4 lg:px-16">

            <div class="{showingDetail ? 'hidden md:flex' : 'flex'} flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 class="m-0 text-2xl leading-9 font-bold">Opportunities</h1>
                    <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Gigs, auditions, jobs and session work. Every listing names its publisher.</p>
                </div>
                <div class="flex gap-2">
                    <button type="button" class={outlineButton}>My applications</button>
                    <button type="button" class={primaryButton}>+ Post an opportunity</button>
                </div>
            </div>

            <div class="{card} mt-5 p-3.5 {showingDetail ? 'hidden md:block' : ''}">
                <!-- Phones: keyword on its own row, then location + compensation side by side. md and up: one row. -->
                <div class="grid grid-cols-2 gap-2 md:flex md:gap-2.5" role="search">
                    <div class="relative col-span-2 min-w-0 md:flex-1">
                        <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                        <input type="search" enterkeyhint="search" class="{field} !pl-9" bind:value={keyword} placeholder="Role, instrument or keyword" aria-label="Role, instrument or keyword" />
                    </div>
                    <div class="relative min-w-0 md:w-56 lg:w-[372px]">
                        <svg class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                        <input class="{field} !pl-9" bind:value={place} placeholder="Location" aria-label="Location" />
                    </div>
                    <select class="{field} min-w-0 cursor-pointer truncate pr-8 md:w-44 lg:w-[192px]" bind:value={compensation} aria-label="Compensation">
                        <option>Any pay</option>
                        <option>Paid</option>
                        <option>Revenue share</option>
                        <option>Unpaid</option>
                    </select>
                </div>
                <!-- One swipeable line on phones; wraps from sm. -->
                <div class="-mx-3.5 mt-2 flex gap-1.5 overflow-x-auto px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    {#each filters as filter}
                        <button
                            type="button"
                            aria-pressed={activeFilter === filter}
                            onclick={() => (activeFilter = filter)}
                            class={chip(activeFilter === filter)}
                        >
                            {filter}
                        </button>
                    {/each}
                </div>
            </div>

            <div class="{showingDetail ? 'md:mt-5' : 'mt-5'} flex flex-col items-start gap-5 md:flex-row md:items-stretch">

                <!-- Results list: scrolls on its own. On wider screens it takes the height of the
                     details panel instead of stretching the page. -->
                <section class="{card} {showingDetail ? 'hidden md:flex' : 'flex'} w-full shrink-0 flex-col overflow-hidden md:w-[300px] lg:w-[340px]">
                    <div class="flex h-11 shrink-0 items-center justify-between border-b border-stone-200 px-[18px] text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">
                        <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
                        <span>Newest first</span>
                    </div>

                    <div class="relative flex-1 md:min-h-[420px]">
                    <div bind:this={listBox} class="md:absolute md:inset-0 md:overflow-y-auto md:overscroll-contain">
                    {#each results as o (o.id)}
                        <button
                            type="button"
                            onclick={() => select(o.slug)}
                            aria-current={selected?.id === o.id}
                            class="flex w-full cursor-pointer gap-3.5 border-0 border-b border-l-[3px] border-solid border-b-stone-200 py-4 pr-4 pl-[15px] text-left last:border-b-0 dark:border-b-stone-700
                                {selected?.id === o.id
                                    ? 'border-l-transparent md:border-l-[var(--accent)] md:bg-[var(--accent-soft)]'
                                    : 'border-l-transparent bg-transparent hover:bg-stone-50 dark:hover:bg-stone-700/50'}"
                        >
                            <span class="{o.color} flex size-12 shrink-0 items-center justify-center rounded-[10px] text-sm font-bold text-white">{o.initials}</span>
                            <span class="flex min-w-0 flex-col items-start">
                                <span class="{o.tagClass} rounded-full px-2.5 py-0.5 text-xs font-semibold">{o.tag}</span>
                                <span class="mt-1.5 text-sm leading-5 font-bold">{o.title}</span>
                                <span class="mt-1 text-xs leading-6 text-stone-500 dark:text-stone-400">{publisherLine(o)} · {o.place}</span>
                                <span class="text-xs leading-6 text-stone-500 dark:text-stone-400">{o.pay} · {o.posted}</span>
                            </span>
                        </button>
                    {:else}
                        <p class="m-0 p-[18px] text-sm text-stone-500 dark:text-stone-400">No opportunities match your search.</p>
                    {/each}
                    </div>
                    </div>
                </section>

                <!-- Detail panel -->
                {#if selected}
                    <article class="{card} {showingDetail ? '' : 'hidden md:block'} w-full min-w-0 flex-1 p-4 sm:p-6">
                        <button type="button" onclick={backToList} class="-mt-1 mb-3 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-[var(--accent)] md:hidden">
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                            All opportunities
                        </button>
                        <header class="flex flex-wrap items-start gap-3 sm:gap-4">
                            <span class="{selected.color} flex size-12 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white sm:size-16 sm:text-lg">{selected.initials}</span>
                            <div class="min-w-0 flex-1">
                                <span class="{selected.tagClass} inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold">{selected.detailTag ?? selected.tag}</span>
                                <h2 class="m-0 mt-1.5 text-xl leading-7 font-bold sm:text-2xl sm:leading-8">{selected.title}</h2>
                                <p class="m-0 mt-1 text-sm text-stone-500 dark:text-stone-400">
                                    Published by <a href={selected.publisherHref ?? '#publisher'} class="font-semibold text-[var(--accent)] no-underline hover:underline">{selected.publisher}</a>
                                    {selected.publisherNote ?? ''}
                                </p>
                            </div>
                            <div class="flex w-full gap-2 sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none">
                                <button type="button" class={outlineButton} aria-pressed={savedIds.includes(selected.id)} onclick={() => toggleSave(selected.id)}>
                                    {savedIds.includes(selected.id) ? 'Saved' : 'Save'}
                                </button>
                                <button type="button" class={primaryButton}>Apply</button>
                            </div>
                        </header>

                        <dl class="m-0 mt-6 grid grid-cols-2 gap-4 border-b border-stone-200 pb-6 lg:grid-cols-4 dark:border-stone-700">
                            {#each selected.facts ?? [{ label: 'Location', value: selected.place }, { label: 'Compensation', value: selected.pay }] as fact}
                                <div>
                                    <dt class="text-xs font-medium tracking-wide text-stone-500 uppercase dark:text-stone-400">{fact.label}</dt>
                                    <dd class="m-0 mt-1 text-sm leading-5 font-semibold">{fact.value}</dd>
                                </div>
                            {/each}
                        </dl>

                        {#if selected.about}
                            <h3 class="m-0 mt-5 text-base font-bold">About the role</h3>
                            <p class="m-0 mt-2.5 text-sm leading-6 text-stone-700 dark:text-stone-300">{selected.about}</p>

                            <h3 class="m-0 mt-6 text-base font-bold">Requirements</h3>
                            <ul class="m-0 mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-stone-700 dark:text-stone-300">
                                {#each selected.requirements as requirement}
                                    <li>{requirement}</li>
                                {/each}
                            </ul>

                            <div class="mt-3.5 flex flex-wrap gap-2">
                                {#each selected.skills as skill}
                                    <span class="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 dark:bg-stone-700 dark:text-stone-200">{skill}</span>
                                {/each}
                            </div>

                            <div class="mt-6 rounded-xl bg-stone-100 p-[18px] dark:bg-stone-900">
                                <h3 class="m-0 text-base font-bold">How to apply</h3>
                                <p class="m-0 mt-2 text-sm leading-[22px] text-stone-700 dark:text-stone-300">{selected.howToApply}</p>
                                <p class="m-0 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                    <span><Icon name="check" class="mr-1.5 text-teal-700 dark:text-teal-400" />{selected.match}</span>
                                    <span class="text-stone-500 dark:text-stone-400">{selected.applicants} applicants</span>
                                </p>
                            </div>
                        {:else}
                            <p class="m-0 mt-5 text-sm text-stone-500 dark:text-stone-400">Full details for this listing haven’t been added yet.</p>
                        {/if}

                        <button type="button" class="mt-4 cursor-pointer border-0 bg-transparent p-0 text-xs text-stone-500 hover:underline dark:text-stone-400">
                            Report this listing as fraudulent or misleading
                        </button>
                    </article>
                {/if}
            </div>
        </div>
    </main>
</div>