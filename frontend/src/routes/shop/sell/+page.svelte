<script>
    import Header from '../../components/Header.svelte';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';
    import { chip } from '#lib/chips.js';
    import { CATEGORIES, storeRole, storeHref, PREVIEW_STORE_SLUG } from '#lib/shop.js';
    import { useAccount, setAccountType } from '#lib/accountType.svelte.js';
    import Icon from '#lib/Icon.svelte';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();

    let { form } = $props();
    const account = useAccount();

    const STEPS = [
        ['Seller type', 'Who is selling'],
        ['Storefront', 'Name, look, categories'],
        ['What you sell', 'Shipping, files, bookings'],
        ['Verification', 'Via payment provider'],
        ['Payouts & fees', 'Schedule and plan'],
        ['Policies', 'Returns and terms'],
        ['Review & launch', 'Final checks']
    ];
    const SELLER_TYPES = [
        { value: 'individual', title: 'Individual creator', hint: 'Artists, teachers, producers selling their own work.', needs: ['ID check via provider', 'Personal bank account', 'Tax form for individuals'], icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0' },
        { value: 'business', title: 'Business', hint: 'Shops, brands, studios and registered sole traders.', needs: ['Business registration number', 'Owner ID check via provider', 'Business bank account'], icon: 'M4 10l2-6h12l2 6M4 10v10h16V10M4 10h16M10 20v-5h4v5' },
        { value: 'organization', title: 'Organization', hint: 'Labels, schools, venues and non-profits with several admins.', needs: ['Linked organization page', 'Representative ID check', 'Multiple admins & roles'], icon: 'M6 3h12v18H6zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5' }
    ];
    const COLORS = [['bg-emerald-700', 'from-emerald-900 to-emerald-400', 'Green'], ['bg-blue-700', 'from-blue-900 to-sky-400', 'Blue'], ['bg-orange-700', 'from-orange-900 to-amber-400', 'Orange'], ['bg-fuchsia-700', 'from-fuchsia-900 to-pink-400', 'Pink'], ['bg-stone-800', 'from-stone-900 to-stone-500', 'Graphite']];
    const FORMATS = [['physical', 'Physical items', 'You ship or offer pickup'], ['digital', 'Digital downloads', 'Files delivered after payment'], ['service', 'Services & lessons', 'Booked and delivered by you']];

    let step = $state(0);
    let sellerType = $state('business');
    let name = $state('');
    let handle = $state('');
    let handleTouched = $state(false);
    let tagline = $state('');
    let color = $state(0);
    let categories = $state(/** @type {string[]} */ ([]));
    let formats = $state(/** @type {string[]} */ (['physical']));
    let plan = $state('starter');
    let schedule = $state('weekly');
    let returns = $state('30');
    let terms = $state(false);
    let submitting = $state(false);
    let launched = $state(false);

    // Suggest a store address from the name until the seller edits it themselves.
    $effect(() => {
        if (!handleTouched) handle = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    });

    let initials = $derived(name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'YS');
    let errors = $derived(/** @type {Record<string, string>} */ (form?.errors ?? {}));
    let handleOk = $derived(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle) && handle.length >= 3);

    /** Client-side checks per step, for quick feedback (the server checks everything again). */
    function stepValid(/** @type {number} */ i) {
        if (i === 1) return name.trim().length >= 2 && handleOk && categories.length > 0;
        if (i === 2) return formats.length > 0;
        return true;
    }
    function next() {
        if (stepValid(step)) step = Math.min(STEPS.length - 1, step + 1);
    }
    /** @param {string[]} list @param {string} v @param {number} [max] */
    const toggle = (list, v, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);

    async function openDashboard() {
        // Preview: the dashboard shows the sample store this user is already on the team of.
        if (!storeRole(PREVIEW_STORE_SLUG)) return goto('/shop');
        setAccountType(account, 'merchant');
        await goto(`${storeHref(PREVIEW_STORE_SLUG)}/manage`);
    }

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const field = 'h-10 w-full rounded-lg border bg-white px-3 text-sm text-stone-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:bg-stone-800 dark:text-stone-100 dark:focus:ring-orange-900';
    const lbl = 'mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300';
    const label = 'text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400';
    const outline = 'cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const choice = (/** @type {boolean} */ on) => `cursor-pointer rounded-xl border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-300 ${on ? 'border-orange-600 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/40' : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-700 dark:bg-stone-900'}`;
</script>

<Header />

<main class="mx-auto w-full max-w-7xl p-4 sm:px-6 lg:py-8">
    <nav aria-label="Breadcrumb" class="text-sm {muted}"><a href="/shop" class="font-medium text-orange-700 hover:underline dark:text-orange-400">Shop</a> / Open a store</nav>
    <div class="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
            <h1 class="m-0 text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">Open your store</h1>
            <p class="m-0 mt-1 text-sm {muted}">Takes about 10 minutes. You can save and come back any time.</p>
        </div>
        <div class="flex items-center gap-2 text-sm {muted}">
            Step {step + 1} of {STEPS.length}
            <span class="h-1.5 w-32 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" role="progressbar" aria-label="Progress" aria-valuemin="1" aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                <span class="block h-full rounded-full bg-orange-600 transition-all" style="width: {((step + 1) / STEPS.length) * 100}%"></span>
            </span>
        </div>
    </div>

    {#if launched}
        <section class="{card} mx-auto mt-6 max-w-lg p-8 text-center" aria-live="polite">
            <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"><Icon name="check" class="h-6 w-6" /></span>
            <h2 class="m-0 mt-4 text-xl font-bold text-stone-900 dark:text-stone-100">{name} is ready for review</h2>
            <p class="m-0 mt-2 text-sm text-stone-600 dark:text-stone-300">Next, finish identity and bank verification with our payment provider. Your store goes live once it passes.</p>
            <p class="m-0 mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Prototype: the store dashboard shows the sample store Pudding Gorilla Guitars.</p>
            <button type="button" onclick={openDashboard} class="mt-5 h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Go to store dashboard</button>
        </section>
    {:else}
        <div class="mt-5 grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] deskxl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
            <ol class="m-0 flex list-none gap-1 overflow-x-auto p-0 [scrollbar-width:none] lg:flex-col lg:overflow-visible" aria-label="Steps">
                {#each STEPS as [t, d], i}
                    <li class="shrink-0">
                        <button type="button" onclick={() => (step = i)} disabled={i > step} aria-current={step === i ? 'step' : undefined}
                                class="flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-left disabled:cursor-default {step === i ? 'border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900' : 'border-transparent'}">
                            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold {step === i ? 'bg-orange-600 text-white' : i < step ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}">{#if i < step}<Icon name="check" /><span class="sr-only">Done: </span>{:else}{i + 1}{/if}</span>
                            <span class="min-w-0"><span class="block text-sm font-semibold {step === i ? 'text-stone-900 dark:text-stone-100' : 'text-stone-600 dark:text-stone-300'}">{t}</span><span class="hidden text-xs lg:block {muted}">{d}</span></span>
                        </button>
                    </li>
                {/each}
            </ol>

            <form method="POST" action="?/launch" class="{card} min-w-0 p-5 sm:p-6"
                  use:enhance={async ({ cancel }) => {
                      if (!(await confirm.ask({ title: `Launch ${name.trim() || 'your store'}?`, body: 'It goes live once verification with our payment provider passes.', confirmLabel: 'Launch store' }))) return cancel();
                      submitting = true;
                      return async ({ result, update }) => {
                          submitting = false;
                          if (result.type === 'success' && result.data?.launched) {
                              launched = true;
                              toasts.show({ title: 'Store submitted', body: 'Finish verification to go live.' });
                          } else await update({ reset: false });
                      };
                  }}>
                <!-- Step 1 -->
                <fieldset class={step === 0 ? '' : 'hidden'}>
                    <legend class="text-xl font-bold text-stone-900 dark:text-stone-100">What kind of seller are you?</legend>
                    <p class="m-0 mt-1 text-sm {muted}">This decides what we need to verify and how you get paid. You can upgrade later.</p>
                    <div class="mt-4 grid gap-3 md:grid-cols-3">
                        {#each SELLER_TYPES as t}
                            <label class={choice(sellerType === t.value)}>
                                <input type="radio" name="sellerType" value={t.value} bind:group={sellerType} class="sr-only" />
                                <span class="grid h-9 w-9 place-items-center rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300" aria-hidden="true"><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d={t.icon} /></svg></span>
                                <span class="mt-3 block font-semibold text-stone-900 dark:text-stone-100">{t.title}</span>
                                <span class="mt-1 block text-sm {muted}">{t.hint}</span>
                                <ul class="m-0 mt-3 list-disc space-y-1 pl-4 text-xs text-stone-600 dark:text-stone-300">{#each t.needs as n}<li>{n}</li>{/each}</ul>
                            </label>
                        {/each}
                    </div>
                    <p class="m-0 mt-4 rounded-lg bg-stone-50 p-3 text-sm text-stone-700 dark:bg-stone-800/60 dark:text-stone-300">Selling occasionally, like a used pedal? You don’t need a store: list it from your profile as a personal sale (limited to 10 listings a year, proposed).</p>
                    {#if errors.sellerType}<p class="m-0 mt-2 text-sm text-red-700 dark:text-red-400">{errors.sellerType}</p>{/if}
                </fieldset>

                <!-- Step 2 -->
                <fieldset class="space-y-4 {step === 1 ? '' : 'hidden'}">
                    <legend class="text-xl font-bold text-stone-900 dark:text-stone-100">Your storefront</legend>
                    <div>
                        <label for="store-name" class={lbl}>Store name</label>
                        <input id="store-name" name="name" bind:value={name} maxlength="60" required autocomplete="organization" class="{field} {errors.name ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}" />
                        {#if errors.name}<p class="m-0 mt-1 text-xs text-red-700 dark:text-red-400">{errors.name}</p>{/if}
                    </div>
                    <div>
                        <label for="store-handle" class={lbl}>Store address</label>
                        <div class="flex items-center rounded-lg border bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200 dark:bg-stone-800 {errors.handle || (handle && !handleOk) ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}">
                            <span class="pl-3 text-sm {muted}">acoustoverse.com/shop/</span>
                            <input id="store-handle" name="handle" bind:value={handle} oninput={() => (handleTouched = true)} maxlength="40" pattern="[a-z0-9]+(-[a-z0-9]+)*" required aria-describedby="handle-hint"
                                   class="h-10 min-w-0 flex-1 bg-transparent pr-3 text-sm text-stone-900 outline-none dark:text-stone-100" />
                        </div>
                        <p id="handle-hint" class="m-0 mt-1 text-xs {errors.handle || (handle && !handleOk) ? 'text-red-700 dark:text-red-400' : muted}">{errors.handle ?? 'Lowercase letters, numbers and hyphens.'}</p>
                    </div>
                    <div>
                        <label for="store-tagline" class={lbl}>Tagline <span class={muted}>(optional)</span></label>
                        <input id="store-tagline" name="tagline" bind:value={tagline} maxlength="120" class="{field} border-stone-300 dark:border-stone-700" />
                    </div>
                    <fieldset>
                        <legend class={lbl}>Colour</legend>
                        <div class="flex gap-2">
                            {#each COLORS as [c, , n], i}
                                <label class="cursor-pointer rounded-full p-0.5 ring-2 has-[:focus-visible]:ring-orange-400 {color === i ? 'ring-orange-600' : 'ring-transparent'}"><input type="radio" name="color-ui" value={i} bind:group={color} class="sr-only" /><span class="sr-only">{n}</span><span class="block h-7 w-7 rounded-full {c}" aria-hidden="true"></span></label>
                            {/each}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend class={lbl}>Categories <span class={muted}>(up to 4)</span></legend>
                        <div class="flex flex-wrap gap-1.5">
                            {#each CATEGORIES as c}
                                <button type="button" aria-pressed={categories.includes(c)} onclick={() => (categories = toggle(categories, c, 4))} class={chip(categories.includes(c))}>{c}</button>
                            {/each}
                        </div>
                        {#each categories as c}<input type="hidden" name="categories" value={c} />{/each}
                        {#if errors.categories}<p class="m-0 mt-1 text-xs text-red-700 dark:text-red-400">{errors.categories}</p>{/if}
                    </fieldset>
                </fieldset>

                <!-- Step 3 -->
                <fieldset class="space-y-3 {step === 2 ? '' : 'hidden'}">
                    <legend class="text-xl font-bold text-stone-900 dark:text-stone-100">What you sell</legend>
                    <div class="grid gap-3 md:grid-cols-3">
                        {#each FORMATS as [v, t, d]}
                            <label class={choice(formats.includes(v))}>
                                <input type="checkbox" name="formats" value={v} checked={formats.includes(v)} onchange={() => (formats = toggle(formats, v))} class="h-4 w-4 accent-orange-600" />
                                <span class="mt-2 block font-semibold text-stone-900 dark:text-stone-100">{t}</span><span class="mt-0.5 block text-sm {muted}">{d}</span>
                            </label>
                        {/each}
                    </div>
                    {#if formats.includes('digital')}<p class="m-0 text-sm {muted}">Files are scanned on upload and delivered through expiring download links.</p>{/if}
                    {#if errors.formats}<p class="m-0 text-sm text-red-700 dark:text-red-400">{errors.formats}</p>{/if}
                </fieldset>

                <!-- Step 4 -->
                <div class={step === 3 ? '' : 'hidden'}>
                    <h2 class="m-0 text-xl font-bold text-stone-900 dark:text-stone-100">Verification</h2>
                    <p class="m-0 mt-1 text-sm {muted}">After you launch, our payment provider checks who you are and where payouts go. You’ll do this on their secure pages.</p>
                    <ul class="m-0 mt-4 list-none space-y-2 p-0">
                        {#each SELLER_TYPES.find((t) => t.value === sellerType)?.needs ?? [] as n}
                            <li class="flex items-center gap-2.5 rounded-lg bg-stone-50 p-3 text-sm text-stone-700 dark:bg-stone-800/60 dark:text-stone-300"><Icon name="check" class="text-emerald-600" />{n}</li>
                        {/each}
                    </ul>
                    <p class="m-0 mt-4 text-sm text-stone-700 dark:text-stone-300">Acoustoverse doesn’t collect or store ID documents or bank account numbers.</p>
                </div>

                <!-- Step 5 -->
                <div class="space-y-4 {step === 4 ? '' : 'hidden'}">
                    <h2 class="m-0 text-xl font-bold text-stone-900 dark:text-stone-100">Payouts & fees</h2>
                    <fieldset class="grid gap-3 md:grid-cols-2">
                        <legend class={lbl}>Plan</legend>
                        {#each [['starter', 'Starter', 'No monthly fee · 8% per sale'], ['pro', 'Pro', '$19 a month · 5% per sale · promotions and team roles']] as [v, t, d]}
                            <label class={choice(plan === v)}><input type="radio" name="plan" value={v} bind:group={plan} class="sr-only" /><span class="block font-semibold text-stone-900 dark:text-stone-100">{t}</span><span class="mt-0.5 block text-sm {muted}">{d}</span></label>
                        {/each}
                    </fieldset>
                    <fieldset class="flex flex-wrap gap-4">
                        <legend class={lbl}>Payout schedule</legend>
                        {#each [['weekly', 'Weekly'], ['monthly', 'Monthly']] as [v, t]}
                            <label class="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300"><input type="radio" name="schedule" value={v} bind:group={schedule} class="accent-orange-600" />{t}</label>
                        {/each}
                    </fieldset>
                    <p class="m-0 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-sm text-stone-700 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-stone-300">Fees are proposals, pending finance review. Payment provider fees may apply.</p>
                    {#if errors.plan}<p class="m-0 text-sm text-red-700 dark:text-red-400">{errors.plan}</p>{/if}
                </div>

                <!-- Step 6 -->
                <div class="space-y-4 {step === 5 ? '' : 'hidden'}">
                    <h2 class="m-0 text-xl font-bold text-stone-900 dark:text-stone-100">Policies</h2>
                    <div>
                        <label for="returns" class={lbl}>Returns for physical items</label>
                        <select id="returns" name="returns" bind:value={returns} class="{field} border-stone-300 dark:border-stone-700">
                            <option value="30">30 days</option><option value="14">14 days</option><option value="none">No returns (except faulty items)</option>
                        </select>
                    </div>
                    <p class="m-0 text-sm {muted}">Buyer protection applies whatever you choose: buyers can claim within 30 days if an item doesn’t arrive or isn’t as described (proposed policy).</p>
                </div>

                <!-- Step 7 -->
                <div class={step === 6 ? '' : 'hidden'}>
                    <h2 class="m-0 text-xl font-bold text-stone-900 dark:text-stone-100">Review & launch</h2>
                    <dl class="m-0 mt-3 divide-y divide-stone-100 text-sm dark:divide-stone-800">
                        {#each [['Seller type', SELLER_TYPES.find((t) => t.value === sellerType)?.title], ['Store', name || '—'], ['Address', `acoustoverse.com/shop/${handle || '…'}`], ['Categories', categories.join(', ') || '—'], ['Sells', formats.map((f) => FORMATS.find((x) => x[0] === f)?.[1]).join(', ')], ['Plan', `${plan === 'pro' ? 'Pro' : 'Starter'} · ${schedule} payouts`], ['Returns', returns === 'none' ? 'Faulty items only' : `${returns} days`]] as [k, v]}
                            <div class="flex gap-4 py-2"><dt class="w-28 shrink-0 {muted}">{k}</dt><dd class="m-0 min-w-0 break-words text-stone-900 dark:text-stone-100">{v}</dd></div>
                        {/each}
                    </dl>
                    <label class="mt-4 flex items-start gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                        <input type="checkbox" name="terms" bind:checked={terms} class="mt-0.5 h-4 w-4 accent-orange-600" />
                        <span>I agree to the <a href="/legal" class="font-semibold text-orange-700 underline dark:text-orange-400">seller terms</a> and confirm I can sell these items.</span>
                    </label>
                    {#if Object.keys(errors).length}
                        <div class="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300" role="alert">
                            Please fix: {Object.values(errors).join(' ')}
                        </div>
                    {/if}
                </div>

                <div class="mt-6 flex items-center justify-between gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
                    {#if step === 0}
                        <a href="/shop" class="px-2 text-sm font-semibold {muted} hover:text-stone-800 dark:hover:text-stone-200">Save and exit</a>
                    {:else}
                        <button type="button" onclick={() => (step -= 1)} class="h-10 px-4 {outline}">Back</button>
                    {/if}
                    {#if step < STEPS.length - 1}
                        <button type="button" onclick={next} disabled={!stepValid(step)} class="h-11 cursor-pointer rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">Continue</button>
                    {:else}
                        <button disabled={!terms || submitting} class="h-11 cursor-pointer rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? 'Launching…' : 'Launch store'}</button>
                    {/if}
                </div>
            </form>

            <aside class="space-y-4 lg:col-start-2 deskxl:col-start-auto">
                <p class="m-0 {label}">Live preview</p>
                <div class="{card} overflow-hidden">
                    <div class="h-16 bg-linear-to-r {COLORS[color][1]}"></div>
                    <div class="px-4 pb-4">
                        <span class="-mt-7 grid h-14 w-14 place-items-center rounded-xl text-lg font-bold text-white ring-4 ring-white dark:ring-stone-900 {COLORS[color][0]}" aria-hidden="true">{initials}</span>
                        <p class="m-0 mt-2 font-bold text-stone-900 dark:text-stone-100">{name || 'Your store'}</p>
                        <p class="m-0 mt-0.5 text-sm {muted}">{tagline || 'Your tagline appears here.'}</p>
                        <p class="m-0 mt-1 text-xs {muted}">{SELLER_TYPES.find((t) => t.value === sellerType)?.title}{categories.length ? ` · ${categories.join(', ')}` : ''}</p>
                    </div>
                </div>
                <div class="{card} p-4">
                    <p class="m-0 {label}">Shown in search as</p>
                    <div class="mt-2 flex items-center gap-3">
                        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold text-white {COLORS[color][0]}" aria-hidden="true">{initials}</span>
                        <span class="min-w-0"><span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{name || 'Your store'}</span><span class="block truncate text-xs {muted}">acoustoverse.com/shop/{handle || '…'}</span></span>
                    </div>
                </div>
                <p class="m-0 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-stone-700 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-stone-300">AI-generated design draft. Verification flow, fees, tax handling and seller terms need review and sign-off by the product owner with Legal and Finance before build.</p>
            </aside>
        </div>
    {/if}
</main>
