<script>
    import Icon from '#lib/Icon.svelte';
    // Plans & billing (UI preview).
    // Plan names, prices and entitlements are placeholders pending product and pricing decisions.
    // Payments never happen in this app: upgrading and managing the payment method hand off to
    // the payment provider's own hosted pages, so card details are never typed into Acoustoverse.
    // The current plan and invoices come from the server.

    let { onstatus = /** @type {(text: string) => void} */ (() => {}) } = $props();

    /** @type {'monthly' | 'yearly'} */
    let period = $state('monthly');
    const currentPlan = 'free';

    const plans = [
        {
            id: 'free', name: 'Free', blurb: 'For getting set up and connected.', perPeriod: false,
            features: ['Professional profile with multiple roles', 'Portfolio with credited works', 'Follow, connect & message connections', 'Apply to opportunities']
        },
        {
            id: 'pro', name: 'Pro', blurb: 'For working musicians and creatives.', perPeriod: true, recommended: true, cta: 'Upgrade to Pro',
            features: ['Everything in Free', 'Profile & content analytics', 'Featured placement in search [TBC]', 'More message requests per month [TBC]', 'Advanced opportunity alerts']
        },
        {
            id: 'org', name: 'Organization', blurb: 'For bands, studios, labels and venues.', perPeriod: true, cta: 'Choose for an organization',
            features: ['Organization analytics', 'Unlimited opportunity listings [TBC]', 'Organization-owned integrations', 'Priority verification review']
        }
    ];

    /** @type {{ date: string, description: string, amount: string, status: string }[]} */
    const invoices = [];

    /** @param {string} name */
    function choose(name) {
        onstatus(`Checkout for ${name} (${period}) opens on our payment provider’s secure page.`);
    }

    const seg = 'h-8 cursor-pointer rounded-md px-3 text-sm font-medium';
    const segOn = 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-stone-100';
    const segOff = 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100';
</script>

<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <p class="m-0 text-sm text-stone-600 dark:text-stone-300">You’re on <strong class="font-semibold text-stone-900 dark:text-stone-100">Free</strong>. Upgrade any time — cancel whenever you like.</p>
    <div role="radiogroup" aria-label="Billing period" class="inline-flex self-start rounded-lg bg-stone-100 p-1 dark:bg-stone-800">
        <button type="button" role="radio" aria-checked={period === 'monthly'} onclick={() => (period = 'monthly')} class="{seg} {period === 'monthly' ? segOn : segOff}">Monthly</button>
        <button type="button" role="radio" aria-checked={period === 'yearly'} onclick={() => (period = 'yearly')} class="{seg} {period === 'yearly' ? segOn : segOff}">Yearly</button>
    </div>
</div>

<ul class="m-0 grid list-none gap-4 p-0 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
    {#each plans as plan (plan.id)}
        <li class="relative flex flex-col rounded-xl border bg-white p-5 dark:bg-stone-900 {plan.recommended ? 'border-2 border-orange-600 dark:border-orange-500' : 'border-stone-200 dark:border-stone-800'} {plan.recommended ? 'mt-3 md:mt-0 lg:mt-3 xl:mt-0' : ''}">
            {#if plan.recommended}
                <span class="absolute -top-3 left-4 rounded-full bg-orange-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">Recommended for professionals</span>
            {/if}
            <h3 class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">{plan.name}</h3>
            <p class="m-0 mt-1 text-sm text-stone-500 dark:text-stone-400">{plan.blurb}</p>
            <p class="m-0 mt-4 text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                [PRICE]{#if plan.perPeriod}<span class="ml-1 text-sm font-normal tracking-normal text-stone-500 dark:text-stone-400">/ {period === 'monthly' ? 'month' : 'year'}</span>{/if}
            </p>

            {#if plan.id === currentPlan}
                <span class="mt-4 flex h-10 items-center justify-center rounded-lg border border-stone-300 text-sm font-semibold text-stone-500 dark:border-stone-600 dark:text-stone-400">Current plan</span>
            {:else}
                <button type="button" onclick={() => choose(plan.name)}
                    class="mt-4 h-10 cursor-pointer rounded-lg text-sm font-semibold {plan.recommended ? 'bg-orange-600 text-white hover:bg-orange-700' : 'border border-stone-300 bg-white text-stone-900 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700'}">
                    {plan.cta}
                </button>
            {/if}

            <ul class="m-0 mt-4 list-none space-y-2 p-0 text-sm text-stone-700 dark:text-stone-300">
                {#each plan.features as f}
                    <li class="flex gap-2"><Icon name="check" class="mt-[0.2em] text-emerald-700 dark:text-emerald-400" />{f}</li>
                {/each}
            </ul>
        </li>
    {/each}
</ul>

<p class="m-0 text-xs text-stone-500 dark:text-stone-400">Plan names, prices and entitlements are placeholders pending product and pricing decisions.</p>

<section class="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900" aria-labelledby="billing-history">
    <div class="flex items-center justify-between gap-3">
        <h3 id="billing-history" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Billing history</h3>
        <button type="button" onclick={() => onstatus('Your payment method is managed on our payment provider’s secure page.')} class="cursor-pointer text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">Manage payment method</button>
    </div>
    <div class="mt-3 overflow-x-auto">
        <table class="w-full min-w-[28rem] border-collapse text-sm">
            <thead>
                <tr class="border-b border-stone-200 text-left text-xs font-semibold uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    <th scope="col" class="py-2 pr-3 font-semibold">Date</th>
                    <th scope="col" class="py-2 pr-3 font-semibold">Description</th>
                    <th scope="col" class="py-2 pr-3 font-semibold">Amount</th>
                    <th scope="col" class="py-2 font-semibold">Status</th>
                </tr>
            </thead>
            <tbody>
                {#each invoices as inv}
                    <tr class="border-b border-stone-100 dark:border-stone-800">
                        <td class="py-2.5 pr-3">{inv.date}</td><td class="py-2.5 pr-3">{inv.description}</td><td class="py-2.5 pr-3">{inv.amount}</td><td class="py-2.5">{inv.status}</td>
                    </tr>
                {:else}
                    <tr><td colspan="4" class="py-6 text-center text-sm text-stone-500 dark:text-stone-400">No payments yet. Invoices will appear here after your first upgrade.</td></tr>
                {/each}
            </tbody>
        </table>
    </div>
</section>
