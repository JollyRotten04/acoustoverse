<script>
    let people = $state([
        { name: 'Mara Reyes', initials: 'MR', description: 'Singer-songwriter and producer', image: null, type: "individual" },
        { name: 'The Velvet Static', initials: 'VS', description: 'Indie rock band from Los Angeles', image: null, type: "group" },
        { name: 'Echoes of Tomorrow', initials: 'ET', description: 'Electronic music duo', image: null, type: "group" },
        { name: 'Luna Waves', initials: 'LW', description: 'Dream pop artist from New York', image: null, type: "individual" }
    ]);

    let visible = $derived(people.slice(0, 2));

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

<div class="box-border flex h-fit flex-col p-3 bg-white shadow rounded-lg">

    <div class="flex justify-between">

        <h2 class="mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100">People You May Know</h2>

        <p class="text-blue-500 text-underline text-xs cursor-pointer font-bold">See all</p>
    </div>

    {#if visible.length === 0}
        <p class="text-xs text-stone-500 dark:text-stone-400">No more requests right now.</p>
    {/if}

    <div class="flex flex-col gap-2">
        {#each visible as person (person.name)}
            <div class="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800">
                <div class="flex items-center gap-2">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-700 text-xs font-bold text-white" aria-hidden="true">
                        {person.initials}
                    </div>
                    <div class="flex min-w-0 flex-col">
                        <span class="truncate text-xs font-medium text-stone-900 dark:text-stone-100">{person.name}</span>
                        <span class="truncate text-[11px] text-stone-500 dark:text-stone-400">{person.description}</span>
                    </div>
                </div>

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
                            class="h-7 flex-1 cursor-pointer rounded-md border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-200 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-700"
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