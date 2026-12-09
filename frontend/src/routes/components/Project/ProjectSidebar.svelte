<script>
    // Approve, decline and resend only change the UI. The API must check the viewer is an
    // owner or lead before acting on any invitation or join request.

    /**
     * @typedef {{ name: string, initials: string, color: string, role: string, part: string, href: string | null, isOrg?: boolean }} Participant
     * @typedef {{ id: number, name: string, initials: string, color: string, type: string, part: string, href: string | null, sent?: boolean }} Pending
     */

    /** @type {{ participants: Participant[], pending: Pending[], canManage?: boolean, onapprove?: (p: Pending) => void, ondecline?: (p: Pending) => void, onresend?: (p: Pending) => void }} */
    let { participants, pending, canManage = false, onapprove = () => {}, ondecline = () => {}, onresend = () => {} } = $props();

    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const heading = 'text-sm font-semibold text-stone-900 dark:text-stone-100';
    const outline = 'h-8 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-900 hover:bg-stone-100 disabled:cursor-default disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-8 cursor-pointer rounded-lg bg-orange-600 px-3 text-xs font-semibold text-white hover:bg-orange-700';
</script>

{#snippet person(/** @type {any} */ p, /** @type {string} */ sub)}
    <span class="flex h-9 w-9 shrink-0 items-center justify-center text-xs font-bold text-white {p.isOrg ? 'rounded-lg' : 'rounded-full'} {p.color}" aria-hidden="true">{p.initials}</span>
    <span class="min-w-0 flex-1">
        {#if p.href}
            <a href={p.href} class="block truncate text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{p.name}</a>
        {:else}
            <span class="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{p.name}</span>
        {/if}
        <span class="block text-xs text-stone-500 dark:text-stone-400">{sub}</span>
    </span>
{/snippet}

<aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-80">
    <section class={card}>
        <h2 class={heading}>Participants</h2>
        <ul class="mt-3 space-y-3">
            {#each participants as p (p.name)}
                <li class="flex items-center gap-3">{@render person(p, `${p.role} · ${p.part}`)}</li>
            {/each}
        </ul>
    </section>

    {#if canManage && pending.length}
        <section class={card}>
            <h2 class={heading}>Pending</h2>
            <ul class="mt-3 space-y-4">
                {#each pending as p (p.id)}
                    <li>
                        <div class="flex items-center gap-3">
                            {@render person(p, `${p.type === 'invited' ? 'Invited' : 'Requested to join'} · ${p.part}`)}
                            {#if p.type === 'invited'}
                                <button type="button" class={outline} disabled={p.sent} onclick={() => onresend(p)}>{p.sent ? 'Sent' : 'Resend'}</button>
                            {/if}
                        </div>
                        {#if p.type === 'request'}
                            <div class="mt-2 grid grid-cols-2 gap-2">
                                <button type="button" class={outline} onclick={() => ondecline(p)}>Decline</button>
                                <button type="button" class={primary} onclick={() => onapprove(p)}>Approve</button>
                            </div>
                        {/if}
                    </li>
                {/each}
            </ul>
        </section>
    {/if}

    <p class="px-1 text-xs text-stone-500 dark:text-stone-400">When this project ships, contributions can become credits on the released creative work.</p>
</aside>
