<script>
    let { community, messageHref = '#' } = $props();

    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const heading = 'text-sm font-semibold text-stone-900 dark:text-stone-100';
</script>

<aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-72">
    <section class={card}>
        <h2 class={heading}>About</h2>
        <p class="mt-2 text-sm text-stone-700 dark:text-stone-300">{community.about}</p>
        <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">Created {community.created} · {community.approval}</p>
    </section>

    {#if community.rules.length}
        <section class={card}>
            <h2 class={heading}>Rules</h2>
            <ol class="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700 dark:text-stone-300">
                {#each community.rules as rule}
                    <li>{rule}</li>
                {/each}
            </ol>
        </section>
    {/if}

    {#if community.moderators.length}
        <section class={card}>
            <h2 class={heading}>Moderators</h2>
            <ul class="mt-3 space-y-2.5">
                {#each community.moderators as mod}
                    <li class="flex items-center gap-2.5 text-sm">
                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {mod.color}" aria-hidden="true">{mod.initials}</span>
                        {#if mod.href}
                            <a href={mod.href} class="font-medium text-stone-900 hover:underline dark:text-stone-100">{mod.name}</a>
                        {:else}
                            <span class="font-medium text-stone-900 dark:text-stone-100">{mod.name}</span>
                        {/if}
                    </li>
                {/each}
            </ul>
            <a href={messageHref} class="mt-3 inline-block text-xs font-medium text-orange-700 hover:underline dark:text-orange-400">Message moderators</a>
        </section>
    {/if}
</aside>
