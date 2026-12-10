<script>
    import Icon from '#lib/Icon.svelte';
    import Header from '../../components/Header.svelte';
    import MusicianOnly from '../../components/MusicianOnly.svelte';
    import { onDestroy } from 'svelte';
    import { audio, click } from '#lib/audio.js';

    // Lesson preview. Answers and run scores must be checked on the server before any XP
    // is given; the browser only shows feedback.
    let step = $state(/** @type {'theory' | 'practice' | 'assessment'} */ ('theory'));
    let theoryDone = $state(false);
    let answer = $state('');
    let checked = $state(false);
    let correct = $derived(answer === 'Four');
    let runs = $state(/** @type {number[]} */ ([]));
    let passedRuns = $derived(runs.filter((r) => r >= 80).length);

    // 8 eighth-note cells; accents on the "&"s (cells 1, 3, 5, 7).
    const CELLS = ['1', '&', '2', '&', '3', '&', '4', '&'];
    let cell = $state(-1);
    let playing = $state(false);
    /** @type {ReturnType<typeof setInterval> | undefined} */
    let timer;
    function playExample() {
        if (playing) return stopExample();
        audio();
        playing = true;
        let i = 0;
        const eighth = 60 / 80 / 2;
        timer = setInterval(() => {
            const a = audio();
            cell = i % 8;
            if (a) click(a.currentTime + 0.01, cell % 2 === 1 ? 'accent' : 'sub', cell % 2 === 1 ? 0.7 : 0.4);
            i += 1;
            if (i >= 16) stopExample();
        }, eighth * 1000);
    }
    function stopExample() {
        clearInterval(timer);
        playing = false;
        cell = -1;
    }
    onDestroy(stopExample);

    // Practice: tap along with the accents (keyboard or button). Accuracy is simulated here.
    let tapping = $state(false);
    function simulateRun() {
        tapping = true;
        setTimeout(() => {
            runs = [...runs, 70 + Math.floor(Math.random() * 28)];
            tapping = false;
        }, 1200);
    }

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const stepCls = (/** @type {boolean} */ on, /** @type {boolean} */ done, /** @type {boolean} */ locked) =>
        `flex flex-1 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${on ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30' : 'border-stone-200 dark:border-stone-800'} ${locked ? 'opacity-60' : 'cursor-pointer'} ${done ? '' : ''}`;
</script>

<Header />

