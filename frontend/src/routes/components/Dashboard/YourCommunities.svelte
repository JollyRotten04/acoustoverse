<script>
    let {
        communities = [
            { name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', href: '/communities/session-players-guild' },
            { name: 'Mix & Master Clinic', initials: 'MX', color: 'bg-blue-800', href: '/communities/mix-and-master-clinic' }
        ]
    } = $props();

    const card = 'overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
</script>

<!-- Communities -->
<section class="{card} p-2">
    <h3 class="px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Your communities</h3>
    <ul>
        {#each communities as community}
            <li>
                <a href={community.href} class="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-stone-900 hover:bg-stone-100 dark:text-stone-100 dark:hover:bg-stone-800">
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white {community.color}" aria-hidden="true">
                        {community.initials}
                    </span>
                    <span class="truncate">{community.name}</span>
                </a>
            </li>
        {/each}
    </ul>
</section>