<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import { onMount, tick, untrack } from 'svelte';
    import { page } from '$app/state';
    import { useNotificationInbox } from '#lib/notificationInbox.svelte.js';

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    /** @type {any[]} */
    let conversations = $state([
        {
            id: 'jonah', slug: 'jonah-okafor', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', shape: 'rounded-full',
            subtitle: 'Composer · Connected · Active now', time: '10:42', unread: false,
            // Presence must come from the server, and only for people who share their active
            // status (and only to their connections); never inferred in the browser.
            active: true,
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
            id: 'daejin', slug: 'dae-jin-kim', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', shape: 'rounded-full',
            subtitle: 'Mastering engineer · Connected', time: 'Mon', unread: true,
            messages: [
                { from: 'me', text: 'Thanks — sending the premaster Friday' },
                { from: 'them', text: 'Sounds good. I’ll keep Monday free for it.' }
            ]
        },
        {
            id: 'northlight', name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-800', shape: 'rounded-xl',
            subtitle: 'Organization · You are a member', time: 'Nov 28', unread: true,
            messages: [{ from: 'them', text: 'Lena: Room B confirmed for Jan 12–13' }]
        }
    ]);

    // People you can message: your connections (sample). The API must check, on send, that the
    // sender may message this person (connected, or allowed message requests), rate-limit
    // sending, and store the message only for the two participants.
    const contacts = [
        { slug: 'jonah-okafor', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', subtitle: 'Composer · Connected · Active now', active: true },
        { slug: 'dae-jin-kim', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', subtitle: 'Mastering engineer · Connected', active: false },
        { slug: 'ana-lima', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', subtitle: 'Session violinist · Connected', active: false },
        { slug: 'bruno-faria', name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', subtitle: 'Drums · Connected', active: false },
        { slug: 'ines-costa', name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', subtitle: 'Producer · Connected', active: false },
        { slug: 'rui-santos', name: 'Rui Santos', initials: 'RS', color: 'bg-stone-700', subtitle: 'Drums · Connected', active: false },
        { slug: 'sam-brennan', name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', subtitle: 'Mixing engineer · Connected', active: false }
    ];
    const MAX_MESSAGE = 2000;

    // Message requests: people you aren't connected to who sent you a message (sample).
    // The server decides who lands here (your "Who can message you" setting), never tells the
    // sender you've read it until you accept, and applies accept / delete / block for the
    // signed-in user only. Message text is shown as plain text, so links in it aren't clickable.
    /** @type {any[]} */
    let requests = $state([
        {
            id: 'req-luisa', name: 'Luísa Ferreira', initials: 'LF', color: 'bg-orange-700', href: '/profile/luisa-ferreira',
            role: 'Recording engineer', location: 'Porto, Portugal', mutual: 6, time: 'Yesterday',
            messages: [
                { from: 'them', text: 'Hi Mara! I engineered the Harbour Lights sessions with Ana Lima. I’m booking a live-room week in March — would you be up for session guitar on a couple of tracks?' }
            ]
        },
        {
            id: 'req-marta', name: 'Marta Figueira', initials: 'MF', color: 'bg-pink-700', href: '/profile/marta-figueira',
            role: 'Photographer', location: 'Lisbon, Portugal', mutual: 2, time: 'Mon',
            messages: [
                { from: 'them', text: 'Hello! I photographed The Velvet Static at Musicbox last month. I’d love to shoot your next studio session for my portfolio — happy to share the photos with you for free.' }
            ]
        }
    ]);
    /** @type {string | null} */
    let selectedRequestId = $state(null);
    let selectedRequest = $derived(requests.find((r) => r.id === selectedRequestId) ?? null);
    let confirmingBlock = $state(false);
    let requestNote = $state('');

    /** @param {any} r */
    function openRequest(r) {
        composing = false;
        confirmingBlock = false;
        requestNote = '';
        selectedRequestId = r.id;
        mobilePane = 'chat';
    }

    /** @param {any} r @param {string} note */
    function dropRequest(r, note) {
        requests = requests.filter((x) => x.id !== r.id);
        selectedRequestId = null;
        confirmingBlock = false;
        requestNote = note;
        mobilePane = 'list';
    }

    /** @param {any} r */
    function acceptRequest(r) {
        conversations.unshift({
            id: r.id, name: r.name, initials: r.initials, color: r.color, shape: 'rounded-full',
            subtitle: `${r.role} · Not connected`, time: r.time, unread: false, messages: r.messages
        });
        requests = requests.filter((x) => x.id !== r.id);
        selectedRequestId = null;
        requestNote = '';
        tab = 'inbox';
        selectedId = r.id;
        mobilePane = 'chat';
    }

    let composing = $state(false);
    // Phones show one pane at a time: the conversation list, or the open conversation / new message.
    // From md up both panes are always visible, so this only affects small screens.
    /** @type {'list' | 'chat'} */
    let mobilePane = $state('list');
    let toQuery = $state('');
    /** @type {typeof contacts[number] | null} */
    let recipient = $state(null);
    let composeText = $state('');
    /** @type {HTMLInputElement | undefined} */
    let toInput = $state();
    /** @type {HTMLTextAreaElement | undefined} */
    let composeBox = $state();

    let matches = $derived(contacts.filter((c) => c.name.toLowerCase().includes(toQuery.trim().toLowerCase())).slice(0, 6));

    /** @param {typeof contacts[number] | null} [to] */
    async function startCompose(to = null) {
        composing = true;
        mobilePane = 'chat';
        recipient = to;
        toQuery = '';
        composeText = '';
        await tick();
        (to ? composeBox : toInput)?.focus();
    }

    /** @param {typeof contacts[number]} c */
    async function pickRecipient(c) {
        recipient = c;
        toQuery = '';
        await tick();
        composeBox?.focus();
    }

    /** @param {{ slug: string }} c */
    const conversationWith = (c) => conversations.find((x) => x.slug === c.slug);

    /** @param {Event} e */
    function sendNew(e) {
        e.preventDefault();
        const text = composeText.trim().slice(0, MAX_MESSAGE);
        if (!text || !recipient) return;
        let conv = conversationWith(recipient);
        if (!conv) {
            conversations.unshift({
                id: recipient.slug, slug: recipient.slug, name: recipient.name, initials: recipient.initials,
                color: recipient.color, shape: 'rounded-full', subtitle: recipient.subtitle, time: 'Now',
                unread: false, active: recipient.active, seen: undefined, messages: []
            });
            conv = conversations[0];
        }
        conv.messages.push({ from: 'me', text });
        conv.time = 'Now';
        conv.seen = undefined;
        selectedId = conv.id;
        tab = 'inbox';
        query = '';
        composing = false;
    }

    // "Message" on a profile links here as ?to=<profile>. Only people in your contacts are
    // accepted; anything else in the URL is ignored.
    onMount(() => {
        const to = page.url.searchParams.get('to');
        const c = to ? contacts.find((x) => x.slug === to) : null;
        if (!c) return;
        const existing = conversationWith(c);
        if (existing) select(existing);
        else startCompose(c);
    });

    let tab = $state('inbox');
    let selectedId = $state('jonah');

    // Unread conversations feed the header's Messages badge. Ones already opened this visit
    // stay read when you come back to the page.
    const inbox = useNotificationInbox();
    for (const c of conversations) if (inbox.readConversations.includes(c.id)) c.unread = false;
    $effect(() => {
        const opened = conversations.filter((c) => !c.unread).map((c) => c.id);
        inbox.readConversations = [...new Set([...untrack(() => inbox.readConversations), ...opened])];
        inbox.messages = conversations.filter((c) => c.unread).length;
    });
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
        composing = false;
        mobilePane = 'chat';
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

    const input = 'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900';
</script>


<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden dark:bg-stone-900">

    <div class="shrink-0">
        <Header />
    </div>

    <div class="box-border flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 px-4 lg:px-16">

        <div class="{mobilePane === 'chat' ? 'hidden md:flex' : 'flex'} shrink-0 flex-wrap items-center justify-between gap-3">
            <div>
                <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Messages</h1>
                <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Conversations with your connections, bands and organizations.</p>
            </div>
            <button type="button" onclick={() => startCompose()} aria-pressed={composing} class="h-10 cursor-pointer rounded-[10px] bg-orange-700 px-4 text-sm font-semibold text-white hover:brightness-110 dark:bg-orange-600">+ New message</button>
        </div>

        <div class="grid min-h-0 w-full grid-cols-1 overflow-hidden rounded-xl border border-stone-200 bg-white md:h-[calc(100dvh-16rem)] md:min-h-[26rem] md:grid-cols-[280px_minmax(0,1fr)] lg:h-[calc(100dvh-12rem)] lg:grid-cols-[340px_minmax(0,1fr)] dark:border-stone-800 dark:bg-stone-900 {mobilePane === 'chat' ? 'h-[calc(100dvh-11rem)] min-h-[22rem]' : ''}">

            <!-- ============ Conversation list ============ -->
            <section class="{mobilePane === 'chat' ? 'hidden md:flex' : 'flex'} min-h-0 flex-col md:border-r md:border-stone-200 dark:md:border-stone-700" aria-label="Conversations">
                <div class="shrink-0 p-4 pb-3">

                    <div class="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1 dark:bg-stone-900" role="tablist">
                        {#each [['inbox', 'Inbox'], ['requests', requests.length ? `Requests · ${requests.length}` : 'Requests']] as [key, label]}
                            <button type="button" role="tab" aria-selected={tab === key} onclick={() => (tab = key)}
                                    class="rounded-lg py-2 text-sm font-semibold transition cursor-pointer
                                           {tab === key ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'}">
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
                                        class="flex w-full items-center gap-3 border-l-[3px] py-3 pr-4 pl-[13px] text-left transition cursor-pointer
                                               {c.id === selectedId && !composing ? 'border-l-transparent hover:bg-stone-50 md:border-l-orange-700 md:bg-orange-50 dark:hover:bg-stone-700/40 dark:md:border-l-orange-600 dark:md:bg-orange-950' : 'border-l-transparent hover:bg-stone-50 dark:hover:bg-stone-700/40'}">
                                    <span class="relative shrink-0">
                                        <span class="grid h-11 w-11 place-items-center text-sm font-bold text-white {c.shape} {c.color}">{c.initials}</span>
                                        {#if c.active}<span class="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 {c.id === selectedId ? 'border-orange-50 dark:border-orange-950' : 'border-white dark:border-stone-800'} bg-emerald-500" title="Active now"></span><span class="sr-only">, active now</span>{/if}
                                    </span>
                                    <span class="min-w-0 flex-1">
                                        <span class="flex items-center justify-between gap-2">
                                            <span class="truncate text-sm font-bold">{c.name}</span>
                                            <span class="flex shrink-0 items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                                                {c.time}
                                                {#if c.unread}<span class="h-2 w-2 rounded-full bg-orange-600" aria-label="Unread"></span>{/if}
                                            </span>
                                        </span>
                                        <span class="block truncate text-sm {c.unread ? 'font-semibold text-stone-900 dark:text-white' : 'text-stone-500 dark:text-stone-400'}">{preview(c)}</span>
                                    </span>
                                </button>
                            </li>
                        {:else}
                            <li class="p-6 text-center text-sm text-stone-500 dark:text-stone-400">No conversations match “{query}”.</li>
                        {/each}
                    {:else}
                        <li class="border-b border-stone-100 bg-stone-50 px-4 py-2.5 text-xs text-stone-500 dark:border-stone-700/60 dark:bg-stone-900/40 dark:text-stone-400">
                            People you aren’t connected to. They won’t know you’ve read their message until you accept.
                            <a href="/settings?section=messaging#msg-requests" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Request settings</a>
                        </li>
                        {#if requestNote}
                            <li role="status" class="border-b border-stone-100 px-4 py-2.5 text-sm text-emerald-700 dark:border-stone-700/60 dark:text-emerald-400">{requestNote}</li>
                        {/if}
                        {#each requests.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase())) as r (r.id)}
                            <li class="border-b border-stone-100 dark:border-stone-700/60">
                                <button type="button" onclick={() => openRequest(r)} aria-current={r.id === selectedRequestId ? 'true' : undefined}
                                        class="flex w-full items-center gap-3 border-l-[3px] py-3 pr-4 pl-[13px] text-left transition cursor-pointer
                                               {r.id === selectedRequestId ? 'border-l-transparent hover:bg-stone-50 md:border-l-orange-700 md:bg-orange-50 dark:hover:bg-stone-700/40 dark:md:border-l-orange-600 dark:md:bg-orange-950' : 'border-l-transparent hover:bg-stone-50 dark:hover:bg-stone-700/40'}">
                                    <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white {r.color}">{r.initials}</span>
                                    <span class="min-w-0 flex-1">
                                        <span class="flex items-center justify-between gap-2">
                                            <span class="truncate text-sm font-bold">{r.name}</span>
                                            <span class="shrink-0 text-xs text-stone-500 dark:text-stone-400">{r.time}</span>
                                        </span>
                                        <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{r.role} · {r.mutual} mutual connection{r.mutual === 1 ? '' : 's'}</span>
                                        <span class="block truncate text-sm text-stone-700 dark:text-stone-300">{r.messages.at(-1)?.text}</span>
                                    </span>
                                </button>
                            </li>
                        {:else}
                            <li class="p-6 text-center text-sm text-stone-500 dark:text-stone-400">{query.trim() ? `No requests match “${query}”.` : 'No message requests.'}</li>
                        {/each}
                    {/if}
                </ul>
            </section>

            <!-- ============ Conversation ============ -->
            {#if composing}
                <section class="{mobilePane === 'list' ? 'hidden md:flex' : 'flex'} min-h-0 min-w-0 flex-col bg-stone-50 dark:bg-stone-900/40" aria-label="New message">
                    <div class="flex shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-4 py-3 sm:px-5 dark:border-stone-700 dark:bg-stone-800">
                        <button type="button" onclick={() => (mobilePane = 'list')} aria-label="Back to conversations" class="-ml-2 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-stone-600 hover:bg-stone-100 md:hidden dark:text-stone-300 dark:hover:bg-stone-700">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                        </button>
                        <h2 class="mr-auto text-sm font-bold">New message</h2>
                        <button type="button" onclick={() => (composing = false)} aria-label="Close new message" class="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700">
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                        </button>
                    </div>

                    <form onsubmit={sendNew} class="flex min-h-0 flex-1 flex-col">
                        <div class="shrink-0 border-b border-stone-200 bg-white px-5 py-3 dark:border-stone-700 dark:bg-stone-800">
                            <div class="flex items-center gap-2">
                                <label for="compose-to" class="text-sm font-semibold text-stone-500 dark:text-stone-400">To<span class="ml-0.5 font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span><span class="sr-only">(required)</span></label>
                                {#if recipient}
                                    <span class="flex items-center gap-1.5 rounded-full bg-orange-50 py-1 pr-1.5 pl-1 text-sm font-medium text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                                        <span class="grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold text-white {recipient.color}" aria-hidden="true">{recipient.initials}</span>
                                        {recipient.name}
                                        <button type="button" onclick={() => startCompose()} aria-label="Remove {recipient.name}" class="grid h-5 w-5 cursor-pointer place-items-center rounded-full hover:bg-orange-100 dark:hover:bg-orange-900">×</button>
                                    </span>
                                {:else}
                                    <input id="compose-to" bind:this={toInput} bind:value={toQuery} autocomplete="off" placeholder="Search your connections" class="min-w-0 flex-1 border-0 bg-transparent py-1 text-sm outline-none placeholder:text-stone-400" />
                                {/if}
                            </div>
                        </div>

                        {#if !recipient}
                            <ul class="min-h-0 flex-1 overflow-y-auto bg-white py-1 dark:bg-stone-800" aria-label="Connections">
                                {#each matches as c (c.slug)}
                                    <li>
                                        <button type="button" onclick={() => pickRecipient(c)} class="flex w-full cursor-pointer items-center gap-3 px-5 py-2.5 text-left hover:bg-stone-50 dark:hover:bg-stone-700/40">
                                            <span class="relative shrink-0">
                                                <span class="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white {c.color}">{c.initials}</span>
                                                {#if c.active}<span class="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-stone-800" title="Active now"></span><span class="sr-only">, active now</span>{/if}
                                            </span>
                                            <span class="min-w-0">
                                                <span class="block truncate text-sm font-semibold">{c.name}</span>
                                                <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{c.subtitle}</span>
                                            </span>
                                            {#if conversationWith(c)}<span class="ml-auto shrink-0 text-[11px] text-stone-500 dark:text-stone-400">Existing chat</span>{/if}
                                        </button>
                                    </li>
                                {:else}
                                    <li class="px-5 py-6 text-center text-sm text-stone-500 dark:text-stone-400">No connections match “{toQuery}”.</li>
                                {/each}
                            </ul>
                        {:else}
                            <div class="min-h-0 flex-1 px-5 py-5">
                                <p class="text-center text-xs text-stone-500 dark:text-stone-400">
                                    {conversationWith(recipient) ? `This will be added to your conversation with ${recipient.name}.` : `This starts a new conversation with ${recipient.name}.`}
                                </p>
                            </div>
                        {/if}

                        <div class="flex shrink-0 items-end gap-3 border-t border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-800">
                            <label for="compose-text" class="sr-only">Message</label>
                            <textarea
                                id="compose-text"
                                bind:this={composeBox}
                                bind:value={composeText}
                                rows="2"
                                maxlength={MAX_MESSAGE}
                                disabled={!recipient}
                                placeholder={recipient ? `Write a message to ${recipient.name}…` : 'Choose who to message first'}
                                onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey) sendNew(e); }}
                                class="{input} max-h-40 flex-1 resize-none rounded-xl disabled:cursor-not-allowed disabled:opacity-60"
                            ></textarea>
                            <button type="submit" disabled={!recipient || !composeText.trim()}
                                    class="shrink-0 cursor-pointer rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">Send</button>
                        </div>
                    </form>
                </section>
            {:else if tab === 'requests'}
                {#if selectedRequest}
                    {@const r = selectedRequest}
                    <section class="{mobilePane === 'list' ? 'hidden md:flex' : 'flex'} min-h-0 min-w-0 flex-col bg-stone-50 dark:bg-stone-900/40" aria-label="Message request from {r.name}">
                        <div class="flex shrink-0 items-center gap-2 border-b border-stone-200 bg-white px-4 py-3 sm:px-5 dark:border-stone-700 dark:bg-stone-800">
                            <button type="button" onclick={() => (mobilePane = 'list')} aria-label="Back to requests" class="-ml-2 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-stone-600 hover:bg-stone-100 md:hidden dark:text-stone-300 dark:hover:bg-stone-700">
                                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                            </button>
                            <h2 class="m-0 truncate text-sm font-bold">Message request</h2>
                        </div>

                        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
                            <!-- Who's asking -->
                            <div class="flex flex-col items-center rounded-xl border border-stone-200 bg-white p-5 text-center dark:border-stone-700 dark:bg-stone-800">
                                <span class="grid h-16 w-16 place-items-center rounded-full text-lg font-bold text-white {r.color}" aria-hidden="true">{r.initials}</span>
                                <p class="m-0 mt-2 text-base font-bold text-stone-900 dark:text-stone-100">{r.name}</p>
                                <p class="m-0 text-sm text-stone-600 dark:text-stone-300">{r.role}</p>
                                <p class="m-0 mt-1 flex flex-wrap justify-center gap-x-2 text-xs text-stone-500 dark:text-stone-400">
                                    <span>{r.location}</span><span aria-hidden="true">·</span><span>{r.mutual} mutual connection{r.mutual === 1 ? '' : 's'}</span><span aria-hidden="true">·</span><span>Not connected</span>
                                </p>
                                {#if r.href}
                                    <a href={r.href} class="mt-3 inline-flex h-8 items-center rounded-lg border border-stone-300 px-3 text-xs font-semibold text-stone-900 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-700">View profile</a>
                                {/if}
                            </div>

                            <p class="text-center text-xs text-stone-500 dark:text-stone-400">{r.time}</p>
                            {#each r.messages as m}
                                <div class="flex justify-start">
                                    <p class="max-w-[75%] break-words rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm dark:border-stone-700 dark:bg-stone-800">{m.text}</p>
                                </div>
                            {/each}
                        </div>

                        <div class="shrink-0 border-t border-stone-200 bg-white px-4 py-3 dark:border-stone-700 dark:bg-stone-800">
                            {#if confirmingBlock}
                                <p class="m-0 text-sm text-stone-700 dark:text-stone-200">Block {r.name}? They won’t be able to message you or see your profile. You can unblock them in Settings.</p>
                                <div class="mt-2 flex flex-wrap justify-end gap-2">
                                    <button type="button" onclick={() => (confirmingBlock = false)} class="h-9 cursor-pointer rounded-lg border border-stone-300 px-4 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-700">Cancel</button>
                                    <button type="button" onclick={() => dropRequest(r, `${r.name} is blocked.`)} class="h-9 cursor-pointer rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800">Block</button>
                                </div>
                            {:else}
                                <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Accept to reply. {r.name.split(' ')[0]} won’t know you’ve read this until you do.</p>
                                <div class="mt-2 flex flex-wrap gap-2">
                                    <button type="button" onclick={() => (confirmingBlock = true)} class="h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">Block</button>
                                    <button type="button" onclick={() => dropRequest(r, `Request from ${r.name} deleted. They won’t be told.`)} class="ml-auto h-9 cursor-pointer rounded-lg border border-stone-300 px-4 text-sm font-semibold hover:bg-stone-50 dark:border-stone-600 dark:hover:bg-stone-700">Delete</button>
                                    <button type="button" onclick={() => acceptRequest(r)} class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Accept</button>
                                </div>
                            {/if}
                        </div>
                    </section>
                {:else}
                    <section class="hidden min-h-0 min-w-0 flex-col items-center justify-center bg-stone-50 p-6 text-center md:flex dark:bg-stone-900/40" aria-label="Message requests">
                        <p class="m-0 text-sm font-semibold text-stone-700 dark:text-stone-200">{requests.length ? 'Choose a request to read it' : 'You’re all caught up'}</p>
                        <p class="m-0 mt-1 max-w-xs text-sm text-stone-500 dark:text-stone-400">Requests come from people you aren’t connected to. Accept one to start a conversation.</p>
                    </section>
                {/if}
            {:else if selected}
                <section class="{mobilePane === 'list' ? 'hidden md:flex' : 'flex'} min-h-0 min-w-0 flex-col bg-stone-50 dark:bg-stone-900/40" aria-label="Conversation with {selected.name}">
                    <div class="flex shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-4 py-3 sm:px-5 dark:border-stone-700 dark:bg-stone-800">
                        <button type="button" onclick={() => (mobilePane = 'list')} aria-label="Back to conversations" class="-ml-2 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-stone-600 hover:bg-stone-100 md:hidden dark:text-stone-300 dark:hover:bg-stone-700">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                        </button>
                        <div class="mr-auto flex min-w-0 items-center gap-3">
                            <span class="relative shrink-0">
                                <span class="grid h-10 w-10 place-items-center text-sm font-bold text-white {selected.shape} {selected.color}">{selected.initials}</span>
                                {#if selected.active}<span class="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-stone-800 bg-emerald-500" title="Active now"></span><span class="sr-only">, active now</span>{/if}
                            </span>
                            <div class="min-w-0">
                                <h2 class="truncate text-sm font-bold leading-tight">{selected.name}</h2>
                                <p class="truncate text-xs text-stone-500 dark:text-stone-400">{selected.subtitle}</p>
                            </div>
                        </div>
                        <button type="button" aria-label="Conversation details" class="shrink-0 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer">
                            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                        </button>
                    </div>

                    <div bind:this={thread} class="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 [&>*]:shrink-0">
                        <p class="text-center text-xs text-stone-500 dark:text-stone-400">Today</p>
                        {#each selected.messages as m}
                            <div class="flex {m.from === 'me' ? 'justify-end' : 'justify-start'}">
                                {#if m.file}
                                    <div class="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-900 cursor-pointer">
                                        <svg viewBox="0 0 24 24" class="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
                                        <div>
                                            <p class="text-sm font-semibold">{m.file}</p>
                                            <p class="text-xs text-stone-500 dark:text-stone-400">Attachment</p>
                                        </div>
                                    </div>
                                {:else}
                                    <p class="max-w-[75%] break-words rounded-xl px-4 py-3 text-sm
                                              {m.from === 'me' ? 'bg-orange-600 text-white' : 'border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800'}">{m.text}</p>
                                {/if}
                            </div>
                        {/each}
                        {#if selected.seen}
                            <p class="text-right text-xs text-stone-500 dark:text-stone-400">{selected.seen}</p>
                        {/if}
                    </div>

                    <form onsubmit={send} class="flex shrink-0 items-center gap-2 border-t border-stone-200 bg-white px-3 py-3 sm:gap-3 sm:px-4 dark:border-stone-700 dark:bg-stone-800">
                        <button type="button" aria-label="Attach file" class="shrink-0 text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer">
                            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21 11-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4L15.2 7" /></svg>
                        </button>
                        <input type="text" bind:value={draft} placeholder="Write a message…" aria-label="Message" class="{input} flex-1 rounded-xl" />
                        <button type="submit" disabled={!draft.trim()}
                                class="shrink-0 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer sm:px-5">Send</button>
                    </form>
                </section>
            {/if}
        </div>
    </div>
</div>