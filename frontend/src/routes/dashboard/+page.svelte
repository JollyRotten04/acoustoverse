<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import AddPost from '../components/Dashboard/AddPost.svelte';
    import DashboardProfileContainer from '../components/Dashboard/DashboardProfileContainer.svelte';
    import DashboardQuickLinks from '../components/Dashboard/DashboardQuickLinks.svelte';
    import YourCommunities from '../components/Dashboard/YourCommunities.svelte';
    import { communities, communityHref } from '#lib/communities.js';
    import PeopleYouMayKnow from '../components/Dashboard/PeopleYouMayKnow.svelte';
    import OpportunitiesForYou from '../components/Dashboard/OpportunitiesForYou.svelte';
    import UpcomingEvents from '../components/Dashboard/UpcomingEvents.svelte';
    import PostCard from '../components/Dashboard/PostCard.svelte';
    import { MediaQuery } from 'svelte/reactivity';
    import { tick } from 'svelte';
    import PageHubCard from '../components/Dashboard/PageHubCard.svelte';
    import { useAccount } from '#lib/accountType.svelte.js';
    import { useOrgActivity } from '#lib/orgActivity.svelte.js';
    import { PREVIEW_ORG_SLUG, memberRole, orgHref } from '#lib/organizations.js';
    import { PREVIEW_STORE_SLUG, merchants, storeRole, storeHref } from '#lib/shop.js';
    const activity = useOrgActivity();
    import { useToasts } from '#lib/toast.svelte.js';
    const toasts = useToasts();

    // Every account type's home is the newsfeed. Organizations and stores see who they're acting
    // as in the sidebar, with links to their management pages (listings, auditions, members;
    // sales, orders, products), which are separate, members-only pages.
    const account = useAccount();
    const ORG_PAGE = orgHref(PREVIEW_ORG_SLUG);
    const ORG_MANAGE = `${ORG_PAGE}/manage`;
    const store = merchants[PREVIEW_STORE_SLUG];
    const STORE_MANAGE = `${storeHref(store.slug)}/manage`;
    /** Sidebar card, shortcuts and composer identity for organization and store views. */
    let pageHub = $derived(
        account.type === 'organization'
            ? {
                  identity: { name: 'Pickle Tornado', initials: 'PT', color: 'bg-purple-700', banner: 'bg-purple-900', sub: 'Band · Lisbon, Portugal', role: memberRole(PREVIEW_ORG_SLUG) ?? 'a member', href: ORG_PAGE, manageHref: ORG_MANAGE, manageLabel: 'Manage', pageLabel: 'View page', kind: 'Organization' },
                  stats: [
                      { label: 'Followers', value: '2,418', href: '/analytics' },
                      { label: 'New applicants', value: '7', href: `${ORG_MANAGE}#applicants` }
                  ],
                  shortcuts: [
                      { label: 'Listings & auditions', href: `${ORG_MANAGE}#listings`, icon: 'M4 8h16v12H4zM9 8V4h6v4M4 13h16' },
                      { label: 'Applicants', href: `${ORG_MANAGE}#applicants`, icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M17 11l2 2 4-4', count: 7 },
                      { label: 'Members', href: `${ORG_MANAGE}#team`, icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M16 3.5a4 4 0 010 7.5M18 14.5a6 6 0 014 5.5v1' },
                      { label: 'Find talent', href: '/discover', icon: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3' },
                      { label: 'Activity log', href: `${ORG_PAGE}/activity`, icon: 'M12 8v4l3 2M12 21a9 9 0 100-18 9 9 0 000 18z' },
                      { label: 'Events', href: '/events', icon: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4' }
                  ]
              }
            : account.type === 'merchant'
              ? {
                    identity: { name: store.name, initials: store.initials, color: store.color, banner: 'bg-emerald-900', sub: `${store.kind} · ${store.location}`, role: storeRole(store.slug) ?? 'on the team', href: storeHref(store.slug), manageHref: STORE_MANAGE, manageLabel: 'Store dashboard', pageLabel: 'View store', kind: 'Store' },
                    stats: [
                        { label: 'Followers', value: store.followers, href: storeHref(store.slug) },
                        { label: 'Orders to ship', value: '3', href: `${STORE_MANAGE}?section=orders` }
                    ],
                    shortcuts: [
                        { label: 'Orders', href: `${STORE_MANAGE}?section=orders`, icon: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', count: 4 },
                        { label: 'Products', href: `${STORE_MANAGE}?section=products`, icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5' },
                        { label: 'Reviews & Q&A', href: `${STORE_MANAGE}?section=reviews`, icon: 'M4 4h16v12H9l-5 4z', count: 3 },
                        { label: 'Team & settings', href: `${STORE_MANAGE}?section=team`, icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M17 11l2 2 4-4' },
                        { label: 'Browse the shop', href: '/shop', icon: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0' }
                    ]
                }
              : null
    );

    let { children } = $props();

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    const data = {
        user: {
            name: 'Mara Reyes',
            initials: 'MR',
            headline: 'Producer · Session guitarist · Songwriter',
            location: 'Lisbon, Portugal'
        },
        stats: [
            { label: 'Profile views (7d)', value: '128', href: '/analytics' },
            { label: 'Connections', value: '342', href: '/network?view=connections' }
        ],
        communities: communities
            .filter((c) => c.joined)
            .map((c) => ({ name: c.name, initials: c.initials, color: c.dashboardColor, href: communityHref(c.slug) })),
        posts: [
            {
                id: 1,
                author: { name: 'Kazoo Lagoon', initials: 'KL', color: 'bg-stone-800', badge: 'Organization', verified: true, headline: 'Recording studio · posted by Tom Ashby' },
                time: '2h',
                audience: 'Public',
                community: null,
                tag: 'Announcement',
                title: '',
                body: 'Live Room B is back after a full acoustic retune. We’re opening weekday tracking slots for January — bands and ensembles up to eight players. Booking details on our profile.',
                image: { src: null, alt: 'Live Room B' },
                work: null,
                reactions: 48,
                reacted: false,
                comments: 6,
                commentList: [
                    { id: 1, author: 'Bruno Faria', initials: 'BF', color: 'bg-amber-800', role: 'Session drummer', href: '/profile/bruno-faria', time: '1h', text: 'Booked us in for the second week. The new room sounds huge.' },
                    { id: 2, author: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', role: 'Mixing engineer', href: '/profile/sam-brennan', time: '40m', text: 'Any plans for evening slots?' }
                ],
                actions: ['react', 'comment', 'share'],
                bookmarkable: true,
                bookmarked: false,
                featuredComment: null
            },
            {
                id: 2,
                author: { name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', badge: 'Connection', headline: 'Composer · Songwriter' },
                time: '5h',
                audience: 'Connections',
                community: null,
                tag: 'Release',
                title: '',
                body: '“Low Tide” is out today. Thank you to everyone who played on this one — every contributor is credited on the work page.',
                image: null,
                work: { title: 'Low Tide', meta: 'Single · 2026 · Jonah Okafor, Mara Reyes +2', links: 'Also on Spotify · YouTube', href: '#' },
                reactions: 112,
                reacted: true,
                comments: 21,
                commentList: [
                    { id: 1, author: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', href: '/profile/ana-lima', time: '4h', text: 'That string arrangement in the bridge — so good to hear it finished.' }
                ],
                actions: ['react', 'comment', 'repost'],
                bookmarkable: false,
                bookmarked: false,
                featuredComment: { author: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', text: 'That string arrangement in the bridge — so good to hear it finished.' }
            },
            {
                id: 3,
                author: { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', headline: 'Session violinist' },
                time: '1d',
                audience: null,
                community: { name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', visibility: 'Private community', href: communityHref('session-players-guild') },
                tag: 'Discussion',
                title: 'How are you quoting remote string sessions in 2027?',
                body: 'Per track, per hour, or per finished stem? Curious how others handle revisions and usage terms.',
                image: null,
                work: null,
                reactions: 34,
                reacted: false,
                comments: 57,
                actions: ['react', 'reply'],
                bookmarkable: false,
                bookmarked: false,
                featuredComment: null
            }
        ]
    };

    // The feed. New posts go to the top straight away; the real API must save the post,
    // check the user may post as the chosen identity, and enforce its audience.
    /** @type {any[]} */
    let posts = $state(data.posts);

    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const MAX_IMAGE = 10 * 1024 * 1024;

    /** @type {Record<string, string>} */
    const audienceLabels = { public: 'Public', connections: 'Connections', followers: 'Followers', 'only-me': 'Only me' };

    /** Pages the user can post as (sample). */
    /** @type {Record<string, any>} */
    const pages = {
        'Pickle Tornado': { initials: 'PT', color: 'bg-purple-700', badge: 'Organization', headline: 'Band', href: '/organizations/pickle-tornado' }
    };

    /** @param {{ text: string, postAs: string, audience: string, image: File | null, audio: File | null, link: string, work: string }} post */
    function createPost(post) {
        // Acting as an organization or store: every post is that page's, signed with who posted it.
        if (pageHub) {
            const p = pageHub.identity;
            pages[p.name] ??= { initials: p.initials, color: p.color, badge: p.kind, headline: p.sub.split(' · ')[0], href: p.href };
            post = { ...post, postAs: p.name };
        }
        const asPage = pages[post.postAs];
        // Posting as a page is logged for that organization's team (the action, not the text).
        if (asPage?.badge === 'Organization') activity.record(PREVIEW_ORG_SLUG, 'Posts', 'Posted as the organization', `Audience: ${audienceLabels[post.audience] ?? 'Public'}`);
        const author = asPage
            ? { name: post.postAs, ...asPage, headline: `${asPage.headline} · posted by ${data.user.name}` }
            : { name: data.user.name, initials: data.user.initials, color: 'bg-orange-700', headline: data.user.headline, href: '/profile' };

        // Preview the picked image locally; only real image types under the size limit.
        const image =
            post.image && IMAGE_TYPES.includes(post.image.type) && post.image.size <= MAX_IMAGE
                ? { src: URL.createObjectURL(post.image), alt: `Image shared by ${author.name}` }
                : null;

        const audio = post.audio && post.audio.type.startsWith('audio/') && post.audio.size <= 50 * 1024 * 1024
            ? { src: URL.createObjectURL(post.audio), name: post.audio.name }
            : null;

        posts = [
            {
                id: Date.now(),
                author,
                time: 'Just now',
                audience: audienceLabels[post.audience] ?? 'Public',
                community: null,
                tag: '',
                title: '',
                body: post.text.slice(0, 3000),
                link: post.link,
                image,
                audio,
                work: post.work ? { title: post.work.slice(0, 120), meta: 'Creative work', links: '', href: null } : null,
                reactions: 0,
                reacted: false,
                comments: 0,
                commentList: [],
                actions: ['react', 'comment', 'share'],
                bookmarkable: true,
                bookmarked: false,
                featuredComment: null
            },
            ...posts
        ];
        toasts.show({ title: 'Posted', body: `Shared as ${author.name}.`, key: `posted-${Date.now()}` });
    }
    // ---- Hub panel (phones and tablets) ----
    const wide = new MediaQuery('(min-width: 64rem) and (orientation: landscape)', true);
    let hubOpen = $state(false);
    /** @type {HTMLDivElement | undefined} */
    let hub = $state();
    /** @type {HTMLButtonElement | undefined} */
    let hubButton = $state();

    async function openHub() {
        hubOpen = true;
        await tick();
        hub?.focus();
    }

    /** @param {boolean} [returnFocus] */
    function closeHub(returnFocus = false) {
        hubOpen = false;
        if (returnFocus) hubButton?.focus();
    }

    // Close if the screen grows to the sidebar layout; lock page scroll while the panel is open.
    $effect(() => {
        if (wide.current) hubOpen = false;
    });
    $effect(() => {
        if (!hubOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    });
    // Following a link inside the panel closes it.
    /** @param {MouseEvent} e */
    function onHubClick(e) {
        if (hubOpen && /** @type {HTMLElement} */ (e.target).closest('a[href]')) hubOpen = false;
    }
</script>

<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden dark:bg-stone-900">

    <div class="shrink-0">
        <Header />
    </div>

    <!-- Below lg the page is the newsfeed alone; profile, shortcuts, communities and suggestions
         live in a "hub" panel that slides in from the left. desk: sidebar + feed, with suggestions
         under the sidebar. deskxl: three columns. -->
    <div class="box-border grid flex-1 grid-cols-1 items-start gap-4 p-4 px-4 sm:px-6 tall:px-8 desk:grid-cols-[16rem_minmax(0,1fr)] desk:grid-rows-[auto_1fr] desk:gap-8 desk:px-16 deskxl:grid-cols-[16rem_minmax(0,1fr)_16rem] deskxl:grid-rows-[auto]">

        <!-- Hub: an off-canvas panel below lg; from lg it dissolves (display: contents) into the grid. -->
        {#if hubOpen}
            <button type="button" aria-label="Close hub" tabindex="-1" onclick={() => closeHub(true)} class="fixed inset-0 z-50 cursor-default bg-black/40 desk:hidden"></button>
        {/if}
        <div
            bind:this={hub}
            id="dashboard-hub"
            role={wide.current ? undefined : 'dialog'}
            aria-modal={wide.current ? undefined : true}
            aria-label={wide.current ? undefined : 'Your hub'}
            tabindex="-1"
            onclick={onHubClick}
            onkeydown={(e) => { if (e.key === 'Escape' && hubOpen) { e.stopPropagation(); closeHub(true); } }}
            class="fixed inset-y-0 left-0 z-50 flex w-[min(22rem,88vw)] flex-col gap-4 overflow-y-auto overscroll-contain bg-stone-50 p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-2xl outline-none transition-transform duration-200 desk:contents dark:bg-stone-950
                {hubOpen ? 'translate-x-0' : 'invisible -translate-x-full desk:visible'}"
        >
            <div class="flex items-center justify-between desk:hidden">
                <p class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Your hub</p>
                <button type="button" onclick={() => closeHub(true)} aria-label="Close hub" class="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-stone-600 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
            </div>

            <div class="flex min-w-0 flex-col gap-4 desk:col-start-1 desk:row-start-1">
                {#if pageHub}
                    <PageHubCard identity={pageHub.identity} stats={pageHub.stats} shortcuts={pageHub.shortcuts} />
                {:else}
                    <DashboardProfileContainer
                        user={data.user}
                        stats={data.stats}
                        communities={data.communities}
                    />

                    <DashboardQuickLinks/>

                    <YourCommunities communities={data.communities} />
                {/if}
            </div>

            <div class="flex min-w-0 flex-col gap-4 desk:col-start-1 desk:row-start-2 deskxl:col-start-3 deskxl:row-start-1">
                <!-- Person-to-person suggestions; a page finds people through its management tools. -->
                {#if !pageHub}<PeopleYouMayKnow/>{/if}

                {#if !pageHub}<OpportunitiesForYou/>{/if}

                <UpcomingEvents/>
            </div>
        </div>

        <!-- Newsfeed -->
        <div inert={hubOpen && !wide.current} class="mx-auto flex w-full min-w-0 max-w-[52rem] tall:max-w-none flex-col gap-4 desk:mx-0 desk:max-w-none desk:col-start-2 desk:row-span-2 desk:row-start-1 deskxl:row-span-1">

            <!-- Opens the hub on phones and tablets. -->
            <button
                bind:this={hubButton}
                type="button"
                onclick={openHub}
                aria-expanded={hubOpen}
                aria-controls="dashboard-hub"
                class="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 text-left hover:bg-stone-50 desk:hidden dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800"
            >
                <span class="flex h-10 w-10 shrink-0 items-center justify-center text-sm font-bold text-white {pageHub ? `rounded-lg ${pageHub.identity.color}` : 'rounded-full bg-orange-700'}" aria-hidden="true">{pageHub?.identity.initials ?? data.user.initials}</span>
                <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{pageHub ? pageHub.identity.name : 'Your hub'}</span>
                    <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{pageHub ? `${pageHub.identity.manageLabel}, shortcuts and suggestions` : 'Profile, shortcuts, communities and suggestions'}</span>
                </span>
                <svg class="h-5 w-5 shrink-0 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>

            {#key account.type}
                <AddPost
                    user={pageHub ? { name: pageHub.identity.name, initials: pageHub.identity.initials } : data.user}
                    identities={pageHub
                        ? [{ id: 'me', name: pageHub.identity.name, initials: pageHub.identity.initials, kind: 'organization', color: pageHub.identity.color }]
                        : ['Mara Reyes', 'Pickle Tornado']}
                    onpost={createPost}
                />
            {/key}

            {#each posts as post (post.id)}
                <PostCard {post} viewer={pageHub
                    ? { name: pageHub.identity.name, initials: pageHub.identity.initials, color: pageHub.identity.color, role: pageHub.identity.kind, href: pageHub.identity.href }
                    : { name: data.user.name, initials: data.user.initials, color: 'bg-orange-700', role: data.user.headline.split(' · ')[0], href: '/profile' }} />
            {/each}

            <!-- End of feed -->
            <div class="flex flex-col items-center gap-2 px-4 pb-4 pt-6 text-center" role="note">
                <span class="grid h-10 w-10 place-items-center rounded-full bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-400" aria-hidden="true">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </span>
                <p class="m-0 text-sm font-semibold text-stone-700 dark:text-stone-300">That’s all for now</p>
                <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Let’s jam again soon.</p>
            </div>
        </div>
    </div>
</div>