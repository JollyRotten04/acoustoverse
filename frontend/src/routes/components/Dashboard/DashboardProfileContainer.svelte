<script>
    let {
        user = {
            name: 'Mara Reyes',
            initials: 'MR',
            headline: 'Producer · Session guitarist · Songwriter',
            location: 'Lisbon, Portugal'
        },
        stats = [
            { label: 'Profile views (7d)', value: '[n]' },
            { label: 'Connections', value: '[n]' }
        ]
    } = $props();

    const card = 'overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
</script>

<aside class="flex w-full flex-col gap-3">
    <!-- Profile summary -->
    <section class={card}>
        <div class="h-12 bg-stone-900 dark:bg-stone-700"></div>
        <div class="px-4 pb-3">
            <a href="/profile" aria-label="View your profile" class="relative -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-orange-700 text-sm font-bold text-white dark:border-stone-900">
                {user.initials}
            </a>
            <h2 class="mt-2 text-sm font-bold text-stone-900 dark:text-stone-100">{user.name}</h2>
            <p class="mt-0.5 text-xs leading-snug text-stone-500 dark:text-stone-400">{user.headline}</p>
            <p class="mt-1.5 text-xs text-stone-500 dark:text-stone-400">{user.location}</p>
        </div>
        <dl class="space-y-1.5 border-t border-stone-200 px-4 py-2.5 text-xs dark:border-stone-800">
            {#each stats as stat}
                {#if stat.href}
                    <a href={stat.href} class="group -mx-2 flex justify-between gap-2 rounded-md px-2 py-0.5 hover:bg-stone-50 dark:hover:bg-stone-800">
                        <dt class="text-stone-500 group-hover:text-stone-800 dark:text-stone-400 dark:group-hover:text-stone-200">{stat.label}</dt>
                        <dd class="font-bold tabular-nums text-orange-700 group-hover:underline dark:text-orange-400">{stat.value}</dd>
                    </a>
                {:else}
                    <div class="flex justify-between gap-2">
                        <dt class="text-stone-500 dark:text-stone-400">{stat.label}</dt>
                        <dd class="font-bold tabular-nums text-stone-900 dark:text-stone-100">{stat.value}</dd>
                    </div>
                {/if}
            {/each}
        </dl>
    </section>
</aside>