<MusicianOnly feature="Practice">
<main class="w-full p-4 px-4 lg:px-16 space-y-4 [&>*]:max-w-4xl">
    <a href="/practice" class="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Practice</a>
    <div>
        <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Syncopation 2: Off-beat eighths</h1>
        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Syncopation &amp; groove · Lesson 2 of 5</p>
    </div>

    <ol class="m-0 flex list-none flex-col gap-2 p-0 sm:flex-row" aria-label="Lesson steps">
        <li class="flex flex-1"><button type="button" onclick={() => (step = 'theory')} aria-current={step === 'theory' ? 'step' : undefined} class={stepCls(step === 'theory', theoryDone, false)}><span class="grid h-6 w-6 place-items-center rounded-full text-xs font-bold {theoryDone ? 'bg-emerald-600 text-white' : 'bg-orange-600 text-white'}">{#if theoryDone}<Icon name="check" />{:else}1{/if}</span>Theory</button></li>
        <li class="flex flex-1"><button type="button" disabled={!theoryDone} onclick={() => (step = 'practice')} aria-current={step === 'practice' ? 'step' : undefined} class={stepCls(step === 'practice', passedRuns >= 3, !theoryDone)}><span class="grid h-6 w-6 place-items-center rounded-full bg-stone-200 text-xs font-bold text-stone-700 dark:bg-stone-700 dark:text-stone-200">2</span>Practice <span class="text-xs text-stone-500">({passedRuns} of 3)</span></button></li>
        <li class="flex flex-1"><button type="button" disabled={passedRuns < 3} onclick={() => (step = 'assessment')} aria-current={step === 'assessment' ? 'step' : undefined} class={stepCls(step === 'assessment', false, passedRuns < 3)}><span class="grid h-6 w-6 place-items-center rounded-full bg-stone-200 text-xs font-bold text-stone-700 dark:bg-stone-700 dark:text-stone-200">3</span>Assessment {#if passedRuns < 3}<span class="text-xs text-stone-500">(locked)</span>{/if}</button></li>
    </ol>

    {#if step === 'theory'}
        <section class={card} aria-labelledby="theory-title">
            <h2 id="theory-title" class="m-0 text-base font-bold">Accents on the “&amp;”</h2>
            <p class="m-0 mt-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">Count a bar of 4/4 in eighth notes: <strong>1 &amp; 2 &amp; 3 &amp; 4 &amp;</strong>. The numbers are the on-beats, where your foot taps. The “&amp;”s fall exactly halfway between. Syncopation moves the emphasis onto those off-beats, while the pulse underneath stays steady. Keep your foot on the numbers and accent the “&amp;”s.</p>
            <ol class="m-0 mt-4 grid list-none grid-cols-8 gap-1 p-0" aria-label="One bar of eighth notes, accents on the off-beats">
                {#each CELLS as c, i}
                    <li class="grid h-14 place-items-center rounded-lg text-sm font-bold transition {i === cell ? 'scale-105 bg-orange-600 text-white' : i % 2 === 1 ? 'bg-orange-100 text-orange-900 dark:bg-orange-950/60 dark:text-orange-300' : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'}">
                        {c}{#if i % 2 === 1}<span class="sr-only"> (accent)</span>{/if}
                    </li>
                {/each}
            </ol>
            <button type="button" onclick={playExample} class="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-stone-300 px-3 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-800">{#if playing}Stop{:else}<Icon name="play" class="mr-1.5" />Play example{/if} <span class="font-normal text-stone-500">80 BPM</span></button>

            <fieldset class="m-0 mt-5 rounded-lg border border-stone-200 p-4 dark:border-stone-800">
                <legend class="px-1 text-sm font-semibold">Quick check: how many accented off-beats are in one bar?</legend>
                <div class="mt-2 flex flex-wrap gap-2">
                    {#each ['Two', 'Four', 'Eight'] as o}
                        <label class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm {answer === o ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30' : 'border-stone-300 dark:border-stone-600'}">
                            <input type="radio" name="check" value={o} bind:group={answer} onchange={() => (checked = false)} class="accent-orange-600" /> {o}
                        </label>
                    {/each}
                </div>
                {#if checked}
                    <p role="status" class="m-0 mt-2 text-sm {correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}">{correct ? 'Right: one “&” after each of the four beats.' : 'Not quite. Count the orange cells above.'}</p>
                {/if}
            </fieldset>
            <div class="mt-4 flex flex-wrap items-center gap-2">
                {#if !checked || !correct}
                    <button type="button" disabled={!answer} onclick={() => (checked = true)} class="h-10 cursor-pointer rounded-lg border border-stone-300 px-4 text-sm font-semibold disabled:opacity-50 dark:border-stone-600">Check answer</button>
                {:else}
                    <button type="button" onclick={() => { theoryDone = true; step = 'practice'; }} class="h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Finish theory · +10 XP</button>
                {/if}
            </div>
        </section>
    {:else if step === 'practice'}
        <section class={card} aria-labelledby="practice-title">
            <h2 id="practice-title" class="m-0 text-base font-bold">Tap the off-beats</h2>
            <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300">Play or tap along with the accents for 4 bars at 80 BPM. Pass 3 runs at 80% accuracy or better to unlock the assessment.</p>
            <p class="m-0 mt-2 rounded-lg bg-stone-50 p-2 text-xs text-stone-500 dark:bg-stone-800/60 dark:text-stone-400">Timing detection needs microphone or MIDI input: [TBC]. This preview simulates a score.</p>
            <button type="button" onclick={simulateRun} disabled={tapping || passedRuns >= 3} class="mt-3 h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50">{tapping ? 'Listening…' : 'Start a run'}</button>
            {#if runs.length}
                <ul class="m-0 mt-3 flex list-none flex-wrap gap-2 p-0" aria-label="Runs">
                    {#each runs as r, i}<li class="rounded-full px-2.5 py-1 text-xs font-semibold {r >= 80 ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-red-50 text-red-800 dark:bg-red-950/60 dark:text-red-300'}">Run {i + 1}: {r}%</li>{/each}
                </ul>
            {/if}
            {#if passedRuns >= 3}<button type="button" onclick={() => (step = 'assessment')} class="mt-3 h-10 cursor-pointer rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900">Go to assessment</button>{/if}
        </section>
    {:else}
        <section class={card} aria-labelledby="assess-title">
            <h2 id="assess-title" class="m-0 text-base font-bold">Assessment</h2>
            <p class="m-0 mt-2 text-sm text-stone-700 dark:text-stone-300">8 bars of mixed on- and off-beat accents at 92 BPM, sight-read. Pass at 85% for +100 XP (+50 first try).</p>
            <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">Assessment content: [TBC — curriculum in progress].</p>
        </section>
    {/if}
</main>
</MusicianOnly>
