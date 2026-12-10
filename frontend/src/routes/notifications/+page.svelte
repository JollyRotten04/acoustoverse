<script>
    import { chip, chipRow } from '#lib/chips.js';
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import DeliveryPreferences from '../components/Notifications/DeliveryPreferences.svelte';
    import { useNotificationInbox } from '#lib/notificationInbox.svelte.js';
    import { useNotificationPrefs } from '#lib/notificationPrefs.svelte.js';
    import { untrack } from 'svelte';
    import { afterNavigate, goto } from '$app/navigation';

    // Back returns to the page the user came from inside the app; otherwise home.
    let cameFromApp = $state(false);
    afterNavigate(({ from }) => { if (from?.url) cameFromApp = true; });
    function goBack() {
        if (cameFromApp) history.back();
        else goto('/dashboard');
    }

    // Hardcoded for now. Replace with real data (e.g. from +page.server.js) later.
    const filters = ['All', 'Network', 'Mentions & comments', 'Credits', 'Organizations', 'Opportunities'];
    let activeFilter = $state('All');

    const briefcase = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>';
    const warning = '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>';
    const music = '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>';
    const plus = '<path d="M12 6v12M6 12h12"/>';

    // text: array of [segment, bold?]
    // Local UI state. Every action below is a preview: in production each is an authenticated
    // request that the server checks belongs to the signed-in user before applying it.
    /** @type {any[]} */
    let sections = $state([
        {
            label: 'Today',
            items: [
                {
                    unread: true, avatar: { type: 'person', initials: 'AL', color: 'bg-purple-700', badge: { icon: music, color: 'bg-orange-600' } },
                    text: [['Ana Lima', 1], [' added you as '], ['Producer', 1], [' on “Harbour Strings (Live)”. Confirm your credit?']],
                    meta: '12 min ago · Credit confirmation',
                    id: 'n1', kind: 'credit', who: 'Ana Lima',
                    category: 'Credits',
                    actions: [{ label: 'Confirm credit', primary: true, do: 'confirm' }, { label: 'Not me', do: 'decline' }]
                },
                {
                    unread: true, avatar: { type: 'person', initials: 'DK', color: 'bg-teal-700', badge: { icon: plus, color: 'bg-teal-900' } },
                    text: [['Dae-jin Kim', 1], [' sent you a connection request.']],
                    meta: '1h ago · Network',
                    id: 'n2', kind: 'request', who: 'Dae-jin Kim',
                    category: 'Network',
                    actions: [{ label: 'Confirm', primary: true, do: 'confirm' }, { label: 'Delete', do: 'decline' }]
                },
                {
                    unread: false, avatar: { type: 'person', initials: 'JO', color: 'bg-blue-700' },
                    text: [['Jonah Okafor', 1], [' and 23 others reacted to your post about “Low Tide”.']],
                    meta: '3h ago · Reactions',
                    id: 'n3', kind: 'reaction',
                    category: 'Mentions & comments',
                    link: 'View post', href: '/dashboard'
                }
            ]
        },
        {
            label: 'Earlier',
            items: [
                {
                    unread: false, avatar: { type: 'org', initials: 'NA', color: 'bg-amber-800' },
                    text: [['Noodle Avalanche', 1], [' invited you to join the organization as '], ['Editor', 1], ['.']],
                    meta: 'Yesterday · Organizations',
                    id: 'n4', kind: 'invite', who: 'Noodle Avalanche',
                    category: 'Organizations',
                    actions: [{ label: 'Accept', primary: true, do: 'confirm' }, { label: 'Decline', do: 'decline' }],
                    link: 'View organization', href: '/organizations/noodle-avalanche'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: briefcase, color: 'bg-amber-400 text-stone-900' },
                    text: [['New opportunity matching '], ['Session guitarist · Remote', 1], [': “Session guitar — indie folk EP”.']],
                    meta: '2 days ago · Opportunities',
                    id: 'n5', kind: 'opportunity',
                    category: 'Opportunities',
                    link: 'View opportunity', href: '/opportunities'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: warning, color: 'bg-stone-200 text-amber-800 dark:bg-stone-700 dark:text-amber-400' },
                    text: [['Your '], ['SoundCloud', 1], [' connection needs to be re-authorized. Your portfolio is unaffected.']],
                    meta: '3 days ago · Integrations',
                    id: 'n6', kind: 'integration',
                    category: 'Integrations',
                    link: 'Reconnect in settings', href: '/settings?section=integrations'
                }
            ]
        }
    ]);

    // ---- Actions ----
    /** @type {{ text: string, snapshot: any } | null} */
    let undo = $state(null);
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let undoTimer;

    /** Keep a copy so the last change can be undone for a few seconds. @param {string} text */
    function remember(text) {
        undo = { text, snapshot: $state.snapshot(sections) };
        clearTimeout(undoTimer);
        undoTimer = setTimeout(() => (undo = null), 6000);
    }
    function undoLast() {
        if (!undo) return;
        sections = undo.snapshot;
        undo = null;
    }

    /** @param {any} n @param {string} what */
    function act(n, what) {
        const results = /** @type {Record<string, Record<string, { text: string, href?: string, link?: string }>>} */ ({
            credit: {
                confirm: { text: 'Credit confirmed. It now shows on your portfolio.', href: '/profile', link: 'View portfolio' },
                decline: { text: `You said this isn’t you. ${n.who} has been told.` }
            },
            request: {
                confirm: { text: `You’re now connected with ${n.who}.`, href: '/messages', link: 'Send a message' },
                decline: { text: 'Request deleted. They won’t be notified.' }
            },
            invite: {
                confirm: { text: `You joined ${n.who} as an Editor.`, href: '/organizations', link: 'My organizations' },
                decline: { text: 'Invitation declined.' }
            }
        });
        const r = results[n.kind]?.[what];
        if (!r) return;
        remember(r.text);
        n.result = r;
        n.actions = undefined;
        n.unread = false;
    }

    /** @param {string} id */
    function remove(id) {
        remember('Notification removed.');
        sections = sections.map((sec) => ({ ...sec, items: sec.items.filter((/** @type {any} */ x) => x.id !== id) }));
    }

    function markAllRead() {
        remember('All notifications marked as read.');
        for (const sec of sections) for (const n of sec.items) n.unread = false;
    }
    // ---- Delivery preferences ----
    // Each kind of notification follows one preference. Turning its in-app delivery off hides it
    // here (in production the server simply stops creating them). Account and security notices
    // (like a broken integration) have no preference and always show.
    const prefs = useNotificationPrefs();
    const PREF_FOR = /** @type {Record<string, string>} */ ({
        credit: 'credits', request: 'requests', reaction: 'reactions', invite: 'orgs', opportunity: 'opportunities'
    });
    /** @param {any} n */
    const allowed = (n) => {
        const id = PREF_FOR[n.kind];
        return !id || prefs.rows.find((r) => r.id === id)?.app !== false;
    };
    let showMuted = $state(false);
    /** @param {any} n */
    const visible = (n) => showMuted || allowed(n);
    let mutedCount = $derived(sections.reduce((t, sec) => t + sec.items.filter((/** @type {any} */ n) => !allowed(n)).length, 0));

    let unreadCount = $derived(sections.reduce((t, sec) => t + sec.items.filter((/** @type {any} */ n) => n.unread && allowed(n)).length, 0));

    // Shared with the header's notification dots. Items already read this visit start read.
    const inbox = useNotificationInbox();
    untrack(() => { for (const sec of sections) for (const n of sec.items) if (inbox.read.includes(n.id)) n.unread = false; });
    $effect(() => {
        const items = sections.flatMap((sec) => sec.items);
        const before = untrack(() => inbox.read);
        inbox.read = [...new Set([...before.filter((id) => !items.some((n) => n.id === id && n.unread)), ...items.filter((n) => !n.unread).map((n) => n.id)])];
        inbox.unread = unreadCount;
    });

    // Sections and counts for the chosen filter; empty sections are left out.
    let shownSections = $derived(
        sections
            .map((s) => ({ ...s, items: s.items.filter((/** @type {any} */ n) => visible(n) && (activeFilter === 'All' || n.category === activeFilter)) }))
            .filter((s) => s.items.length)
    );
    /** @param {string} f */
    const countFor = (f) => sections.reduce((sum, s) => sum + s.items.filter((/** @type {any} */ n) => visible(n) && (f === 'All' || n.category === f)).length, 0);

    // Delivery preferences are shared with Settings → Notifications (see DeliveryPreferences).

    const btnPrimary = 'rounded-lg bg-orange-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-orange-700 cursor-pointer';
    const btnOutline = 'rounded-lg border border-stone-300 bg-white px-4 py-1.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-white dark:hover:bg-stone-700 cursor-pointer';
    const linkCls = 'text-xs font-semibold text-orange-700 hover:underline dark:text-orange-400';
