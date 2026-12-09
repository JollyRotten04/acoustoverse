<script>
    import '../layout.css';
    import { page } from '$app/state';
    import { tick } from 'svelte';

    // ADMIN CONSOLE — UI PREVIEW.
    // Access is gated on the server (./+layout.server.js). Every action below is a preview:
    // in production each one is a server request that re-checks the moderator's role,
    // requires the reason, applies the action and writes the audit entry server-side.
    // Moderators decide; nothing here acts automatically. Reported content and reasons are
    // shown as plain text (never {@html}).
    //
    // LAYOUT: the page is exactly one viewport tall (h-dvh) and never scrolls as a whole.
    // Only long lists (queue, audit log, detail on very short screens) scroll inside their own panel.

    const nav = [
        { group: 'Trust & safety', items: [
            { id: 'reports', label: 'Reports queue', icon: 'M4 21V4h11l-1 4h6v9h-9l-1-3H4' },
            { id: 'appeals', label: 'Appeals', icon: 'M3 10h12a5 5 0 010 10H9M3 10l4-4M3 10l4 4' },
            { id: 'copyright', label: 'Copyright complaints', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15 9.5a3.5 3.5 0 100 5' },
            { id: 'verification', label: 'Verification requests', icon: 'M12 3l2.5 2 3-.5.9 3 2.6 1.5-1.2 2.8 1.2 2.8-2.6 1.5-.9 3-3-.5L12 21l-2.5-2-3 .5-.9-3L3 15.1l1.2-2.8L3 9.5 5.6 8l.9-3 3 .5zM9 12l2 2 4-4' },
            { id: 'restrictions', label: 'Account restrictions', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM5.6 5.6l12.8 12.8' }
        ] },
        { group: 'Platform', items: [
            { id: 'integrations', label: 'Integration health', icon: 'M22 12h-4l-3 9L9 3l-3 9H2' },
            { id: 'analytics', label: 'Platform analytics', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
            { id: 'audit', label: 'Audit log', icon: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3' },
            { id: 'roles', label: 'Admin roles', icon: 'M16 11a4 4 0 10-8 0M4 21a8 8 0 0116 0M18 8l2 2 3-3' }
        ] }
    ];
    const allIds = nav.flatMap((g) => g.items.map((i) => i.id));
    let requested = $derived(page.url.searchParams.get('section'));
    let section = $derived(requested && allIds.includes(requested) ? requested : 'reports');
    let sectionLabel = $derived(nav.flatMap((g) => g.items).find((i) => i.id === section)?.label ?? '');

    const me = 'M. Reyes';

    // ---- Reports (sample data) ----
    /** @typedef {'High' | 'Medium' | 'Low'} Priority */
    /**
     * @typedef {{ id: string, priority: Priority, type: string, title: string, context: string,
     *   reason: string, reports: number, age: string, quote?: string, owner: string,
     *   breakdown: string, prior: string, assignee: string | null }} Report
     */
    /** @type {Report[]} */
    let reports = $state([
        { id: 'R-20481', priority: 'High', type: 'Opportunity', title: '“Paid session — send deposit to secure slot”', context: 'Published by user #a91f…', reason: 'Suspected fraud', reports: 7, age: '2h',
          quote: 'Top label session, guaranteed placement. Transfer a refundable deposit via the link to confirm.', owner: 'user #a91f… (account age 2 days)', breakdown: 'Suspected fraud (6), Spam (1)', prior: 'None', assignee: null },
        { id: 'R-20479', priority: 'Medium', type: 'Post', title: 'comment thread on “Low Tide”', context: 'Community: Session Players Guild', reason: 'Harassment', reports: 2, age: '5h',
          quote: 'Three replies in the thread directed at one member after they posted session rates.', owner: 'user #4c02… (account age 1 year)', breakdown: 'Harassment (2)', prior: '1 warning, 4 months ago', assignee: null },
        { id: 'R-20476', priority: 'Medium', type: 'Profile', title: 'impersonation claim', context: 'Claimed by verified org', reason: 'Impersonation', reports: 1, age: '1d',
          quote: 'Profile uses the organization’s name and logo and messages artists about auditions.', owner: 'user #77be… (account age 9 days)', breakdown: 'Impersonation (1)', prior: 'None', assignee: 'K. Ito' },
        { id: 'R-20474', priority: 'Low', type: 'Message request', title: 'bulk promotional', context: 'Sent to 40+ users', reason: 'Spam', reports: 12, age: '1d',
          quote: 'Same promotional message about paid playlist placement sent to 40+ members.', owner: 'user #c1d9… (account age 3 weeks)', breakdown: 'Spam (12)', prior: 'Rate-limited once', assignee: null },
        { id: 'R-20471', priority: 'Low', type: 'Creative work', title: 'credit dispute', context: 'Contributor role contested', reason: 'Incorrect attribution', reports: 1, age: '3d',
          quote: 'A contributor says they are credited as “Featured artist” but played session bass.', owner: 'user #0e5a… (account age 2 years)', breakdown: 'Incorrect attribution (1)', prior: 'None', assignee: null }
    ]);

    const types = ['All types', 'Opportunity', 'Post', 'Profile', 'Message request', 'Creative work'];
    let typeFilter = $state('All types');
    let priorityFilter = $state('All priorities');
    let assignFilter = $state('Unassigned');

    let shownReports = $derived(reports.filter((r) =>
        (typeFilter === 'All types' || r.type === typeFilter) &&
        (priorityFilter === 'All priorities' || r.priority === priorityFilter) &&
        (assignFilter === 'All' || (assignFilter === 'Unassigned' ? !r.assignee : r.assignee === me))
    ));

    /** @type {string | null} */
    let selectedId = $state('R-20481');
    let selected = $derived(reports.find((r) => r.id === selectedId) ?? null);
    /** Phones and tablets: the detail replaces the list until "Back". */
    let detailOpen = $state(false);
    /** @type {HTMLElement | undefined} */
    let detailEl = $state();

    /** @param {string} id */
    async function openReport(id) {
        selectedId = id;
        reason = '';
        confirmRestrict = false;
        detailOpen = true;
        await tick();
        detailEl?.focus();
    }

    const REASON_MIN = 10;
    const REASON_MAX = 500;
    let reason = $state('');
    let reasonOk = $derived(reason.trim().length >= REASON_MIN);
    let confirmRestrict = $state(false);
    let status = $state('');

    /** @type {{ who: string, text: string, quote: string, time: string }[]} */
    let audit = $state([
        { who: 'K. Ito', text: 'removed post #P-88213', quote: 'Harassment (policy 3.2)', time: '10:02 UTC' },
        { who: 'L. Adams', text: 'dismissed report #R-20470', quote: 'No violation', time: '09:41 UTC' },
        { who: 'K. Ito', text: 'restricted account #5f20…', quote: 'Repeated spam after warning (policy 4.1)', time: '08:15 UTC' },
        { who: 'L. Adams', text: 'approved verification for Northlight Studio', quote: 'Business documents matched', time: 'Yesterday' }
    ]);

    function utcNow() {
        const d = new Date();
        return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
    }

    /** @param {'dismiss' | 'remove' | 'restrict'} action */
    function decide(action) {
        if (!selected || !reasonOk) return;
        const why = reason.trim().slice(0, REASON_MAX);
        const verb = { dismiss: `dismissed report #${selected.id}`, remove: `removed ${selected.type.toLowerCase()} in report #${selected.id}`, restrict: `restricted the publisher in report #${selected.id}` }[action];
        audit = [{ who: `${me} (you)`, text: verb, quote: why, time: utcNow() }, ...audit];
        const done = selected.id;
        reports = reports.filter((r) => r.id !== done);
        status = `Report #${done}: ${action === 'dismiss' ? 'dismissed' : action === 'remove' ? 'content removed' : 'account restricted'}. The publisher is notified and can appeal.`;
        reason = '';
        confirmRestrict = false;
        detailOpen = false;
        selectedId = shownReports[0]?.id ?? null;
    }

    function assignToMe() {
        if (!selected) return;
        selected.assignee = me;
        status = `Report #${selected.id} assigned to you.`;
    }

    /** @param {Priority} p */
    const prioClass = (p) => ({
        High: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300',
        Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
        Low: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
    })[p];

    // ---- Other sections (sample data) ----
    const counts = /** @type {Record<string, number>} */ ({ appeals: 3, copyright: 2 });
    const providers = [
        { name: 'Spotify', ok: 99.8, failures: 4, latency: '320 ms', state: 'Healthy' },
        { name: 'YouTube', ok: 99.5, failures: 9, latency: '410 ms', state: 'Healthy' },
        { name: 'SoundCloud', ok: 92.1, failures: 141, latency: '1.8 s', state: 'Degraded' },
        { name: 'Google', ok: 99.9, failures: 1, latency: '210 ms', state: 'Healthy' }
    ];
    const roles = [
        { role: 'Super admin', who: 'L. Adams', can: 'Everything, including granting roles' },
        { role: 'Senior moderator', who: 'K. Ito', can: 'All moderation; can reverse actions from the audit log' },
        { role: 'Moderator', who: 'M. Reyes (you)', can: 'Reports, appeals and copyright queues' },
        { role: 'Verification reviewer', who: 'J. Okafor', can: 'Verification requests only' }
    ];
    /** @type {Record<string, { title: string, body: string }>} */
    const queues = {
        appeals: { title: '3 appeals waiting', body: 'People whose content or account was actioned can ask for a second look. A different moderator from the original decision reviews each appeal.' },
        copyright: { title: '2 complaints waiting', body: 'Formal copyright notices about works, posts or media. Each needs the claimant’s details checked before anything is removed.' },
        verification: { title: 'No requests waiting', body: 'Organizations and professionals asking for a verified badge. Approvals need matching documents and are logged.' },
        restrictions: { title: '6 active restrictions', body: 'Accounts that are limited, suspended or rate-limited, with their end dates. Lifting one requires a reason.' },
        analytics: { title: 'Sample layout — no real data', body: 'Sign-ups, active members, reports per day and response times. Aggregated only; no individual-level tracking.' }
    };

    const panel = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const select = 'h-8 min-w-0 cursor-pointer rounded-lg border border-stone-300 bg-white px-2 text-sm text-stone-900 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const btn = 'h-8 cursor-pointer whitespace-nowrap rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
    const th = 'sticky top-0 bg-stone-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-stone-500 dark:bg-stone-800 dark:text-stone-400';
    const h1 = 'm-0 text-xl font-bold text-stone-900 dark:text-stone-100';
    const sub = 'm-0 mt-0.5 text-sm text-stone-600 dark:text-stone-400';
</script>

<svelte:head><meta name="robots" content="noindex, nofollow" /></svelte:head>

<!-- Root is exactly one viewport tall; nothing here scrolls as a whole. -->
<div class="flex h-dvh flex-col overflow-hidden bg-stone-100 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] dark:bg-stone-950">
    <!-- Sidebar (lg) / top bar + section row (smaller screens) -->
    <aside class="z-30 shrink-0 bg-stone-950 text-stone-300 lg:h-full lg:overflow-y-auto">
        <div class="flex items-center justify-between gap-3 px-4 py-2.5 lg:px-4 lg:py-4">
            <a href="/admin" class="flex items-center gap-2.5 text-white">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600" aria-hidden="true">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 12h.01M12 8a6 6 0 010 8M15 5a10 10 0 010 14" /></svg>
                </span>
                <span class="text-base font-bold">Admin</span>
            </a>
            <a href="/dashboard" class="text-sm font-semibold text-stone-400 hover:text-white">Exit to app</a>
        </div>

        <nav aria-label="Admin sections" class="pb-2 lg:px-2.5 lg:pb-4">
            {#each nav as g}
                <p class="m-0 hidden px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 lg:block">{g.group}</p>
                <ul class="m-0 hidden list-none flex-col gap-0.5 p-0 lg:flex">
                    {#each g.items as item}
                        {@const n = item.id === 'reports' ? reports.length : counts[item.id]}
                        <li>
                            <a href="/admin?section={item.id}" aria-current={section === item.id ? 'page' : undefined}
                               class="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm {section === item.id ? 'bg-orange-600 font-semibold text-white' : 'hover:bg-stone-800 hover:text-white'}">
                                <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
                                <span class="flex-1">{item.label}</span>
                                {#if n}<span class="text-xs tabular-nums {section === item.id ? 'text-orange-100' : 'text-stone-500'}">{n}</span>{/if}
                            </a>
                        </li>
                    {/each}
                </ul>
            {/each}

            <!-- Below lg: one swipeable row of sections -->
            <ul class="m-0 flex list-none gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
                {#each nav.flatMap((g) => g.items) as item}
                    {@const n = item.id === 'reports' ? reports.length : counts[item.id]}
                    <li class="shrink-0">
                        <a href="/admin?section={item.id}" aria-current={section === item.id ? 'page' : undefined}
                           class="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium {section === item.id ? 'bg-orange-600 text-white' : 'bg-stone-800 text-stone-300'}">
                            {item.label}{#if n}<span class="tabular-nums opacity-75">{n}</span>{/if}
                        </a>
                    </li>
                {/each}
            </ul>
        </nav>
    </aside>

    <main class="flex min-h-0 min-w-0 flex-col overflow-hidden p-3 sm:p-4 lg:p-5">
        {#if section === 'reports'}
            <div class="flex shrink-0 flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
                <div class="min-w-0">
                    <h1 class={h1}>Reports queue</h1>
                    <!-- Doubles as the live status line, so it never adds extra height -->
                    <p role="status" aria-live="polite" class="{sub} truncate {status ? 'font-medium !text-emerald-700 dark:!text-emerald-400' : ''}">{status || 'Every action requires a reason and is written to the audit log.'}</p>
                </div>
                <div class="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 sm:flex">
                    <select class={select} bind:value={typeFilter} aria-label="Filter by type">{#each types as t}<option>{t}</option>{/each}</select>
                    <select class={select} bind:value={priorityFilter} aria-label="Filter by priority">{#each ['All priorities', 'High', 'Medium', 'Low'] as p}<option>{p}</option>{/each}</select>
                    <select class={select} bind:value={assignFilter} aria-label="Filter by assignment">{#each ['Unassigned', 'Assigned to me', 'All'] as a}<option>{a}</option>{/each}</select>
                </div>
            </div>

            <!-- Queue + detail fill all remaining height; each scrolls inside itself if it must -->
            <div class="mt-3 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
                <!-- Queue -->
                <section class="{panel} min-h-0 overflow-y-auto {detailOpen ? 'hidden lg:block' : ''}" aria-label="Reports">
                    {#if shownReports.length}
                        <!-- md+: table -->
                        <table class="hidden w-full border-collapse text-sm md:table">
                            <thead>
                                <tr><th scope="col" class={th}>Priority</th><th scope="col" class={th}>Reported item</th><th scope="col" class="{th} hidden xl:table-cell">Reason</th><th scope="col" class="{th} text-right">Reports</th><th scope="col" class="{th} text-right">Age</th></tr>
                            </thead>
                            <tbody>
                                {#each shownReports as r (r.id)}
                                    <tr class="cursor-pointer border-t border-stone-200 hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-800/60 {selectedId === r.id ? 'bg-orange-50/70 dark:bg-orange-950/20' : ''}" onclick={() => openReport(r.id)}>
                                        <td class="px-3 py-2 align-top"><span class="rounded-md px-2 py-0.5 text-xs font-semibold {prioClass(r.priority)}">{r.priority}</span></td>
                                        <td class="px-3 py-2 align-top">
                                            <button type="button" class="cursor-pointer text-left" aria-label="Open report {r.id}: {r.type} {r.title}" aria-pressed={selectedId === r.id} onclick={(e) => { e.stopPropagation(); openReport(r.id); }}>
                                                <span class="font-semibold text-stone-900 dark:text-stone-100">{r.type}</span> <span class="text-stone-700 dark:text-stone-300">· {r.title}</span>
                                            </button>
                                            <p class="m-0 text-xs text-stone-500 dark:text-stone-400">{r.context}<span class="xl:hidden"> · {r.reason}</span></p>
                                        </td>
                                        <td class="hidden px-3 py-2 align-top text-stone-700 xl:table-cell dark:text-stone-300">{r.reason}</td>
                                        <td class="px-3 py-2 text-right align-top tabular-nums">{r.reports}</td>
                                        <td class="px-3 py-2 text-right align-top text-stone-500 dark:text-stone-400">{r.age}</td>
                                    </tr>
                                {/each}
                            </tbody>
                        </table>
                        <!-- Phones: cards -->
                        <ul class="m-0 list-none divide-y divide-stone-200 p-0 md:hidden dark:divide-stone-800">
                            {#each shownReports as r (r.id)}
                                <li>
                                    <button type="button" onclick={() => openReport(r.id)} class="flex w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left hover:bg-stone-50 dark:hover:bg-stone-800/60">
                                        <span class="mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold {prioClass(r.priority)}">{r.priority}</span>
                                        <span class="min-w-0 flex-1">
                                            <span class="block text-sm"><span class="font-semibold text-stone-900 dark:text-stone-100">{r.type}</span> <span class="text-stone-700 dark:text-stone-300">· {r.title}</span></span>
                                            <span class="mt-0.5 block text-xs text-stone-500 dark:text-stone-400">{r.reason} · {r.reports} {r.reports === 1 ? 'report' : 'reports'} · {r.age}</span>
                                        </span>
                                        <svg class="mt-1 h-4 w-4 shrink-0 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                                    </button>
                                </li>
                            {/each}
                        </ul>
                    {:else}
                        <p class="m-0 px-4 py-10 text-center text-sm text-stone-500 dark:text-stone-400">Nothing matches these filters.</p>
                    {/if}
                </section>

                <!-- Detail (compact so it normally fits without scrolling) -->
                <section bind:this={detailEl} tabindex="-1" aria-label="Report detail" class="{panel} min-h-0 overflow-y-auto p-3 outline-none sm:p-4 {detailOpen ? '' : 'hidden lg:block'}">
                    <button type="button" onclick={() => (detailOpen = false)} class="mb-2 inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-orange-700 lg:hidden dark:text-orange-400">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                        Queue
                    </button>
                    {#if selected}
                        <div class="flex items-center justify-between gap-2">
                            <h2 class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Report #{selected.id}</h2>
                            <span class="rounded-md px-2 py-0.5 text-xs font-semibold {prioClass(selected.priority)}">{selected.priority}</span>
                        </div>
                        <div class="mt-2 rounded-lg bg-stone-100 p-2.5 dark:bg-stone-800">
                            <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Reported content ({selected.type.toLowerCase()})</p>
                            <p class="m-0 mt-0.5 text-sm font-semibold text-stone-900 dark:text-stone-100">{selected.title}</p>
                            {#if selected.quote}<p class="m-0 mt-0.5 text-sm text-stone-700 dark:text-stone-300">“{selected.quote}”</p>{/if}
                        </div>
                        <dl class="m-0 mt-2 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
                            <dt class="text-stone-500 dark:text-stone-400">Publisher</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{selected.owner}</dd>
                            <dt class="text-stone-500 dark:text-stone-400">Reports</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{selected.reports} · {selected.breakdown}</dd>
                            <dt class="text-stone-500 dark:text-stone-400">Prior actions</dt><dd class="m-0 text-stone-900 dark:text-stone-100">{selected.prior}</dd>
                            <dt class="self-center text-stone-500 dark:text-stone-400">Assigned</dt>
                            <dd class="m-0">{#if selected.assignee}<span class="text-stone-900 dark:text-stone-100">{selected.assignee === me ? 'You' : selected.assignee}</span>{:else}<button type="button" class={btn} onclick={assignToMe}>Assign to me</button>{/if}</dd>
                        </dl>

                        <label for="decision-reason" class="mt-3 block text-sm font-semibold text-stone-900 dark:text-stone-100">Decision reason <span class="font-normal text-stone-500">(required)</span></label>
                        <textarea id="decision-reason" bind:value={reason} maxlength={REASON_MAX} rows="2" aria-describedby="reason-help"
                            placeholder="Explain the action and the policy it relates to"
                            class="mt-1 w-full resize-none rounded-lg border border-stone-300 bg-white p-2 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100"></textarea>
                        <p id="reason-help" class="m-0 text-xs text-stone-500 dark:text-stone-400">{reasonOk ? `${reason.trim().length}/${REASON_MAX}` : `At least ${REASON_MIN} characters.`}</p>

                        {#if confirmRestrict}
                            <div class="mt-2 rounded-lg bg-red-50 p-2.5 dark:bg-red-950/40" role="alertdialog" aria-label="Confirm restriction">
                                <p class="m-0 text-sm text-red-900 dark:text-red-200">Restrict the publisher’s account? They can’t post, message or apply until a moderator lifts it.</p>
                                <div class="mt-2 flex gap-2">
                                    <button type="button" class={btn} onclick={() => (confirmRestrict = false)}>Cancel</button>
                                    <button type="button" class="h-8 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800" onclick={() => decide('restrict')}>Restrict account</button>
                                </div>
                            </div>
                        {:else}
                            <div class="mt-2 flex flex-wrap gap-2">
                                <button type="button" class={btn} disabled={!reasonOk} onclick={() => decide('dismiss')}>Dismiss</button>
                                <button type="button" class={btn} disabled={!reasonOk} onclick={() => decide('remove')}>Remove content</button>
                                <button type="button" disabled={!reasonOk} onclick={() => (confirmRestrict = true)} class="h-8 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">Restrict account</button>
                            </div>
                        {/if}
                        <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">The publisher is notified and can appeal. Actions are reversible from the audit log by a senior moderator.</p>
                    {:else}
                        <p class="m-0 py-8 text-center text-sm text-stone-500 dark:text-stone-400">Select a report to review it.</p>
                    {/if}
                </section>
            </div>

            <!-- Recent audit: two entries, hidden on short screens so the queue gets the space -->
            <section class="{panel} mt-3 shrink-0 px-4 py-2.5 [@media(max-height:760px)]:hidden" aria-labelledby="recent-audit">
                <div class="flex items-center justify-between">
                    <h2 id="recent-audit" class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">Recent audit entries</h2>
                    <a href="/admin?section=audit" class="text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">Full log</a>
                </div>
                {@render auditList(audit.slice(0, 2))}
            </section>

        {:else if section === 'audit'}
            <div class="shrink-0">
                <h1 class={h1}>Audit log</h1>
                <p class={sub}>Every admin action, who took it and why. Entries can’t be edited or deleted.</p>
            </div>
            <section class="{panel} mt-3 min-h-0 flex-1 overflow-y-auto p-4">{@render auditList(audit)}</section>

        {:else if section === 'integrations'}
            <div class="shrink-0">
                <h1 class={h1}>Integration health</h1>
                <p class={sub}>Sync success over the last 24 hours. Sample figures.</p>
            </div>
            <section class="{panel} mt-3 min-h-0 overflow-auto">
                <table class="w-full min-w-[32rem] border-collapse text-sm">
                    <thead><tr><th scope="col" class={th}>Provider</th><th scope="col" class={th}>Status</th><th scope="col" class="{th} text-right">Success</th><th scope="col" class="{th} text-right">Failures</th><th scope="col" class="{th} text-right">p95 latency</th></tr></thead>
                    <tbody>
                        {#each providers as p}
                            <tr class="border-t border-stone-200 dark:border-stone-800">
                                <th scope="row" class="px-3 py-2.5 text-left font-semibold text-stone-900 dark:text-stone-100">{p.name}</th>
                                <td class="px-3 py-2.5"><span class="rounded-md px-2 py-0.5 text-xs font-semibold {p.state === 'Healthy' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}">{p.state}</span></td>
                                <td class="px-3 py-2.5 text-right tabular-nums">{p.ok}%</td>
                                <td class="px-3 py-2.5 text-right tabular-nums">{p.failures}</td>
                                <td class="px-3 py-2.5 text-right tabular-nums">{p.latency}</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </section>

        {:else if section === 'roles'}
            <div class="shrink-0">
                <h1 class={h1}>Admin roles</h1>
                <p class={sub}>Granting or removing a role needs a super admin and is written to the audit log.</p>
            </div>
            <ul class="{panel} m-0 mt-3 min-h-0 list-none divide-y divide-stone-200 overflow-y-auto p-0 dark:divide-stone-800">
                {#each roles as r}
                    <li class="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                        <span class="text-sm font-semibold text-stone-900 sm:w-48 dark:text-stone-100">{r.role}</span>
                        <span class="text-sm text-stone-700 sm:w-40 dark:text-stone-300">{r.who}</span>
                        <span class="text-xs text-stone-500 sm:flex-1 dark:text-stone-400">{r.can}</span>
                    </li>
                {/each}
            </ul>

        {:else}
            {@const q = queues[section]}
            <div class="shrink-0"><h1 class={h1}>{sectionLabel}</h1></div>
            <section class="{panel} mt-3 min-h-0 overflow-y-auto px-5 py-8 text-center">
                <p class="m-0 text-base font-semibold text-stone-900 dark:text-stone-100">{q.title}</p>
                <p class="m-0 mx-auto mt-1 max-w-md text-sm text-stone-600 dark:text-stone-400">{q.body}</p>
                <p class="m-0 mt-3 text-xs text-stone-500 dark:text-stone-400">This queue’s screen is still to be designed.</p>
            </section>
        {/if}
    </main>
</div>

{#snippet auditList(/** @type {typeof audit} */ entries)}
    <ul class="m-0 mt-2 list-none space-y-1.5 p-0 text-sm">
        {#each entries as e}
            <li class="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <span class="text-stone-800 dark:text-stone-200"><strong class="font-semibold">moderator: {e.who}</strong> {e.text} — “{e.quote}”</span>
                <span class="shrink-0 text-xs text-stone-500 tabular-nums dark:text-stone-400">{e.time}</span>
            </li>
        {/each}
    </ul>
{/snippet}