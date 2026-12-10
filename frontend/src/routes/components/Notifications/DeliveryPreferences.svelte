<script>
    // Quick switches for the most common notifications. They read and write the same preferences
    // as Settings → Notifications (shared via context), so both always agree.
    // UI state only: saving must go through an authenticated API that applies it to the signed-in
    // user only.
    import { useNotificationPrefs, channelsLabel } from '#lib/notificationPrefs.svelte.js';

    let {
        /** Which preferences to show here, by id. */
        ids = ['requests', 'credits', 'reactions', 'opportunities'],
        settingsHref = '/settings?section=notifications'
    } = $props();

    const prefs = useNotificationPrefs();
    let shown = $derived(ids.map((id) => prefs.rows.find((r) => r.id === id)).filter((r) => !!r));

    /** Channels to restore when a switch is turned back on. */
    /** @type {Record<string, { app: boolean, email: boolean }>} */
    const remembered = {};

    let saved = $state('');
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let savedTimer;

    /** @param {import('#lib/notificationPrefs.svelte.js').NotificationPref} row */
    function toggle(row) {
        clearTimeout(savedTimer);
        savedTimer = setTimeout(() => (saved = ''), 2500);
        if (row.app || row.email) {
            remembered[row.id] = { app: row.app, email: row.email };
            row.app = false;
            row.email = false;
        } else {
            const was = remembered[row.id] ?? { app: true, email: false };
            row.app = was.app;
            row.email = was.email;
        }
        saved = `${row.label}: ${channelsLabel(row)}. Saved.`;
    }

    const linkCls = 'text-xs font-semibold text-orange-700 hover:underline dark:text-orange-400';
</script>

<div>
    <aside class="h-fit rounded-xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900" aria-label="Delivery preferences">
        <h2 class="mb-4 text-base font-semibold">Delivery preferences</h2>

        <ul class="space-y-4">
            {#each shown as p (p.id)}
                {@const on = p.app || p.email}
                <li class="flex items-center justify-between gap-3">
                    <span class="text-sm leading-snug">{p.label}</span>
                    <span class="flex shrink-0 items-center gap-2">
                        <span class="max-w-[64px] text-right text-xs leading-tight text-stone-500 dark:text-stone-400">{channelsLabel(p)}</span>
                        <button type="button" role="switch" aria-checked={on} aria-label="{p.label}: {channelsLabel(p)}"
                                onclick={() => toggle(p)}
                                class="relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600
                                       {on ? 'bg-orange-600' : 'bg-stone-300 dark:bg-stone-600'}">
                            <span class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform {on ? 'translate-x-5' : ''}"></span>
                        </button>
                    </span>
                </li>
            {/each}
        </ul>

        <p role="status" aria-live="polite" class="m-0 mt-3 min-h-4 text-xs font-medium text-emerald-700 dark:text-emerald-400">{saved}</p>
        <p class="m-0 mt-1 text-xs text-stone-500 dark:text-stone-400">Choose in-app or email for each, and your email summary, in settings.</p>
        <a href={settingsHref} class="{linkCls} mt-1 inline-block">All notification settings</a>
    </aside>
</div>
