<script>
    let { invitations = $bindable([]) } = $props();

    /** @param {any} invite */
    function decline(invite) {
        // TODO: POST to the API.
        invitations = invitations.filter((i) => i.id !== invite.id);
    }
</script>

{#if invitations.length}
    <section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
        <h2 class="text-sm font-semibold text-stone-900 dark:text-stone-100">Organization invitations</h2>
        <ul class="mt-3 space-y-3">
            {#each invitations as invite (invite.id)}
                <li class="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
                    <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white {invite.color}" aria-hidden="true">{invite.initials}</span>
                    <div class="min-w-0 flex-1">
                        <p class="text-sm text-stone-900 dark:text-stone-100">
                            <a href={invite.href} class="font-semibold hover:underline">{invite.org}</a>
                            invited you to join as <strong class="font-semibold">{invite.role}</strong>
                        </p>
                        <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Invited by {invite.invitedBy} · {invite.expires}</p>
                    </div>
                    <div class="flex shrink-0 basis-full items-center justify-end gap-2 sm:basis-auto">
                        <button type="button" onclick={() => decline(invite)} class="h-8 cursor-pointer rounded-md px-3 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100">Decline</button>
                        <!-- Review page shows the role's permissions before joining. -->
                        <a href="{invite.href}?invitation={encodeURIComponent(invite.id)}" class="inline-flex h-8 items-center rounded-md border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">Review &amp; join</a>
                    </div>
                </li>
            {/each}
        </ul>
    </section>
{/if}
