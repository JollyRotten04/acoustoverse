<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    let conversations = $state([
        {
            id: 'jonah', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', shape: 'rounded-full',
            subtitle: 'Composer · Connected · Active now', time: '10:42', unread: false,
            messages: [
                { from: 'them', text: 'Mix v3 sounds great. Can we push the strings a touch in the last chorus?' },
                { from: 'me', text: 'Yes — I’ll bring them up 1.5 dB and send v4 tonight.' },
                { from: 'them', text: 'Perfect. Stems are in the shared folder now.' },
                { from: 'them', file: 'LowTide_strings_stems.zip' }
            ],
            seen: 'Seen 10:44'
        },
        {
            id: 'velvet', name: 'The Velvet Static · group', initials: 'VS', color: 'bg-purple-700', shape: 'rounded-xl',
            subtitle: 'Group · 4 members', time: '09:15', unread: true,
            messages: [{ from: 'them', text: 'Rui: Setlist for Feb 7 attached' }]
        },
        {
            id: 'daejin', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', shape: 'rounded-full',
            subtitle: 'Mastering engineer · Connected', time: 'Mon', unread: false,
            messages: [{ from: 'me', text: 'Thanks — sending the premaster Friday' }]
        },
        {
            id: 'northlight', name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-800', shape: 'rounded-xl',
            subtitle: 'Organization · You are a member', time: 'Nov 28', unread: false,
            messages: [{ from: 'them', text: 'Lena: Room B confirmed for Jan 12–13' }]
        }
    ]);

    let tab = $state('inbox');
    let selectedId = $state('jonah');
    let draft = $state('');
    let query = $state('');
    let thread = $state();

    const selected = $derived(conversations.find((c) => c.id === selectedId));
    const visible = $derived(
        conversations.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
    );

    function preview(c) {
        const m = c.messages.at(-1);
        if (!m) return '';
        const body = m.file ?? m.text;
        return m.from === 'me' ? `You: ${body}` : body;
    }

    function select(c) {
        selectedId = c.id;
        c.unread = false;
    }

    function send(e) {
        e.preventDefault();
        const text = draft.trim();
        if (!text || !selected) return;
        selected.messages.push({ from: 'me', text });
        selected.seen = undefined;
        selected.time = 'Now';
        draft = '';
    }

    $effect(() => {
        selected?.messages.length;
        if (thread) thread.scrollTop = thread.scrollHeight;
    });

    const input = 'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#17161c] outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900';
</script>

<svelte:head><title>Messages · Acoustoverse</title></svelte:head>

