<script>
    import Header from '../components/Header.svelte';
    import { events, eventTypes, eventHref } from '#lib/events.js';

    const filters = ['All', ...eventTypes, 'Online'];
    let filter = $state('All');
    let query = $state('');

    let shown = $derived(
        events.filter((e) => {
            const matchesType = filter === 'All' || (filter === 'Online' ? e.online : e.type === filter);
            const text = [e.title, e.host, e.city, e.tag].join(' ').toLowerCase();
            return matchesType && text.includes(query.trim().toLowerCase());
        })
    );

    let yours = $derived(events.filter((e) => e.registered));
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
            <div class="flex min-w-0 flex-1 flex-col gap-4">
                <div class="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">Events</h1>
                        <p class="text-sm text-stone-500 dark:text-stone-400">Showcases, workshops, gigs and meetups from people and organizations in music.</p>
                    </div>
                    <button type="button" class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">+ Create event</button>
                </div>

                <div class="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
                    <input
                        type="search"
                        bind:value={query}
                        placeholder="Search events, hosts or cities"
                        aria-label="Search events"
                        class="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    />
                    <div class="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Filter events">
                        {#each filters as f}
                            <button
                                type="button"
                                aria-pressed={filter === f}
                                onclick={() => (filter = f)}
                                class="h-7 cursor-pointer rounded-full px-3 text-xs font-medium {filter === f
                                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                    : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'}"
                            >
                                {f}
                            </button>
                        {/each}
                    </div>
                </div>

                <ul class="flex flex-col gap-3">
                    {#each shown as e (e.slug)}
                        <li class="flex gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                            <div class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700" aria-hidden="true">
                                <span class="text-[11px] font-bold uppercase text-orange-700 dark:text-orange-400">{e.month}</span>
                                <span class="text-lg font-bold leading-none text-stone-900 dark:text-stone-100">{e.day}</span>
                            </div>
                            <div class="min-w-0 flex-1">
                                <span class="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300">{e.tag}</span>
                                <a href={eventHref(e.slug)} class="mt-1.5 block text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{e.title}</a>
                                <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{e.date}</p>
                                <p class="text-xs text-stone-500 dark:text-stone-400">Hosted by {e.host} · {e.online ? 'Online' : `${e.venue}, ${e.city}`}</p>
                            </div>
                            <div class="hidden shrink-0 flex-col items-end justify-between text-right sm:flex">
                                <span class="text-xs font-medium text-stone-900 dark:text-stone-100">{e.price}</span>
                                {#if e.registered}
                                    <span class="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-300">Registered ✓</span>
                                {:else}
                                    <span class="text-[11px] text-stone-500 dark:text-stone-400">{e.going} going</span>
                                {/if}
                            </div>
                        </li>
                    {:else}
                        <li class="rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No events match your search.</li>
                    {/each}
                </ul>
            </div>

            <aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-72">
                <section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                    <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Your events</h2>
                    <ul class="mt-3 space-y-3">
                        {#each yours as e (e.slug)}
                            <li class="flex items-center gap-3">
                                <span class="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-stone-900 text-white dark:bg-stone-950" aria-hidden="true">
                                    <span class="text-[9px] font-semibold uppercase text-amber-400">{e.month}</span>
                                    <span class="text-sm font-bold leading-none">{e.day}</span>
                                </span>
                                <span class="min-w-0">
                                    <a href={eventHref(e.slug)} class="block truncate text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{e.title}</a>
                                    <span class="block text-xs text-stone-500 dark:text-stone-400">{e.city}</span>
                                </span>
                            </li>
                        {:else}
                            <li class="text-xs text-stone-500 dark:text-stone-400">You haven’t registered for any events yet.</li>
                        {/each}
                    </ul>
                </section>
            </aside>
        </div>
    </div>
</div>
