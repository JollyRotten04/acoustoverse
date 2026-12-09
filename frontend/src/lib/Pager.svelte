<script module>
    /**
     * The items on one page of a list.
     * @template T
     * @param {T[]} items
     * @param {number} page 1-based
     * @param {number} perPage
     * @returns {T[]}
     */
    export function pageOf(items, page, perPage) {
        const start = (page - 1) * perPage;
        return items.slice(start, start + perPage);
    }
</script>

<script>
    // Page numbers for a list shown a few items at a time. Hidden when everything fits on one page.
    /** @type {{ page: number, total: number, perPage?: number, label?: string, onchange?: (page: number) => void }} */
    let { page = $bindable(1), total, perPage = 5, label = 'Pagination', onchange = () => {} } = $props();

    let pages = $derived(Math.max(1, Math.ceil(total / perPage)));
    let first = $derived(total ? (page - 1) * perPage + 1 : 0);
    let last = $derived(Math.min(page * perPage, total));

    // Keep the page valid when the list shrinks (filters, removals).
    $effect.pre(() => {
        if (page > pages) page = pages;
        if (page < 1) page = 1;
    });

    // At most 7 slots: first, last, the current page and its neighbours, with gaps as "…".
    let slots = $derived.by(() => {
        if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
        const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
        if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
        if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => set.add(n));
        const sorted = [...set].sort((a, b) => a - b);
        /** @type {(number | '…')[]} */
        const out = [];
        sorted.forEach((n, i) => {
            if (i && n - sorted[i - 1] > 1) out.push('…');
            out.push(n);
        });
        return out;
    });

    /** @param {number} n */
    function go(n) {
        const next = Math.min(Math.max(1, n), pages);
        if (next === page) return;
        page = next;
        onchange(next);
    }

    const btn = 'flex size-8 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40';
    const idle = 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800';
</script>

{#if pages > 1}
    <nav class="flex flex-wrap items-center justify-between gap-3" aria-label={label}>
        <p class="text-xs text-stone-500 dark:text-stone-400" aria-live="polite">Showing {first}–{last} of {total}</p>
        <div class="flex items-center gap-1.5">
            <button type="button" class="{btn} {idle}" disabled={page === 1} onclick={() => go(page - 1)} aria-label="Previous page">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            {#each slots as n, i (typeof n === 'number' ? n : `gap-${i}`)}
                {#if n === '…'}
                    <span class="w-5 text-center text-xs text-stone-500" aria-hidden="true">…</span>
                {:else}
                    <button
                        type="button"
                        onclick={() => go(n)}
                        aria-current={n === page ? 'page' : undefined}
                        aria-label="Page {n}"
                        class="{btn} {n === page ? 'border-orange-600 bg-orange-600 text-white' : idle}"
                    >{n}</button>
                {/if}
            {/each}
            <button type="button" class="{btn} {idle}" disabled={page === pages} onclick={() => go(page + 1)} aria-label="Next page">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
        </div>
    </nav>
{/if}
