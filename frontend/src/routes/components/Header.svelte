<script>
    import { onMount, tick } from 'svelte';
    import { goto, afterNavigate } from '$app/navigation';
    import { loadTheme, saveTheme, applyTheme } from '#lib/preferences.js';
    import { page } from '$app/state';
    import { MediaQuery } from 'svelte/reactivity';
    import { useNotificationInbox } from '#lib/notificationInbox.svelte.js';
    import { useAccount, setAccountType } from '#lib/accountType.svelte.js';
    import { orgs, memberRole, PREVIEW_ORG_SLUG } from '#lib/organizations.js';
    import { useOrgActivity } from '#lib/orgActivity.svelte.js';
    import { merchants, storeRole, storeHref, PREVIEW_STORE_SLUG } from '#lib/shop.js';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';

    const toasts = useToasts();
    const confirm = useConfirm();

    // Unread dot on the bell; cleared when everything is read on the Notifications page.
    const inbox = useNotificationInbox();
    /** Badge number for a nav item; Messages follows unread conversations. @param {{ href: string, count?: number }} item */
    const badge = (item) => (item.href === '/messages' ? inbox.messages : item.count ?? 0);

    // Jam and Practice are for musician accounts only (the server must enforce this too).
    const account = useAccount();
    const JAM_ICON = 'M9 18V6l10-2v12M9 18a2 2 0 11-4 0 2 2 0 014 0zM19 16a2 2 0 11-4 0 2 2 0 014 0z';
    const PRACTICE_ICON = 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 17a5 5 0 100-10 5 5 0 000 10zM12 13a1 1 0 100-2 1 1 0 000 2z';
    const musicianItems = [
        { label: 'Jam', href: '/jam', icon: JAM_ICON, count: 0, dot: false },
        { label: 'Practice', href: '/practice', icon: PRACTICE_ICON, count: 0, dot: false }
    ];

    const baseNavItems = [
        { label: 'Home', href: '/dashboard', icon: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6' },
        { label: 'Network', href: '/network', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M16 3.5a4 4 0 010 7.5M18 14.5a6 6 0 014 5.5v1' },
        { label: 'Discover', href: '/discover', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z' },
        { label: 'Shop', href: '/shop', icon: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0' },
        { label: 'Opportunities', href: '/opportunities', icon: 'M4 8h16v12H4zM9 8V4h6v4M4 13h16' },
        { label: 'Messages', href: '/messages', icon: 'M4 4h16v12H9l-5 4z', count: 3 },
        { label: 'Notifications', href: '/notifications', icon: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4', dot: true }
    ];

    // Long search placeholder only where it fits (assumes a wide screen while rendering on the server).
    const wide = new MediaQuery('min-width: 40rem', true);
    // Desktop bar: Jam and Practice sit after Discover for musicians. The phone tab bar keeps its
    // five items; on phones Jam and Practice are in the profile menu.
    // Organizations: Discover is framed as finding talent; no Jam or Practice.
    // Merchants: a store's home, the Shop, its network and inbox; no Discover, Jam, Practice or
    // Opportunities. The phone tab bar never shows Shop (it's in the profile menu) except for stores.
    const isOrg = $derived(account.type === 'organization');
    const isMerchant = $derived(account.type === 'merchant');
    const SHOP = '/shop';
    const orgNavItems = baseNavItems.map((i) => (i.href === '/discover' ? { ...i, label: 'Talent' } : i));
    const merchantNavItems = baseNavItems.filter((i) => ['/dashboard', '/shop', '/network', '/messages', '/notifications'].includes(i.href));
    let navItems = $derived(
        isMerchant ? merchantNavItems : isOrg ? orgNavItems : [...baseNavItems.slice(0, 3), ...musicianItems, ...baseNavItems.slice(3)]
    );
    let tabItems = $derived(
        (isMerchant ? merchantNavItems : isOrg ? orgNavItems : baseNavItems).filter((i) => i.href !== '/notifications' && (isMerchant || i.href !== SHOP))
    );

    // Who the header shows as signed in (sample; comes from the session).
    const ORG_PAGE = '/organizations/pickle-tornado';
    const store = merchants[PREVIEW_STORE_SLUG];
    let me = $derived(
        isMerchant
            ? { initials: store.initials, name: store.name, sub: `${store.kind} · Merchant account`, href: storeHref(store.slug), cta: 'View public store', color: store.color, rounded: 'rounded-lg' }
            : isOrg
            ? { initials: 'PT', name: 'Pickle Tornado', sub: 'Band · Organization account', href: ORG_PAGE, cta: 'View organization page', color: 'bg-purple-700', rounded: 'rounded-lg' }
            : { initials: 'MR', name: 'Mara Reyes', sub: 'Producer · Session guitarist', href: '/profile', cta: 'View profile', color: 'bg-orange-700', rounded: 'rounded-full' }
    );
    const notifications = /** @type {(typeof baseNavItems)[number]} */ (baseNavItems.find((i) => i.href === '/notifications'));

    let dark = $state(false);

    // Highlight the section for the current URL, however the user got here.
    /** @param {string} href */
    const isActive = (href) =>
        href === '/' ? page.url.pathname === '/' : page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);

    onMount(() => {
        dark = document.documentElement.classList.contains('dark');
        // "Match system" follows the device as it switches between light and dark.
        const media = matchMedia('(prefers-color-scheme: dark)');
        const follow = () => { if (loadTheme() === 'system') dark = applyTheme('system'); };
        media.addEventListener('change', follow);
        return () => media.removeEventListener('change', follow);
    });

    // Where the user was before this page (in-app only), so the bell can toggle back.
    /** @type {string | null} */
    let previousPath = $state(null);
    afterNavigate(({ from, to }) => {
        if (from?.url && to?.url && from.url.pathname !== to.url.pathname) previousPath = from.url.pathname + from.url.search;
    });

    /** On Notifications, the bell takes you back where you were. @param {MouseEvent} e */
    function onBell(e) {
        if (!isActive('/notifications')) return;
        e.preventDefault();
        if (previousPath) history.back();
        else goto('/dashboard');
    }

    // ---- Profile menu ----
    let menuOpen = $state(false);
    /** @type {HTMLDivElement | undefined} */
    let menuWrap = $state();
    /** @type {HTMLButtonElement | undefined} */
    let menuButton = $state();
    /** @type {HTMLDivElement | undefined} */
    let menuList = $state();

    const baseMenuGroups = [
        [
            { label: 'My profile', href: '/profile', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0' },
            { label: 'Edit profile', href: '/profile/edit', icon: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4' },
            { label: 'My organizations', href: '/organizations', icon: 'M6 3h12v18H6zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5' },
            { label: 'Projects', href: '/projects', icon: 'M3 6h6l2 2h10v11H3z' },
            { label: 'Bookmarks', href: '/bookmarks', icon: 'M6 3h12v18l-6-4-6 4z' },
            { label: 'Analytics', href: '/analytics', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' }
        ],
        [
            { label: 'Settings & privacy', href: '/settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z' },
            { label: 'Help & support', href: '/settings?section=help', icon: 'M12 22a10 10 0 100-20 10 10 0 000 20zM9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01' }
        ]
    ];
    const orgMenuGroups = [
        [
            { label: 'Organization page', href: ORG_PAGE, icon: 'M6 3h12v18H6zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5' },
            { label: 'Manage organization', href: `${ORG_PAGE}/manage`, icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM4 12h2M18 12h2M12 4v2M12 18v2' },
            { label: 'Listings & auditions', href: `${ORG_PAGE}/manage#listings`, icon: 'M4 8h16v12H4zM9 8V4h6v4M4 13h16' },
            { label: 'Find talent', href: '/discover', icon: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3' },
            { label: 'Activity log', href: `${ORG_PAGE}/activity`, icon: 'M12 8v4l3 2M12 21a9 9 0 100-18 9 9 0 000 18z' },
            { label: 'Events', href: '/events', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
            { label: 'Projects', href: '/projects', icon: 'M3 6h6l2 2h10v11H3z' },
            { label: 'Bookmarks', href: '/bookmarks', icon: 'M6 3h12v18l-6-4-6 4z' },
            { label: 'Analytics', href: '/analytics', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' }
        ],
        baseMenuGroups[1]
    ];
    const merchantMenuGroups = [
        [
            { label: 'Public store', href: storeHref(PREVIEW_STORE_SLUG), icon: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0' },
            { label: 'Store dashboard', href: `${storeHref(PREVIEW_STORE_SLUG)}/manage`, icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
            { label: 'Browse the shop', href: SHOP, icon: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3' },
            { label: 'Bookmarks', href: '/bookmarks', icon: 'M6 3h12v18l-6-4-6 4z' }
        ],
        baseMenuGroups[1]
    ];
    const shopItem = { label: 'Shop', href: SHOP, icon: 'M6 8h12l-1 12H7zM9 8a3 3 0 016 0', phoneOnly: true };
    let menuGroups = $derived(
        isMerchant ? merchantMenuGroups
        : isOrg ? [orgMenuGroups[0], [shopItem], orgMenuGroups[1]]
        : [baseMenuGroups[0], [...musicianItems.map((i) => ({ ...i, phoneOnly: true })), shopItem], baseMenuGroups[1]]
    );

    /** @returns {HTMLElement[]} */
    const menuItems = () => Array.from(menuList?.querySelectorAll('[role="menuitem"]') ?? []);

    async function openMenu(focus = 0) {
        menuOpen = true;
        await tick();
        const items = menuItems();
        items.at(focus)?.focus();
    }

    function closeMenu(returnFocus = false) {
        menuOpen = false;
        if (returnFocus) menuButton?.focus();
    }

    /** @param {KeyboardEvent} e */
    function onMenuKey(e) {
        const items = menuItems();
        const i = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
        if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
        else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
        else if (e.key === 'End') { e.preventDefault(); items.at(-1)?.focus(); }
        else if (e.key === 'Tab') closeMenu();
    }

    /** @param {KeyboardEvent} e */
    function onButtonKey(e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(0); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); openMenu(-1); }
    }

    /** @param {PointerEvent} e */
    function onWindowPointer(e) {
        if (menuOpen && menuWrap && !menuWrap.contains(/** @type {Node} */ (e.target))) closeMenu();
    }

    // Close when the page changes (a menu link was followed, or back/forward).
    $effect(() => {
        page.url.pathname;
        menuOpen = false;
    });

    // Signing out must happen on the server: it ends the session and clears the
    // HttpOnly session cookie, so nothing here can keep a user signed in or out.
    // Until that endpoint exists, this only returns to the sign-in page.
    async function logOut() {
        closeMenu();
        if (!(await confirm.ask({ title: 'Log out of Acoustoverse?', body: 'You’ll need to sign in again to see your feed and messages.', confirmLabel: 'Log out' }))) return;
        toasts.show({ title: 'Signed out', body: 'See you soon.' });
        await goto('/auth');
    }

    // PREVIEW ONLY: switch between the musician, organization and store views to try them. A real
    // account has one type, set by the server; this control must not ship.
    // The organization and store are offered only to their official team members (cosmetic here:
    // the layout's server load checks membership too, and a real server checks it on every action).
    const previewOrgRole = memberRole(PREVIEW_ORG_SLUG);
    const previewOrgName = /** @type {Record<string, any>} */ (orgs)[PREVIEW_ORG_SLUG]?.name ?? 'organization';
    const previewStoreRole = storeRole(PREVIEW_STORE_SLUG);
    /** @type {{ type: import('#lib/accountType.svelte.js').AccountType, label: string, role?: string }[]} */
    let switchTargets = $derived([
        ...(account.type !== 'musician' ? [{ type: /** @type {const} */ ('musician'), label: 'Switch to musician view' }] : []),
        ...(account.type !== 'organization' && previewOrgRole ? [{ type: /** @type {const} */ ('organization'), label: `Act as ${previewOrgName}`, role: previewOrgRole }] : []),
        ...(account.type !== 'merchant' && previewStoreRole ? [{ type: /** @type {const} */ ('merchant'), label: `Act as ${store.name}`, role: `Store · ${previewStoreRole}` }] : [])
    ]);
    const activity = useOrgActivity();

    /** @param {import('#lib/accountType.svelte.js').AccountType} type */
    async function switchView(type) {
        if (!switchTargets.some((t) => t.type === type)) return;
        closeMenu();
        // Taking on (or putting down) the organization's identity is logged for the whole team.
        if (isOrg) activity.record(PREVIEW_ORG_SLUG, 'Access', 'Stopped acting as the organization');
        if (type === 'organization') activity.record(PREVIEW_ORG_SLUG, 'Access', 'Started acting as the organization');
        setAccountType(account, type);
        toasts.show({ title: type === 'musician' ? 'Back to your musician account' : `Now acting as ${type === 'merchant' ? store.name : previewOrgName}`, tone: 'info' });
        await goto('/dashboard');
    }

    function toggleTheme() {
        dark = saveTheme(dark ? 'light' : 'dark');
    }
</script>

<!-- Below lg the bar stays fixed at the top; layout.css pads the body by its height. -->
<header id="app-header" class="fixed inset-x-0 top-0 z-40 w-full border-b border-stone-200 bg-white pt-[env(safe-area-inset-top)] lg:static lg:z-auto dark:border-stone-800 dark:bg-stone-900">
    <div class="flex min-h-16 items-center gap-2.5 px-4 short:min-h-12 sm:gap-4 lg:gap-4 xl:gap-6 lg:px-16 tall:min-h-[4.25rem] tall:gap-4 tall:px-8">
        <!-- Logo -->
        <a href="/dashboard" aria-label="Acoustoverse, home" class="flex shrink-0 items-center gap-2.5">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white short:h-8 short:w-8 short:rounded-lg lg:h-8 lg:w-8 lg:rounded-lg tall:h-10 tall:w-10 tall:rounded-xl">
                <svg class="h-6 w-6 lg:h-5 lg:w-5 tall:h-6 tall:w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                    <circle cx="7" cy="12" r="1.5" fill="currentColor" />
                    <path d="M11.5 8.5a5 5 0 010 7M15.5 5.5a10 10 0 010 13" />
                </svg>
            </span>
            <span class="brand-word hidden text-lg font-bold text-stone-900 sm:inline tall:hidden dark:text-stone-100">Acoustoverse</span>
        </a>

        <!-- Search -->
        <label class="relative min-w-0 max-w-md flex-1 lg:min-w-[9rem]">
            <span class="sr-only">Search</span>
            <svg class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500 lg:h-4 lg:w-4 tall:h-5 tall:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
            </svg>
            <input
                type="search"
                placeholder={wide.current ? 'Search people, organizations, works' : 'Search'}
                aria-label="Search people, organizations, works"
                class="h-11 w-full rounded-xl border border-stone-200 bg-stone-100 pl-11 pr-3 text-base short:h-9 short:rounded-lg lg:h-10 lg:rounded-lg lg:pl-10 lg:text-sm tall:h-11 tall:rounded-xl tall:pl-11 tall:text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-400 dark:focus:bg-stone-800 dark:focus:ring-orange-900"
            />
        </label>

        <!-- Navigation -->
        <nav class="ml-auto hidden self-stretch items-stretch gap-1 lg:flex">
            {#each navItems as item}
                <a
                    href={item.href}
                    onclick={item.href === '/notifications' ? onBell : undefined}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    class="relative flex min-w-13 flex-col items-center justify-center gap-1 border-b-[3px] px-1.5 text-xs transition-colors xl:min-w-16 xl:px-2 tall:min-w-16 tall:px-1.5 tall:text-[0.8125rem]
                        {isActive(item.href)
                            ? 'border-orange-600 text-stone-900 dark:text-stone-100'
                            : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}"
                >
                    <span class="relative">
                        <svg class="h-5 w-5 tall:h-6 tall:w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d={item.icon} />
                        </svg>

                        {#if badge(item) > 0}
                            <span class="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-700 px-1 text-[10px] font-bold text-white">
                                {badge(item)}<span class="sr-only"> unread</span>
                            </span>
                        {/if}

                        {#if item.dot && inbox.unread > 0}
                            <span class="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-700 dark:border-stone-900"></span>
                        {/if}
                    </span>
                    <span class="nav-label">{item.label}</span>
                </a>
            {/each}
        </nav>

        <!-- Profile and theme -->
        <div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-3 lg:ml-2">
            <a href="/notifications" onclick={onBell} aria-label={isActive('/notifications') ? 'Close notifications' : inbox.unread > 0 ? `Notifications, ${inbox.unread} unread` : 'Notifications'} aria-current={isActive('/notifications') ? 'page' : undefined}
               class="relative flex h-11 w-11 items-center justify-center rounded-xl short:h-9 short:w-9 lg:hidden {isActive('/notifications') ? 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-400' : 'text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'}">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={notifications.icon} /></svg>
                {#if inbox.unread > 0}
                    <span class="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-700 dark:border-stone-900" aria-hidden="true"></span>
                {/if}
            </a>
            <div bind:this={menuWrap} class="relative">
            <button
                bind:this={menuButton}
                type="button"
                aria-label="Open profile menu"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls="profile-menu"
                onclick={() => (menuOpen ? closeMenu() : openMenu())}
                onkeydown={onButtonKey}
                class="flex cursor-pointer h-11 w-11 items-center justify-center {me.rounded} {me.color} short:h-9 short:w-9 lg:h-9 lg:w-9 tall:h-10 tall:w-10 ring-offset-2 ring-offset-white dark:ring-offset-stone-900 {menuOpen ? 'ring-2 ring-orange-600' : ''} text-sm font-bold text-white lg:text-xs tall:text-sm">
                {me.initials}
            </button>

            {#if menuOpen}
                <div
                    bind:this={menuList}
                    id="profile-menu"
                    role="menu"
                    tabindex="-1"
                    aria-label="Profile menu"
                    onkeydown={onMenuKey}
                    class="absolute right-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-900"
                >
                    <a href={me.href} role="menuitem" class="flex items-center gap-3 px-4 py-3 outline-none hover:bg-stone-50 focus-visible:bg-stone-100 dark:hover:bg-stone-800 dark:focus-visible:bg-stone-800">
                        <span class="flex h-10 w-10 shrink-0 items-center justify-center {me.rounded} {me.color} text-sm font-bold text-white" aria-hidden="true">{me.initials}</span>
                        <span class="min-w-0">
                            <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{me.name}</span>
                            <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{me.sub}</span>
                            <span class="mt-0.5 block text-xs font-semibold text-orange-700 dark:text-orange-400">{me.cta}</span>
                        </span>
                    </a>

                    {#each menuGroups as group}
                        <div class="my-1 border-t border-stone-200 dark:border-stone-700 {/** @type {any} */ (group[0]).phoneOnly ? 'lg:hidden' : ''}" role="separator"></div>
                        {#each group as item}
                            <a
                                href={item.href}
                                role="menuitem"
                                aria-current={isActive(item.href) ? 'page' : undefined}
                                class="{/** @type {any} */ (item).phoneOnly ? 'lg:hidden' : ''} flex items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-stone-50 focus-visible:bg-stone-100 dark:hover:bg-stone-800 dark:focus-visible:bg-stone-800 {isActive(item.href) ? 'font-semibold text-orange-700 dark:text-orange-400' : 'text-stone-700 dark:text-stone-300'}"
                            >
                                <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
                                {item.label}
                            </a>
                        {/each}
                    {/each}

                    <div class="my-1 border-t border-stone-200 dark:border-stone-700" role="separator"></div>
                    {#each switchTargets as t (t.type)}
                    <button
                        type="button"
                        role="menuitem"
                        onclick={() => switchView(t.type)}
                        class="flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm text-stone-700 outline-none hover:bg-stone-50 focus-visible:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 dark:focus-visible:bg-stone-800"
                    >
                        <svg class="h-4 w-4 shrink-0 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3" /></svg>
                        <span class="min-w-0 flex-1">{t.label}{#if t.role}<span class="block text-xs text-stone-500 dark:text-stone-400">{t.role}</span>{/if}</span>
                        <span class="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">Preview</span>
                    </button>
                    {/each}
                    <button
                        type="button"
                        role="menuitem"
                        onclick={logOut}
                        class="flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm text-red-700 outline-none hover:bg-red-50 focus-visible:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 dark:focus-visible:bg-red-950/40"
                    >
                        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" /></svg>
                        Log out
                    </button>
                </div>
            {/if}
            </div>
            <button type="button" aria-label="Toggle dark mode" aria-pressed={dark} onclick={toggleTheme} class="flex cursor-pointer h-11 w-11 items-center justify-center rounded-xl short:h-9 short:w-9 lg:h-9 lg:w-9 lg:rounded-lg tall:h-10 tall:w-10 tall:rounded-xl text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
                <svg class="h-6 w-6 lg:h-5 lg:w-5 tall:h-6 tall:w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
                </svg>
            </button>
        </div>
    </div>
</header>

<svelte:window onpointerdown={onWindowPointer} />

<!-- Phones and tablets: the main sections as a bottom tab bar (Notifications lives in the top bar).
     The body gets matching bottom padding in layout.css so nothing hides behind it. -->
<nav id="mobile-tabbar" aria-label="Main" class="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-stone-800 dark:bg-stone-900/95">
    <ul class="grid h-16 short:h-11" style="grid-template-columns: repeat({tabItems.length}, minmax(0, 1fr))">
        {#each tabItems as item}
            <li>
                <a
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    class="relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium leading-none short:gap-0 {isActive(item.href) ? 'text-orange-700 dark:text-orange-400' : 'text-stone-600 dark:text-stone-400'}"
                >
                    {#if isActive(item.href)}<span class="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-orange-600" aria-hidden="true"></span>{/if}
                    <span class="relative">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
                        {#if badge(item) > 0}
                            <span class="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-700 px-1 text-[10px] font-bold text-white">{badge(item)}<span class="sr-only"> unread</span></span>
                        {/if}
                    </span>
                    <span class="max-w-full truncate px-0.5 short:sr-only">{item.label}</span>
                </a>
            </li>
        {/each}
    </ul>
</nav>