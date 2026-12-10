<script>
    // Uses the same privacy choices as Settings (shared via context), and each row links to the
    // place in Settings where it's changed.
    // UI only: the server must enforce who can see what. Never rely on this
    // component (or anything client-side) to hide private profile data.
    import { usePrivacyPrefs, privacyLabels } from '#lib/privacyPrefs.svelte.js';

    let {
        onchange = (/** @type {string} */ value) => {}
    } = $props();

    const prefs = usePrivacyPrefs();

    const options = [
        { value: 'public', label: 'Public — anyone' },
        { value: 'connections', label: 'Connections only' },
        { value: 'private', label: 'Private' }
    ];

    let details = $derived([
        { label: 'Contact details', value: privacyLabels.audience[prefs.visibility.contact], href: '/settings?section=visibility#vis-contact' },
        { label: '“Open to” badge', value: prefs.visibility.openBadge ? 'Shown' : 'Hidden', href: '/settings?section=visibility#vis-contact' },
        { label: 'Who can message you', value: privacyLabels.messageWho[prefs.messaging.who], href: '/settings?section=messaging#msg-who' },
        { label: 'Message requests', value: privacyLabels.requests[prefs.messaging.requests], href: '/settings?section=messaging#msg-requests' }
    ]);
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900" aria-labelledby="profile-visibility-title">
    <h2 id="profile-visibility-title" class="text-sm font-semibold text-stone-900 dark:text-stone-100">Profile visibility</h2>
    <label for="profile-visibility" class="mt-1 block text-xs text-stone-500 dark:text-stone-400">Who can see your full profile</label>
    <select
        id="profile-visibility"
        bind:value={prefs.visibility.profile}
        onchange={() => onchange(prefs.visibility.profile)}
        class="mt-3 h-9 w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
    >
        {#each options as option}
            <option value={option.value}>{option.label}</option>
        {/each}
    </select>

    <ul class="m-0 mt-3 list-none space-y-0.5 p-0 text-sm">
        {#each details as row (row.label)}
            <li>
                <a href={row.href} class="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-stone-50 dark:hover:bg-stone-800">
                    <span class="text-stone-700 dark:text-stone-300">{row.label}</span>
                    <span class="flex items-center gap-1 text-stone-500 group-hover:text-stone-800 dark:text-stone-400 dark:group-hover:text-stone-200">
                        {row.value}<span class="sr-only"> — change in settings</span>
                        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                    </span>
                </a>
            </li>
        {/each}
    </ul>

    <a href="/settings?section=visibility" class="mt-3 inline-block text-sm font-medium text-orange-700 hover:underline dark:text-orange-400">All privacy settings</a>
</section>
