<script>
    // One row in a people/organization list. Avatar and name link to the
    // person's page when one exists.
    let { person, children = undefined, size = 'md', showProfileLink = false } = $props();

    let avatar = $derived(size === 'sm' ? 'h-9 w-9 text-xs' : 'h-11 w-11 text-sm');
    let label = $derived(person.kind === 'organization' ? 'View page' : 'View profile');
</script>

<div class="group/row flex flex-wrap items-start gap-x-3 gap-y-2 rounded-xl sm:flex-nowrap px-2 py-3 transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/40">
    <svelte:element
        this={person.href ? 'a' : 'span'}
        href={person.href}
        tabindex={person.href ? -1 : undefined}
        aria-hidden="true"
        class="flex shrink-0 items-center justify-center font-semibold text-white ring-2 ring-white dark:ring-stone-900 {avatar} {person.kind === 'organization' ? 'rounded-lg' : 'rounded-full'} {person.color}"
    >
        {person.initials}
    </svelte:element>

    <div class="min-w-0 flex-1">
        {#if person.href}
            <a href={person.href} class="block truncate text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{person.name}</a>
        {:else}
            <p class="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{person.name}</p>
        {/if}
        <p class="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">{person.meta}</p>
        {#if person.message}
            <p class="mt-2 border-l-2 border-stone-300 pl-2.5 text-xs italic leading-relaxed text-stone-600 dark:border-stone-600 dark:text-stone-300">“{person.message}”</p>
        {/if}
        {#if showProfileLink && person.href}
            <a
                href={person.href}
                class="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-orange-700 hover:underline dark:text-orange-400"
                aria-label="{label}: {person.name}"
            >
                {label}
                <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </a>
        {/if}
    </div>

    {#if children}
        <div class="flex shrink-0 basis-full items-center justify-end gap-1.5 sm:basis-auto sm:self-center">
            {@render children()}
        </div>
    {/if}
</div>
