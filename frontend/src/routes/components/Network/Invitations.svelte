<script>
    import PersonRow from './PersonRow.svelte';

    let {
        received = $bindable([]),
        sent = $bindable([])
    } = $props();

    let tab = $state('received');
    let status = $state('');

    /** @param {any} person */
    function accept(person) {
        // TODO: POST to the API; only remove once it succeeds.
        received = received.filter((p) => p.id !== person.id);
        status = `You’re now connected with ${person.name}.`;
    }

    /** @param {any} person */
    function ignore(person) {
        // TODO: POST to the API.
        received = received.filter((p) => p.id !== person.id);
        status = `Invitation from ${person.name} ignored.`;
    }

    /** @param {any} person */
    function withdraw(person) {
        // TODO: DELETE via the API.
        sent = sent.filter((p) => p.id !== person.id);
        status = `Invitation to ${person.name} withdrawn.`;
    }

    let list = $derived(tab === 'received' ? received : sent);

    const ghost = 'h-8 cursor-pointer rounded-md px-3 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100';
    const primary = 'h-8 cursor-pointer rounded-md bg-orange-600 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-orange-700';
    const segment = 'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors';
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100">Invitations</h1>
        <div role="tablist" aria-label="Invitation type" class="flex gap-0.5 rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800">
            <button
                type="button"
                role="tab"
                aria-selected={tab === 'received'}
                onclick={() => (tab = 'received')}
                class="{segment} {tab === 'received' ? 'bg-white font-semibold text-stone-900 shadow-sm dark:bg-stone-900 dark:text-stone-100' : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'}"
            >
                Received ({received.length})
            </button>
            <button
                type="button"
                role="tab"
                aria-selected={tab === 'sent'}
                onclick={() => (tab = 'sent')}
                class="{segment} {tab === 'sent' ? 'bg-white font-semibold text-stone-900 shadow-sm dark:bg-stone-900 dark:text-stone-100' : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'}"
            >
                Sent ({sent.length})
            </button>
        </div>
    </div>

    <p class="sr-only" aria-live="polite">{status}</p>

    {#if list.length}
        <ul class="-mx-2 mt-3 divide-y divide-stone-100 dark:divide-stone-800">
            {#each list as person (person.id)}
                <li>
                    <PersonRow {person} showProfileLink>
                        {#if tab === 'received'}
                            <button type="button" class={ghost} onclick={() => ignore(person)}>Ignore</button>
                            <button type="button" class={primary} onclick={() => accept(person)}>Accept</button>
                        {:else}
                            <button type="button" class={ghost} onclick={() => withdraw(person)}>Withdraw</button>
                        {/if}
                    </PersonRow>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">
            {tab === 'received' ? 'No pending invitations.' : 'No sent invitations.'}
        </p>
    {/if}

    {#if status}
        <p class="mt-3 text-sm text-emerald-700 dark:text-emerald-400" aria-hidden="true">{status}</p>
    {/if}
</section>
