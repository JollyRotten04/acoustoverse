<script>
    const links = [
        { label: 'My organizations', href: '/organizations', icon: 'M6 3h12v18H6zM9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5' },
        { label: 'Communities', href: '/communities', icon: 'M12 10a3 3 0 100-6 3 3 0 000 6zM7 20v-2a5 5 0 0110 0v2M5 13a2 2 0 100-4 2 2 0 000 4zM19 13a2 2 0 100-4 2 2 0 000 4zM2 19v-1a3 3 0 014-3M22 19v-1a3 3 0 00-4-3' },
        { label: 'Projects', href: '/projects', icon: 'M3 6h6l2 2h10v11H3z' },
        { label: 'Events', href: '/events', icon: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4' },
        { label: 'Bookmarks', href: '/bookmarks', icon: 'M6 3h12v18l-6-4-6 4z' }
    ];

    const card = 'overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
</script>

<!-- Shortcuts -->
<nav aria-label="Shortcuts" class="{card} p-2 w-full">
    {#each links as link}
        <a href={link.href} class="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d={link.icon} />
            </svg>
            {link.label}
        </a>
    {/each}
</nav>