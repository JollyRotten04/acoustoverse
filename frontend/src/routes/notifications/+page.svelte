<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';

    // Hardcoded for now. Replace with real data (e.g. from +page.server.js) later.
    const filters = ['All', 'Network', 'Mentions & comments', 'Credits', 'Organizations', 'Opportunities'];
    const activeFilter = 'All';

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
                    actions: [{ label: 'Confirm credit', primary: true }, { label: 'Not me' }]
                },
                {
                    unread: true, avatar: { type: 'person', initials: 'DK', color: 'bg-teal-700', badge: { icon: plus, color: 'bg-teal-900' } },
                    text: [['Dae-jin Kim', 1], [' sent you a connection request.']],
                    meta: '1h ago · Network',
                    actions: [{ label: 'Accept', primary: true }, { label: 'Ignore' }]
                },
                {
                    unread: false, avatar: { type: 'person', initials: 'JO', color: 'bg-blue-700' },
                    text: [['Jonah Okafor', 1], [' and 23 others reacted to your post about “Low Tide”.']],
                    meta: '3h ago · Reactions'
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
                    link: 'Review invitation'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: briefcase, color: 'bg-amber-400 text-[#17161c]' },
                    text: [['New opportunity matching '], ['Session guitarist · Remote', 1], [': “Session guitar — indie folk EP”.']],
                    meta: '2 days ago · Opportunities'
                },
                {
                    unread: false, avatar: { type: 'icon', icon: warning, color: 'bg-stone-200 text-amber-800 dark:bg-stone-700 dark:text-amber-400' },
                    text: [['Your '], ['SoundCloud', 1], [' connection needs to be re-authorized. Your portfolio is unaffected.']],
                    meta: '3 days ago · Integrations',
                    link: 'Reconnect'
                }
            ]
        }
    ];

    let prefs = $state([
        { label: 'Connection requests', value: 'In-app + email', on: true },
        { label: 'Credit confirmations', value: 'In-app + email', on: true },
        { label: 'Reactions', value: 'In-app', on: false },
        { label: 'Opportunity matches', value: 'Weekly digest', on: true }
    ]);

    const btnPrimary = 'rounded-lg bg-orange-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-orange-700';
    const btnOutline = 'rounded-lg border border-stone-300 bg-white px-4 py-1.5 text-sm font-semibold text-[#17161c] transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-white dark:hover:bg-stone-700';
    const linkCls = 'text-[13px] font-semibold text-orange-700 hover:underline dark:text-orange-400';
</script>

<svelte:head><title>Notifications · Acoustoverse</title></svelte:head>

<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f6f4f0] font-[Inter,system-ui,sans-serif] text-[#17161c] dark:bg-stone-900 dark:text-stone-100">

    <div class="shrink-0">
        <Header />
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto grid max-w-5xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px]">

            <!-- ============ Notifications list ============ -->
            <main class="min-w-0">
                <div class="mb-4 flex items-center justify-between gap-3">
                    <h1 class="font-[Space_Grotesk,sans-serif] text-3xl font-bold tracking-tight">Notifications</h1>
                    <button type="button" class="shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700 cursor-pointer">Mark all as read</button>
                </div>

                <div class="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Notification filters">
                    {#each filters as f}
                        <button type="button" role="tab" aria-selected={f === activeFilter}
                                class="shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition cursor-pointer
                                       {f === activeFilter
                                           ? 'border-[#17161c] bg-[#17161c] text-white dark:border-white dark:bg-white dark:text-[#17161c]'
                                           : 'border-stone-300 bg-white text-[#17161c] hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700'}">
                            {f}
                        </button>
                    {/each}
                </div>

                <div class="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800">
                    {#each sections as s, si}
                        <h2 class="bg-[#faf9f7] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-stone-600 dark:bg-stone-900/50 dark:text-stone-400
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
                                        <p class="text-[15px] leading-snug">{#each n.text as [seg, bold]}{#if bold}<strong class="font-bold">{seg}</strong>{:else}{seg}{/if}{/each}</p>
                                        <p class="mt-0.5 text-[13px] text-stone-500 dark:text-stone-400">{n.meta}</p>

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
                    {/each}
                </div>
            </main>

            <!-- ============ Delivery preferences ============ -->
            <aside class="h-fit rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-800" aria-label="Delivery preferences">
                <h2 class="mb-4 font-[Space_Grotesk,sans-serif] text-base font-semibold">Delivery preferences</h2>

                <ul class="space-y-4">
                    {#each prefs as p}
                        <li class="flex items-center justify-between gap-3">
                            <span class="text-sm leading-snug">{p.label}</span>
                            <span class="flex shrink-0 items-center gap-2">
                                <span class="max-w-[64px] text-right text-xs leading-tight text-stone-500 dark:text-stone-400">{p.value}</span>
                                <button type="button" role="switch" aria-checked={p.on} aria-label="{p.label}: {p.value}"
                                        onclick={() => (p.on = !p.on)}
                                        class="relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600
                                               {p.on ? 'bg-orange-600' : 'bg-stone-300 dark:bg-stone-600'}">
                                    <span class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform {p.on ? 'translate-x-5' : ''}"></span>
                                </button>
                            </span>
                        </li>
                    {/each}
                </ul>

                <a href="/settings/notifications" class="{linkCls} mt-4 inline-block">All notification settings</a>
            </aside>
        </div>
    </div>
</div>