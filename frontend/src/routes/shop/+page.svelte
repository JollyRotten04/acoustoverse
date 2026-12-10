<script>
    import Header from '../components/Header.svelte';
    import ProductCard from '../components/Shop/ProductCard.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import { goto } from '$app/navigation';
    import { CATEGORIES, marketplace, merchants, findMerchant, storeHref, storeRole, PREVIEW_STORE_SLUG } from '#lib/shop.js';
    import { useCart } from '#lib/cart.svelte.js';
    import { useAccount, setAccountType } from '#lib/accountType.svelte.js';

    const cart = useCart();
    const account = useAccount();

    // Sample: stores run by people in your network.
    const CONNECTIONS = new Set(['jonah-okafor', 'lena-park']);
    // Rounded up to the slider's step, so the top position really means "any price".
    const MAX = Math.ceil(Math.max(...marketplace.map((p) => p.price)) / 50) * 50;
    const POPULAR = ['acoustic guitar', 'sample pack', 'mixing', 'songbook'];
    const FORMATS = /** @type {const} */ ([['physical', 'Physical items'], ['digital', 'Digital downloads'], ['service', 'Services']]);

    let category = $state('All');
    let query = $state('');
    let draft = $state('');
    let formats = $state(/** @type {string[]} */ (['physical', 'digital', 'service']));
    let conditions = $state(/** @type {string[]} */ (['New', 'Used']));
    let maxPrice = $state(MAX);
    let verifiedOnly = $state(false);
    let connectionsOnly = $state(false);
    let onSale = $state(false);
    let sort = $state('relevant');
    let saved = $state(/** @type {string[]} */ (['pancake-strings-pack']));

    function reset() {
        formats = ['physical', 'digital', 'service'];
        conditions = ['New', 'Used'];
        maxPrice = MAX;
        verifiedOnly = connectionsOnly = onSale = false;
    }

    /** @param {string} q */
    function search(q) {
        query = draft = q.slice(0, 80);
        category = 'All';
    }

    /** Matches everything except the category, so the chips can show counts. */
    let filtered = $derived.by(() => {
        const q = query.trim().toLowerCase();
        return marketplace.filter((p) => {
            const m = findMerchant(p.merchant);
            return formats.includes(p.format) && conditions.includes(p.condition) && p.price <= maxPrice &&
                (!verifiedOnly || m?.verified) && (!connectionsOnly || CONNECTIONS.has(p.merchant)) && (!onSale || p.was) &&
                (!q || `${p.title} ${p.category} ${m?.name ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase().includes(q));
        });
    });
    let counts = $derived(Object.fromEntries(CATEGORIES.map((c) => [c, filtered.filter((p) => p.category === c).length])));
    let shown = $derived.by(() => {
        const list = filtered.filter((p) => category === 'All' || p.category === category);
        if (sort === 'low') return [...list].sort((a, b) => a.price - b.price);
        if (sort === 'high') return [...list].sort((a, b) => b.price - a.price);
        if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
        return list;
    });

    /** @param {string[]} list @param {string} v */
    const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

    // Preview: only the store's official team members can open its dashboard (the server checks
    // this too, and again on every store action).
    const myStoreRole = storeRole(PREVIEW_STORE_SLUG);
    async function openDashboard() {
        if (!myStoreRole) return;
        setAccountType(account, 'merchant');
        await goto('/dashboard');
    }

    const featured = ['pudding-gorilla', 'llama-pancake', 'biscuit-moped', 'jonah-okafor'].map((s) => merchants[s]);
    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const label = 'text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400';
    const check = 'h-4 w-4 cursor-pointer accent-orange-600';
</script>

<Header />

<main class="mx-auto w-full max-w-7xl p-4 sm:px-6 lg:py-8">
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section class="rounded-2xl bg-linear-to-br from-stone-900 via-stone-800 to-orange-900 p-6 text-white sm:p-8" aria-labelledby="shop-title">
            <p class="m-0 text-xs font-semibold uppercase tracking-wider text-orange-200">Acoustoverse Shop</p>
            <h1 id="shop-title" class="m-0 mt-2 max-w-xl text-2xl font-bold leading-tight sm:text-3xl">Gear, sounds and services from the people who make music.</h1>
            <p class="m-0 mt-3 max-w-2xl text-sm text-stone-200">Buy from verified shops, artists, teachers and fellow players. Every order is covered by buyer protection.</p>
            <form class="mt-5 flex max-w-xl gap-2 rounded-xl bg-white p-1.5" role="search" onsubmit={(e) => { e.preventDefault(); search(draft); }}>
                <input type="search" bind:value={draft} maxlength="80" placeholder="Search guitars, sample packs, mixing…" aria-label="Search the shop"
                       class="min-w-0 flex-1 rounded-lg bg-transparent px-3 text-sm text-stone-900 outline-none placeholder:text-stone-400" />
                <button class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Search</button>
            </form>
            <div class="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-stone-300">
                Popular:
                {#each POPULAR as p}<button type="button" onclick={() => search(p)} class="cursor-pointer rounded-full bg-white/15 px-2.5 py-1 font-semibold text-white hover:bg-white/25">{p}</button>{/each}
                {#if query}<button type="button" onclick={() => search('')} class="cursor-pointer px-1 font-semibold text-orange-200 underline">Clear “{query}”</button>{/if}
            </div>
        </section>

        <section class="flex flex-col justify-center rounded-2xl border border-amber-200 bg-amber-50/70 p-6 dark:border-amber-900/60 dark:bg-amber-950/20" aria-labelledby="sell-title">
            <p class="m-0 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">For merchants</p>
            <h2 id="sell-title" class="m-0 mt-2 text-xl font-bold text-stone-900 dark:text-stone-100">Sell on Acoustoverse</h2>
            <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300">Open a store for instruments, gear, sample packs, lessons, merch, tickets or studio services. Reach players who already follow you.</p>
            <div class="mt-4 flex flex-wrap gap-2">
                <a href="/shop/sell" class="inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Open a store</a>
                {#if myStoreRole}
                    <button type="button" onclick={openDashboard} class="h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">Go to my store dashboard</button>
                {/if}
            </div>
            <p class="m-0 mt-3 text-xs {muted}">Fees shown in onboarding are proposals, pending finance review.</p>
        </section>
    </div>

    <div class="mt-5 flex items-center gap-3">
        <div class="{chipRow} min-w-0 flex-1" role="group" aria-label="Category">
            <button type="button" aria-pressed={category === 'All'} onclick={() => (category = 'All')} class={chip(category === 'All')}>All <span class="opacity-60">{filtered.length}</span></button>
            {#each CATEGORIES as c}
                <button type="button" aria-pressed={category === c} onclick={() => (category = c)} class={chip(category === c)}>{c} <span class="opacity-60">{counts[c]}</span></button>
            {/each}
        </div>
        <a href="/shop/checkout" class="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 8H6.2M9 20h.01M17 20h.01" /></svg>
            Cart<span class="sr-only">, {cart.count} items</span>
            {#if cart.count}<span class="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-orange-600 px-1 text-[11px] font-bold text-white" aria-hidden="true">{cart.count}</span>{/if}
        </a>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <details class="{card} group self-start lg:open:block" open>
            <summary class="flex cursor-pointer list-none items-center justify-between p-4 lg:pointer-events-none">
                <span class="text-sm font-bold text-stone-900 dark:text-stone-100">Filters</span>
                <span class="flex items-center gap-2">
                    <button type="button" onclick={(e) => { e.preventDefault(); reset(); }} class="pointer-events-auto h-8 cursor-pointer rounded-lg border border-stone-300 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800">Reset</button>
                    <svg class="h-4 w-4 text-stone-500 transition group-open:rotate-180 lg:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </span>
            </summary>
            <div class="space-y-5 border-t border-stone-100 p-4 dark:border-stone-800">
                <fieldset>
                    <legend class={label}>Format</legend>
                    {#each FORMATS as [v, l]}
                        <label class="mt-2 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                            <input type="checkbox" class={check} checked={formats.includes(v)} onchange={() => (formats = toggle(formats, v))} />
                            <span class="flex-1">{l}</span><span class="text-xs {muted}">{marketplace.filter((p) => p.format === v).length}</span>
                        </label>
                    {/each}
                </fieldset>
                <fieldset>
                    <legend class={label}>Condition</legend>
                    {#each ['New', 'Used'] as c}
                        <label class="mt-2 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                            <input type="checkbox" class={check} checked={conditions.includes(c)} onchange={() => (conditions = toggle(conditions, c))} />{c}
                        </label>
                    {/each}
                </fieldset>
                <div>
                    <label for="max-price" class="flex justify-between {label}">Max price <span class="normal-case tracking-normal text-stone-900 dark:text-stone-100">{maxPrice >= MAX ? 'Any' : `$${maxPrice}`}</span></label>
                    <input id="max-price" type="range" min="0" max={MAX} step="10" bind:value={maxPrice} class="mt-2 w-full cursor-pointer accent-orange-600" />
                </div>
                <fieldset>
                    <legend class={label}>Seller</legend>
                    <label class="mt-2 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300"><input type="checkbox" class={check} bind:checked={verifiedOnly} />Verified merchants only</label>
                    <label class="mt-2 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300"><input type="checkbox" class={check} bind:checked={connectionsOnly} />From my connections</label>
                    <label class="mt-2 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300"><input type="checkbox" class={check} bind:checked={onSale} />On sale</label>
                </fieldset>
                <p class="m-0 rounded-lg bg-stone-50 p-3 text-xs leading-relaxed text-stone-600 dark:bg-stone-800/60 dark:text-stone-300">Buyer protection: if an item doesn’t arrive or isn’t as described, you can open a claim within 30 days (proposed policy).</p>
            </div>
        </details>

        <section aria-label="Results">
            <div class="flex items-center justify-between gap-3">
                <p class="m-0 text-sm {muted}" aria-live="polite">{shown.length} {shown.length === 1 ? 'result' : 'results'}</p>
                <label class="flex items-center gap-2 text-sm {muted}">Sort
                    <select bind:value={sort} class="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100">
                        <option value="relevant">Most relevant</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option>
                    </select>
                </label>
            </div>
            {#if shown.length}
                <div class="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 deskxl:grid-cols-4">
                    {#each shown as p (p.slug)}
                        <ProductCard product={p} saved={saved.includes(p.slug)} onsave={() => (saved = toggle(saved, p.slug))} />
                    {/each}
                </div>
            {:else}
                <div class="{card} mt-3 p-8 text-center">
                    <p class="m-0 font-semibold text-stone-900 dark:text-stone-100">Nothing matches those filters</p>
                    <button type="button" onclick={() => { reset(); search(''); }} class="mt-3 h-9 cursor-pointer rounded-lg border border-stone-300 px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800">Clear filters</button>
                </div>
            {/if}

            <div class="mt-8 flex items-center justify-between">
                <h2 class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">Featured merchants</h2>
            </div>
            <div class="mt-3 grid gap-3 sm:grid-cols-2 deskxl:grid-cols-4">
                {#each featured as m}
                    <a href={storeHref(m.slug)} class="{card} flex items-center gap-3 p-3 hover:border-stone-300 dark:hover:border-stone-700">
                        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white {m.color}" aria-hidden="true">{m.initials}</span>
                        <span class="min-w-0">
                            <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{m.name}</span>
                            <span class="block text-xs {muted}">{m.kind} · {m.rating.toFixed(1)} rating · {m.sales} sales</span>
                        </span>
                    </a>
                {/each}
            </div>
        </section>
    </div>
</main>
