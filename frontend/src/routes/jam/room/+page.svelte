<script>
    import Header from '../../components/Header.svelte';
    import MusicianOnly from '../../components/MusicianOnly.svelte';
    import { onDestroy } from 'svelte';
    import { goto } from '$app/navigation';
    import { lowTide } from '#lib/jam.js';
    import { audio, click } from '#lib/audio.js';

    // Jam room (preview). Live audio, latency and recording are simulated.
    // In production the server: admits only invited connections (never blocked users), checks
    // the host for host-only actions, records only after every player has agreed, and gives each
    // player their own track to keep or delete.

    const PARTS = ['Vocals', 'Lead guitar', 'Rhythm guitar', 'Bass', 'Drums', 'Piano', 'Violin', 'Synth pad'];
    const INPUTS = ['USB audio interface · input 1', 'USB audio interface · input 2', 'Built-in microphone', 'MIDI keyboard'];

    let players = $state([
        { id: 'jo', initials: 'JO', name: 'Jonah Okafor', part: 'Vocals', host: true, ready: true, ms: 12, color: 'bg-teal-700', online: true },
        { id: 'al', initials: 'AL', name: 'Ana Lima', part: 'Violin', host: false, ready: true, ms: 18, color: 'bg-purple-700', online: true },
        { id: 'km', initials: 'KM', name: 'Kofi Mensah', part: 'Drums', host: false, ready: true, ms: 24, color: 'bg-blue-700', online: true },
        { id: 'me', initials: 'MR', name: 'You', part: 'Rhythm guitar', host: false, ready: false, ms: 21, color: 'bg-orange-700', online: true, me: true }
    ]);
    let me = $derived(/** @type {(typeof players)[number]} */ (players.find((p) => p.me)));
    let readyCount = $derived(players.filter((p) => p.ready).length);
    let maxMs = $derived(Math.max(...players.map((p) => p.ms)));
    let relay = $derived(maxMs >= 30);

    let input = $state(INPUTS[0]);
    let monitor = $state(70);

    // Host controls. You're not the host here, so they're read-only for you; the server would
    // reject host actions from anyone else anyway.
    const iAmHost = false;
    let tempo = $state(84);
    let sharedClick = $state(true);
    let recordTake = $state(true);
    let consent = $state(false);

    // Take simulation
    let taking = $state(false);
    let takeBar = $state(-1);
    /** @type {{ n: number, at: string, bars: number, recorded: boolean }[]} */
    let takes = $state([]);
    /** @type {ReturnType<typeof setInterval> | undefined} */
    let timer;

    // The host starts the take once everyone is ready. In this preview, when you mark yourself
    // ready the host (simulated) starts it.
    function toggleReady() {
        me.ready = !me.ready;
        if (me.ready && readyCount === players.length) setTimeout(startTake, 800);
    }

    function startTake() {
        if (taking || readyCount < players.length) return;
        if (recordTake && !consent) consent = true; // simulated: all players agreed in the room
        taking = true;
        takeBar = -1;
        const barMs = (4 * 60 * 1000) / tempo;
        let beat = 0;
        audio();
        timer = setInterval(() => {
            const a = audio();
            if (sharedClick && a) click(a.currentTime + 0.01, beat % 4 === 0 ? 'accent' : 'beat', 0.35);
            if (beat % 4 === 0) takeBar += 1;
            beat += 1;
            if (takeBar >= lowTide.chords.length) endTake();
        }, barMs / 4);
    }
    function endTake() {
        clearInterval(timer);
        if (!taking) return;
        taking = false;
        takes = [{ n: takes.length + 1, at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), bars: Math.max(0, takeBar), recorded: recordTake }, ...takes];
        takeBar = -1;
        for (const p of players) if (!p.host) p.ready = false;
    }
    onDestroy(() => clearInterval(timer));

    // Chat (preview): plain text only, length-limited. The server must check membership and
    // rate-limit messages.
    let chat = $state([
        { initials: 'JO', name: 'Jonah Okafor', color: 'bg-teal-700', at: '7:02 pm', text: 'Welcome! Let’s run the verse and chorus at 84 first.' },
        { initials: 'AL', name: 'Ana Lima', color: 'bg-purple-700', at: '7:03 pm', text: 'Violin comes in at the chorus, bar 7.' },
        { initials: 'KM', name: 'Kofi Mensah', color: 'bg-blue-700', at: '7:03 pm', text: 'I’ll keep the hats light in the verse.' }
    ]);
    let draft = $state('');
    /** @param {SubmitEvent} e */
    function send(e) {
        e.preventDefault();
        const text = draft.trim().slice(0, 300);
        if (!text) return;
        chat = [...chat, { initials: 'MR', name: 'You', color: 'bg-orange-700', at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), text }];
        draft = '';
    }

    // Invites go to connections only.
    let invitable = $state([
        { id: 'lp', initials: 'LP', name: 'Lena Park', what: 'Keys · online', color: 'bg-amber-700', invited: false },
        { id: 'bf', initials: 'BF', name: 'Bruno Faria', what: 'Drums · away', color: 'bg-amber-800', invited: false }
    ]);

    let copied = $state('');
    async function copyInvite() {
        try {
            await navigator.clipboard.writeText(`${location.origin}/jam/room`);
            copied = 'Invite link copied. Only your connections can use it.';
        } catch {
            copied = 'Couldn’t copy. Copy the address from your browser instead.';
        }
    }
    let confirmLeave = $state(false);

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const field = 'h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100';
    const pill = (/** @type {boolean} */ on) => `inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold ${on ? 'border-orange-600 bg-orange-50 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300' : 'border-stone-300 bg-white text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200'}`;
