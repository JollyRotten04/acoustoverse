<script>
    let {
        organizations = [],
        isOwner = true,
        oncreate = () => {}
    } = $props();
</script>

<section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
    <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Organizations</h2>

    {#if organizations.length}
        <ul class="mt-3 space-y-3">
            {#each organizations as org (org.id)}
                <li>
                    <a href={org.href} class="group flex items-center gap-3">
                        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white {org.color}" aria-hidden="true">
                            {org.initials}
                        </div>
                        <div class="min-w-0">
                            <p class="truncate text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{org.name}</p>
                            <p class="text-xs text-stone-500 dark:text-stone-400">{org.role}</p>
                        </div>
                    </a>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-3 text-sm text-stone-500 dark:text-stone-400">Not part of any organization yet.</p>
    {/if}

    {#if isOwner}
        <button
            type="button"
            onclick={oncreate}
            class="mt-4 h-9 w-full cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
        >
            + Create organization
        </button>
    {/if}
</section>
