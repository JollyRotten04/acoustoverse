<script>
    // "Ask for a recommendation" dialog (UI preview).
    // In production the server must check the person is one of your connections, rate-limit
    // requests, and deliver the request as a notification. Nothing they write appears on your
    // profile until you approve it. The message is sent as plain text.

    let {
        open = $bindable(false),
        /** People who already have a request from you (by id), so they can't be asked twice. */
        /** @type {string[]} */
        alreadyAsked = [],
        /** @type {(request: { id: string, name: string, relationship: string }) => void} */
        onsend = () => {}
    } = $props();

    // Sample connections. Only connections can be asked.
    const connections = [
        { id: 'jonah-okafor', name: 'Jonah Okafor', headline: 'Composer · Songwriter', initials: 'JO', color: 'bg-blue-700' },
        { id: 'tom-ashby', name: 'Tom Ashby', headline: 'Studio manager, Northlight Studio', initials: 'TA', color: 'bg-stone-700' },
        { id: 'rui-santos', name: 'Rui Santos', headline: 'Vocalist, The Velvet Static', initials: 'RS', color: 'bg-teal-700' },
        { id: 'ines-costa', name: 'Inês Costa', headline: 'Keys · Arranger', initials: 'IC', color: 'bg-indigo-700' },
        { id: 'bruno-faria', name: 'Bruno Faria', headline: 'Drummer', initials: 'BF', color: 'bg-amber-700' }
    ];
    const RELATIONSHIPS = [
        'We worked on a release together',
        'They hired me for sessions or gigs',
        'I hired them',
        'We play in the same band',
        'They taught or mentored me',
        'Other'
    ];
    const MAX_MESSAGE = 500;

    /** @type {HTMLDialogElement | undefined} */
    let dialog = $state();
    let query = $state('');
    /** @type {string | null} */
    let personId = $state(null);
    let relationship = $state(RELATIONSHIPS[0]);
    let message = $state('');
    let messageEdited = $state(false);
    let tried = $state(false);

    let person = $derived(connections.find((c) => c.id === personId) ?? null);
    let matches = $derived(
        connections.filter((c) => !query.trim() || `${c.name} ${c.headline}`.toLowerCase().includes(query.trim().toLowerCase()))
    );
    let draft = $derived(
        person
            ? `Hi ${person.name.split(' ')[0]}, would you write a short recommendation for my profile? It would mean a lot coming from you — a few lines about what it was like working together is plenty. Thank you!`
            : ''
    );
    let text = $derived(messageEdited ? message : draft);

    $effect(() => {
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        else if (!open && dialog.open) dialog.close();
    });

    function reset() {
        query = ''; personId = null; relationship = RELATIONSHIPS[0]; message = ''; messageEdited = false; tried = false;
    }
    function close() { reset(); open = false; }

    /** @param {SubmitEvent} e */
    function submit(e) {
        e.preventDefault();
        tried = true;
        if (!person || !text.trim()) return;
        onsend({ id: person.id, name: person.name, relationship });
        close();
    }
</script>

<dialog
    bind:this={dialog}
    aria-labelledby="ask-rec-title"
    oncancel={(e) => { e.preventDefault(); close(); }}
    class="m-auto w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
>
    <form onsubmit={submit} novalidate class="flex flex-col gap-4 p-5 sm:p-6">
        <div class="flex items-start justify-between gap-3">
            <div>
                <h2 id="ask-rec-title" class="m-0 text-lg font-bold">Ask for a recommendation</h2>
                <p class="m-0 mt-0.5 text-sm text-stone-500 dark:text-stone-400">Ask one of your connections to vouch for your work.</p>
            </div>
            <button type="button" onclick={close} aria-label="Close" class="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        </div>

        <!-- Who -->
        <fieldset class="m-0 border-0 p-0">
            <legend class="text-sm font-medium">Who are you asking?</legend>
            {#if person}
                <div class="mt-2 flex items-center gap-3 rounded-xl border border-orange-300 bg-orange-50/60 p-2.5 dark:border-orange-800 dark:bg-orange-950/30">
                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white {person.color}" aria-hidden="true">{person.initials}</span>
                    <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-semibold">{person.name}</span>
                        <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{person.headline}</span>
                    </span>
                    <button type="button" onclick={() => (personId = null)} class="cursor-pointer text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">Change</button>
                </div>
            {:else}
                <label for="rec-search" class="sr-only">Search your connections</label>
                <input id="rec-search" bind:value={query} type="search" autocomplete="off" placeholder="Search your connections"
                    class="mt-2 h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800" />
                <ul class="m-0 mt-2 max-h-56 list-none overflow-y-auto rounded-xl border border-stone-200 p-0 dark:border-stone-700">
                    {#each matches as c (c.id)}
                        {@const asked = alreadyAsked.includes(c.id)}
                        <li class="border-t border-stone-100 first:border-t-0 dark:border-stone-800">
                            <button type="button" disabled={asked} onclick={() => { personId = c.id; messageEdited = false; }}
                                class="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-stone-800">
                                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {c.color}" aria-hidden="true">{c.initials}</span>
                                <span class="min-w-0 flex-1">
                                    <span class="block truncate text-sm font-semibold">{c.name}</span>
                                    <span class="block truncate text-xs text-stone-500 dark:text-stone-400">{asked ? 'Already asked — waiting for a reply' : c.headline}</span>
                                </span>
                            </button>
                        </li>
                    {:else}
                        <li class="px-3 py-4 text-center text-sm text-stone-500 dark:text-stone-400">No connections match “{query}”.</li>
                    {/each}
                </ul>
                {#if tried}<p class="m-0 mt-1 text-xs text-red-700 dark:text-red-400" role="alert">Choose who to ask.</p>{/if}
            {/if}
        </fieldset>

        {#if person}
            <div>
                <label for="rec-relationship" class="block text-sm font-medium">How do you know each other?</label>
                <select id="rec-relationship" bind:value={relationship}
                    class="mt-1 h-10 w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800">
                    {#each RELATIONSHIPS as r}<option>{r}</option>{/each}
                </select>
            </div>

            <div>
                <label for="rec-message" class="block text-sm font-medium">Message</label>
                <textarea id="rec-message" rows="5" maxlength={MAX_MESSAGE} value={text}
                    oninput={(e) => { messageEdited = true; message = e.currentTarget.value; }}
                    class="mt-1 w-full resize-y rounded-lg border border-stone-300 bg-white p-3 text-sm outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800"></textarea>
                <p class="m-0 text-right text-xs text-stone-500 dark:text-stone-400">{text.length}/{MAX_MESSAGE}</p>
                {#if tried && !text.trim()}<p class="m-0 text-xs text-red-700 dark:text-red-400" role="alert">Add a short message.</p>{/if}
            </div>
        {/if}

        <p class="m-0 rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            They’ll get a notification and can choose whether to write one. Nothing appears on your profile until you approve it.
        </p>

        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onclick={close} class="h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700">Cancel</button>
            <button type="submit" class="h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Send request</button>
        </div>
    </form>
</dialog>
