<script>
    import Header from '../../../components/Header.svelte';
    import ProductArt from '../../../components/Shop/ProductArt.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import { goto } from '$app/navigation';
    import { SHOP_ICONS, findMerchant, products, money, productHref } from '#lib/shop.js';
    import { useAccount, setAccountType } from '#lib/accountType.svelte.js';
    import Icon from '#lib/Icon.svelte';

    let { data } = $props();
    const account = useAccount();

    let m = $derived(/** @type {import('#lib/shop.js').Merchant} */ (findMerchant(data.slug)));
    let items = $derived(products.filter((p) => p.merchant === data.slug));
    let sections = $derived(['All', ...new Set(items.map((p) => p.storeSection).filter((s) => typeof s === 'string'))]);
    let section = $state('All');
    let tab = $state('Shop');
    let following = $state(false);
    let day = $state(/** @type {string | null} */ (null));
    let shared = $state(false);
    let shown = $derived(items.filter((p) => section === 'All' || p.storeSection === section));
    let isWorkshop = $derived(data.slug === 'pudding-gorilla');

    $effect(() => {
        data.slug;
        section = 'All';
        tab = 'Shop';
    });

    async function share() {
        try {
            await navigator.clipboard.writeText(location.href);
            shared = true;
        } catch {
            shared = false;
        }
    }

    // Only the store's team sees the link to its dashboard (role decided by the server load).
    async function manage() {
        if (!data.role) return;
        setAccountType(account, 'merchant');
        await goto('/dashboard');
    }

    const DAYS = ['Tue 15', 'Wed 16', 'Thu 17', 'Sat 19'];
    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const label = 'text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400';
    const outline = 'cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
</script>

<Header />

