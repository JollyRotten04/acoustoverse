<script>
    // Renders the toasts (see #lib/toast.svelte.js). Mounted once in the root layout.
    // Each toast lives 5 seconds, timed by a real timer (the `lifetime` action below), not by
    // its animation: browsers slow or skip animations in background tabs and for some motion
    // settings, so an animation-driven timer could linger or never close. The progress bar is a
    // CSS animation of the same length that only shows the time. Hovering or focusing a toast
    // pauses both (so it can be read); "Dismiss" removes it at once.
    import { fly } from 'svelte/transition';
    import { MediaQuery } from 'svelte/reactivity';
    import { useToasts, TOAST_MS } from '#lib/toast.svelte.js';

    const toasts = useToasts();
    const reduced = new MediaQuery('prefers-reduced-motion: reduce', false);
    let paused = $state(/** @type {number | null} */ (null));

    const ICON = {
        success: 'M5 12.5l4.5 4.5L19 7.5',
        info: 'M12 8h.01M11 12h1v5h1',
        error: 'M12 8v5M12 16.5h.01'
    };
    const TONE = {
        success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
        info: 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400',
        error: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
    };
    const BAR = { success: 'bg-emerald-600', info: 'bg-orange-600', error: 'bg-red-600' };

    /**
     * Removes the toast after TOAST_MS of un-paused time. A new `run` (the same message fired
     * again) restarts the full 5 seconds.
     * @param {HTMLElement} _node
     * @param {{ id: number, run: number, paused: boolean }} p
     */
    function lifetime(_node, p) {
        let { id, run, paused: isPaused } = p;
        let remaining = TOAST_MS;
        let started = 0;
        /** @type {ReturnType<typeof setTimeout> | undefined} */
        let timer;
        const start = () => { started = Date.now(); timer = setTimeout(() => toasts.dismiss(id), remaining); };
        const stop = () => { clearTimeout(timer); timer = undefined; remaining = Math.max(0, remaining - (Date.now() - started)); };
        if (!isPaused) start();
        return {
            /** @param {{ id: number, run: number, paused: boolean }} next */
            update(next) {
                if (next.run !== run) {
                    run = next.run;
                    clearTimeout(timer);
                    timer = undefined;
                    remaining = TOAST_MS;
                    if (!next.paused) start();
                } else if (next.paused && !isPaused) stop();
                else if (!next.paused && isPaused) start();
                isPaused = next.paused;
            },
            destroy() { clearTimeout(timer); }
        };
    }
</script>

<!-- Top right, just below the header, so it never covers the header's buttons. -->
<section aria-label="Notifications" class="pointer-events-none fixed right-4 top-[calc(4.75rem+env(safe-area-inset-top))] z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
    {#each toasts.items as t (t.id)}
        <div
            role={t.tone === 'error' ? 'alert' : 'status'}
            aria-live={t.tone === 'error' ? 'assertive' : 'polite'}
            aria-atomic="true"
            class="pointer-events-auto overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg dark:border-stone-700 dark:bg-stone-900"
            onmouseenter={() => (paused = t.id)}
            onmouseleave={() => (paused = null)}
            onfocusin={() => (paused = t.id)}
            onfocusout={() => (paused = null)}
            use:lifetime={{ id: t.id, run: t.run, paused: paused === t.id }}
            in:fly={{ y: -8, duration: reduced.current ? 0 : 200 }}
            out:fly={{ y: -8, duration: reduced.current ? 0 : 200 }}
        >
            <div class="flex items-start gap-3 p-3.5">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full {TONE[t.tone]}" aria-hidden="true">
                    {#if t.tone === 'success'}
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d={ICON.success} /></svg>
                    {:else}
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d={ICON[t.tone]} /></svg>
                    {/if}
                </span>
                <div class="min-w-0 flex-1 pt-0.5">
                    <p class="m-0 text-sm font-semibold text-stone-900 dark:text-stone-100">{t.title}</p>
                    {#if t.body}<p class="m-0 mt-0.5 text-sm text-stone-600 dark:text-stone-400">{t.body}</p>{/if}
                </div>
                <button type="button" onclick={() => toasts.dismiss(t.id)} aria-label="Dismiss: {t.title}"
                        class="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
            </div>
            <div class="h-1 bg-stone-100 dark:bg-stone-800" aria-hidden="true">
                {#key t.run}
                    <div
                        class="toast-progress h-full {BAR[t.tone]}"
                        style="animation-duration: {TOAST_MS}ms; animation-play-state: {paused === t.id ? 'paused' : 'running'}"
                    ></div>
                {/key}
            </div>
        </div>
    {/each}
</section>

<style>
    .toast-progress {
        width: 0;
        animation-name: toast-fill;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
    }
    @keyframes toast-fill {
        from { width: 0; }
        to { width: 100%; }
    }
</style>
