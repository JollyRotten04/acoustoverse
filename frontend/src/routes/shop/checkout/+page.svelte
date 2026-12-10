<script>
    import VerifiedBadge from '../../components/Shop/VerifiedBadge.svelte';
    import Header from '../../components/Header.svelte';
    import ProductArt from '../../components/Shop/ProductArt.svelte';
    import { enhance } from '$app/forms';
    import { findProduct, findMerchant, money2, productHref, PROMOS } from '#lib/shop.js';
    import { useCart, unitPrice, lineDetail, MAX_QTY } from '#lib/cart.svelte.js';
    import Icon from '#lib/Icon.svelte';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();

    let { form } = $props();
    const cart = useCart();

    const STEPS = ['Cart', 'Delivery', 'Payment', 'Review'];
    let step = $state(0);
    let promoDraft = $state('');
    let promoError = $state(false);
    let delivery = $state('delivery');
    let address = $state('home');
    let payment = $state('card');
    let terms = $state(false);
    let placing = $state(false);
    /** @type {{ orderId: string, total: number, stores: number } | null} */
    let placed = $state(null);

    /** Lines grouped by store, in the order they were added. */
    let groups = $derived.by(() => {
        /** @type {Map<string, typeof cart.lines>} */
        const map = new Map();
        for (const l of cart.lines) {
            const m = findProduct(l.slug)?.merchant ?? '';
            map.set(m, [...(map.get(m) ?? []), l]);
        }
        return [...map.entries()].map(([slug, lines]) => ({ merchant: findMerchant(slug), lines }));
    });
    let hasPhysical = $derived(cart.lines.some((l) => findProduct(l.slug)?.format === 'physical'));
    let totals = $derived(cart.totals);
    let shipping = $derived(delivery === 'pickup' ? 0 : totals.shipping);
    let total = $derived(Math.round((totals.items - totals.discount + shipping + totals.tax) * 100) / 100);
    let xp = $derived(Math.round(total / 11));

    function applyPromo() {
        promoError = !cart.applyPromo(promoDraft);
        if (!promoError) promoDraft = '';
    }
    /** @param {import('#lib/shop.js').Merchant | undefined} m @param {typeof cart.lines} lines */
    function fulfilment(m, lines) {
        const formats = new Set(lines.map((l) => findProduct(l.slug)?.format));
        if (!formats.has('physical')) return formats.has('service') ? 'Booked after payment' : 'Instant download';
        return `Ships separately from ${m?.location ?? 'the seller'}`;
    }

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const outline = 'cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'cursor-pointer rounded-lg bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50';
    const choice = (/** @type {boolean} */ on) => `flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-300 ${on ? 'border-orange-600 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/40' : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-700 dark:bg-stone-900'}`;
</script>

<Header />

