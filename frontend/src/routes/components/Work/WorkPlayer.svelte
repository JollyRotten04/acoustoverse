<script>
    // Player UI only. Wire it to a real audio source / provider embed later;
    // until then the play button just toggles state and nothing is streamed.
    let {
        player = { source: 'Spotify', synced: '', position: 0, duration: 0 },
        playing = $bindable(false)
    } = $props();

    // Decorative waveform segments (relative heights in %)
    const bars = [30, 55, 75, 45, 65, 85, 60, 50, 70, 55, 80, 45, 65, 70, 35, 55, 75, 50, 60, 40];

    let progress = $derived(player.duration ? player.position / player.duration : 0);

    /** @param {number} seconds */
    const fmt = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
</script>

<section class="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Listen</h2>
        <p class="text-xs text-stone-500 dark:text-stone-400">
            Embedded from {player.source}{#if player.synced} · metadata synced {player.synced}{/if}
        </p>
    </div>

    <div class="mt-4 flex items-center gap-4 rounded-xl bg-stone-900 px-4 py-4 dark:bg-stone-950">
        <button
            type="button"
            onclick={() => (playing = !playing)}
            aria-label={playing ? 'Pause' : 'Play'}
            class="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-stone-900 hover:bg-stone-100"
        >
            {#if playing}
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
            {:else}
                <svg class="ml-0.5 h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
            {/if}
        </button>

        <div class="flex h-10 min-w-0 flex-1 items-center gap-1" aria-hidden="true">
            {#each bars as height, i}
                <span
                    class="flex-1 rounded-sm {i / bars.length < progress ? 'bg-orange-300' : 'bg-stone-600'}"
                    style="height: {height}%"
                ></span>
            {/each}
        </div>

        <span class="shrink-0 text-sm tabular-nums text-stone-200">{fmt(player.position)} / {fmt(player.duration)}</span>
    </div>

    <p class="mt-3 flex items-center gap-2 rounded-lg bg-stone-100 px-4 py-3 text-sm text-stone-600 dark:bg-stone-800 dark:text-stone-300">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" />
        </svg>
        If the external player is unavailable, credits and details on this page stay visible.
    </p>
</section>
