<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';

    import { page } from '$app/state';
    import { goto } from '$app/navigation';
    import { opportunities, opportunityHref } from '#lib/opportunities.js';

    const filters = ['All', 'Auditions', 'Band recruitment', 'Gigs', 'Session work', 'Employment', 'Freelance', 'Teaching', 'Internships'];

    let keyword = $state('');
    let place = $state('Lisbon + Remote');
    let compensation = $state('Any compensation');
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

    /** @param {string} slug */
    function select(slug) {
        goto(opportunityHref(slug), { replaceState: true, reset: false });
    }

    function toggleSave(id) {
        savedIds = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    }

    const publisherLine = (o) =>
        o.publisherNote === '(individual)' ? `${o.publisher} (individual)` : o.publisher;

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const field = 'h-11 rounded-[10px] border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none placeholder:text-stone-500 focus:border-[var(--accent)] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outlineButton = 'h-10 cursor-pointer rounded-[10px] border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primaryButton = 'h-10 cursor-pointer rounded-[10px] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:brightness-110';
</script>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden text-stone-900 [--accent-soft:var(--color-orange-50)] [--accent:var(--color-orange-700)] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:var(--color-orange-950)] dark:[--accent:var(--color-orange-600)]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto box-border w-full max-w-[1280px] px-6 pt-7 pb-12">

            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 class="m-0 text-2xl leading-9 font-bold">Opportunities</h1>
                    <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Gigs, auditions, jobs and session work. Every listing names its publisher.</p>
                </div>
                <div class="flex gap-2">
                    <button type="button" class={outlineButton}>My applications</button>
                    <button type="button" class={primaryButton}>+ Post an opportunity</button>
                </div>
            </div>

            <div class="{card} mt-5 p-3.5">
                <div class="flex flex-col gap-2.5 md:flex-row">
                    <input class="{field} min-w-0 flex-1" bind:value={keyword} placeholder="Role, instrument or keyword" aria-label="Role, instrument or keyword" />
                    <input class="{field} md:w-[372px]" bind:value={place} placeholder="Location" aria-label="Location" />
                    <select class="{field} md:w-[192px]" bind:value={compensation} aria-label="Compensation">
                        <option>Any compensation</option>
                        <option>Paid</option>
                        <option>Revenue share</option>
                        <option>Unpaid</option>
                    </select>
                </div>
                <div class="mt-2.5 flex flex-wrap gap-2">
                    {#each filters as filter}
                        <button
                            type="button"
                            aria-pressed={activeFilter === filter}
                            onclick={() => (activeFilter = filter)}
                            class="h-9 cursor-pointer rounded-full border px-4 text-xs font-semibold
                                {activeFilter === filter
                                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                                    : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700'}"
                        >
                            {filter}
                        </button>
                    {/each}
                </div>
            </div>

            <div class="mt-5 flex flex-col items-start gap-5 md:flex-row">

                <!-- Results list -->
                <section class="{card} w-full shrink-0 overflow-hidden md:w-[340px]">
                    <div class="flex h-11 items-center justify-between border-b border-stone-200 px-[18px] text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">
                        <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
                        <span>Newest first</span>
                    </div>

                    {#each results as o (o.id)}
                        <button
                            type="button"
                            onclick={() => select(o.slug)}
                            aria-current={selected?.id === o.id}
                            class="flex w-full cursor-pointer gap-3.5 border-0 border-b border-l-[3px] border-solid border-b-stone-200 py-4 pr-4 pl-[15px] text-left last:border-b-0 dark:border-b-stone-700
                                {selected?.id === o.id
                                    ? 'border-l-[var(--accent)] bg-[var(--accent-soft)]'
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
                </section>

                <!-- Detail panel -->
                {#if selected}
                    <article class="{card} w-full min-w-0 flex-1 p-6">
                        <header class="flex flex-wrap items-start gap-4">
                            <span class="{selected.color} flex size-16 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white">{selected.initials}</span>
                            <div class="min-w-0 flex-1">
                                <span class="{selected.tagClass} inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold">{selected.detailTag ?? selected.tag}</span>
                                <h2 class="m-0 mt-1.5 text-2xl leading-8 font-bold">{selected.title}</h2>
                                <p class="m-0 mt-1 text-sm text-stone-500 dark:text-stone-400">
                                    Published by <a href={selected.publisherHref ?? '#publisher'} class="font-semibold text-[var(--accent)] no-underline hover:underline">{selected.publisher}</a>
                                    {selected.publisherNote ?? ''}
                                </p>
                            </div>
                            <div class="flex gap-2">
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
                                    <span><span class="mr-1.5 font-bold text-teal-700 dark:text-teal-400" aria-hidden="true">✓</span>{selected.match}</span>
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