</script>


<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden text-stone-900 dark:bg-stone-900 dark:text-stone-100">

    <div class="shrink-0">
        <Header />
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto">
        <div class="grid items-start gap-6 p-4 px-4 lg:px-16 lg:gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">

            <!-- ============ Notifications list ============ -->
            <main class="min-w-0">
                <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div class="flex min-w-0 items-start gap-2">
                    <button type="button" onclick={goBack} aria-label="Back to the previous page" title="Back" class="-ml-2 mt-0.5 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-stone-600 hover:bg-stone-200/70 dark:text-stone-300 dark:hover:bg-stone-800">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                    </button>
                    <div class="min-w-0">
                        <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Notifications</h1>
                        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Requests, credits and activity from your network.</p>
                    </div>
                    </div>
                    <div class="flex shrink-0 items-center gap-2">
                    <a href="/settings?section=notifications" aria-label="Notification settings" title="Notification settings" class="grid h-9 w-9 place-items-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 lg:hidden dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4" /></svg>
                    </a>
                    <button type="button" onclick={markAllRead} disabled={!unreadCount} class="shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-stone-50 disabled:cursor-default disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700 cursor-pointer">Mark all as read</button>
                    </div>
                </div>

                <div class="mb-4 {chipRow}" role="group" aria-label="Filter notifications">
                    {#each filters as f}
                        <button type="button" aria-pressed={f === activeFilter} onclick={() => (activeFilter = f)}
                                class={chip(f === activeFilter)}>
                            {f} · {countFor(f)}
                        </button>
                    {/each}
                </div>

                <div role="status" aria-live="polite">
                    {#if undo}
                        <div class="mb-3 flex items-center justify-between gap-3 rounded-lg bg-stone-900 px-4 py-2.5 text-sm text-white dark:bg-stone-100 dark:text-stone-900">
                            <span>{undo.text}</span>
                            <button type="button" onclick={undoLast} class="shrink-0 cursor-pointer font-semibold text-orange-300 hover:underline dark:text-orange-700">Undo</button>
                        </div>
                    {/if}
                </div>

                {#if mutedCount}
                    <p class="m-0 mb-3 flex flex-wrap items-center gap-x-2 text-xs text-stone-500 dark:text-stone-400">
                        <span>{mutedCount} hidden because in-app delivery is off for {mutedCount === 1 ? 'its type' : 'their types'}.</span>
                        <button type="button" onclick={() => (showMuted = !showMuted)} aria-pressed={showMuted} class="cursor-pointer font-semibold text-orange-700 hover:underline dark:text-orange-400">{showMuted ? 'Hide them' : 'Show them'}</button>
                        <a href="/settings?section=notifications" class="font-semibold text-orange-700 hover:underline lg:hidden dark:text-orange-400">Change in settings</a>
                    </p>
                {/if}

                <div class="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                    {#each shownSections as s, si}
                        <h2 class="bg-stone-50 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-stone-600 dark:bg-stone-900/50 dark:text-stone-400
                                   {si > 0 ? 'border-y border-stone-200 dark:border-stone-700' : 'border-b border-stone-200 dark:border-stone-700'}">{s.label}</h2>

                        <ul>
                            {#each s.items as n, i (n.id)}
                                <li class="flex gap-4 px-5 py-4 lg:py-3 {n.unread && allowed(n) ? 'bg-orange-50 dark:bg-orange-950/20' : ''} {allowed(n) ? '' : 'opacity-60'}
                                           {i > 0 ? 'border-t border-stone-200 dark:border-stone-700' : ''}">

                                    <!-- Avatar -->
                                    <div class="relative h-[46px] w-[46px] shrink-0">
                                        {#if n.avatar.type === 'icon'}
                                            <div class="grid h-full w-full place-items-center rounded-xl {n.avatar.color}">
                                                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html n.avatar.icon}</svg>
                                            </div>
                                        {:else}
                                            <div class="grid h-full w-full place-items-center text-base font-bold text-white {n.avatar.type === 'org' ? 'rounded-xl' : 'rounded-full'} {n.avatar.color}">{n.avatar.initials}</div>
                                        {/if}
                                        {#if n.avatar.badge}
                                            <span class="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full text-white ring-2 {n.unread ? 'ring-orange-50 dark:ring-stone-800' : 'ring-white dark:ring-stone-800'} {n.avatar.badge.color}">
                                                <svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html n.avatar.badge.icon}</svg>
                                            </span>
                                        {/if}
                                    </div>

                                    <!-- Body -->
                                    <div class="min-w-0 flex-1">
                                        <p class="text-sm leading-snug">{#each n.text as [seg, bold]}{#if bold}<strong class="font-bold">{seg}</strong>{:else}{seg}{/if}{/each}</p>
                                        <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{n.meta}{#if !allowed(n)}<span class="ml-2 rounded-full bg-stone-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-600 dark:bg-stone-700 dark:text-stone-300">Off</span>{/if}</p>

                                        {#if n.actions}
                                            <div class="mt-2.5 flex flex-wrap gap-2">
                                                {#each n.actions as a}
                                                    <button type="button" onclick={() => act(n, a.do)} class={a.primary ? btnPrimary : btnOutline}>{a.label}</button>
                                                {/each}
                                            </div>
                                        {/if}
                                        {#if n.result}
                                            <p class="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-emerald-700 dark:text-emerald-400">
                                                <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                                                <span>{n.result.text}</span>
                                                {#if n.result.href}<a href={n.result.href} class={linkCls}>{n.result.link}</a>{/if}
                                            </p>
                                        {/if}
                                        {#if n.link && n.href}
                                            <a href={n.href} onclick={() => (n.unread = false)} class="{linkCls} mt-1.5 inline-block">{n.link}</a>
                                        {/if}
                                    </div>

                                    <div class="flex shrink-0 flex-col items-center gap-2">
                                        <button type="button" onclick={() => remove(n.id)} aria-label="Remove notification" title="Remove"
                                            class="-mr-2 -mt-1 grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200">
                                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                                        </button>
                                        {#if n.unread}
                                            <span class="h-2 w-2 rounded-full bg-orange-600" role="img" aria-label="Unread"></span>
                                        {/if}
                                    </div>
                                </li>
                            {/each}
                        </ul>
                    {:else}
                        <p class="px-5 py-8 text-center text-sm text-stone-500 dark:text-stone-400">No {activeFilter.toLowerCase()} notifications.</p>
                    {/each}
                </div>
            </main>

            <!-- ============ Delivery preferences ============ -->
            <!-- A side panel from lg; below lg the list stays on its own and the switches live in Settings. -->
            <div class="hidden lg:sticky lg:top-4 lg:block">
                <DeliveryPreferences />
            </div>
        </div>
    </div>
</div>