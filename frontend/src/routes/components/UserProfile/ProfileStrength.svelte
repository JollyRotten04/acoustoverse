<script>
    let {
        percent = 0,
        hint = ''
    } = $props();

    let value = $derived(Math.min(100, Math.max(0, Number(percent) || 0)));
</script>

<section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Profile strength</h2>
    <div
        role="progressbar"
        aria-label="Profile strength"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={value}
        class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
    >
        <div class="h-full rounded-full bg-emerald-700 transition-[width]" style="width: {value}%"></div>
    </div>
    {#if hint}
        <p class="mt-3 text-xs text-stone-500 dark:text-stone-400">{hint}</p>
    {/if}
</section>
