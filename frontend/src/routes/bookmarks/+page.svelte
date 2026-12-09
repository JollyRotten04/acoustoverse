<script>
    import Header from '../components/Header.svelte';
    import { bookmarks, bookmarkTypes } from '#lib/bookmarks.js';

    // Removing only changes the UI here; the API deletes the bookmark for this user only.
    let items = $state(structuredClone(bookmarks));
    let filter = $state('All');
    let query = $state('');
    /** @type {{ item: any, index: number } | null} */
    let lastRemoved = $state(null);

    let counts = $derived(
        Object.fromEntries(bookmarkTypes.map((t) => [t, items.filter((i) => i.type === t).length]))
    );

    let shown = $derived(
        items.filter((i) => {
            const matchesType = filter === 'All' || i.type === filter;
            const text = [i.title, i.subtitle, i.meta].join(' ').toLowerCase();
            return matchesType && text.includes(query.trim().toLowerCase());
        })
    );

    /** @param {number} id */
    function remove(id) {
        const index = items.findIndex((i) => i.id === id);
        if (index < 0) return;
        lastRemoved = { item: items[index], index };
        items = items.filter((i) => i.id !== id);
    }

    function undo() {
        if (!lastRemoved) return;
        const next = [...items];
        next.splice(lastRemoved.index, 0, lastRemoved.item);
        items = next;
        lastRemoved = null;
    }

    const chip = 'h-7 cursor-pointer rounded-full px-3 text-xs font-medium';
    const chipOn = 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900';
    const chipOff = 'bg-stone-200/70 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700';
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-4xl flex-col gap-4">
            <div>
                <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">Bookmarks</h1>
                <p class="text-sm text-stone-500 dark:text-stone-400">Things you’ve saved. Only you can see your bookmarks.</p>
            </div>

            <div class="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
                <input
                    type="search"
                    bind:value={query}
                    placeholder="Search bookmarks"
                    aria-label="Search bookmarks"
                    class="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                />
                <div class="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Filter bookmarks">
                    <button type="button" aria-pressed={filter === 'All'} onclick={() => (filter = 'All')} class="{chip} {filter === 'All' ? chipOn : chipOff}">All · {items.length}</button>
                    {#each bookmarkTypes as t}
                        <button type="button" aria-pressed={filter === t} onclick={() => (filter = t)} class="{chip} {filter === t ? chipOn : chipOff}">{t} · {counts[t]}</button>
                    {/each}
                </div>
            </div>

            {#if lastRemoved}
                <div class="flex items-center justify-between gap-3 rounded-lg bg-stone-900 px-4 py-2.5 text-sm text-white dark:bg-stone-100 dark:text-stone-900" role="status">
                    <span>Removed “{lastRemoved.item.title}” from bookmarks.</span>
                    <button type="button" onclick={undo} class="cursor-pointer text-sm font-semibold text-orange-300 hover:underline dark:text-orange-700">Undo</button>
                </div>
            {/if}

            <ul class="flex flex-col gap-3">
                {#each shown as b (b.id)}
                    <li class="flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <span class="flex h-11 w-11 shrink-0 items-center justify-center text-xs font-bold text-white {b.round ? 'rounded-full' : 'rounded-lg'} {b.color}" aria-hidden="true">{b.initials}</span>
                        <div class="min-w-0 flex-1">
                            <span class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">{b.type}</span>
                            <a href={b.href} class="block truncate text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{b.title}</a>
                            <p class="truncate text-xs text-stone-500 dark:text-stone-400">{b.subtitle} · {b.meta}</p>
                        </div>
                        <span class="hidden shrink-0 text-[11px] text-stone-500 sm:block dark:text-stone-400">Saved {b.saved}</span>
                        <button
                            type="button"
                            onclick={() => remove(b.id)}
                            aria-label="Remove {b.title} from bookmarks"
                            title="Remove bookmark"
                            class="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-orange-700 hover:bg-stone-100 dark:text-orange-400 dark:hover:bg-stone-800"
                        >
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
                        </button>
                    </li>
                {:else}
                    <li class="rounded-lg bg-stone-100 px-4 py-8 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                        {items.length ? 'No bookmarks match.' : 'Nothing saved yet. Use the bookmark icon on posts, opportunities and works to save them here.'}
                    </li>
                {/each}
            </ul>
        </div>
    </div>
</div>
