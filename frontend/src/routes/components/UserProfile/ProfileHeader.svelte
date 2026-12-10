<script>
    import Icon from '#lib/Icon.svelte';
    let {
        profile = {
            name: 'Mara Reyes',
            pronouns: 'she/her',
            initials: 'MR',
            coverUrl: null,
            avatarUrl: null,
            bio: 'Producer and session guitarist making warm, live-feeling records for independent artists.',
            location: 'Lisbon, Portugal',
            remote: 'Remote worldwide',
            languages: 'English · Portuguese · Spanish',
            connections: '[n]',
            followers: '[n]',
            roles: ['Producer', 'Session guitarist', 'Songwriter'],
            availability: 'Open to sessions & production work'
        },
        isOwner = true,
        tabs = ['About', 'Portfolio', 'Experience', 'Posts', 'Endorsements'],
        active = $bindable('About'),
        onchangecover = (file) => {},
        onshare = () => {},
        onviewasvisitor = () => {},
        onedit = () => {},
        onconnections = () => {},
        connected = false,
        onconnect = () => {},
        onmessage = () => {}
    } = $props();

    // Decorative waveform shown when there is no cover photo (heights in %)
    const bars = [
        4, 22, 6, 44, 16, 70, 30, 88, 40, 62, 26, 78, 12, 54, 34, 92, 20, 66, 8, 48, 36, 84, 18, 58, 28, 74, 10, 50,
        38, 90, 24, 60, 14, 72, 32, 56, 6, 42, 20, 64
    ];

    let fileInput = $state();
    let preview = $state(null);
    let cover = $derived(preview ?? profile.coverUrl);

    function pickCover(event) {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        if (preview) URL.revokeObjectURL(preview);
        preview = URL.createObjectURL(file);
        onchangecover(file);
    }

    $effect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    });

    const outline =
        'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';

    const chip = 'rounded-full px-3 py-1 text-sm font-medium';
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
    <!-- Cover photo -->
    <div class="relative">
        <div class="relative h-40 w-full overflow-hidden rounded-t-xl bg-stone-900 sm:h-48 dark:bg-stone-800">
            {#if cover}
                <img src={cover} alt="{profile.name} cover photo" class="h-full w-full object-cover" />
            {:else}
                <div class="flex h-full items-center justify-between px-10" aria-hidden="true">
                    {#each bars as height}
                        <span class="w-px rounded-full bg-stone-600" style="height: {height}%"></span>
                    {/each}
                </div>
            {/if}
        </div>

        {#if isOwner}
            <button
                type="button"
                onclick={() => fileInput.click()}
                class="absolute right-4 top-4 cursor-pointer rounded-lg border border-stone-300 bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-900 shadow-sm hover:bg-white focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-600 dark:bg-stone-200"
            >
                Change cover
            </button>
            <input bind:this={fileInput} type="file" accept="image/*" class="hidden" onchange={pickCover} />
        {/if}
    </div>

    <!-- Avatar and actions -->
    <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 sm:flex-nowrap sm:px-6">
        <div class="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white text-3xl font-bold text-white dark:border-stone-900 {profile.avatarColor ?? 'bg-orange-700'}">
            {#if profile.avatarUrl}
                <img src={profile.avatarUrl} alt={profile.name} class="h-full w-full object-cover" />
            {:else}
                {profile.initials}
            {/if}
        </div>

        <div class="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end sm:pt-3 [&>button]:flex-1 [&>button]:whitespace-nowrap sm:[&>button]:flex-none">
            {#if !isOwner}
                <button
                    type="button"
                    onclick={onconnect}
                    aria-pressed={connected}
                    class="h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold {connected
                        ? 'border border-stone-300 bg-white text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800'
                        : 'bg-orange-600 text-white hover:bg-orange-700'}"
                >
                    {connected ? 'Request sent' : '+ Connect'}
                </button>
                <button type="button" class={outline} onclick={onmessage}>Message</button>
            {/if}
            <button type="button" class={outline} onclick={onshare}>Share profile</button>
            {#if isOwner}
                <button type="button" class={outline} onclick={onviewasvisitor}>View as visitor</button>
                <button type="button" onclick={onedit} class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">
                    Edit profile
                </button>
            {/if}
        </div>
    </div>

    <!-- Identity -->
    <div class="px-4 pt-3 sm:px-6">
        <h1 class="flex flex-wrap items-baseline gap-x-3 text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">
            {profile.name}
            {#if profile.pronouns}
                <span class="text-sm font-normal text-stone-500 dark:text-stone-400">{profile.pronouns}</span>
            {/if}
        </h1>

        <p class="mt-3 text-sm text-stone-900 dark:text-stone-100">{profile.bio}</p>

        <div class="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-stone-500 dark:text-stone-400">
            <span class="flex items-center gap-1.5">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" />
                </svg>
                {profile.location}
            </span>
            {#if profile.remote}
                <span class="flex items-center gap-1.5">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
                    </svg>
                    {profile.remote}
                </span>
            {/if}
            {#if profile.languages}
                <span>{profile.languages}</span>
            {/if}
            <button type="button" onclick={onconnections} class="cursor-pointer font-semibold text-orange-700 hover:underline dark:text-orange-400">
                {profile.connections} connections
            </button>
            <span>{profile.followers} followers</span>
        </div>

        <ul class="mt-4 flex flex-wrap gap-2">
            {#each profile.roles as role, i}
                <li class="{chip} bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                    {#if i === 0}<Icon name="star" class="mr-1" />{/if}{role}
                </li>
            {/each}
            {#if profile.availability}
                <li class="{chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    <Icon name="dot" class="h-2.5 w-2.5 align-middle" /> {profile.availability}
                </li>
            {/if}
        </ul>
    </div>

    <!-- Tabs -->
    {#if tabs.length}
    <div role="tablist" aria-label="Profile sections" class="mt-5 flex gap-0.5 sm:gap-1 overflow-x-auto overflow-y-hidden border-b border-stone-200 px-2 sm:px-6 [scrollbar-width:none] dark:border-stone-800">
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