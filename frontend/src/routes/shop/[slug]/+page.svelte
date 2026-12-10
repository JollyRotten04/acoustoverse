<script>
    import VerifiedBadge from '../../components/Shop/VerifiedBadge.svelte';
    import Header from '../../components/Header.svelte';
    import ProductArt from '../../components/Shop/ProductArt.svelte';
    import Stars from '../../components/Shop/Stars.svelte';
    import { goto } from '$app/navigation';
    import { findProduct, findMerchant, marketplace, money, productHref, storeHref } from '#lib/shop.js';
    import { useCart, MAX_QTY } from '#lib/cart.svelte.js';

    let { data } = $props();
    const cart = useCart();

    let p = $derived(/** @type {import('#lib/shop.js').Product} */ (findProduct(data.slug)));
    let m = $derived(/** @type {import('#lib/shop.js').Merchant} */ (findMerchant(p.merchant)));

    let shot = $state(0);
    let finish = $state(0);
    let option = $state(0);
    let addOn = $state(false);
    let qty = $state(1);
    let tab = $state('Description');
    let saved = $state(false);
    let added = $state(false);

    // Reset choices when moving between products (this page is reused by the router).
    $effect(() => {
        data.slug;
        shot = finish = option = 0;
        addOn = added = false;
        qty = 1;
        tab = 'Description';
    });

    let physical = $derived(p.format === 'physical');
    let soldOut = $derived(physical && p.stock === 0);
    let price = $derived(p.price + (p.options?.[option]?.delta ?? 0) + (addOn && p.addOn ? p.addOn.price : 0));
    let shots = $derived([p.gradient, 'from-stone-800 to-stone-600', 'from-stone-300 to-stone-500', p.gradient.replace('from-', 'via-stone-200 from-')]);
    let related = $derived(marketplace.filter((x) => x.slug !== p.slug && (x.category === p.category || x.format === p.format)).slice(0, 4));
    let tabs = $derived(['Description', ...(p.specs ? ['Specifications'] : []), `Reviews (${p.reviews ?? 0})`, 'Questions', physical ? 'Shipping & returns' : 'Delivery & refunds']);

    function addToCart() {
        cart.add(p.slug, { option, finish, addOn, qty });
        added = true;
    }
    async function buyNow() {
        cart.add(p.slug, { option, finish, addOn, qty });
        await goto('/shop/checkout');
    }

    const deltaLabel = (/** @type {number} */ d) => (d === 0 ? '' : d > 0 ? `+${money(d)}` : `−${money(-d)}`);

    // Sample reviews and questions (from the API later).
    const REVIEWS = [
        { name: 'Tiago Melo', initials: 'TM', stars: 5, when: '2 weeks ago', text: 'Arrived set up and in tune. Exactly as described, and the seller answered every question the same day.' },
        { name: 'Inês Costa', initials: 'IC', stars: 5, when: '1 month ago', text: 'Great value. Packaging was excellent.' },
        { name: 'Rui Santos', initials: 'RS', stars: 4, when: '2 months ago', text: 'Very happy overall; delivery took a day longer than estimated.' }
    ];
    const QUESTIONS = [
        { q: 'Can I collect it in person?', a: 'Yes, pick it up from us any weekday. Choose “Local pickup” at checkout.' },
        { q: 'Does it come with a warranty?', a: 'Every item carries our seller warranty, plus Acoustoverse buyer protection.' }
    ];
    const SAMPLES = /** @type {const} */ ([['Physical', 'pg-12-dreadnought'], ['Digital', 'pancake-strings-pack'], ['Service', 'mixing-mastering']]);

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const outline = 'cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
</script>

<Header />

