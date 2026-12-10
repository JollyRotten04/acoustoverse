<script>
    // canManage / viewerRole only toggle UI. The server must check the user's
    // role on every management action; never trust this flag for access.
    let {
        org,
        tabs = [],
        active = $bindable('Overview'),
        following = false,
        canManage = false,
        onfollow = () => {},
        onmessage = () => {},
        onmanage = () => {}
    } = $props();

    const outline =
        'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const chip = 'rounded-full px-3 py-1 text-sm font-medium';
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
    <!-- Cover -->
    <div class="relative h-40 w-full overflow-hidden rounded-t-xl sm:h-52 {org.coverColor}">
        {#if org.coverUrl}
            <img src={org.coverUrl} alt="{org.name} cover" class="h-full w-full object-cover" />
        {:else}
            <svg class="absolute -right-10 top-1/2 h-[180%] -translate-y-1/2 text-white/20" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
                <circle cx="100" cy="100" r="20" /><circle cx="100" cy="100" r="40" /><circle cx="100" cy="100" r="60" /><circle cx="100" cy="100" r="80" /><circle cx="100" cy="100" r="98" />
            </svg>
        {/if}
    </div>

    <!-- Avatar and actions -->
    <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 sm:flex-nowrap sm:px-6">
        <div class="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-white text-3xl font-bold text-white dark:border-stone-900 {org.avatarColor}">
            {#if org.avatarUrl}
                <img src={org.avatarUrl} alt={org.name} class="h-full w-full object-cover" />
            {:else}
                {org.initials}
            {/if}
        </div>

        <div class="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end sm:pt-3 [&>button]:flex-1 [&>button]:whitespace-nowrap sm:[&>button]:flex-none">
            <button
                type="button"
                onclick={onfollow}
                aria-pressed={following}
                class="h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold {following
                    ? 'border border-stone-300 bg-white text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800'
                    : 'bg-orange-600 text-white hover:bg-orange-700'}"
            >
                {following ? 'Following' : '+ Follow'}
            </button>
            <button type="button" class={outline} onclick={onmessage}>Message</button>
            {#if canManage}
                <button type="button" class={outline} onclick={onmanage}>Manage organization</button>
            {/if}
        </div>
    </div>

    <!-- Identity -->
    <div class="px-4 pt-3 sm:px-6">
        <h1 class="flex flex-wrap items-center gap-2 text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">
            {org.name}
            {#if org.verified}
                <svg class="h-6 w-6 text-orange-600" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="Verified">
                    <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1.2 14.2L6.6 12l1.4-1.4 2.8 2.8 5.2-5.2 1.4 1.4z" />
                </svg>
            {/if}
        </h1>

        <p class="mt-3 text-sm text-stone-900 dark:text-stone-100">{org.tagline}</p>

        <div class="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-stone-500 dark:text-stone-400">
            <span>{org.type}</span>
            <span>{org.location}</span>
            {#if org.formed}<span>Formed {org.formed}</span>{/if}
            <span>{org.followers} followers</span>
            {#if org.viewerRole}
                <span>Admin view: you are <strong class="font-semibold text-stone-900 dark:text-stone-100">{org.viewerRole}</strong></span>
                {#if org.slug}<a href="/organizations/{org.slug}/manage" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Manage</a> · <a href="/organizations/{org.slug}/activity" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Activity log</a>{/if}
            {/if}
        </div>

        <ul class="mt-4 flex flex-wrap gap-2">
            {#each org.genres as genre}
                <li class="{chip} bg-stone-200/70 text-stone-800 dark:bg-stone-800 dark:text-stone-200">{genre}</li>
            {/each}
            {#if org.recruiting}
                <li class="{chip} bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Recruiting: {org.recruiting}</li>
            {/if}
        </ul>
    </div>

    <!-- Tabs -->
    {#if tabs.length}
        <div role="tablist" aria-label="Organization sections" class="mt-5 flex gap-0.5 sm:gap-1 overflow-x-auto overflow-y-hidden border-b border-stone-200 px-2 sm:px-6 [scrollbar-width:none] dark:border-stone-800">
            {#each tabs as tab}
                <button
                    type="button"
                    role="tab"
                    aria-selected={active === tab}
                    onclick={(e) => { active = tab; e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}
                    class="-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-[3px] px-3 py-3 sm:px-4 sm:py-3.5 text-sm font-medium transition-colors
                        {active === tab
                            ? 'border-orange-600 font-semibold text-stone-900 dark:text-stone-100'
                            : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}"
                >
                    {tab}
                </button>
            {/each}
        </div>
    {/if}
</section>