<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden dark:bg-stone-900">

    <div class="shrink-0">
        <Header />
    </div>

    <div class="box-border flex min-h-0 flex-1 overflow-hidden p-4 sm:px-8 lg:px-16">

        <div class="grid h-full min-h-0 w-full grid-rows-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden rounded-2xl border border-stone-200 bg-white md:grid-cols-[340px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] dark:border-stone-700 dark:bg-stone-800">

            <!-- ============ Conversation list ============ -->
            <section class="flex min-h-0 flex-col border-b border-stone-200 md:border-b-0 md:border-r dark:border-stone-700" aria-label="Conversations">
                <div class="shrink-0 p-4 pb-3">
                    <div class="mb-3 flex items-center justify-between">
                        <h1 class="font-[Space_Grotesk,sans-serif] text-2xl font-bold tracking-tight">Messages</h1>
                        <button type="button" aria-label="New message" class="grid h-8 w-8 place-items-center rounded-lg text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-700">
                            <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                        </button>
                    </div>

                    <div class="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-[#ebe9e4] p-1 dark:bg-stone-900" role="tablist">
                        {#each [['inbox', 'Inbox'], ['requests', 'Requests · 2']] as [key, label]}
                            <button type="button" role="tab" aria-selected={tab === key} onclick={() => (tab = key)}
                                    class="rounded-lg py-2 text-sm font-semibold transition
                                           {tab === key ? 'bg-white text-[#17161c] shadow-sm dark:bg-stone-700 dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">
                                {label}
                            </button>
                        {/each}
                    </div>

                    <input type="search" bind:value={query} placeholder="Search messages" aria-label="Search messages" class={input} />
                </div>

                <ul class="min-h-0 flex-1 overflow-y-auto border-t border-stone-200 dark:border-stone-700">
                    {#if tab === 'inbox'}
                        {#each visible as c (c.id)}
                            <li class="border-b border-stone-100 dark:border-stone-700/60">
                                <button type="button" onclick={() => select(c)} aria-current={c.id === selectedId ? 'true' : undefined}
                                        class="flex w-full items-center gap-3 px-4 py-3 text-left transition
                                               {c.id === selectedId ? 'bg-orange-50 dark:bg-orange-950/30' : 'hover:bg-stone-50 dark:hover:bg-stone-700/40'}">
                                    <span class="grid h-11 w-11 shrink-0 place-items-center text-sm font-bold text-white {c.shape} {c.color}">{c.initials}</span>
                                    <span class="min-w-0 flex-1">
                                        <span class="flex items-center justify-between gap-2">
                                            <span class="truncate text-[15px] font-bold">{c.name}</span>
                                            <span class="flex shrink-0 items-center gap-2 text-[13px] text-stone-500 dark:text-stone-400">
                                                {c.time}
                                                {#if c.unread}<span class="h-2 w-2 rounded-full bg-orange-600" aria-label="Unread"></span>{/if}
                                            </span>
                                        </span>
                                        <span class="block truncate text-sm {c.unread ? 'font-semibold text-[#17161c] dark:text-white' : 'text-stone-500 dark:text-stone-400'}">{preview(c)}</span>
                                    </span>
                                </button>
                            </li>
                        {:else}
                            <li class="p-6 text-center text-sm text-stone-500 dark:text-stone-400">No conversations match “{query}”.</li>
                        {/each}
                    {:else}
                        <li class="p-6 text-center text-sm text-stone-500 dark:text-stone-400">You have 2 message requests from people you aren’t connected to yet.</li>
                    {/if}
                </ul>
            </section>

            <!-- ============ Conversation ============ -->
            {#if selected}
                <section class="flex min-h-0 min-w-0 flex-col bg-[#faf9f7] dark:bg-stone-900/40" aria-label="Conversation with {selected.name}">
                    <div class="flex shrink-0 items-center justify-between border-b border-stone-200 bg-white px-5 py-3 dark:border-stone-700 dark:bg-stone-800">
                        <div class="flex min-w-0 items-center gap-3">
                            <span class="grid h-10 w-10 shrink-0 place-items-center text-sm font-bold text-white {selected.shape} {selected.color}">{selected.initials}</span>
                            <div class="min-w-0">
                                <h2 class="truncate text-[15px] font-bold leading-tight">{selected.name}</h2>
                                <p class="truncate text-[13px] text-stone-500 dark:text-stone-400">{selected.subtitle}</p>
                            </div>
                        </div>
                        <button type="button" aria-label="Conversation details" class="shrink-0 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200">
                            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                        </button>
                    </div>

                    <div bind:this={thread} class="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-5 [&>*]:shrink-0">
                        <p class="text-center text-[13px] text-stone-500 dark:text-stone-400">Today</p>
                        {#each selected.messages as m}
                            <div class="flex {m.from === 'me' ? 'justify-end' : 'justify-start'}">
                                {#if m.file}
                                    <div class="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-800">
                                        <svg viewBox="0 0 24 24" class="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
                                        <div>
                                            <p class="text-sm font-semibold">{m.file}</p>
                                            <p class="text-xs text-stone-500 dark:text-stone-400">Attachment</p>
                                        </div>
                                    </div>
                                {:else}
                                    <p class="max-w-[75%] break-words rounded-2xl px-4 py-3 text-[15px]
                                              {m.from === 'me' ? 'bg-orange-600 text-white' : 'border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800'}">{m.text}</p>
                                {/if}
                            </div>
                        {/each}
                        {#if selected.seen}
                            <p class="text-right text-[13px] text-stone-500 dark:text-stone-400">{selected.seen}</p>
                        {/if}
                    </div>

                    <form onsubmit={send} class="flex shrink-0 items-center gap-3 border-t border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-800">
                        <button type="button" aria-label="Attach file" class="shrink-0 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200">
                            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21 11-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4L15.2 7" /></svg>
                        </button>
                        <input type="text" bind:value={draft} placeholder="Write a message…" aria-label="Message" class="{input} flex-1 rounded-xl" />
                        <button type="submit" disabled={!draft.trim()}
                                class="shrink-0 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">Send</button>
                    </form>
                </section>
            {/if}
        </div>
    </div>
</div>