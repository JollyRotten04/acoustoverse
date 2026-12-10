<script>
    import Icon from '#lib/Icon.svelte';
    // `joined` only toggles the UI. The server decides membership and approves requests.
    let {
        community,
        tabs = [],
        active = $bindable('Discussions'),
        joined = false,
        requested = false,
        oninvite = /** @type {() => void} */ (() => {}),
        onjoin = /** @type {() => void} */ (() => {})
    } = $props();

    const outline =
        'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700';

    let joinLabel = $derived(
        joined ? 'Joined' : requested ? 'Request sent' : community.privacy === 'Private' ? 'Request to join' : '+ Join'
    );
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
    <!-- Cover -->
    <div class="relative h-28 w-full overflow-hidden rounded-t-xl sm:h-32 {community.coverColor}" aria-hidden="true">
        <div class="absolute inset-0 flex flex-col justify-evenly">
            {#each Array(6) as _}
                <span class="h-px w-full bg-white/25"></span>
            {/each}
        </div>
    </div>

    <div class="flex flex-wrap items-end justify-between gap-4 px-6">
        <div class="flex min-w-0 items-end gap-4">
            <div class="relative z-10 -mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-4 border-white text-2xl font-bold text-white dark:border-stone-900 {community.avatarColor}">
                {community.initials}
            </div>
            <div class="min-w-0 pb-1 pt-3">
                <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">{community.name}</h1>
                <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-stone-500 dark:text-stone-400">
                    {#if community.privacy === 'Private'}
                        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>
                    {/if}
                    <span>{community.privacy} community</span>
                    <span>· {community.members.toLocaleString('en-GB')} members</span>
                    <span>· {community.reach}</span>
                </p>
            </div>
        </div>

        <div class="flex gap-2 pb-1">
            {#if joined}
                <button type="button" class={outline} onclick={oninvite}>Invite</button>
            {/if}
            <button
                type="button"
                aria-pressed={joined || requested}
                onclick={onjoin}
                class={joined || requested ? outline : primary}
            >
                {#if joined}<Icon name="check" class="mr-1.5" />{/if}{joinLabel}
            </button>
        </div>
    </div>

    <div role="tablist" aria-label="Community sections" class="mt-4 flex gap-0.5 sm:gap-1 overflow-x-auto overflow-y-hidden border-t border-stone-200 px-2 sm:px-4 [scrollbar-width:none] dark:border-stone-800">
        {#each tabs as tab}
            <button
                type="button"
                role="tab"
                aria-selected={active === tab}
                onclick={(e) => { active = tab; e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}
                class="-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium {active === tab
                    ? 'border-orange-600 text-stone-900 dark:text-stone-100'
                    : 'border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}"
            >
                {tab}
            </button>
        {/each}
    </div>
</section>
