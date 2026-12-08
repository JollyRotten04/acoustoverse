<script>
    import { onMount } from 'svelte';
    import { page } from '$app/state';

    const navItems = [
        { label: 'Home', href: '/dashboard', icon: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6' },
        { label: 'Network', href: '/network', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0114 0v1M16 3.5a4 4 0 010 7.5M18 14.5a6 6 0 014 5.5v1' },
        { label: 'Discover', href: '/discover', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z' },
        { label: 'Opportunities', href: '/opportunities', icon: 'M4 8h16v12H4zM9 8V4h6v4M4 13h16' },
        { label: 'Messages', href: '/messages', icon: 'M4 4h16v12H9l-5 4z', count: 3 },
        { label: 'Notifications', href: '/notifications', icon: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4', dot: true }
    ];

    let dark = $state(false);

    // Highlight the section for the current URL, however the user got here.
    /** @param {string} href */
    const isActive = (href) =>
        href === '/' ? page.url.pathname === '/' : page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);

    onMount(() => {
        dark = document.documentElement.classList.contains('dark');
    });

    function toggleTheme() {
        dark = !dark;
        document.documentElement.classList.toggle('dark', dark);
        try {
            localStorage.setItem('theme', dark ? 'dark' : 'light');
        } catch {}
    }
</script>

<header class="w-full border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
    <div class="mx-auto flex min-h-16 max-w-7xl items-center gap-6 px-6">
        <!-- Logo -->
        <a href="/dashboard" class="flex shrink-0 items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                    <circle cx="7" cy="12" r="1.5" fill="currentColor" />
                    <path d="M11.5 8.5a5 5 0 010 7M15.5 5.5a10 10 0 010 13" />
                </svg>
            </span>
            <span class="hidden text-lg font-bold text-stone-900 sm:inline dark:text-stone-100">Acoustoverse</span>
        </a>

        <!-- Search -->
        <label class="relative min-w-0 max-w-md flex-1">
            <span class="sr-only">Search</span>
            <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
            </svg>
            <input
                type="search"
                placeholder="Search people, organizations, works"
                class="h-10 w-full rounded-lg border border-stone-200 bg-stone-100 pl-10 pr-3 text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder:text-stone-400 dark:focus:bg-stone-800 dark:focus:ring-orange-900"
            />
        </label>

        <!-- Navigation -->
        <nav class="ml-auto hidden self-stretch items-stretch gap-1 lg:flex">
            {#each navItems as item}
                <a
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    class="relative flex min-w-16 flex-col items-center justify-center gap-1 border-b-[3px] px-2 text-xs transition-colors
                        {isActive(item.href)
                            ? 'border-orange-600 text-stone-900 dark:text-stone-100'
                            : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}"
                >
                    <span class="relative">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d={item.icon} />
                        </svg>

                        {#if item.count}
                            <span class="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-700 px-1 text-[10px] font-bold text-white">
                                {item.count}
                            </span>
                        {/if}

                        {#if item.dot}
                            <span class="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-700 dark:border-stone-900"></span>
                        {/if}
                    </span>
                    <span>{item.label}</span>
                </a>
            {/each}
        </nav>

        <!-- Profile and theme -->
        <div class="ml-auto flex shrink-0 items-center gap-3 lg:ml-2">
            <button type="button" aria-label="Open profile menu" class="flex cursor-pointer h-9 w-9 items-center justify-center rounded-full bg-orange-700 text-xs font-bold text-white">
                MR
            </button>
            <button type="button" aria-label="Toggle dark mode" aria-pressed={dark} onclick={toggleTheme} class="flex cursor-pointer h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
                </svg>
            </button>
        </div>
    </div>
</header>