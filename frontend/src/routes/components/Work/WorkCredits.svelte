<script>
    import Icon from '#lib/Icon.svelte';
    let { credits = [] } = $props();

    let confirmed = $derived(credits.filter((c) => c.status !== 'pending').length);

    /** @type {Record<string, { label: string, cls: string }>} */
    const statuses = {
        creator: { label: 'Creator', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
        confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
        pending: { label: 'Awaiting confirmation', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' }
    };
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Credits</h2>
        <p class="text-xs text-stone-500 dark:text-stone-400">{credits.length} contributors · {confirmed} confirmed</p>
    </div>

    <div class="mt-4 overflow-x-auto">
        <table class="w-full min-w-[520px] text-left text-sm">
            <thead>
                <tr class="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    <th scope="col" class="px-3 py-3 font-semibold">Contributor</th>
                    <th scope="col" class="px-3 py-3 font-semibold">Role(s)</th>
                    <th scope="col" class="px-3 py-3 font-semibold">Status</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-stone-200 dark:divide-stone-800">
                {#each credits as credit (credit.id)}
                    {@const status = statuses[credit.status] ?? statuses.pending}
                    <tr>
                        <td class="px-3 py-3">
                            <a href={credit.href} class="flex items-center gap-3 font-semibold text-stone-900 hover:underline dark:text-stone-100">
                                <span class="flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold text-white {credit.shape} {credit.color}" aria-hidden="true">{credit.initials}</span>
                                {credit.name}
                            </a>
                        </td>
                        <td class="px-3 py-3 text-stone-800 dark:text-stone-200">{credit.roles}</td>
                        <td class="px-3 py-3">
                            <span class="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold {status.cls}">{#if status === statuses.confirmed}<Icon name="check" class="mr-1" />{/if}{status.label}</span>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>

    <p class="mt-3 border-t border-stone-200 pt-3 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
        Credits are confirmed by each contributor. Listing a work here does not establish copyright ownership.
    </p>
</section>
