<script>
    import { chip, chipRow } from '#lib/chips.js';
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import DeliveryPreferences from '../components/Notifications/DeliveryPreferences.svelte';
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
    const sections = [
        {
            label: 'Today',
            items: [
                {
                    unread: true, avatar: { type: 'person', initials: 'AL', color: 'bg-purple-700', badge: { icon: music, color: 'bg-orange-600' } },
                    text: [['Ana Lima', 1], [' added you as '], ['Producer', 1], [' on “Harbour Strings (Live)”. Confirm your credit?']],
                    meta: '12 min ago · Credit confirmation',
                    category: 'Credits',
                    actions: [{ label: 'Confirm credit', primary: true }, { label: 'Not me' }]
                },
                {
                    unread: true, avatar: { type: 'person', initials: 'DK', color: 'bg-teal-700', badge: { icon: plus, color: 'bg-teal-900' } },
                    text: [['Dae-jin Kim', 1], [' sent you a connection request.']],
                    meta: '1h ago · Network',
                    category: 'Network',
                    actions: [{ label: 'Accept', primary: true }, { label: 'Ignore' }]
                },
                {
                    unread: false, avatar: { type: 'person', initials: 'JO', color: 'bg-blue-700' },
                    text: [['Jonah Okafor', 1], [' and 23 others reacted to your post about “Low Tide”.']],
                    meta: '3h ago · Reactions',
                    category: 'Mentions & comments'
                }
            ]
        },
        {
            label: 'Earlier',
            items: [
                {
                    unread: false, avatar: { type: 'org', initials: 'HR', color: 'bg-amber-800' },
                    text: [['Harbour Records', 1], [' invited you to join the organization as '], ['Editor', 1], ['.']],
                    meta: 'Yesterday · Organizations',
                    category: 'Organizations',
                    link: 'Review invitation'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: briefcase, color: 'bg-amber-400 text-stone-900' },
                    text: [['New opportunity matching '], ['Session guitarist · Remote', 1], [': “Session guitar — indie folk EP”.']],
                    meta: '2 days ago · Opportunities',
                    category: 'Opportunities'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: warning, color: 'bg-stone-200 text-amber-800 dark:bg-stone-700 dark:text-amber-400' },
                    text: [['Your '], ['SoundCloud', 1], [' connection needs to be re-authorized. Your portfolio is unaffected.']],
                    meta: '3 days ago · Integrations',
                    category: 'Integrations',
                    link: 'Reconnect'
                }
            ]
        }
    ];

    // Sections and counts for the chosen filter; empty sections are left out.
    let shownSections = $derived(
        sections
            .map((s) => ({ ...s, items: activeFilter === 'All' ? s.items : s.items.filter((n) => n.category === activeFilter) }))
            .filter((s) => s.items.length)
    );
    /** @param {string} f */
    const countFor = (f) => sections.reduce((sum, s) => sum + (f === 'All' ? s.items.length : s.items.filter((n) => n.category === f).length), 0);

    let prefs = $state([
        { label: 'Connection requests', value: 'In-app + email', on: true },
        { label: 'Credit confirmations', value: 'In-app + email', on: true },
        { label: 'Reactions', value: 'In-app', on: false },
        { label: 'Opportunity matches', value: 'Weekly digest', on: true }
    ]);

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
                    <button type="button" class="shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700 cursor-pointer">Mark all as read</button>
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

                <div class="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                    {#each shownSections as s, si}
                        <h2 class="bg-stone-50 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-stone-600 dark:bg-stone-900/50 dark:text-stone-400
                                   {si > 0 ? 'border-y border-stone-200 dark:border-stone-700' : 'border-b border-stone-200 dark:border-stone-700'}">{s.label}</h2>

                        <ul>
                            {#each s.items as n, i}
                                <li class="flex gap-4 px-5 py-4 {n.unread ? 'bg-orange-50 dark:bg-orange-950/20' : ''}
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
                                        <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{n.meta}</p>

                                        {#if n.actions}
                                            <div class="mt-2.5 flex flex-wrap gap-2">
                                                {#each n.actions as a}
                                                    <button type="button" class={a.primary ? btnPrimary : btnOutline}>{a.label}</button>
                                                {/each}
                                            </div>
                                        {/if}
                                        {#if n.link}
                                            <a href="#" class="{linkCls} mt-1 inline-block">{n.link}</a>
                                        {/if}
                                    </div>

                                    {#if n.unread}
                                        <span class="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" aria-label="Unread"></span>
                                    {/if}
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
                <DeliveryPreferences bind:prefs />
            </div>
        </div>
    </div>
</div>