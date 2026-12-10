<script>
    import Icon from '#lib/Icon.svelte';
    // Profile strength: a score out of 100 built from a checklist, a level, and feedback that
    // changes at each level threshold and points at the most valuable next step.
    // Only the owner sees this card. It's guidance, not a ranking shown to anyone else.

    /**
     * @typedef {{ id: string, label: string, points: number, earned: number, href?: string, action?: string }} Check
     */
    let {
        /** @type {Check[]} */
        checks = []
    } = $props();

    // Colour follows the level: red (low) → yellow (medium) → green (good) → orange accent (perfect).
    // The level name and % are always shown as text too, so colour is never the only signal.
    const LEVELS = [
        { min: 100, name: 'All-star', tone: 'text-orange-700 dark:text-orange-400', bar: 'bg-orange-600', badge: 'bg-orange-50 dark:bg-orange-950/50' },
        { min: 70, name: 'Advanced', tone: 'text-emerald-700 dark:text-emerald-400', bar: 'bg-emerald-600', badge: 'bg-emerald-50 dark:bg-emerald-950/50' },
        { min: 40, name: 'Intermediate', tone: 'text-amber-700 dark:text-amber-400', bar: 'bg-amber-400', badge: 'bg-amber-50 dark:bg-amber-950/50' },
        { min: 0, name: 'Getting started', tone: 'text-red-700 dark:text-red-400', bar: 'bg-red-600', badge: 'bg-red-50 dark:bg-red-950/50' }
    ];

    let total = $derived(checks.reduce((n, c) => n + c.points, 0) || 100);
    let score = $derived(Math.round((checks.reduce((n, c) => n + Math.min(c.earned, c.points), 0) / total) * 100));
    let level = $derived(LEVELS.find((l) => score >= l.min) ?? LEVELS[LEVELS.length - 1]);
    let nextLevel = $derived([...LEVELS].reverse().find((l) => l.min > score) ?? null);
    let missing = $derived(
        checks.filter((c) => c.earned < c.points).sort((a, b) => (b.points - b.earned) - (a.points - a.earned))
    );
    let doneCount = $derived(checks.length - missing.length);
    let top = $derived(missing[0] ?? null);
    let gain = $derived(top ? top.points - top.earned : 0);

    // Feedback text at each threshold.
    let feedback = $derived.by(() => {
        if (score >= 100) return 'Your profile is complete. Keep your portfolio and availability current so it stays that way.';
        const step = top ? `${top.action ?? top.label} (+${gain})` : '';
        const reaches = nextLevel && score + gain >= nextLevel.min ? ` to reach ${nextLevel.name}` : '';
        if (score >= 70) return `Almost there. ${step}${reaches}.`;
        if (score >= 40) return `People can find you — now help them trust your work. Next: ${step.charAt(0).toLowerCase()}${step.slice(1)}${reaches}.`;
        return `Start with the basics so people know what you do. Next: ${step.charAt(0).toLowerCase()}${step.slice(1)}${reaches}.`;
    });

    let showList = $state(false);
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900" aria-labelledby="strength-title">
    <div class="flex items-start justify-between gap-3">
        <div>
            <h2 id="strength-title" class="text-sm font-semibold text-stone-900 dark:text-stone-100">Profile strength</h2>
            <p class="m-0 mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold {level.tone} {level.badge}">{#if score >= 100}<Icon name="star" class="mr-1" />{/if}{level.name}</p>
        </div>
        <p class="m-0 text-right leading-none">
            <span class="text-2xl font-bold tabular-nums transition-colors {level.tone}">{score}</span><span class="text-sm font-semibold text-stone-500 dark:text-stone-400">%</span>
        </p>
    </div>

    <!-- Bar with level thresholds marked -->
    <div class="relative mt-3">
        <div
            role="progressbar"
            aria-label="Profile strength"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={score}
            aria-valuetext="{score}%, {level.name}"
            class="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
        >
            <div class="h-full rounded-full transition-[width,background-color] duration-500 {level.bar}" style="width: {score}%"></div>
        </div>
        {#each [40, 70] as t}
            <span class="absolute top-0 h-2 w-0.5 bg-white dark:bg-stone-900" style="left: {t}%" aria-hidden="true"></span>
        {/each}
        <div class="relative mt-1 h-3 text-[10px] text-stone-400 dark:text-stone-500" aria-hidden="true">
            <span class="absolute -translate-x-1/2" style="left: 40%">40</span>
            <span class="absolute -translate-x-1/2" style="left: 70%">70</span>
            <span class="absolute right-0">100</span>
        </div>
    </div>

    <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300" aria-live="polite">{feedback}</p>
    {#if top?.href}
        <a href={top.href} class="mt-1 inline-block text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">{top.action ?? top.label} →</a>
    {/if}

    <button type="button" onclick={() => (showList = !showList)} aria-expanded={showList} aria-controls="strength-list"
        class="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:bg-stone-800/60 dark:text-stone-300 dark:hover:bg-stone-800">
        <span>{doneCount} of {checks.length} steps done</span>
        <svg class="h-4 w-4 transition-transform {showList ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
    </button>

    {#if showList}
        <ul id="strength-list" class="m-0 mt-2 list-none space-y-1.5 p-0 text-sm">
            {#each checks as c (c.id)}
                {@const done = c.earned >= c.points}
                <li class="flex items-center gap-2">
                    <span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full {done ? `${level.bar} text-white` : 'border border-stone-300 dark:border-stone-600'}" aria-hidden="true">
                        {#if done}<svg class="h-2.5 w-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>{/if}
                    </span>
                    <span class="min-w-0 flex-1 {done ? 'text-stone-500 dark:text-stone-400' : 'text-stone-800 dark:text-stone-200'}">
                        {c.label}<span class="sr-only">{done ? ' — done' : ' — not done yet'}</span>
                    </span>
                    <span class="shrink-0 text-xs tabular-nums {done ? 'text-stone-400 dark:text-stone-500' : 'font-semibold text-stone-600 dark:text-stone-300'}">
                        {done ? '' : '+'}{c.points} pts
                    </span>
                </li>
            {/each}
        </ul>
    {/if}
</section>