<main class="mx-auto w-full max-w-6xl p-4 sm:px-6 lg:py-8">
    <nav aria-label="Breadcrumb" class="text-sm {muted}"><a href="/shop" class="font-medium text-orange-700 hover:underline dark:text-orange-400">Shop</a> / Checkout</nav>
    <div class="mt-1 flex items-end justify-between gap-3">
        <h1 class="m-0 text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">Checkout</h1>
        <span class="flex items-center gap-1.5 text-sm {muted}"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11h12v10H6zM8 11V7a4 4 0 018 0v4" /></svg>Secure checkout</span>
    </div>

    {#if placed}
        <section class="{card} mx-auto mt-6 max-w-lg p-8 text-center" aria-live="polite">
            <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"><Icon name="check" class="h-6 w-6" /></span>
            <h2 class="m-0 mt-4 text-xl font-bold text-stone-900 dark:text-stone-100">Order placed</h2>
            <p class="m-0 mt-2 text-sm text-stone-600 dark:text-stone-300">Order {placed.orderId} · {money2(placed.total)} across {placed.stores} {placed.stores === 1 ? 'store' : 'stores'}. Each store will confirm its part and send tracking or download links.</p>
            <p class="m-0 mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Prototype: no payment was taken. In production you’d pay on the payment provider’s page before the order is placed.</p>
            <a href="/shop" class="mt-5 inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Keep shopping</a>
        </section>
    {:else}
        <ol class="m-0 mt-5 flex list-none flex-wrap gap-2 p-0" aria-label="Checkout steps">
            {#each STEPS as s, i}
                <li>
                    <button type="button" onclick={() => (step = i)} disabled={i > step || !cart.lines.length} aria-current={step === i ? 'step' : undefined}
                            class="flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold disabled:cursor-default {step === i ? 'border-orange-600 bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100' : 'border-stone-200 bg-white text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400'}">
                        <span class="grid h-6 w-6 place-items-center rounded-full text-xs {step === i ? 'bg-orange-600 text-white' : i < step ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}">{#if i < step}<Icon name="check" /><span class="sr-only">Done: </span>{:else}{i + 1}{/if}</span>{s}
                    </button>
                </li>
            {/each}
        </ol>

        <div class="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div class="min-w-0 space-y-4">
                {#if !cart.lines.length}
                    <div class="{card} p-8 text-center">
                        <p class="m-0 font-semibold text-stone-900 dark:text-stone-100">Your cart is empty</p>
                        <a href="/shop" class="mt-3 inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Browse the shop</a>
                    </div>
                {:else if step === 0}
                    {#each groups as g}
                        <section class="{card} overflow-hidden" aria-label={g.merchant?.name}>
                            <header class="flex flex-wrap items-center gap-2 border-b border-stone-100 bg-stone-50/70 px-4 py-3 dark:border-stone-800 dark:bg-stone-800/40">
                                <span class="grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-white {g.merchant?.color}" aria-hidden="true">{g.merchant?.initials}</span>
                                <span class="font-semibold text-stone-900 dark:text-stone-100">{g.merchant?.name}</span>
                                {#if g.merchant?.verified}<VerifiedBadge class="h-4 w-4" />{/if}
                                <span class="ml-auto text-xs {muted}">{fulfilment(g.merchant, g.lines)}</span>
                            </header>
                            <ul class="m-0 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                                {#each g.lines as l (l.id)}
                                    {@const p = findProduct(l.slug)}
                                    {#if p}
                                        <li class="flex gap-3 p-4">
                                            <a href={productHref(p.slug)} class="shrink-0" tabindex="-1"><ProductArt gradient={p.gradient} icon={p.icon} class="h-16 w-16 rounded-lg sm:h-20 sm:w-20" iconClass="h-7 w-7" /></a>
                                            <div class="min-w-0 flex-1">
                                                <div class="flex items-start justify-between gap-3">
                                                    <div class="min-w-0">
                                                        <a href={productHref(p.slug)} class="text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{p.title}</a>
                                                        <p class="m-0 mt-0.5 text-xs {muted}">{lineDetail(l)}</p>
                                                    </div>
                                                    <p class="m-0 shrink-0 text-sm font-bold text-stone-900 dark:text-stone-100">{money2(unitPrice(l) * l.qty)}</p>
                                                </div>
                                                <div class="mt-2 flex flex-wrap gap-2">
                                                    {#if p.format === 'physical'}
                                                        <div class="flex h-8 items-center rounded-lg border border-stone-300 dark:border-stone-700" role="group" aria-label="Quantity of {p.title}">
                                                            <button type="button" onclick={() => cart.setQty(l.id, l.qty - 1)} disabled={l.qty <= 1} aria-label="One fewer" class="h-full w-8 cursor-pointer text-stone-700 disabled:opacity-40 dark:text-stone-300">−</button>
                                                            <span class="w-6 text-center text-sm font-semibold text-stone-900 dark:text-stone-100">{l.qty}</span>
                                                            <button type="button" onclick={() => cart.setQty(l.id, l.qty + 1)} disabled={l.qty >= Math.min(MAX_QTY, p.stock ?? MAX_QTY)} aria-label="One more" class="h-full w-8 cursor-pointer text-stone-700 disabled:opacity-40 dark:text-stone-300">+</button>
                                                        </div>
                                                    {/if}
                                                    <button type="button" onclick={() => cart.saveForLater(l.id)} class="h-8 px-2.5 text-xs {outline}">Save for later</button>
                                                    <button type="button" onclick={() => cart.remove(l.id)} class="h-8 px-2.5 text-xs {outline}">Remove</button>
                                                </div>
                                            </div>
                                        </li>
                                    {/if}
                                {/each}
                            </ul>
                        </section>
                    {/each}
                    {#if cart.saved.length}
                        <section class="{card} p-4" aria-labelledby="saved-title">
                            <h2 id="saved-title" class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">Saved for later ({cart.saved.length})</h2>
                            <ul class="m-0 mt-2 list-none space-y-2 p-0">
                                {#each cart.saved as l (l.id)}
                                    <li class="flex items-center justify-between gap-3 text-sm"><span class="min-w-0 truncate text-stone-700 dark:text-stone-300">{findProduct(l.slug)?.title}</span><button type="button" onclick={() => cart.moveToCart(l.id)} class="h-8 shrink-0 px-2.5 text-xs {outline}">Move to cart</button></li>
                                {/each}
                            </ul>
                        </section>
                    {/if}
                    <div class="flex justify-end"><button type="button" onclick={() => (step = 1)} class="h-11 px-5 {primary}">Continue to delivery</button></div>
                {:else if step === 1}
                    <section class="{card} space-y-4 p-5" aria-labelledby="delivery-title">
                        <h2 id="delivery-title" class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">Delivery</h2>
                        {#if hasPhysical}
                            <fieldset class="grid gap-2 sm:grid-cols-2">
                                <legend class="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-300">How should physical items reach you?</legend>
                                <label class={choice(delivery === 'delivery')}><input type="radio" name="delivery-ui" value="delivery" bind:group={delivery} class="mt-1 accent-orange-600" /><span><span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">Deliver to me</span><span class="block text-xs {muted}">{money2(totals.shipping)} · each store ships separately</span></span></label>
                                <label class={choice(delivery === 'pickup')}><input type="radio" name="delivery-ui" value="pickup" bind:group={delivery} class="mt-1 accent-orange-600" /><span><span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">Local pickup</span><span class="block text-xs {muted}">Free · collect from each store in Port Ellery</span></span></label>
                            </fieldset>
                            {#if delivery === 'delivery'}
                                <fieldset class="grid gap-2 sm:grid-cols-2">
                                    <legend class="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-300">Saved address</legend>
                                    {#each [['home', 'Home', 'Port Ellery area'], ['studio', 'Studio', 'Port Ellery harbour district']] as [v, t, d]}
                                        <label class={choice(address === v)}><input type="radio" name="address" value={v} bind:group={address} class="mt-1 accent-orange-600" /><span><span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">{t}</span><span class="block text-xs {muted}">{d}</span></span></label>
                                    {/each}
                                </fieldset>
                                <p class="m-0 text-xs {muted}">Addresses are managed in Settings and shared only with the stores shipping to you.</p>
                            {/if}
                        {/if}
                        {#if cart.lines.some((l) => findProduct(l.slug)?.format !== 'physical')}
                            <p class="m-0 rounded-lg bg-stone-50 p-3 text-sm text-stone-700 dark:bg-stone-800/60 dark:text-stone-300">Digital items appear in your library right after payment; services are scheduled with the store in Messages.</p>
                        {/if}
                    </section>
                    <div class="flex justify-between"><button type="button" onclick={() => (step = 0)} class="h-11 px-4 {outline}">Back</button><button type="button" onclick={() => (step = 2)} class="h-11 px-5 {primary}">Continue to payment</button></div>
                {:else if step === 2}
                    <section class="{card} space-y-4 p-5" aria-labelledby="payment-title">
                        <h2 id="payment-title" class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">Payment</h2>
                        <fieldset class="grid gap-2">
                            <legend class="mb-2 text-sm font-semibold text-stone-700 dark:text-stone-300">Pay with</legend>
                            {#each [['card', 'Card', 'Visa, Mastercard, Amex'], ['wallet', 'Digital wallet', 'Pay with your phone or browser wallet'], ['later', 'Pay in 4', `4 interest-free payments of ${money2(Math.round((total / 4) * 100) / 100)} (eligibility applies)`]] as [v, t, d]}
                                <label class={choice(payment === v)}><input type="radio" name="payment-ui" value={v} bind:group={payment} class="mt-1 accent-orange-600" /><span><span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">{t}</span><span class="block text-xs {muted}">{d}</span></span></label>
                            {/each}
                        </fieldset>
                        <p class="m-0 flex gap-2 rounded-lg bg-stone-50 p-3 text-sm text-stone-700 dark:bg-stone-800/60 dark:text-stone-300">
                            <svg class="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11h12v10H6zM8 11V7a4 4 0 018 0v4" /></svg>
                            You’ll enter payment details on the payment provider’s secure page after you review the order. Acoustoverse never sees or stores your card number.
                        </p>
                    </section>
                    <div class="flex justify-between"><button type="button" onclick={() => (step = 1)} class="h-11 px-4 {outline}">Back</button><button type="button" onclick={() => (step = 3)} class="h-11 px-5 {primary}">Review order</button></div>
                {:else}
                    <form method="POST" action="?/place" class="space-y-4"
                          use:enhance={async ({ cancel }) => {
                              if (!(await confirm.ask({ title: `Place order for ${money2(total)}?`, body: 'Next you’ll pay on the payment provider’s secure page.', confirmLabel: 'Place order' }))) return cancel();
                              placing = true;
                              return async ({ result, update }) => {
                                  placing = false;
                                  if (result.type === 'success' && result.data?.placed) {
                                      placed = /** @type {any} */ (result.data);
                                      cart.clear();
                                      toasts.show({ title: 'Order placed', body: `Order ${placed?.orderId}. Each store will confirm its part.` });
                                  } else await update({ reset: false });
                              };
                          }}>
                        <input type="hidden" name="lines" value={JSON.stringify(cart.lines.map(({ slug, option, finish, addOn, qty }) => ({ slug, option, finish, addOn, qty })))} />
                        <input type="hidden" name="promo" value={cart.promo ?? ''} />
                        <input type="hidden" name="delivery" value={hasPhysical ? delivery : 'delivery'} />
                        <input type="hidden" name="payment" value={payment} />
                        <section class="{card} p-5" aria-labelledby="review-title">
                            <h2 id="review-title" class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">Review</h2>
                            <dl class="m-0 mt-3 divide-y divide-stone-100 text-sm dark:divide-stone-800">
                                <div class="flex justify-between gap-3 py-2"><dt class={muted}>Items</dt><dd class="m-0 text-right text-stone-900 dark:text-stone-100">{cart.count} from {groups.length} {groups.length === 1 ? 'store' : 'stores'}</dd></div>
                                {#if hasPhysical}<div class="flex justify-between gap-3 py-2"><dt class={muted}>Delivery</dt><dd class="m-0 text-right text-stone-900 dark:text-stone-100">{delivery === 'pickup' ? 'Local pickup' : address === 'home' ? 'Home · Port Ellery area' : 'Studio · harbour district'}</dd></div>{/if}
                                <div class="flex justify-between gap-3 py-2"><dt class={muted}>Payment</dt><dd class="m-0 text-right text-stone-900 dark:text-stone-100">{payment === 'card' ? 'Card' : payment === 'wallet' ? 'Digital wallet' : 'Pay in 4'}, on the provider’s page</dd></div>
                            </dl>
                            <label class="mt-4 flex items-start gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                                <input type="checkbox" name="terms" bind:checked={terms} class="mt-0.5 h-4 w-4 accent-orange-600" />
                                <span>I agree to the <a href="/legal" class="font-semibold text-orange-700 underline dark:text-orange-400">terms of sale</a> and each store’s return policy.</span>
                            </label>
                            {#if form?.message}<p class="m-0 mt-3 text-sm text-red-700 dark:text-red-400" role="alert">{form.message}</p>{/if}
                        </section>
                        <div class="flex justify-between"><button type="button" onclick={() => (step = 2)} class="h-11 px-4 {outline}">Back</button><button disabled={!terms || placing} class="h-11 px-5 {primary}">{placing ? 'Placing…' : `Place order · ${money2(total)}`}</button></div>
                    </form>
                {/if}
            </div>

            {#if cart.lines.length}
                <aside class="{card} self-start p-5 lg:sticky lg:top-20" aria-labelledby="summary-title">
                    <h2 id="summary-title" class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">Order summary</h2>
                    <dl class="m-0 mt-3 space-y-2 text-sm">
                        <div class="flex justify-between"><dt class="text-stone-700 dark:text-stone-300">Items ({cart.count})</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{money2(totals.items)}</dd></div>
                        {#if totals.discount}<div class="flex justify-between text-emerald-700 dark:text-emerald-400"><dt>{cart.promo} <button type="button" onclick={() => cart.clearPromo()} class="cursor-pointer text-xs underline">remove</button></dt><dd class="m-0">−{money2(totals.discount)}</dd></div>{/if}
                        <div class="flex justify-between"><dt class="text-stone-700 dark:text-stone-300">Shipping</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{shipping ? money2(shipping) : 'Free'}</dd></div>
                        <div class="flex justify-between"><dt class="text-stone-700 dark:text-stone-300">Estimated tax</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{money2(totals.tax)}</dd></div>
                        <div class="flex justify-between border-t border-stone-200 pt-3 text-base font-bold dark:border-stone-700"><dt class="text-stone-900 dark:text-stone-100">Total</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{money2(total)}</dd></div>
                    </dl>
                    {#if !cart.promo}
                        <form class="mt-4 flex gap-2" onsubmit={(e) => { e.preventDefault(); applyPromo(); }}>
                            <input bind:value={promoDraft} oninput={() => (promoError = false)} maxlength="20" placeholder="Promo code" aria-label="Promo code" aria-invalid={promoError} aria-describedby="promo-hint"
                                   class="h-10 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm uppercase text-stone-900 placeholder:normal-case dark:bg-stone-800 dark:text-stone-100 {promoError ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}" />
                            <button class="h-10 px-3 {outline}">Apply</button>
                        </form>
                        <p id="promo-hint" class="m-0 mt-1.5 text-xs {promoError ? 'text-red-700 dark:text-red-400' : muted}">{promoError ? 'That code isn’t valid.' : `Try ${Object.keys(PROMOS)[0]} for ${Object.values(PROMOS)[0].label}.`}</p>
                    {/if}
                    <p class="m-0 mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">Buyer protection is included on every item. Tax is an estimate; the payment provider calculates the final amount.</p>
                    <p class="m-0 mt-3 text-xs {muted}">Earn {xp} XP with this order (proposed). Sellers pay marketplace fees, not you.</p>
                </aside>
            {/if}
        </div>
    {/if}
</main>
