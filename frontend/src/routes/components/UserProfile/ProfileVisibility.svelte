<script>
    // UI only: the server must enforce who can see what. Never rely on this
    // component (or anything client-side) to hide private profile data.
    let {
        visibility = $bindable('public'),
        options = [
            { value: 'public', label: 'Everyone (public)' },
            { value: 'members', label: 'Acoustoverse members' },
            { value: 'connections', label: 'Connections only' }
        ],
        details = [
            { label: 'Contact details', value: 'Connections' },
            { label: 'Availability', value: 'Public' },
            { label: 'Message requests', value: 'Anyone' }
        ],
        privacyHref = '/settings/privacy',
        onchange = (/** @type {string} */ value) => {}
    } = $props();
</script>

<section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Profile visibility</h2>
    <label for="profile-visibility" class="mt-1 block text-xs text-stone-500 dark:text-stone-400">Who can see your full profile</label>
    <select
        id="profile-visibility"
        bind:value={visibility}
        onchange={() => onchange(visibility)}
        class="mt-3 h-10 w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
    >
        {#each options as option}
            <option value={option.value}>{option.label}</option>
        {/each}
    </select>

    <dl class="mt-4 space-y-2 text-sm">
        {#each details as row}
            <div class="flex items-center justify-between gap-3">
                <dt class="text-stone-700 dark:text-stone-300">{row.label}</dt>
                <dd class="text-stone-500 dark:text-stone-400">{row.value}</dd>
            </div>
        {/each}
    </dl>

    <a href={privacyHref} class="mt-4 inline-block text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">Privacy settings</a>
</section>
