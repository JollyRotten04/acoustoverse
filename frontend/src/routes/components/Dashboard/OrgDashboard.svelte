<script>
    import Icon from '#lib/Icon.svelte';
    import { orgHref, memberRole } from '#lib/organizations.js';
    import { useOrgActivity, timeAgo } from '#lib/orgActivity.svelte.js';

    const activity = useOrgActivity();

    // Organization management (members only; the page's server load checks membership): the page,
    // its listings, auditions and applicants, talent suggestions, events and team.
    // Sample data. The API returns only this organization's data, and only to its team members;
    // applicant details are visible to the team for the listing they applied to, nothing more.
    const org = {
        name: 'Pickle Tornado',
        slug: 'pickle-tornado',
        initials: 'PT',
        color: 'bg-purple-700',
        type: 'Band',
        location: 'Lisbon, Portugal',
        verified: true,
        role: memberRole('pickle-tornado') ?? 'Member'
    };
    const page = orgHref(org.slug);

    const kpis = [
        { label: 'Followers', value: '2,418', delta: '+36 this week', href: '/analytics' },
        { label: 'Page views (7d)', value: '1,204', delta: '+12%', href: '/analytics' },
        { label: 'Open listings', value: '2', delta: '1 draft', href: '#listings' },
        { label: 'New applicants', value: '7', delta: 'since Monday', href: '#applicants' }
    ];

    /** @typedef {'Open' | 'Closing soon' | 'Draft'} ListingStatus */
    const listings = /** @type {{ id: string, title: string, kind: string, status: ListingStatus, applicants: number, fresh: number, closes: string }[]} */ ([
        { id: 'bass', title: 'Bassist (band member)', kind: 'Band member · Lisbon', status: 'Open', applicants: 14, fresh: 5, closes: 'Closes 15 Jan' },
        { id: 'horns', title: 'Horn section for album sessions', kind: 'Paid session · 4 days', status: 'Closing soon', applicants: 8, fresh: 2, closes: 'Closes in 3 days' },
        { id: 'tour', title: 'Tour manager, EU spring run', kind: 'Contract · 6 weeks', status: 'Draft', applicants: 0, fresh: 0, closes: 'Not published' }
    ]);
    /** @type {Record<ListingStatus, string>} */
    const statusCls = {
        Open: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        'Closing soon': 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
        Draft: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
    };

    /** @typedef {'New' | 'Shortlisted' | 'Contacted'} Stage */
    let applicants = $state(/** @type {{ name: string, initials: string, color: string, slug: string, role: string, listing: string, matches: string[], applied: string, stage: Stage }[]} */ ([
        { name: 'Tiago Melo', initials: 'TM', color: 'bg-teal-700', slug: 'tiago-melo', role: 'Bassist · Session player', listing: 'Bassist (band member)', matches: ['Funk', 'Fingerstyle', 'Lisbon'], applied: '2h ago', stage: 'New' },
        { name: 'Luísa Ferreira', initials: 'LF', color: 'bg-rose-700', slug: 'luisa-ferreira', role: 'Bassist · Upright & electric', listing: 'Bassist (band member)', matches: ['Indie soul', 'Reads charts'], applied: '5h ago', stage: 'Shortlisted' },
        { name: 'Dae-jin Kim', initials: 'DK', color: 'bg-blue-700', slug: 'dae-jin-kim', role: 'Trumpet · Arranger', listing: 'Horn section for album sessions', matches: ['Horn arranging', 'Available Feb'], applied: '1d ago', stage: 'New' },
        { name: 'Carla Dias', initials: 'CD', color: 'bg-amber-700', slug: 'carla-dias', role: 'Tenor sax', listing: 'Horn section for album sessions', matches: ['Funk', 'Studio experience'], applied: '2d ago', stage: 'Contacted' }
    ]));
    const STAGES = /** @type {const} */ (['All', 'New', 'Shortlisted', 'Contacted']);
    let stage = $state(/** @type {(typeof STAGES)[number]} */ ('All'));
    let shownApplicants = $derived(stage === 'All' ? applicants : applicants.filter((a) => a.stage === stage));
    /** @type {Record<Stage, string>} */
    const stageCls = {
        New: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
        Shortlisted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        Contacted: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
    };
    /** @param {string} slug */
    function toggleShortlist(slug) {
        // The API must check the viewer is on this organization's team before changing a stage.
        const a = applicants.find((x) => x.slug === slug);
        if (!a) return;
        a.stage = a.stage === 'Shortlisted' ? 'New' : 'Shortlisted';
        activity.record(org.slug, 'Applicants', a.stage === 'Shortlisted' ? 'Shortlisted an applicant' : 'Removed an applicant from the shortlist', `${a.name} · ${a.listing}`);
    }

    // Suggestions match skills, genres, location and availability only, never personal traits.
    const talent = [
        { name: 'Marta Figueira', initials: 'MF', color: 'bg-emerald-700', slug: 'marta-figueira', role: 'Bassist · Producer', why: 'Funk, slap · Lisbon' },
        { name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', slug: 'sam-brennan', role: 'Mixing engineer', why: 'Indie soul credits · remote' },
        { name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', slug: 'jonah-okafor', role: 'Composer · Songwriter', why: '3 mutual collaborators' }
    ];

    const events = [
        { day: '24', month: 'Jan', title: 'Live at Sockpuppet Saloon', meta: 'Headline show · 214 going', href: '/events' },
        { day: '07', month: 'Feb', title: 'Album session livestream', meta: 'Online · 89 interested', href: '/events' }
    ];

    const team = [
        { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Owner', href: '/profile' },
        { name: 'Rui Santos', initials: 'RS', color: 'bg-teal-700', role: 'Admin', href: '/profile/rui-santos' },
        { name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', role: 'Editor', href: '/profile/ines-costa' }
    ];

    const inquiries = [
        { from: 'Kazoo Lagoon', initials: 'KL', color: 'bg-stone-800', text: 'Holding 3–6 Feb for the album sessions. Can you confirm by Friday?', time: '1h' },
        { from: 'Noodle Avalanche', initials: 'NA', color: 'bg-amber-700', text: 'Loved the Sockpuppet Saloon set. Free for a call about distribution?', time: '1d' }
    ];

    const quickLinks = [
        { label: 'Organization page', href: page, icon: 'M6 3h12v18H6zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5' },
        { label: 'Post an opportunity', href: '/opportunities', icon: 'M12 5v14M5 12h14' },
        { label: 'Find talent', href: '/discover', icon: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3' },
        { label: 'Events', href: '/events', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
        { label: 'Analytics', href: '/analytics', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
        { label: 'Activity log', href: `${page}/activity`, icon: 'M12 8v4l3 2M12 21a9 9 0 100-18 9 9 0 000 18z' },
        { label: 'Settings', href: '/settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM4 12h2M18 12h2M12 4v2M12 18v2' }
    ];

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const h2 = 'm-0 text-base font-bold text-stone-900 dark:text-stone-100';
    const muted = 'text-stone-500 dark:text-stone-400';
    const link = 'font-semibold text-orange-700 hover:underline dark:text-orange-400';
    const avatar = 'grid shrink-0 place-items-center rounded-full font-bold text-white';
    const smallBtn = 'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
</script>

<div class="box-border grid w-full grid-cols-1 items-start gap-4 p-4 sm:px-6 tall:px-8 desk:grid-cols-[16rem_minmax(0,1fr)] desk:gap-8 desk:px-16 deskxl:grid-cols-[16rem_minmax(0,1fr)_20rem]">

    <!-- Page card and shortcuts -->
    <aside class="flex min-w-0 flex-col gap-4" aria-label="Your organization">
        <section class="{card} overflow-hidden">
            <div class="h-14 {org.color}" aria-hidden="true"></div>
            <div class="-mt-7 px-4 pb-4">
                <span class="{avatar} h-14 w-14 rounded-xl border-4 border-white bg-stone-900 text-base dark:border-stone-900" aria-hidden="true">{org.initials}</span>
                <p class="m-0 mt-2 flex items-center gap-1.5 text-lg font-bold text-stone-900 dark:text-stone-100">
                    <a href={page} class="hover:underline">{org.name}</a>
                    {#if org.verified}<span class="text-teal-700 dark:text-teal-400" title="Verified organization"><Icon name="check" class="h-4 w-4" /><span class="sr-only">Verified</span></span>{/if}
                </p>
                <p class="m-0 text-sm {muted}">{org.type} · {org.location}</p>
                <p class="m-0 mt-2 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">Organization account · {org.role}</p>
                <div class="mt-4 flex gap-2">
                    <a href={page} class="{smallBtn} flex-1 justify-center">View page</a>
                    <a href="/opportunities" class="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-orange-600 px-2.5 text-xs font-semibold text-white hover:bg-orange-700">New listing</a>
                </div>
            </div>
        </section>

        <nav class="{card} p-2" aria-label="Organization shortcuts">
            <ul class="m-0 list-none p-0">
                {#each quickLinks as q}
                    <li>
                        <a href={q.href} class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
                            <svg class="h-4 w-4 shrink-0 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={q.icon} /></svg>
                            {q.label}
                        </a>
                    </li>
                {/each}
            </ul>
        </nav>
    </aside>

    <!-- Main column (first on phones) -->
    <div class="order-first flex min-w-0 flex-col gap-4 desk:order-none">
        <div>
            <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Manage {org.name}</h1>
            <p class="m-0 mt-1 text-sm {muted}">Listings, auditions and applicants, inquiries and your team. Only members of {org.name} can see this page.</p>
        </div>

        <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4" aria-label="At a glance">
            {#each kpis as k}
                <li>
                    <a href={k.href} class="{card} block h-full p-3 hover:border-orange-300 dark:hover:border-orange-800">
                        <span class="block text-xs {muted}">{k.label}</span>
                        <span class="mt-1 block text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-100">{k.value}</span>
                        <span class="block text-xs font-medium text-emerald-700 dark:text-emerald-400">{k.delta}</span>
                    </a>
                </li>
            {/each}
        </ul>

        <!-- Listings -->
        <section id="listings" class="{card} scroll-mt-20" aria-labelledby="listings-h">
            <div class="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-3 dark:border-stone-800">
                <h2 id="listings-h" class={h2}>Your listings</h2>
                <a href="/opportunities" class="text-sm {link}">+ New listing</a>
            </div>
            <ul class="m-0 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                {#each listings as l}
                    <li class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                        <div class="min-w-0 flex-1 basis-full sm:basis-0">
                            <p class="m-0 flex flex-wrap items-center gap-2 font-semibold text-stone-900 dark:text-stone-100">
                                {l.title}
                                <span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {statusCls[l.status]}">{l.status}</span>
                            </p>
                            <p class="m-0 text-xs {muted}">{l.kind} · {l.closes}</p>
                        </div>
                        {#if l.status === 'Draft'}
                            <a href="/opportunities" class={smallBtn}>Finish draft</a>
                        {:else}
                            <span class="text-sm text-stone-700 dark:text-stone-300"><strong class="tabular-nums">{l.applicants}</strong> applicants{#if l.fresh}<span class="ml-1.5 rounded-full bg-orange-100 px-1.5 text-[11px] font-semibold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">{l.fresh} new</span>{/if}</span>
                            <a href="#applicants" class={smallBtn}>Review</a>
                        {/if}
                    </li>
                {/each}
            </ul>
        </section>

        <!-- Applicants -->
        <section id="applicants" class="{card} scroll-mt-20" aria-labelledby="applicants-h">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-4 py-3 dark:border-stone-800">
                <h2 id="applicants-h" class={h2}>Recent applicants</h2>
                <div class="flex overflow-hidden rounded-lg border border-stone-300 text-xs dark:border-stone-700" role="group" aria-label="Filter by stage">
                    {#each STAGES as s}
                        <button type="button" aria-pressed={stage === s} onclick={() => (stage = s)}
                                class="cursor-pointer px-2.5 py-1.5 font-medium {stage === s ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'bg-white text-stone-700 hover:bg-stone-50 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'}">{s}</button>
                    {/each}
                </div>
            </div>
            {#if shownApplicants.length}
                <ul class="m-0 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                    {#each shownApplicants as a (a.slug)}
                        <li class="flex flex-wrap items-start gap-3 px-4 py-3">
                            <span class="{avatar} h-10 w-10 text-sm {a.color}" aria-hidden="true">{a.initials}</span>
                            <div class="min-w-0 flex-1">
                                <p class="m-0 flex flex-wrap items-center gap-2">
                                    <a href="/profile/{a.slug}" class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{a.name}</a>
                                    <span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {stageCls[a.stage]}">{a.stage}</span>
                                </p>
                                <p class="m-0 text-xs {muted}">{a.role} · applied {a.applied} to <span class="font-medium text-stone-700 dark:text-stone-300">{a.listing}</span></p>
                                <p class="m-0 mt-1.5 flex flex-wrap gap-1">
                                    {#each a.matches as m}<span class="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-medium text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"><Icon name="check" class="mr-0.5 h-2.5 w-2.5" />{m}</span>{/each}
                                </p>
                            </div>
                            <div class="flex gap-2">
                                <button type="button" onclick={() => toggleShortlist(a.slug)} aria-pressed={a.stage === 'Shortlisted'} class={smallBtn}>
                                    <Icon name="star" class="h-3.5 w-3.5 {a.stage === 'Shortlisted' ? 'text-amber-500' : 'text-stone-400'}" />{a.stage === 'Shortlisted' ? 'Shortlisted' : 'Shortlist'}
                                </button>
                                <a href="/messages" class={smallBtn}>Message</a>
                            </div>
                        </li>
                    {/each}
                </ul>
            {:else}
                <p class="m-0 px-4 py-6 text-center text-sm {muted}">No applicants at this stage.</p>
            {/if}
            <p class="m-0 border-t border-stone-100 px-4 py-2.5 text-xs {muted} dark:border-stone-800">Decide on applicants yourself: match tags only show overlap with what your listing asked for.</p>
        </section>
    </div>

    <!-- Right column (under the main column below deskxl) -->
    <div class="flex min-w-0 flex-col gap-4 desk:col-start-2 deskxl:col-start-3 deskxl:row-start-1">
        <section class="{card} p-4" aria-labelledby="talent-h">
            <div class="flex items-center justify-between">
                <h2 id="talent-h" class={h2}>Talent for your listings</h2>
                <a href="/discover" class="text-sm {link}">Discover</a>
            </div>
            <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
                {#each talent as t}
                    <li class="flex items-center gap-3">
                        <span class="{avatar} h-9 w-9 text-xs {t.color}" aria-hidden="true">{t.initials}</span>
                        <div class="min-w-0 flex-1">
                            <a href="/profile/{t.slug}" class="block truncate text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{t.name}</a>
                            <span class="block truncate text-xs {muted}">{t.role} · {t.why}</span>
                        </div>
                        <a href="/messages" class={smallBtn} aria-label="Message {t.name}">Message</a>
                    </li>
                {/each}
            </ul>
            <p class="m-0 mt-3 text-[11px] {muted}">Suggested from skills, genres, location and availability only.</p>
        </section>

        <section class="{card} p-4" aria-labelledby="inbox-h">
            <div class="flex items-center justify-between">
                <h2 id="inbox-h" class={h2}>Inquiries</h2>
                <a href="/messages" class="text-sm {link}">Open messages</a>
            </div>
            <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
                {#each inquiries as m}
                    <li>
                        <a href="/messages" class="flex gap-3 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800/60">
                            <span class="{avatar} h-9 w-9 rounded-lg text-xs {m.color}" aria-hidden="true">{m.initials}</span>
                            <span class="min-w-0 flex-1">
                                <span class="flex items-baseline justify-between gap-2"><span class="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{m.from}</span><span class="shrink-0 text-xs {muted}">{m.time}</span></span>
                                <span class="line-clamp-2 text-xs text-stone-600 dark:text-stone-400">{m.text}</span>
                            </span>
                        </a>
                    </li>
                {/each}
            </ul>
        </section>

        <section class="{card} p-4" aria-labelledby="events-h">
            <div class="flex items-center justify-between">
                <h2 id="events-h" class={h2}>Upcoming events</h2>
                <a href="/events" class="text-sm {link}">Manage</a>
            </div>
            <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
                {#each events as e}
                    <li>
                        <a href={e.href} class="flex items-center gap-3 hover:underline">
                            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-orange-50 text-center leading-none text-orange-800 dark:bg-orange-950/50 dark:text-orange-300">
                                <span><span class="block text-base font-bold">{e.day}</span><span class="block text-[10px] font-semibold uppercase">{e.month}</span></span>
                            </span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{e.title}</span>
                                <span class="block truncate text-xs {muted}">{e.meta}</span>
                            </span>
                        </a>
                    </li>
                {/each}
            </ul>
        </section>

        <section class="{card} p-4" aria-labelledby="activity-h">
            <div class="flex items-center justify-between">
                <h2 id="activity-h" class={h2}>Team activity</h2>
                <a href="{page}/activity" class="text-sm {link}">Full log</a>
            </div>
            <ol class="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
                {#each activity.entries.filter((e) => e.org === org.slug).slice(0, 4) as e (e.id)}
                    <li class="flex items-start gap-2.5">
                        <span class="{avatar} h-7 w-7 text-[10px] {e.actorColor}" aria-hidden="true">{e.actorInitials}</span>
                        <span class="min-w-0 flex-1 text-xs leading-snug text-stone-700 dark:text-stone-300">
                            <strong class="font-semibold text-stone-900 dark:text-stone-100">{e.actor}</strong> {e.action.charAt(0).toLowerCase() + e.action.slice(1)}{#if e.target}: <span class={muted}>{e.target}</span>{/if}
                            <span class="block {muted}">{timeAgo(e.at)}</span>
                        </span>
                    </li>
                {/each}
            </ol>
        </section>

        <section id="team" class="{card} scroll-mt-20 p-4" aria-labelledby="team-h">
            <div class="flex items-center justify-between">
                <h2 id="team-h" class={h2}>Team</h2>
                <a href="{page}?tab=team" class="text-sm {link}">Invite</a>
            </div>
            <ul class="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
                {#each team as m}
                    <li class="flex items-center gap-3">
                        <span class="{avatar} h-8 w-8 text-xs {m.color}" aria-hidden="true">{m.initials}</span>
                        <a href={m.href} class="min-w-0 flex-1 truncate text-sm font-medium text-stone-900 hover:underline dark:text-stone-100">{m.name}</a>
                        <span class="text-xs {muted}">{m.role}</span>
                    </li>
                {/each}
            </ul>
        </section>
    </div>
</div>
