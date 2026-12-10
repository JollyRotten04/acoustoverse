<script>
    // One product in the Shop grid: art, title, store, rating, price and the buy button.
    import { productHref, money } from '#lib/shop.js';
    import { useCart } from '#lib/cart.svelte.js';
    import ProductArt from './ProductArt.svelte';
    import StoreBadge from './StoreBadge.svelte';
    import Stars from './Stars.svelte';

    /** @type {{ product: import('#lib/shop.js').Product, saved?: boolean, onsave?: () => void }} */
    let { product: p, saved = false, onsave } = $props();
    const cart = useCart();
    let inCart = $derived(cart.quantityOf(p.slug));
    // Products with choices go to their page first, so the buyer picks a size or licence.
    let needsChoice = $derived(Boolean(p.options || p.finishes));
</script>

<article class="group relative flex flex-col rounded-xl border border-stone-200 bg-white p-2.5 dark:border-stone-800 dark:bg-stone-900">
    <div class="relative">
        <ProductArt gradient={p.gradient} icon={p.icon} class="aspect-[4/3] rounded-lg" />
        {#if p.badge}<span class="absolute left-2 top-2 rounded-md bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">{p.badge}</span>{/if}
        <button type="button" onclick={onsave} aria-pressed={saved} aria-label="{saved ? 'Remove from' : 'Save to'} bookmarks: {p.title}"
                class="absolute right-2 top-2 z-10 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/95 text-stone-700 shadow-sm hover:text-rose-600 dark:bg-stone-900/90 dark:text-stone-200">
            <svg class="h-4 w-4 {saved ? 'text-rose-600' : ''}" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>
        </button>
    </div>
    <h3 class="m-0 mt-2.5 line-clamp-2 text-sm font-semibold leading-snug text-stone-900 dark:text-stone-100">
        <a href={productHref(p.slug)} class="after:absolute after:inset-0 hover:underline">{p.title}</a>
    </h3>
    <StoreBadge slug={p.merchant} class="mt-1.5 text-xs" />
    <Stars rating={p.rating} reviews={p.reviews} class="mt-1" />
    <div class="mt-auto flex items-center justify-between gap-2 pt-2">
        <p class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">
            {money(p.price)}{#if p.was}<s class="ml-1 text-xs font-normal text-stone-400"><span class="sr-only">was </span>{money(p.was)}</s>{/if}
        </p>
        <span class="truncate rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300">{p.tag}</span>
    </div>
    <div class="relative z-10 mt-2">
        {#if p.cta === 'request' || needsChoice}
            <a href={productHref(p.slug)} class="flex h-9 w-full items-center justify-center rounded-lg bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700">
                {p.cta === 'request' ? 'Request this service' : inCart ? `In cart (${inCart}) · choose another` : 'Choose options'}
            </a>
        {:else if inCart}
            <button type="button" onclick={() => cart.add(p.slug)} class="h-9 w-full cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">
                In cart ({inCart}) · add another
            </button>
        {:else}
            <button type="button" onclick={() => cart.add(p.slug)} class="h-9 w-full cursor-pointer rounded-lg bg-orange-600 text-sm font-semibold text-white hover:bg-orange-700">Add to cart</button>
        {/if}
    </div>
</article>
