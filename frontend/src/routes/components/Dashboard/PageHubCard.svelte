<script>
    // Sidebar card on the home feed for organization and store accounts: who you're acting as,
    // your role, a few headline numbers, and the way into the management tools.
    // Links only; the management pages check membership on the server.

    /**
     * @type {{
     *   identity: { name: string, initials: string, color: string, banner: string, sub: string, role: string, href: string, manageHref: string, manageLabel: string, pageLabel: string },
     *   stats: { label: string, value: string, href: string }[],
     *   shortcuts: { label: string, href: string, icon: string, count?: number }[]
     * }}
     */
    let { identity, stats, shortcuts } = $props();

    const card = 'overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
</script>

<section class={card} aria-label="Acting as {identity.name}">
    <div class="h-12 {identity.banner}" aria-hidden="true"></div>
    <div class="px-4 pb-4">
        <a href={identity.href} aria-label="View {identity.name}" class="relative -mt-6 grid h-12 w-12 place-items-center rounded-xl border-2 border-white text-sm font-bold text-white dark:border-stone-900 {identity.color}">{identity.initials}</a>
        <p class="m-0 mt-2 font-bold text-stone-900 dark:text-stone-100"><a href={identity.href} class="hover:underline">{identity.name}</a></p>
        <p class="m-0 text-xs {muted}">{identity.sub}</p>
        <p class="m-0 mt-2 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">Your role: {identity.role}</p>
        <dl class="m-0 mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm dark:border-stone-800">
            {#each stats as s}
                <div><a href={s.href} class="flex justify-between gap-2 rounded hover:text-orange-700 dark:hover:text-orange-400"><dt class={muted}>{s.label}</dt><dd class="m-0 font-semibold tabular-nums text-stone-900 dark:text-stone-100">{s.value}</dd></a></div>
            {/each}
        </dl>
        <div class="mt-4 flex gap-2">
            <a href={identity.href} class="inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-stone-300 px-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800">{identity.pageLabel}</a>
            <a href={identity.manageHref} class="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-orange-600 px-2 text-xs font-semibold text-white hover:bg-orange-700">{identity.manageLabel}</a>
        </div>
    </div>
</section>

<nav aria-label="Management shortcuts" class="{card} w-full p-2">
    {#each shortcuts as l}
        <a href={l.href} class="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={l.icon} /></svg>
            <span class="flex-1">{l.label}</span>
            {#if l.count}<span class="grid h-5 min-w-5 place-items-center rounded-full bg-orange-600 px-1 text-[11px] font-bold text-white">{l.count}<span class="sr-only"> new</span></span>{/if}
        </a>
    {/each}
</nav>
