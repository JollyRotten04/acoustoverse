<script>
    import Icon from '#lib/Icon.svelte';
    import Header from '../components/Header.svelte';
    import MusicianOnly from '../components/MusicianOnly.svelte';
    import { level, skillPaths, syncopationLessons, drills, quests, leaderboard, badges, xpRules } from '#lib/jam.js';

    // Sample data. XP, streaks and the leaderboard come from the server (display only here).
    let openPath = $state('syncopation');
    let path = $derived(skillPaths.find((p) => p.id === openPath) ?? skillPaths[1]);
    let showLeaderboard = $state(true); // opt-in: only connections who opted in are listed

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const pct = (/** @type {number} */ d, /** @type {number} */ t) => Math.round((d / t) * 100);
</script>

<Header />

<MusicianOnly feature="Practice">
<main class="w-full p-4 px-4 lg:px-16 space-y-5">
    <div>
        <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Practice</h1>
        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Lessons, drills and tools to build your skills. Earn XP as you go.</p>
    </div>

    <!-- Banner -->
    <section class="rounded-2xl bg-stone-900 p-5 text-white sm:p-6" aria-labelledby="practice-title">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <p class="m-0 text-[11px] font-semibold uppercase tracking-wider text-orange-300">Your level</p>
                <h2 id="practice-title" class="m-0 mt-1 text-xl font-bold">Level {level.n} · {level.name}</h2>
                <div class="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="XP to next level" aria-valuemin="0" aria-valuemax={level.next} aria-valuenow={level.xp}><div class="h-full rounded-full bg-orange-500" style="width:{(level.xp / level.next) * 100}%"></div></div>
                <p class="m-0 mt-1.5 text-xs text-white/70">{level.xp.toLocaleString('en')} / {level.next.toLocaleString('en')} XP · {level.next - level.xp} to {level.nextName}</p>
            </div>
            <dl class="m-0 grid grid-cols-3 gap-3 text-center sm:gap-6">
                <div><dt class="text-[11px] uppercase tracking-wider text-white/60">Streak</dt><dd class="m-0 text-xl font-bold">{level.streak} days</dd><dd class="m-0 text-[11px] text-orange-300">×{level.multiplier} XP</dd></div>
                <div><dt class="text-[11px] uppercase tracking-wider text-white/60">Today</dt><dd class="m-0 text-xl font-bold">{level.goalMin}/{level.goalTarget} min</dd><dd class="m-0 text-[11px] text-white/60">daily goal</dd></div>
                <div><dt class="text-[11px] uppercase tracking-wider text-white/60">Lessons</dt><dd class="m-0 text-xl font-bold">{level.lessonsDone}</dd><dd class="m-0 text-[11px] text-white/60">completed</dd></div>
            </dl>
            <div class="flex flex-wrap gap-2">
                <a href="/practice/lesson" class="inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Resume lesson</a>
                <a href="/practice/gym" class="inline-flex h-10 items-center rounded-lg bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20">Open practice gym</a>
            </div>
        </div>
    </section>

    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div class="min-w-0 space-y-5">
            <!-- Skill paths -->
            <section aria-labelledby="paths-title">
                <h2 id="paths-title" class="m-0 mb-2 text-base font-bold">Skill paths</h2>
                <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
                    {#each skillPaths as p}
                        <li>
                            <button type="button" onclick={() => (openPath = p.id)} aria-pressed={openPath === p.id} class="{card} block w-full cursor-pointer text-left hover:border-orange-300 dark:hover:border-orange-800 {openPath === p.id ? '!border-orange-500 ring-1 ring-orange-300 dark:ring-orange-800' : ''}">
                                <span class="flex items-center gap-3">
                                    <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white {p.color}" aria-hidden="true"><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d={p.icon} /></svg></span>
                                    <span class="min-w-0 text-sm font-semibold">{p.name}</span>
                                </span>
                                <span class="mt-3 flex justify-between text-xs text-stone-500 dark:text-stone-400"><span>{p.done}/{p.total} lessons</span><span>{pct(p.done, p.total)}%</span></span>
                                <span class="mt-1 block h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"><span class="block h-full rounded-full bg-orange-600" style="width:{pct(p.done, p.total)}%"></span></span>
                            </button>
                        </li>
                    {/each}
                </ul>
            </section>

            <!-- Open path -->
            <section class={card} aria-labelledby="path-title">
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 id="path-title" class="m-0 text-base font-bold">{path.name}</h2>
                    <span class="text-xs text-stone-500 dark:text-stone-400">Each lesson: Theory → Practice → Assessment</span>
                </div>
                {#if path.id === 'syncopation'}
                    <ol class="m-0 mt-3 list-none space-y-2 p-0">
                        {#each syncopationLessons as l}
                            <li class="flex flex-wrap items-center gap-3 rounded-lg border p-3 {l.state === 'current' ? 'border-orange-300 bg-orange-50/60 dark:border-orange-800 dark:bg-orange-950/20' : 'border-stone-200 dark:border-stone-800'} {l.state === 'locked' ? 'opacity-60' : ''}">
                                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold {l.state === 'done' ? 'bg-emerald-600 text-white' : l.state === 'current' ? 'bg-orange-600 text-white' : 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400'}" aria-hidden="true">{#if l.state === 'done'}<Icon name="check" />{:else}{l.n}{/if}</span>
                                <span class="min-w-0 flex-1">
                                    <span class="block text-sm font-semibold">{l.title}</span>
                                    <span class="block text-xs text-stone-500 dark:text-stone-400">{l.sub}</span>
                                    {#if l.state === 'current'}
                                        <span class="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                            <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"><Icon name="check" class="mr-1" />Theory</span>
                                            <span class="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">Practice {l.runs}/3</span>
                                            <span class="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600 dark:bg-stone-800 dark:text-stone-300">Assessment locked</span>
                                        </span>
                                    {/if}
                                </span>
                                {#if l.state === 'done'}<span class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">+{l.earned} XP earned</span>
                                {:else if l.state === 'current'}<a href="/practice/lesson" class="inline-flex h-9 items-center rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white hover:bg-orange-700">Continue</a>
                                {:else}<span class="text-xs text-stone-500 dark:text-stone-400">Locked</span>{/if}
                            </li>
                        {/each}
                    </ol>
                {:else}
                    <p class="m-0 mt-3 text-sm text-stone-500 dark:text-stone-400">{path.done} of {path.total} lessons done. Lesson list: [TBC — curriculum in progress]. Syncopation & groove is the sample path.</p>
                {/if}
            </section>

            <!-- Drills -->
            <section aria-labelledby="drills-title">
                <h2 id="drills-title" class="m-0 mb-2 text-base font-bold">Quick drills <span class="text-xs font-normal text-stone-500 dark:text-stone-400">· 2–5 minutes · +15 XP each</span></h2>
                <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                    {#each drills as d}
                        <li><a href={d.href} class="{card} flex items-center justify-between gap-3 hover:border-orange-300 dark:hover:border-orange-800"><span><span class="block text-sm font-semibold">{d.title}</span><span class="block text-xs text-stone-500 dark:text-stone-400">{d.sub}</span></span><span class="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">+15 XP</span></a></li>
                    {/each}
                </ul>
            </section>
        </div>

        <aside class="space-y-4">
            <section class={card} aria-labelledby="quests-title">
                <h2 id="quests-title" class="m-0 text-sm font-semibold">Weekly quests <span class="text-xs font-normal text-stone-500 dark:text-stone-400">· reset Monday</span></h2>
                <ul class="m-0 mt-3 list-none space-y-3 p-0">
                    {#each quests as q}
                        <li>
                            <span class="flex justify-between gap-2 text-sm"><span>{q.title}</span><span class="shrink-0 text-xs font-semibold text-amber-800 dark:text-amber-300">+{q.xp} XP</span></span>
                            <span class="mt-1 flex items-center gap-2"><span class="block h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"><span class="block h-full rounded-full bg-orange-600" style="width:{pct(q.done, q.total)}%"></span></span><span class="text-xs text-stone-500 dark:text-stone-400">{q.done}/{q.total}</span></span>
                        </li>
                    {/each}
                </ul>
            </section>

            <section class={card} aria-labelledby="board-title">
                <div class="flex items-center justify-between">
                    <h2 id="board-title" class="m-0 text-sm font-semibold">Connections this week</h2>
                    <label class="flex cursor-pointer items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400"><input type="checkbox" bind:checked={showLeaderboard} class="h-3.5 w-3.5 accent-orange-600" /> Show me</label>
                </div>
                <ol class="m-0 mt-3 list-none space-y-2 p-0">
                    {#each leaderboard.filter((r) => showLeaderboard || !r.me) as r, i}
                        <li class="flex items-center gap-3 rounded-lg px-2 py-1.5 {r.me ? 'bg-orange-50 dark:bg-orange-950/30' : ''}">
                            <span class="w-4 text-xs font-semibold text-stone-500">{i + 1}</span>
                            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white {r.color}" aria-hidden="true">{r.initials}</span>
                            <span class="flex-1 text-sm {r.me ? 'font-semibold' : ''}">{r.name}</span>
                            <span class="font-mono text-xs">{r.xp.toLocaleString('en')} XP</span>
                        </li>
                    {/each}
                </ol>
                <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">Opt-in: only connections who choose to share their XP appear. Untick “Show me” to hide yourself.</p>
            </section>

            <section class={card} aria-labelledby="badges-title">
                <div class="flex items-center justify-between">
                    <h2 id="badges-title" class="m-0 text-sm font-semibold">Badges</h2>
                    <span class="text-xs text-stone-500 dark:text-stone-400">5 of 24</span>
                </div>
                <ul class="m-0 mt-3 grid list-none grid-cols-4 gap-2 p-0">
                    {#each badges as b}
                        <li class="flex flex-col items-center gap-1 text-center" title={b.earned ? b.name : `${b.name} (not earned yet)`}>
                            <span class="grid h-10 w-10 place-items-center rounded-full {b.earned ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-stone-100 text-stone-400 dark:bg-stone-800'}" aria-hidden="true"><Icon name="star" class="h-5 w-5" /></span>
                            <span class="text-[10px] leading-tight {b.earned ? '' : 'text-stone-400'}">{b.name}</span>
                        </li>
                    {/each}
                </ul>
            </section>

            <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30" aria-labelledby="xp-title">
                <h2 id="xp-title" class="m-0 text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">How XP works (proposed values)</h2>
                <dl class="m-0 mt-2 space-y-1 text-sm">
                    {#each xpRules as [k, v]}<div class="flex justify-between gap-2"><dt class="text-stone-700 dark:text-stone-300">{k}</dt><dd class="m-0 font-semibold">{v}</dd></div>{/each}
                </dl>
                <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">XP is calculated on the server from your results.</p>
            </section>
        </aside>
    </div>
</main>
</MusicianOnly>
