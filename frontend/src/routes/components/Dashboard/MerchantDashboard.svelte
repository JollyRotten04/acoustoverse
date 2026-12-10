<script>
    import Icon from '#lib/Icon.svelte';
    import ProductArt from '../Shop/ProductArt.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import { page } from '$app/state';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();
    import { untrack } from 'svelte';
    import { findMerchant, products, money, storeHref, productHref, storeRole, PREVIEW_STORE_SLUG } from '#lib/shop.js';

    // Store dashboard (team only; the page's server load checks the role): sales, orders, products,
    // payouts and the store's team.
    // Sample data. The API returns only this store's data, and only to its team; buyer details are
    // limited to what's needed to fulfil an order (name and delivery area, never payment details).
    const store = /** @type {import('#lib/shop.js').Merchant} */ (findMerchant(PREVIEW_STORE_SLUG));
    const role = storeRole(PREVIEW_STORE_SLUG) ?? 'Member';
    const short = store.name.split(' ').slice(0, 2).join(' ');
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    const SECTIONS = [
        { id: 'overview', label: 'Overview', icon: 'M3 11l9-8 9 8M5 9.5V21h14V9.5' },
        { id: 'orders', label: 'Orders', icon: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', count: 4 },
        { id: 'products', label: 'Products', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5', count: 4 },
        { id: 'payouts', label: 'Payouts', icon: 'M3 6h18v12H3zM3 10h18M7 15h3' },
        { id: 'promotions', label: 'Promotions', icon: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01' },
        { id: 'reviews', label: 'Reviews & Q&A', icon: 'M4 4h16v12H9l-5 4z', count: 3 },
        { id: 'team', label: 'Team & settings', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M17 11l2 2 4-4' }
    ];
    // Opens on ?section=… (only a known section; anything else shows the overview).
    const requested = untrack(() => page.url.searchParams.get('section'));
    let section = $state(SECTIONS.some((s) => s.id === requested) ? /** @type {string} */ (requested) : 'overview');
    let range = $state(30);
    let vacation = $state(false);

    // Sales: deterministic sample series so the chart is stable between renders.
    /** @param {number} n @param {number} seed @param {number} base */
    function series(n, seed, base) {
        return Array.from({ length: n }, (_, i) => Math.round(base + 140 * Math.sin((i + seed) / 2.3) + 90 * Math.sin((i + seed) / 5.1) + i * 4));
    }
    let current = $derived(series(range, 1, 380));
    let previous = $derived(series(range, 3, 330));
    let gross = $derived(current.reduce((a, b) => a + b, 0));
    let prevGross = $derived(previous.reduce((a, b) => a + b, 0));
    let orders = $derived(Math.round(gross / 185));
    let kpis = $derived([
        { label: 'Gross sales', value: money(gross), delta: Math.round(((gross - prevGross) / prevGross) * 100), unit: '%' },
        { label: 'Orders', value: String(orders), delta: 14, unit: '%' },
        { label: 'Conversion rate', value: '3.1%', delta: -0.2, unit: ' pts' },
        { label: 'Average order', value: money(Math.round(gross / Math.max(1, orders))), delta: 13, unit: '%' }
    ]);

    // Chart geometry (viewBox units).
    const W = 640, H = 200, PAD = 8;
    let max = $derived(Math.max(...current, ...previous) * 1.1);
    /** @param {number[]} s */
    const path = (s) => s.map((v, i) => `${i ? 'L' : 'M'}${(PAD + (i * (W - 2 * PAD)) / (s.length - 1)).toFixed(1)},${(H - (v / max) * (H - 2 * PAD)).toFixed(1)}`).join(' ');
    let hover = $state(/** @type {number | null} */ (null));
    /** @param {PointerEvent} e */
    function onMove(e) {
        const r = /** @type {SVGElement} */ (e.currentTarget).getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * W;
        hover = Math.max(0, Math.min(range - 1, Math.round(((x - PAD) / (W - 2 * PAD)) * (range - 1))));
    }
    const xAt = (/** @type {number} */ i) => PAD + (i * (W - 2 * PAD)) / (range - 1);
    const yAt = (/** @type {number} */ v) => H - (v / max) * (H - 2 * PAD);
    const dayLabel = (/** @type {number} */ i) => new Date(Date.now() - (range - 1 - i) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const TODO = [
        { text: '3 orders to ship today', action: 'Ship', go: 'orders', icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' },
        { text: '1 return request waiting', action: 'Review', go: 'orders', icon: 'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5', tone: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300' },
        { text: '4 products low or out of stock', action: 'Restock', go: 'products', icon: 'M12 3l10 18H2zM12 10v4M12 17h.01', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' },
        { text: '3 reviews and questions to answer', action: 'Reply', go: 'reviews', icon: 'M4 4h16v12H9l-5 4z', tone: 'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300' },
        { text: 'Holiday shipping banner is live', action: 'Edit', go: 'promotions', icon: 'M3 10v4h3l7 4V6L6 10z', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' }
    ];
    const TOP = [
        { slug: 'pg-12-dreadnought', label: 'PG-12 dreadnought, Natural', units: 31, revenue: 20119 },
        { slug: 'pg-12-tobacco', label: 'PG-12 tobacco burst (limited)', units: 16, revenue: 11184 },
        { slug: 'soupstorm-overdrive', label: 'Soupstorm overdrive pedal', units: 44, revenue: 5676 },
        { slug: 'pg-8-parlour', label: 'PG-8 parlour, all-solid', units: 5, revenue: 4495 }
    ];
    const SOURCES = [['Shop search & browse', 38], ['Your profile & followers', 22], ['Jam & practice (gear used in songs)', 17], ['Posts in the feed', 14], ['Outside links', 9]];

    // Orders: buyer shown by first name and area only.
    let orderList = $state([
        { id: 'AV-7F21C3', buyer: 'Tiago M.', area: 'Port Ellery', item: 'PG-12 dreadnought · Natural', total: 649, status: 'To ship' },
        { id: 'AV-7F1E90', buyer: 'Inês C.', area: 'Northgate', item: 'Soupstorm overdrive pedal', total: 129, status: 'To ship' },
        { id: 'AV-7F1B02', buyer: 'Rui S.', area: 'Bellhaven', item: 'Phosphor bronze strings ×2', total: 48, status: 'To ship' },
        { id: 'AV-7F0D44', buyer: 'Ana L.', area: 'Port Ellery', item: 'Wobble Moose reverb pedal', total: 159, status: 'Return requested' },
        { id: 'AV-7EFA18', buyer: 'Kai M.', area: 'Port Ellery', item: 'Full setup voucher', total: 45, status: 'Completed' }
    ]);
    let orderFilter = $state('All');
    let shownOrders = $derived(orderList.filter((o) => orderFilter === 'All' || o.status === orderFilter));
    /** @param {string} id @param {string} status */
    function setStatus(id, status) {
        const o = orderList.find((x) => x.id === id);
        if (o) o.status = status;
    }

    let myProducts = $derived(products.filter((p) => p.merchant === store.slug));
    const stockTone = (/** @type {number | undefined} */ s) => (s === undefined ? '' : s === 0 ? 'text-red-700 dark:text-red-400' : s <= 3 ? 'text-amber-700 dark:text-amber-400' : '');

    let reviews = $state([
        { who: 'Tiago M.', kind: 'Review · 5/5', text: 'Arrived set up and in tune. Great service.', reply: '' },
        { who: 'Ana L.', kind: 'Question', text: 'Does the PG-8 come in a left-handed version?', reply: '' },
        { who: 'Kai M.', kind: 'Review · 4/5', text: 'Lovely pedal, a bit noisy at full gain.', reply: '' }
    ]);
    let drafts = $state(/** @type {string[]} */ (['', '', '']));

    const team = [
        { initials: 'MR', name: 'Mara Reyes', role, color: 'bg-orange-700' },
        { initials: 'RS', name: 'Rui Santos', role: 'Manager', color: 'bg-blue-700' },
        { initials: 'IC', name: 'Inês Costa', role: 'Fulfilment', color: 'bg-emerald-700' }
    ];

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const label = 'text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400';
    const smallBtn = 'inline-flex h-8 cursor-pointer items-center rounded-lg border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const th = 'px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400';
    const statusTone = (/** @type {string} */ s) => s === 'To ship' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300' : s === 'Return requested' ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' : s === 'Shipped' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
</script>

<div class="box-border grid w-full grid-cols-1 items-start gap-4 p-4 sm:px-6 tall:px-8 desk:grid-cols-[16rem_minmax(0,1fr)] desk:gap-8 desk:px-16">
    <aside class="flex min-w-0 flex-col gap-4 desk:sticky desk:top-4" aria-label="Your store">
        <section class="{card} p-4">
            <div class="flex items-center gap-3">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white {store.color}" aria-hidden="true">{store.initials}</span>
                <div class="min-w-0">
                    <p class="m-0 break-words font-bold leading-snug text-stone-900 dark:text-stone-100">{store.name}</p>
                    <p class="m-0 text-xs {muted}">Pro merchant · {role}</p>
                </div>
            </div>
        </section>
        <nav class="{card} p-2" aria-label="Store sections">
            <ul class="relative m-0 flex list-none gap-1 overflow-x-auto p-0 [scrollbar-width:none] desk:flex-col desk:overflow-visible">
                {#each SECTIONS as s}
                    <li class="shrink-0">
                        <button type="button" onclick={() => (section = s.id)} aria-current={section === s.id ? 'page' : undefined}
                                class="flex w-full cursor-pointer items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm {section === s.id ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300' : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'}">
                            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={s.icon} /></svg>
                            <span class="flex-1 text-left">{s.label}</span>
                            {#if s.count}<span class="grid h-5 min-w-5 place-items-center rounded-full bg-orange-600 px-1 text-[11px] font-bold text-white">{s.count}<span class="sr-only"> need attention</span></span>{/if}
                        </button>
                    </li>
                {/each}
            </ul>
        </nav>
        <div class="{card} hidden space-y-3 p-4 desk:block">
            <a href={storeHref(store.slug)} class="flex h-9 w-full items-center justify-center rounded-lg border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800">View public store</a>
            <label class="flex items-center justify-between gap-3 text-sm text-stone-700 dark:text-stone-300">
                Vacation mode
                <input type="checkbox" role="switch" bind:checked={vacation} class="peer sr-only" />
                <span class="relative h-6 w-10 rounded-full bg-stone-300 transition peer-checked:bg-orange-600 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-300 dark:bg-stone-700 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" aria-hidden="true"></span>
            </label>
            {#if vacation}<p class="m-0 text-xs {muted}">Your store shows “Back soon” and new orders are paused.</p>{/if}
        </div>
    </aside>

    <!-- Phones: the store card and section tabs come first, since the tabs switch this content. -->
    <div class="flex min-w-0 flex-col gap-4">
        {#if section === 'overview'}
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">{greeting}, {short}</h1>
                    <p class="m-0 mt-1 text-sm {muted}">Here’s how your store is doing. Sample data for the prototype.</p>
                </div>
                <div class="flex overflow-hidden rounded-lg border border-stone-300 dark:border-stone-700" role="group" aria-label="Date range">
                    {#each [7, 30, 90] as r}
                        <button type="button" aria-pressed={range === r} onclick={() => { range = r; hover = null; }}
                                class="h-9 cursor-pointer px-3 text-sm font-semibold {range === r ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'bg-white text-stone-700 hover:bg-stone-50 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'}">{r} days</button>
                    {/each}
                </div>
            </div>

            <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4" aria-label="At a glance">
                {#each kpis as k}
                    <li class="{card} p-3">
                        <span class="block {label}">{k.label}</span>
                        <span class="mt-1 block text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-100">{k.value}</span>
                        <span class="flex items-center gap-1 text-xs font-medium {k.delta >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}">
                            <Icon name={k.delta >= 0 ? 'up' : 'down'} /><span class="sr-only">{k.delta >= 0 ? 'Up' : 'Down'} </span>{Math.abs(k.delta)}{k.unit} vs previous
                        </span>
                    </li>
                {/each}
            </ul>

            <div class="grid gap-4 deskxl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <section class="{card} p-4" aria-labelledby="sales-title">
                    <div class="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 id="sales-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Sales</h3>
                        <span class="text-xs {muted}">{money(gross)} gross · last {range} days</span>
                    </div>
                    <div class="relative mt-3">
                        <svg viewBox="0 0 {W} {H}" class="h-48 w-full touch-none overflow-visible" preserveAspectRatio="none" role="img"
                             aria-label="Daily sales for the last {range} days, {money(gross)} in total, compared with the previous period"
                             onpointermove={onMove} onpointerleave={() => (hover = null)}>
                            {#each [0.25, 0.5, 0.75] as g}<line x1="0" x2={W} y1={H * g} y2={H * g} class="stroke-stone-100 dark:stroke-stone-800" stroke-width="1" vector-effect="non-scaling-stroke" />{/each}
                            <path d="{path(current)} L{W - PAD},{H} L{PAD},{H} Z" class="fill-orange-500/10" />
                            <path d={path(previous)} fill="none" class="stroke-stone-400 dark:stroke-stone-500" stroke-width="2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" />
                            <path d={path(current)} fill="none" class="stroke-orange-600 dark:stroke-orange-400" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
                            {#if hover !== null}
                                <line x1={xAt(hover)} x2={xAt(hover)} y1="0" y2={H} class="stroke-stone-300 dark:stroke-stone-600" stroke-width="1" vector-effect="non-scaling-stroke" />
                            {/if}
                        </svg>
                        {#if hover !== null}
                            <span class="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-orange-600 dark:border-stone-900" style="left: {(xAt(hover) / W) * 100}%; top: {(yAt(current[hover]) / H) * 100}%"></span>
                            <div class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs shadow-sm dark:border-stone-700 dark:bg-stone-800"
                                 style="left: clamp(4rem, {(xAt(hover) / W) * 100}%, calc(100% - 4rem))">
                                <p class="m-0 font-semibold text-stone-900 dark:text-stone-100">{dayLabel(hover)}</p>
                                <p class="m-0 text-stone-700 dark:text-stone-300">This period {money(current[hover])}</p>
                                <p class="m-0 {muted}">Previous {money(previous[hover])}</p>
                            </div>
                        {/if}
                    </div>
                    <div class="mt-2 flex gap-4 text-xs {muted}">
                        <span class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded bg-orange-600 dark:bg-orange-400" aria-hidden="true"></span>This period</span>
                        <span class="flex items-center gap-1.5"><span class="w-4 border-t-2 border-dashed border-stone-400" aria-hidden="true"></span>Previous period</span>
                    </div>
                </section>

                <section class="{card} p-4" aria-labelledby="todo-title">
                    <h3 id="todo-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">To do</h3>
                    <ul class="m-0 mt-2 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                        {#each TODO as t}
                            <li class="flex items-center gap-3 py-2.5">
                                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg {t.tone}" aria-hidden="true"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d={t.icon} /></svg></span>
                                <span class="min-w-0 flex-1 text-sm text-stone-800 dark:text-stone-200">{t.text}</span>
                                <button type="button" onclick={() => (section = t.go)} class={smallBtn}>{t.action}</button>
                            </li>
                        {/each}
                    </ul>
                </section>
            </div>

            <div class="grid gap-4 lg:grid-cols-2">
                <section class="{card} p-4" aria-labelledby="top-title">
                    <h3 id="top-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Top products</h3>
                    <table class="mt-2 w-full border-collapse text-sm">
                        <thead><tr class="border-b border-stone-100 dark:border-stone-800"><th class={th}>Product</th><th class="{th} text-right">Units</th><th class="{th} text-right">Revenue</th></tr></thead>
                        <tbody>
                            {#each TOP as t}
                                {@const p = products.find((x) => x.slug === t.slug)}
                                <tr class="border-b border-stone-100 last:border-0 dark:border-stone-800">
                                    <td class="px-3 py-2"><a href={productHref(t.slug)} class="flex items-center gap-2.5 text-stone-800 hover:underline dark:text-stone-200">{#if p}<ProductArt gradient={p.gradient} icon={p.icon} class="h-9 w-9 shrink-0 rounded-lg" iconClass="h-4 w-4" />{/if}<span class="min-w-0">{t.label}</span></a></td>
                                    <td class="px-3 py-2 text-right tabular-nums text-stone-700 dark:text-stone-300">{t.units}</td>
                                    <td class="px-3 py-2 text-right font-semibold tabular-nums text-stone-900 dark:text-stone-100">{money(t.revenue)}</td>
                                </tr>
                            {/each}
                        </tbody>
                    </table>
                </section>
                <section class="{card} p-4" aria-labelledby="sources-title">
                    <h3 id="sources-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Where buyers come from</h3>
                    <ul class="m-0 mt-3 list-none space-y-3 p-0">
                        {#each SOURCES as [l, v]}
                            <li>
                                <div class="flex justify-between text-sm"><span class="text-stone-700 dark:text-stone-300">{l}</span><span class="font-semibold tabular-nums text-stone-900 dark:text-stone-100">{v}%</span></div>
                                <div class="mt-1 h-1.5 rounded-full bg-stone-100 dark:bg-stone-800" aria-hidden="true"><div class="h-full rounded-full bg-orange-600 dark:bg-orange-400" style="width: {(Number(v) / 38) * 100}%"></div></div>
                            </li>
                        {/each}
                    </ul>
                    <p class="m-0 mt-3 text-xs {muted}">“Jam & practice” means buyers who came from a song, lesson or practice tool that features your gear.</p>
                </section>
            </div>
        {:else if section === 'orders'}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Orders</h2>
            <div class={chipRow} role="group" aria-label="Status">
                {#each ['All', 'To ship', 'Shipped', 'Return requested', 'Completed'] as s}<button type="button" aria-pressed={orderFilter === s} onclick={() => (orderFilter = s)} class={chip(orderFilter === s)}>{s}</button>{/each}
            </div>
            <ul class="m-0 list-none space-y-2 p-0">
                {#each shownOrders as o (o.id)}
                    <li class="{card} flex flex-wrap items-center gap-3 p-3">
                        <div class="min-w-0 flex-1 basis-full sm:basis-0">
                            <p class="m-0 text-sm font-semibold text-stone-900 dark:text-stone-100">{o.item}</p>
                            <p class="m-0 text-xs {muted}">{o.id} · {o.buyer} · {o.area} · {money(o.total)}</p>
                        </div>
                        <span class="rounded-full px-2 py-0.5 text-xs font-semibold {statusTone(o.status)}">{o.status}</span>
                        {#if o.status === 'To ship'}<button type="button" onclick={async () => { if (await confirm.ask({ title: `Mark ${o.id} as shipped?`, body: `${o.buyer} will be told it’s on the way.`, confirmLabel: 'Mark shipped' })) { setStatus(o.id, 'Shipped'); toasts.show({ title: 'Marked as shipped', body: o.id }); } }} class={smallBtn}>Mark shipped</button>{/if}
                        {#if o.status === 'Return requested'}<button type="button" onclick={async () => { if (await confirm.ask({ title: `Approve the return for ${o.id}?`, body: `${money(o.total)} is refunded once the item arrives back.`, confirmLabel: 'Approve return' })) { setStatus(o.id, 'Completed'); toasts.show({ title: 'Return approved', body: o.id }); } }} class={smallBtn}>Approve return</button>{/if}
                    </li>
                {:else}
                    <li class="{card} p-6 text-center text-sm {muted}">No orders with this status.</li>
                {/each}
            </ul>
        {:else if section === 'products'}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Products</h2>
            <div class="{card} overflow-x-auto">
                <table class="w-full min-w-[32rem] border-collapse text-sm">
                    <thead><tr class="border-b border-stone-100 dark:border-stone-800"><th class={th}>Product</th><th class="{th} text-right">Price</th><th class="{th} text-right">Stock</th></tr></thead>
                    <tbody>
                        {#each myProducts as p}
                            <tr class="border-b border-stone-100 last:border-0 dark:border-stone-800">
                                <td class="px-3 py-2"><a href={productHref(p.slug)} class="flex items-center gap-2.5 text-stone-800 hover:underline dark:text-stone-200"><ProductArt gradient={p.gradient} icon={p.icon} class="h-9 w-9 shrink-0 rounded-lg" iconClass="h-4 w-4" />{p.title}</a></td>
                                <td class="px-3 py-2 text-right tabular-nums text-stone-900 dark:text-stone-100">{money(p.price)}</td>
                                <td class="px-3 py-2 text-right font-semibold tabular-nums {stockTone(p.stock)}">{p.stock === undefined ? '—' : p.stock === 0 ? 'Out of stock' : p.stock}</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {:else if section === 'payouts'}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Payouts</h2>
            <div class="grid gap-3 sm:grid-cols-2">
                <div class="{card} p-4"><p class="m-0 {label}">Next payout</p><p class="m-0 mt-1 text-2xl font-bold text-stone-900 dark:text-stone-100">{money(2410)}</p><p class="m-0 text-xs {muted}">Fri 18 Dec · weekly</p></div>
                <div class="{card} p-4"><p class="m-0 {label}">Paid out this year</p><p class="m-0 mt-1 text-2xl font-bold text-stone-900 dark:text-stone-100">{money(98340)}</p><p class="m-0 text-xs {muted}">After marketplace fees</p></div>
            </div>
            <p class="m-0 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-stone-700 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-stone-300">Payout details are managed with the payment provider; Acoustoverse never stores bank account numbers. Fees shown are proposals pending finance review.</p>
        {:else if section === 'promotions'}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Promotions</h2>
            <ul class="m-0 list-none space-y-2 p-0">
                <li class="{card} flex flex-wrap items-center gap-3 p-4"><div class="min-w-0 flex-1"><p class="m-0 font-semibold text-stone-900 dark:text-stone-100">GORILLA10 · 10% off</p><p class="m-0 text-xs {muted}">All store items · until 31 Dec · 84 uses</p></div><span class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">Active</span></li>
                <li class="{card} flex flex-wrap items-center gap-3 p-4"><div class="min-w-0 flex-1"><p class="m-0 font-semibold text-stone-900 dark:text-stone-100">Holiday shipping banner</p><p class="m-0 text-xs {muted}">Shown on your store page until 18 Dec</p></div><span class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">Live</span></li>
            </ul>
        {:else if section === 'reviews'}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Reviews & Q&A</h2>
            <ul class="m-0 list-none space-y-2 p-0">
                {#each reviews as r, i}
                    <li class="{card} p-4">
                        <p class="m-0 text-xs {muted}">{r.kind} · {r.who}</p>
                        <p class="m-0 mt-1 text-sm text-stone-800 dark:text-stone-200">{r.text}</p>
                        {#if r.reply}
                            <p class="m-0 mt-2 rounded-lg bg-stone-50 p-2.5 text-sm text-stone-700 dark:bg-stone-800/60 dark:text-stone-300"><span class="font-semibold">Your reply:</span> {r.reply}</p>
                        {:else}
                            <form class="mt-2 flex gap-2" onsubmit={async (e) => { e.preventDefault(); const t = drafts[i].trim(); if (!t || !(await confirm.ask({ title: 'Post this public reply?', body: 'Everyone who views the product will see it.', confirmLabel: 'Post reply' }))) return; r.reply = t.slice(0, 500); drafts[i] = ''; toasts.show({ title: 'Reply posted' }); }}>
                                <input bind:value={drafts[i]} maxlength="500" placeholder="Write a public reply…" aria-label="Reply to {r.who}" class="h-9 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100" />
                                <button class="h-9 cursor-pointer rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white hover:bg-orange-700">Reply</button>
                            </form>
                        {/if}
                    </li>
                {/each}
            </ul>
        {:else}
            <h2 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Team & settings</h2>
            <section class="{card} p-4" aria-labelledby="team-title">
                <h3 id="team-title" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Team</h3>
                <ul class="m-0 mt-2 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                    {#each team as t}
                        <li class="flex items-center gap-3 py-2.5"><span class="grid h-8 w-8 place-items-center rounded-full text-[11px] font-bold text-white {t.color}" aria-hidden="true">{t.initials}</span><span class="flex-1 text-sm text-stone-800 dark:text-stone-200">{t.name}</span><span class="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">{t.role}</span></li>
                    {/each}
                </ul>
                <p class="m-0 mt-2 text-xs {muted}">Roles are enforced by the server: only Owners manage payouts and team; Fulfilment sees orders only.</p>
            </section>
            <a href={storeHref(store.slug)} class="{smallBtn} self-start desk:hidden">View public store</a>
        {/if}
    </div>
</div>