</script>

<Header />

<MusicianOnly feature="Jam">
<main class="w-full p-4 px-4 lg:px-16">
    <a href="/jam" class="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400"><svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Jam</a>
    <div class="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
            <h1 class="m-0 flex flex-wrap items-center gap-2 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Sunday harbour jam <span class="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">Connections only</span></h1>
            <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Playing <a href="/jam/low-tide" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Low Tide</a> by Jonah Okafor · host Jonah Okafor · {tempo} BPM · D minor</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full px-2.5 py-1 text-xs font-semibold {relay ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'}">{relay ? 'Relay mode' : 'Live sync'} · max {maxMs} ms</span>
            <button type="button" onclick={copyInvite} class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700">Copy invite link</button>
            {#if confirmLeave}
                <span class="text-sm">Leave the room?</span>
                <button type="button" onclick={() => (confirmLeave = false)} class="h-9 cursor-pointer rounded-lg border border-stone-300 px-3 text-sm font-semibold dark:border-stone-600">Stay</button>
                <button type="button" onclick={() => { clearInterval(timer); goto('/jam'); }} class="h-9 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800">Leave</button>
            {:else}
                <button type="button" onclick={() => (confirmLeave = true)} class="h-9 cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-semibold text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">Leave room</button>
            {/if}
        </div>
    </div>
    {#if copied}<p role="status" class="m-0 mt-2 text-sm text-emerald-700 dark:text-emerald-400">{copied}</p>{/if}

    <div class="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div class="min-w-0 space-y-4">
            <!-- Stage -->
            <section class="rounded-xl bg-stone-900 p-5 text-center text-white" aria-live="polite">
                <p class="m-0 text-[11px] font-semibold uppercase tracking-widest text-white/60">{taking ? 'Take in progress' : 'Waiting to start'}</p>
                <p class="m-0 mt-2 text-2xl font-bold sm:text-3xl">{taking ? `Bar ${Math.max(1, takeBar + 1)} of ${lowTide.chords.length}` : `${readyCount} of ${players.length} players ready`}</p>
                <p class="m-0 mx-auto mt-2 max-w-lg text-sm text-white/70">{taking ? 'Everyone hears the same click. Follow the chord chart.' : 'When everyone is ready, the host starts a take. Everyone hears the same count-in and follows the chord chart below.'}</p>
                <ol class="m-0 mt-4 grid list-none grid-cols-8 gap-1 p-0 sm:grid-cols-16" aria-label="Chord chart">
                    {#each lowTide.chords as c, i}
                        <li class="rounded py-1 font-mono text-xs font-semibold {i === takeBar ? 'bg-orange-600 text-white' : 'bg-white/10 text-white/80'}">{c}</li>
                    {/each}
                </ol>
            </section>

            <!-- Players -->
            <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
                {#each players as p (p.id)}
                    <li class="{card} {p.me ? 'ring-2 ring-orange-300 dark:ring-orange-800' : ''}">
                        <div class="flex items-center gap-3">
                            <span class="relative shrink-0"><span class="grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white {p.color}" aria-hidden="true">{p.initials}</span>{#if p.online}<span class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-stone-900"></span>{/if}</span>
                            <span class="min-w-0"><span class="block truncate text-sm font-semibold">{p.name}</span><span class="block truncate text-xs text-stone-500 dark:text-stone-400">{p.host ? 'Host · ' : ''}{p.part}</span></span>
                        </div>
                        <!-- Input level (simulated) -->
                        <div class="mt-3 flex gap-0.5" aria-hidden="true">{#each Array(8) as _, i}<span class="h-1 flex-1 rounded-full {taking && p.ready && i < 3 + ((i + p.ms) % 4) ? 'bg-emerald-500' : 'bg-stone-200 dark:bg-stone-700'}"></span>{/each}</div>
                        <div class="mt-2 flex items-center justify-between">
                            <span class="rounded-full px-2 py-0.5 text-xs font-semibold {p.ready ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}">{p.ready ? 'Ready' : 'Not ready'}</span>
                            <span class="font-mono text-xs {p.ms >= 30 ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'}" title="Delay to the host">{p.ms} ms</span>
                        </div>
                    </li>
                {/each}
            </ul>

            <!-- Your setup -->
            <section class={card} aria-labelledby="setup-title">
                <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 id="setup-title" class="m-0 text-sm font-semibold">Your setup</h2>
                    <span class="text-xs text-stone-500 dark:text-stone-400">You · {me.part}</span>
                </div>
                <div class="mt-3 grid gap-3 sm:grid-cols-3">
                    <label class="text-xs font-medium text-stone-600 dark:text-stone-400">Your part
                        <select bind:value={me.part} disabled={taking} class="{field} mt-1">{#each PARTS as p}<option>{p}</option>{/each}</select>
                    </label>
                    <label class="text-xs font-medium text-stone-600 dark:text-stone-400">Input
                        <select bind:value={input} disabled={taking} class="{field} mt-1">{#each INPUTS as i}<option>{i}</option>{/each}</select>
                    </label>
                    <label class="text-xs font-medium text-stone-600 dark:text-stone-400">Monitor mix (others) · {monitor}%
                        <input type="range" min="0" max="100" bind:value={monitor} class="mt-3 block w-full accent-orange-600" />
                    </label>
                </div>
                <div class="mt-3 flex flex-wrap items-center gap-2">
                    <button type="button" onclick={toggleReady} disabled={taking} aria-pressed={me.ready} class="h-9 cursor-pointer rounded-lg px-4 text-sm font-semibold disabled:opacity-50 {me.ready ? 'border border-stone-300 bg-white hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800' : 'bg-orange-600 text-white hover:bg-orange-700'}">{me.ready ? 'Not ready yet' : 'I’m ready'}</button>
                    <a href="/jam/low-tide?part={me.part === 'Lead guitar' ? 'LG' : 'RG'}" class="inline-flex h-9 items-center rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700">Open my part’s score</a>
                    <span class="text-xs text-stone-500 dark:text-stone-400">Tip: wear headphones so the room doesn’t hear itself twice.</span>
                </div>
            </section>
        </div>

        <!-- Side -->
        <aside class="space-y-4">
            <section class={card} aria-labelledby="host-title">
                <div class="flex items-center justify-between">
                    <h2 id="host-title" class="m-0 text-sm font-semibold">Host controls</h2>
                    <span class="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">Host: Jonah</span>
                </div>
                <dl class="m-0 mt-3 space-y-2.5 text-sm">
                    <div class="flex items-center justify-between gap-3"><dt class="text-stone-500 dark:text-stone-400">Tempo</dt><dd class="m-0 flex items-center gap-2"><input type="range" min="60" max="160" bind:value={tempo} disabled={!iAmHost} aria-label="Tempo" class="w-24 accent-orange-600" /><span class="w-8 text-right font-mono">{tempo}</span></dd></div>
                    <div class="flex items-center justify-between"><dt class="text-stone-500 dark:text-stone-400">Shared click</dt><dd class="m-0"><span class={pill(sharedClick)}>{sharedClick ? 'On for everyone' : 'Off'}</span></dd></div>
                    <div class="flex items-center justify-between"><dt class="text-stone-500 dark:text-stone-400">Record this take</dt><dd class="m-0"><span class={pill(recordTake)}>{recordTake ? 'On' : 'Off'}</span></dd></div>
                </dl>
                {#if recordTake}
                    <label class="mt-3 flex items-start gap-2 text-xs text-stone-600 dark:text-stone-400">
                        <input type="checkbox" bind:checked={consent} disabled={taking} class="mt-0.5 h-4 w-4 shrink-0 accent-orange-600" />
                        <span>I agree to this take being recorded. Each player gets a copy and can delete their own track. Recording only starts once every player has agreed.</span>
                    </label>
                {/if}
                <button type="button" disabled class="mt-3 h-10 w-full rounded-lg bg-orange-600 text-sm font-semibold text-white opacity-50">Start take</button>
                <p class="m-0 mt-2 text-xs {me.ready ? 'text-stone-500 dark:text-stone-400' : 'text-amber-800 dark:text-amber-400'}">
                    {taking ? 'Take running.' : me.ready ? 'You’re ready. Only the host can start a take.' : 'Waiting for you to mark yourself ready.'}
                </p>
                {#if taking}<button type="button" onclick={endTake} class="mt-2 h-9 w-full cursor-pointer rounded-lg border border-stone-300 text-sm font-semibold dark:border-stone-600">Stop (simulated host)</button>{/if}
            </section>

            <section class={card} aria-labelledby="takes-title">
                <h2 id="takes-title" class="m-0 text-sm font-semibold">Takes</h2>
                {#if takes.length}
                    <ul class="m-0 mt-2 list-none space-y-2 p-0 text-sm">
                        {#each takes as t (t.n)}
                            <li class="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 dark:bg-stone-800/60">
                                <span><strong>Take {t.n}</strong> <span class="text-xs text-stone-500 dark:text-stone-400">· {t.at} · {t.bars} bars</span></span>
                                <span class="text-xs text-stone-500 dark:text-stone-400">{t.recorded ? 'Your track saved' : 'Not recorded'}</span>
                            </li>
                        {/each}
                    </ul>
                {:else}
                    <p class="m-0 mt-1 text-sm text-stone-500 dark:text-stone-400">No takes yet. Recorded takes appear here with each player’s track.</p>
                {/if}
            </section>

            <section class={card} aria-labelledby="chat-title">
                <h2 id="chat-title" class="m-0 text-sm font-semibold">Room chat</h2>
                <ul class="m-0 mt-3 max-h-56 list-none space-y-3 overflow-y-auto p-0">
                    {#each chat as m}
                        <li class="flex gap-2">
                            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white {m.color}" aria-hidden="true">{m.initials}</span>
                            <span class="min-w-0 text-sm"><strong>{m.name}</strong> <span class="text-xs text-stone-500 dark:text-stone-400">{m.at}</span><span class="block break-words text-stone-700 dark:text-stone-300">{m.text}</span></span>
                        </li>
                    {/each}
                </ul>
                <form onsubmit={send} class="mt-3 flex gap-2">
                    <input bind:value={draft} maxlength="300" placeholder="Message the room" aria-label="Message the room" class="{field} h-9" />
                    <button type="submit" disabled={!draft.trim()} class="h-9 cursor-pointer rounded-lg border border-stone-300 px-3 text-sm font-semibold disabled:opacity-50 dark:border-stone-600">Send</button>
                </form>
            </section>

            <section class={card} aria-labelledby="invite-title">
                <h2 id="invite-title" class="m-0 text-sm font-semibold">Invite connections</h2>
                <ul class="m-0 mt-3 list-none space-y-2 p-0">
                    {#each invitable as p (p.id)}
                        <li class="flex items-center gap-3">
                            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white {p.color}" aria-hidden="true">{p.initials}</span>
                            <span class="min-w-0 flex-1 text-sm"><strong>{p.name}</strong><span class="block text-xs text-stone-500 dark:text-stone-400">{p.what}</span></span>
                            <button type="button" onclick={() => (p.invited = true)} disabled={p.invited} class="h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold disabled:cursor-default {p.invited ? 'text-stone-500' : 'bg-orange-600 text-white hover:bg-orange-700'}">{p.invited ? 'Invited' : 'Invite'}</button>
                        </li>
                    {/each}
                </ul>
                <p class="m-0 mt-3 text-xs text-stone-500 dark:text-stone-400">Only your connections can be invited. People you’ve blocked, or who blocked you, can’t see or join this room.</p>
            </section>

            <section class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900/60 dark:bg-amber-950/30">
                <h2 class="m-0 text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">How live sync works (proposed)</h2>
                <p class="m-0 mt-2 text-stone-700 dark:text-stone-300">Playing in real time over the internet only feels tight when the delay between players is very low, roughly under 30 ms. When it’s higher, the room switches to <strong>relay mode</strong>: each player hears the others one bar later, which still lines up musically.</p>
                <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">Latency figures are simulated in this prototype. Thresholds need validation by engineering.</p>
            </section>
        </aside>
    </div>
</main>
</MusicianOnly>