{#if isWorkshop}
    <p class="m-0 flex items-center justify-center gap-2 bg-stone-900 px-4 py-2 text-center text-sm font-semibold text-white dark:bg-stone-800">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4h3l7 4V6L6 10zM17 9a4 4 0 010 6" /></svg>
        Holiday orders: last day for standard delivery is Fri 18 Dec. Free pickup all season.
    </p>
{/if}

<main class="mx-auto w-full max-w-7xl p-4 sm:px-6 lg:py-6">
    <div class="relative h-32 overflow-hidden rounded-2xl sm:h-48 {m.banner}" aria-hidden="true">
        <svg class="absolute -bottom-6 right-6 h-40 w-40 text-white/20 sm:h-56 sm:w-56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d={SHOP_ICONS[m.bannerIcon]} /></svg>
    </div>
    <div class="flex flex-col gap-4 px-1 sm:flex-row sm:items-end sm:px-4">
        <span class="-mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl text-2xl font-bold text-white ring-4 ring-stone-50 sm:-mt-12 sm:h-24 sm:w-24 sm:text-3xl dark:ring-stone-950 {m.color}" aria-hidden="true">{m.initials}</span>
        <div class="min-w-0 flex-1 sm:pb-1">
            <div class="flex flex-wrap items-center gap-2">
                <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">{m.name}</h1>
                {#if m.verified}<span class="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-semibold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">Verified {m.kind === 'Business' ? 'business' : 'seller'}</span>{/if}
                {#if m.topSeller}<span class="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">Top seller 2026</span>{/if}
            </div>
            <p class="m-0 mt-1 text-sm {muted}">{m.tagline}</p>
        </div>
        <div class="flex flex-wrap gap-2 sm:pb-1">
            {#if data.role}
                <button type="button" onclick={manage} class="h-10 cursor-pointer rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">Manage store</button>
            {/if}
            <button type="button" onclick={() => (following = !following)} aria-pressed={following}
                    class="h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold {following ? 'border border-stone-300 bg-white text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100' : 'bg-orange-600 text-white hover:bg-orange-700'}">{following ? 'Following' : 'Follow store'}</button>
            <a href="/messages" class="inline-flex h-10 items-center px-4 {outline}">Message</a>
            <button type="button" onclick={share} aria-label={shared ? 'Link copied' : 'Copy link to this store'} class="grid h-10 w-10 place-items-center {outline}">
                {#if shared}<Icon name="check" class="text-emerald-600" />{:else}<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" /></svg>{/if}
            </button>
        </div>
    </div>

    <dl class="m-0 mt-5 flex flex-wrap gap-x-8 gap-y-3 px-1 sm:px-4">
        {#each [[`${m.rating.toFixed(1)}`, `${m.reviews} store reviews`], [m.sales, 'Sales'], [m.followers, 'Followers'], [m.replies, 'Response time'], [m.onTime, 'Shipped on time'], [m.founded, 'Founded']] as [v, l]}
            <div class="flex flex-col-reverse"><dt class="text-xs {muted}">{l}</dt><dd class="m-0 text-lg font-bold text-stone-900 dark:text-stone-100">{v}</dd></div>
        {/each}
    </dl>

    <div class="mt-5 flex gap-1 border-b border-stone-200 dark:border-stone-800" role="tablist" aria-label="Store">
        {#each [`Shop (${items.length})`, 'About', `Reviews (${m.reviews})`, 'Policies'] as t}
            {@const key = t.split(' ')[0]}
            <button type="button" role="tab" aria-selected={tab === key} onclick={() => (tab = key)}
                    class="-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold {tab === key ? 'border-orange-600 text-stone-900 dark:text-stone-100' : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">{t}</button>
        {/each}
    </div>

    <div class="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div role="tabpanel" aria-label={tab}>
            {#if tab === 'Shop'}
                <div class="flex items-center justify-between gap-3">
                    <div class="{chipRow} min-w-0" role="group" aria-label="Section">
                        {#each sections as s}<button type="button" aria-pressed={section === s} onclick={() => (section = s)} class={chip(section === s)}>{s}</button>{/each}
                    </div>
                    <span class="shrink-0 text-sm {muted}">{shown.length} items</span>
                </div>
                <div class="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 deskxl:grid-cols-4">
                    {#each shown as p (p.slug)}
                        <a href={productHref(p.slug)} class="group block">
                            <div class="relative">
                                <ProductArt gradient={p.gradient} icon={p.icon} class="aspect-[5/4] rounded-xl" />
                                {#if p.badge}<span class="absolute left-2 top-2 rounded-md bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">{p.badge}</span>{/if}
                            </div>
                            <p class="m-0 mt-2 line-clamp-2 text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{p.title}</p>
                            <p class="m-0 mt-0.5 text-sm {muted}"><span class="font-semibold text-stone-900 dark:text-stone-100">{money(p.price)}</span>{#if p.was} <s class="text-xs">{money(p.was)}</s>{/if}{#if p.reviews} · {p.rating.toFixed(1)} rating{/if}</p>
                        </a>
                    {/each}
                </div>
            {:else if tab === 'About'}
                <div class="{card} p-5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                    <p class="m-0">{m.tagline}</p>
                    <p class="m-0 mt-3">{m.kind} · Based in {m.location} · On Acoustoverse since {m.founded}.</p>
                </div>
            {:else if tab === 'Reviews'}
                <div class="{card} p-5 text-sm text-stone-700 dark:text-stone-300">
                    <p class="m-0 text-3xl font-bold text-stone-900 dark:text-stone-100">{m.rating.toFixed(1)} <span class="text-base font-normal {muted}">out of 5 · {m.reviews} reviews</span></p>
                    <p class="m-0 mt-2">Reviews come from buyers with a completed order. Open a product to read them.</p>
                </div>
            {:else}
                <div class="{card} p-5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                    <p class="m-0"><strong class="text-stone-900 dark:text-stone-100">Returns:</strong> 30 days for physical items in original condition.</p>
                    <p class="m-0 mt-2"><strong class="text-stone-900 dark:text-stone-100">Digital items:</strong> refundable if the file is faulty or not as described.</p>
                    <p class="m-0 mt-2"><strong class="text-stone-900 dark:text-stone-100">Buyer protection:</strong> claims within 30 days (proposed policy, pending Legal review).</p>
                </div>
            {/if}
        </div>

        <aside class="space-y-4">
            {#if isWorkshop}
                <div class="{card} p-5">
                    <p class="m-0 {label}">Store offer</p>
                    <p class="m-0 mt-2 text-lg font-bold text-stone-900 dark:text-stone-100">10% off with GORILLA10</p>
                    <p class="m-0 mt-1 text-sm {muted}">On any Pudding Gorilla item until 31 Dec. Applied at checkout.</p>
                </div>
                <div class="{card} p-5">
                    <p class="m-0 {label}">Book a service</p>
                    <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300">Setups from $45, fret levelling from $120. Choose a slot and drop your guitar off.</p>
                    <div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Day">
                        {#each DAYS as d}<button type="button" aria-pressed={day === d} onclick={() => (day = d)} class={chip(day === d)}>{d}</button>{/each}
                    </div>
                    <a href={day ? '/messages' : undefined} aria-disabled={!day}
                       class="mt-3 flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold {day ? 'bg-orange-600 text-white hover:bg-orange-700' : 'pointer-events-none bg-stone-100 text-stone-400 dark:bg-stone-800 dark:text-stone-500'}">{day ? `Request ${day}` : 'Pick a day'}</a>
                </div>
            {/if}
            <div class="{card} p-5">
                <p class="m-0 {label}">Also from your network</p>
                <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300">Jonah Okafor and 4 of your connections follow this store.</p>
                <div class="mt-3 flex -space-x-1.5" aria-hidden="true">
                    {#each [['JO', 'bg-teal-700'], ['AL', 'bg-purple-700'], ['KM', 'bg-blue-700']] as [i, c]}<span class="grid h-8 w-8 place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-white dark:ring-stone-900 {c}">{i}</span>{/each}
                </div>
            </div>
            {#if data.role}
                <p class="m-0 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-stone-700 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-stone-300">
                    <strong class="text-stone-900 dark:text-stone-100">You’re on this store’s team ({data.role}).</strong> This is the public view; manage it from the store dashboard.
                </p>
            {/if}
        </aside>
    </div>
</main>