<main class="mx-auto w-full max-w-7xl p-4 sm:px-6 lg:py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" class="text-sm {muted}">
            <a href="/shop" class="font-medium text-orange-700 hover:underline dark:text-orange-400">Shop</a> / {p.category}
        </nav>
        <div class="flex items-center gap-2 rounded-lg border border-dashed border-stone-300 px-2.5 py-1.5 text-xs {muted} dark:border-stone-700">
            <span class="font-semibold text-stone-700 dark:text-stone-300">Prototype:</span> view a
            <span class="flex overflow-hidden rounded-md border border-stone-200 dark:border-stone-700">
                {#each SAMPLES as [l, s]}
                    <a href={productHref(s)} aria-current={p.format === l.toLowerCase() ? 'true' : undefined}
                       class="px-2 py-1 font-semibold {p.format === l.toLowerCase() ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'text-stone-700 hover:bg-stone-50 dark:text-stone-300 dark:hover:bg-stone-800'}">{l}</a>
                {/each}
            </span> listing
        </div>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8">
        <div class="min-w-0">
            <div class="flex flex-col-reverse gap-3 sm:flex-row">
                <div class="flex gap-2 sm:flex-col" role="group" aria-label="Images">
                    {#each shots as g, i}
                        <button type="button" onclick={() => (shot = i)} aria-label="Image {i + 1} of {shots.length}" aria-pressed={shot === i}
                                class="h-14 w-14 cursor-pointer overflow-hidden rounded-lg border-2 sm:h-16 sm:w-16 {shot === i ? 'border-orange-600' : 'border-transparent'}">
                            <ProductArt gradient={g} icon={p.icon} class="h-full w-full" iconClass="h-5 w-5 opacity-70" />
                        </button>
                    {/each}
                </div>
                <div class="relative min-w-0 flex-1">
                    <ProductArt gradient={shots[shot]} icon={p.icon} class="aspect-[4/3] rounded-2xl" iconClass="h-24 w-24" />
                    {#if p.badge}<span class="absolute left-3 top-3 rounded-md bg-stone-900/80 px-2 py-0.5 text-xs font-semibold text-white">{p.badge}</span>{/if}
                    <span class="absolute bottom-3 right-3 rounded-full bg-stone-900/70 px-2 py-0.5 text-xs font-semibold text-white">{shot + 1} / {shots.length}</span>
                </div>
            </div>

            <div class="mt-6 flex gap-1 overflow-x-auto border-b border-stone-200 [scrollbar-width:none] dark:border-stone-800" role="tablist" aria-label="Product details">
                {#each tabs as t}
                    <button type="button" role="tab" aria-selected={tab === t} onclick={() => (tab = t)}
                            class="-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold {tab === t ? 'border-orange-600 text-stone-900 dark:text-stone-100' : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">{t}</button>
                {/each}
            </div>
            <div class="pt-4 text-sm leading-relaxed text-stone-700 dark:text-stone-300" role="tabpanel">
                {#if tab === 'Description'}
                    {#each p.description ?? [`${p.title}, sold by ${m.name}.`] as para}<p class="m-0 mb-3">{para}</p>{/each}
                    {#if p.tags}<div class="flex flex-wrap gap-1.5">{#each p.tags as t}<span class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{t}</span>{/each}</div>{/if}
                {:else if tab === 'Specifications' && p.specs}
                    <dl class="m-0 divide-y divide-stone-100 dark:divide-stone-800">
                        {#each p.specs as [k, v]}<div class="flex gap-4 py-2"><dt class="w-36 shrink-0 {muted}">{k}</dt><dd class="m-0 font-medium text-stone-900 dark:text-stone-100">{v}</dd></div>{/each}
                    </dl>
                {:else if tab.startsWith('Reviews')}
                    {#if p.reviews}
                        <ul class="m-0 list-none space-y-4 p-0">
                            {#each REVIEWS as r}
                                <li class="flex gap-3">
                                    <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone-200 text-[11px] font-bold text-stone-700 dark:bg-stone-700 dark:text-stone-200" aria-hidden="true">{r.initials}</span>
                                    <div><p class="m-0 font-semibold text-stone-900 dark:text-stone-100">{r.name} <span class="font-normal {muted}">· {r.stars}/5 · {r.when}</span></p><p class="m-0 mt-0.5">{r.text}</p></div>
                                </li>
                            {/each}
                        </ul>
                        <p class="m-0 mt-4 text-xs {muted}">Only buyers with a completed order can leave a review.</p>
                    {:else}<p class="m-0">No reviews yet.</p>{/if}
                {:else if tab === 'Questions'}
                    {#each QUESTIONS as x}<div class="mb-3"><p class="m-0 font-semibold text-stone-900 dark:text-stone-100">{x.q}</p><p class="m-0 mt-0.5">{x.a} <span class={muted}>· {m.name}</span></p></div>{/each}
                    <a href="/messages" class="inline-flex h-9 items-center px-3 {outline}">Ask the seller</a>
                {:else}
                    {#if physical}
                        <p class="m-0 mb-3">Ships from {m.location}. {p.delivery ?? 'Ships in 2–4 days'}; tracking is added to your order as soon as it’s dispatched.</p>
                        <p class="m-0">Return within 30 days in original condition. Buyer protection covers items that don’t arrive or aren’t as described (proposed policy).</p>
                    {:else}
                        <p class="m-0">{p.delivery}. Refunds for digital items and services follow the store’s policy and Acoustoverse buyer protection (proposed policy).</p>
                    {/if}
                {/if}
            </div>
        </div>

        <div class="min-w-0">
            <p class="m-0 flex items-center gap-1.5 text-sm">
                <span class="grid h-6 w-6 place-items-center rounded-full text-[9px] font-bold text-white {m.color}" aria-hidden="true">{m.initials}</span>
                <a href={storeHref(m.slug)} class="font-medium text-orange-700 hover:underline dark:text-orange-400">{m.name}</a>
                {#if m.verified}<VerifiedBadge />{/if}
            </p>
            <h1 class="m-0 mt-2 text-2xl font-bold leading-tight text-stone-900 sm:text-3xl dark:text-stone-100">{p.title}</h1>
            <div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <Stars rating={p.rating} reviews={p.reviews} class="text-sm" />
                {#if p.sold}<span class="text-xs {muted}">· {p.sold}</span>{/if}
            </div>
            <p class="m-0 mt-4 text-3xl font-bold text-stone-900 dark:text-stone-100">{money(price)}{#if p.was && !p.options}<s class="ml-2 text-base font-normal text-stone-400"><span class="sr-only">was </span>{money(p.was)}</s>{/if}</p>
            {#if price >= 200}<p class="m-0 mt-1 text-xs {muted}">Or 4 interest-free payments of {money(Math.round((price / 4) * 100) / 100)} with an approved provider (eligibility applies).</p>{/if}

            {#if p.finishes}
                <fieldset class="mt-5">
                    <legend class="flex w-full justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Finish</legend>
                    <div class="mt-2 flex items-center gap-2.5">
                        {#each p.finishes as f, i}
                            <label class="cursor-pointer rounded-full p-0.5 ring-2 has-[:focus-visible]:ring-orange-400 {finish === i ? 'ring-orange-600' : 'ring-transparent'}">
                                <input type="radio" name="finish" value={i} bind:group={finish} class="sr-only" /><span class="sr-only">{f.name}</span>
                                <span class="block h-8 w-8 rounded-full {f.swatch}" aria-hidden="true"></span>
                            </label>
                        {/each}
                        <span class="text-sm font-semibold text-stone-800 dark:text-stone-200">{p.finishes[finish].name}</span>
                    </div>
                </fieldset>
            {/if}
            {#if p.options}
                <fieldset class="mt-4">
                    <legend class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">{p.optionLabel}</legend>
                    <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {#each p.options as o, i}
                            <label class="cursor-pointer rounded-lg border p-2.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-300 {option === i ? 'border-orange-600 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/40' : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-700 dark:bg-stone-900'}">
                                <input type="radio" name="option" value={i} bind:group={option} class="sr-only" />
                                <span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">{o.label}</span>
                                <span class="block text-xs {muted}">{o.note ?? (deltaLabel(o.delta) || money(p.price))}{o.note && o.delta ? ` · ${deltaLabel(o.delta)}` : ''}</span>
                            </label>
                        {/each}
                    </div>
                </fieldset>
            {/if}
            {#if p.addOn}
                <label class="mt-4 flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                    <input type="checkbox" bind:checked={addOn} class="h-4 w-4 accent-orange-600" />{p.addOn.label} (+{money(p.addOn.price)})
                </label>
            {/if}

            <div class="mt-5 flex gap-2">
                {#if physical}
                    <div class="flex h-11 items-center rounded-lg border border-stone-300 dark:border-stone-700" role="group" aria-label="Quantity">
                        <button type="button" onclick={() => (qty = Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer" class="h-full w-9 cursor-pointer text-lg text-stone-700 disabled:opacity-40 dark:text-stone-300">−</button>
                        <span class="w-6 text-center text-sm font-semibold text-stone-900 dark:text-stone-100" aria-live="polite">{qty}</span>
                        <button type="button" onclick={() => (qty = Math.min(MAX_QTY, p.stock ?? MAX_QTY, qty + 1))} disabled={qty >= Math.min(MAX_QTY, p.stock ?? MAX_QTY)} aria-label="One more" class="h-full w-9 cursor-pointer text-lg text-stone-700 disabled:opacity-40 dark:text-stone-300">+</button>
                    </div>
                {/if}
                <button type="button" onclick={addToCart} disabled={soldOut} class="h-11 flex-1 disabled:cursor-not-allowed disabled:opacity-50 {outline}">{soldOut ? 'Out of stock' : added ? `Added · ${cart.quantityOf(p.slug)} in cart` : 'Add to cart'}</button>
                <button type="button" onclick={() => (saved = !saved)} aria-pressed={saved} aria-label={saved ? 'Remove from bookmarks' : 'Save to bookmarks'} class="grid h-11 w-11 place-items-center {outline}">
                    <svg class="h-4 w-4 text-rose-600" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
                </button>
            </div>
            {#if p.cta === 'request'}
                <a href="/messages" class="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700">Request this service</a>
            {:else}
                <button type="button" onclick={buyNow} disabled={soldOut} class="mt-2 h-11 w-full cursor-pointer rounded-lg bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 text-sm font-semibold text-white hover:bg-orange-700">Buy now</button>
            {/if}
            {#if added}<p class="m-0 mt-2 text-sm text-emerald-700 dark:text-emerald-400" role="status">Added to your cart. <a href="/shop/checkout" class="font-semibold underline">Go to checkout</a></p>{/if}

            <ul class="m-0 mt-5 list-none space-y-2 p-0 text-sm text-stone-700 dark:text-stone-300">
                <li class="flex items-center gap-2.5"><svg class="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" /></svg><span><strong class="font-semibold text-stone-900 dark:text-stone-100">{p.delivery ?? 'Ships in 2–4 days'}.</strong>{physical ? ' Arrives in 2–4 days.' : ''}</span></li>
                <li class="flex items-center gap-2.5"><svg class="h-4 w-4 shrink-0 {muted}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5" /></svg>{physical ? '30-day returns · seller warranty' : 'Covered by buyer protection'}</li>
                {#if physical && p.stock !== undefined && p.stock <= 14}
                    <li class="flex items-center gap-2.5 font-semibold text-amber-800 dark:text-amber-300"><svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2zM12 10v4M12 17h.01" /></svg>{p.stock === 0 ? 'Out of stock' : `Only ${p.stock} left`}</li>
                {/if}
            </ul>

            <div class="mt-5 grid gap-2 sm:grid-cols-3">
                {#each [['Buyer protection', 'Refund if it doesn’t arrive or isn’t as described.'], ['Secure payment', 'Handled by a certified payment provider.'], physical ? ['Seller setup', 'Inspected and set up before dispatch.'] : ['Instant access', 'Available in your library after payment.']] as [t, d]}
                    <div class="rounded-lg bg-stone-50 p-3 dark:bg-stone-800/60"><p class="m-0 text-sm font-semibold text-stone-900 dark:text-stone-100">{t}</p><p class="m-0 mt-1 text-xs {muted}">{d}</p></div>
                {/each}
            </div>

            <div class="{card} mt-5 flex flex-wrap items-center gap-3 p-4">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white {m.color}" aria-hidden="true">{m.initials}</span>
                <div class="min-w-0 flex-1">
                    <p class="m-0 font-semibold text-stone-900 dark:text-stone-100">{m.name}</p>
                    <p class="m-0 text-xs {muted}">{m.kind} · {m.location} · {m.rating.toFixed(1)} rating · {m.sales} sales · replies in {m.replies}</p>
                </div>
                <div class="flex gap-2">
                    <a href={storeHref(m.slug)} class="inline-flex h-9 items-center px-3 {outline}">Visit store</a>
                    <a href="/messages" class="inline-flex h-9 items-center px-3 {outline}">Message</a>
                </div>
            </div>
        </div>
    </div>

    {#if related.length}
        <section class="mt-10" aria-labelledby="related-title">
            <h2 id="related-title" class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">You might also like</h2>
            <div class="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                {#each related as r}
                    <a href={productHref(r.slug)} class="group block">
                        <ProductArt gradient={r.gradient} icon={r.icon} class="aspect-[5/2] rounded-xl" iconClass="h-8 w-8" />
                        <p class="m-0 mt-2 line-clamp-2 text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{r.title}</p>
                        <p class="m-0 mt-0.5 text-sm {muted}"><span class="font-semibold text-stone-900 dark:text-stone-100">{money(r.price)}</span> · {findMerchant(r.merchant)?.name}</p>
                    </a>
                {/each}
            </div>
        </section>
    {/if}
</main>
