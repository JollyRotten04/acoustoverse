<script>
    // Mock data: every entry has a matching page under /profile/[slug] or
    // /organizations/[slug]. Replace with suggestions from the API later.
    let people = $state([
        { slug: 'jonah-okafor', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', description: 'Composer and songwriter', image: null, type: 'individual' },
        { slug: 'the-velvet-static', name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', description: 'Indie soul band from Lisbon', image: null, type: 'group' },
        { slug: 'ana-lima', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', description: 'Violinist and singer-songwriter', image: null, type: 'individual' },
        { slug: 'harbour-records', name: 'Harbour Records', initials: 'HR', color: 'bg-amber-700', description: 'Independent soul and folk label', image: null, type: 'group' }
    ]);

    let visible = $derived(people.slice(0, 2));

    /** @param {{ slug: string, type: string }} person */
    const profileHref = (person) =>
        `${person.type === 'group' ? '/organizations' : '/profile'}/${encodeURIComponent(person.slug)}`;

    function remove(person) {
        people = people.filter((p) => p !== person);
    }

    function confirmRequest(person) {
        // TODO: call your API to accept the request
        remove(person);
    }

    function deleteRequest(person) {
        // TODO: call your API to delete the request
        remove(person);
    }
</script>

<div class="box-border flex h-fit flex-col overflow-hidden rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">

    <div class="flex justify-between">

        <h2 class="mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100">People You May Know</h2>

        <a href="/network?view=suggestions" class="text-xs font-medium text-orange-700 hover:underline dark:text-orange-400">See all</a>
    </div>

    {#if visible.length === 0}
        <p class="text-xs text-stone-500 dark:text-stone-400">No more requests right now.</p>
    {/if}

    <div class="flex flex-col gap-2">
        {#each visible as person (person.name)}
            <div class="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700/50">
                <a href={profileHref(person)} class="group flex items-center gap-2">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold text-white {person.type === 'group' ? 'rounded-lg' : 'rounded-full'} {person.color ?? 'bg-orange-700'}" aria-hidden="true">
                        {person.initials}
                    </div>
                    <div class="flex min-w-0 flex-col">
                        <span class="truncate text-xs font-medium text-stone-900 group-hover:underline dark:text-stone-100">{person.name}</span>
                        <span class="truncate text-[11px] text-stone-500 dark:text-stone-400">{person.description}</span>
                    </div>
                </a>

                <div class="mt-1.5 flex gap-1.5">

                    {#if person.type === 'individual'}
                        <button
                            type="button"
                            onclick={() => confirmRequest(person)}
                            class="h-7 flex-1 cursor-pointer rounded-md bg-orange-600 text-xs font-semibold text-white hover:bg-orange-700"
                        >
                            Confirm
                        </button>
                        <button
                            type="button"
                            onclick={() => deleteRequest(person)}
                            class="h-7 flex-1 cursor-pointer rounded-md border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-200 dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-700"
                        >
                            Delete
                        </button>
                    {:else if person.type === 'group'}
                        <button
                            type="button"
                            onclick={() => confirmRequest(person)}
                            class="h-7 flex-1 cursor-pointer rounded-md bg-orange-600 text-xs font-semibold text-white hover:bg-orange-700"
                        >
                            Follow
                        </button>
                    {/if}
                </div>
            </div>
        {/each}
    </div>
</div>