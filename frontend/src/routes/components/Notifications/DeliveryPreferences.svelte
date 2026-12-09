<script>
    // Toggles only change local UI state. Saving a preference must go through an
    // authenticated API call that applies it to the signed-in user only.

    /** @typedef {{ label: string, value: string, on: boolean }} Pref */

    /** @type {{ prefs?: Pref[], settingsHref?: string, onchange?: (pref: Pref) => void }} */
    let {
        prefs = $bindable([]),
        settingsHref = '/settings/notifications',
        onchange = () => {}
    } = $props();

    /** @param {Pref} p */
    function toggle(p) {
        p.on = !p.on;
        onchange(p);
    }

    const linkCls = 'text-xs font-semibold text-orange-700 hover:underline dark:text-orange-400';
</script>

<div>
    <aside class="h-fit rounded-xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900" aria-label="Delivery preferences">
        <h2 class="mb-4 text-base font-semibold">Delivery preferences</h2>

        <ul class="space-y-4">
            {#each prefs as p (p.label)}
                <li class="flex items-center justify-between gap-3">
                    <span class="text-sm leading-snug">{p.label}</span>
                    <span class="flex shrink-0 items-center gap-2">
                        <span class="max-w-[64px] text-right text-xs leading-tight text-stone-500 dark:text-stone-400">{p.value}</span>
                        <button type="button" role="switch" aria-checked={p.on} aria-label="{p.label}: {p.value}"
                                onclick={() => toggle(p)}
                                class="relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600
                                       {p.on ? 'bg-orange-600' : 'bg-stone-300 dark:bg-stone-600'}">
                            <span class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform {p.on ? 'translate-x-5' : ''}"></span>
                        </button>
                    </span>
                </li>
            {/each}
        </ul>

        <a href={settingsHref} class="{linkCls} mt-4 inline-block">All notification settings</a>
    </aside>
</div>
