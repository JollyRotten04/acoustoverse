<script>
    import Icon from '#lib/Icon.svelte';
    // Integrations (UI preview).
    // Real connections are made on the server: OAuth happens there, tokens are stored encrypted
    // and never reach the browser, and the server checks the user may manage the chosen owner
    // (themselves, or an organization where they are owner/admin). Nothing here holds a token.

    let { onstatus = /** @type {(text: string) => void} */ (() => {}) } = $props();

    const owners = [
        { id: 'me', label: 'Me', canManage: true },
        { id: 'velvet', label: 'The Velvet Static', canManage: true, role: 'Owner' },
        { id: 'northlight', label: 'Northlight Studio', canManage: false, role: 'Editor' }
    ];

    /** Catalogue of services. Icons are initials on a brand-neutral tint (no third-party logos). */
    const services = {
        spotify: { name: 'Spotify', short: 'Sp', color: 'bg-emerald-700', kind: 'Music catalog', blurb: 'Imports releases and artist metadata to your portfolio.' },
        youtube: { name: 'YouTube', short: 'Yt', color: 'bg-red-700', kind: 'Video', blurb: 'Embeds your videos and live performances where permitted.' },
        soundcloud: { name: 'SoundCloud', short: 'Sc', color: 'bg-orange-600', kind: 'Audio', blurb: 'Imports tracks you publish to your portfolio.' },
        apple: { name: 'Apple Music', short: 'Am', color: 'bg-stone-900', kind: 'Music catalog', blurb: 'Link releases and artist pages.' },
        google: { name: 'Google', short: 'G', color: 'bg-blue-700', kind: 'Sign-in & calendar', blurb: 'Sign in with Google and add events to your calendar.' },
        discord: { name: 'Discord', short: 'D', color: 'bg-indigo-600', kind: 'Community', blurb: 'Show your server on your profile.' }
    };
    /** @typedef {keyof typeof services} ServiceId */

    /**
     * @typedef {{ id: ServiceId, state: 'connected' | 'reauth', details: string[], note?: string, lastSync: string }} Connection
     * @type {Record<string, Connection[]>}
     */
    let connections = $state({
        me: [
            { id: 'spotify', state: 'connected', details: ['Account: mara.reyes', 'Permissions: profile read, library read'], lastSync: 'today, 08:14' },
            { id: 'youtube', state: 'connected', details: ['Channel: Mara Reyes Music', 'Permissions: read-only'], lastSync: 'yesterday' },
            { id: 'soundcloud', state: 'reauth', details: ['3 retries failed — authorization error'], note: 'Access expired on 29 Nov. Your existing portfolio entries are unaffected; new tracks won’t import until you reconnect.', lastSync: '28 Nov' }
        ],
        velvet: [
            { id: 'spotify', state: 'connected', details: ['Artist: The Velvet Static', 'Permissions: profile read'], lastSync: 'today, 06:30' }
        ],
        northlight: [
            { id: 'google', state: 'connected', details: ['Calendar: Northlight bookings', 'Permissions: calendar events'], lastSync: 'today, 09:02' }
        ]
    });

    let owner = $state('me');
    let ownerInfo = $derived(owners.find((o) => o.id === owner) ?? owners[0]);
    let connected = $derived(connections[owner] ?? []);
    let available = $derived(
        /** @type {ServiceId[]} */ (Object.keys(services)).filter((id) => !connected.some((c) => c.id === id))
    );

    /** @type {string | null} */
    let syncing = $state(null);
    /** @type {string | null} */
    let confirmDisconnect = $state(null);
    let suggesting = $state(false);
    let suggestion = $state('');
    const MAX_SUGGESTION = 80;

    /** @param {ServiceId} id */
    function sync(id) {
        syncing = id;
        // Preview only: the server runs the sync and reports back.
        setTimeout(() => {
            const c = connections[owner].find((x) => x.id === id);
            if (c) c.lastSync = 'just now';
            syncing = null;
            onstatus(`${services[id].name} synced.`);
        }, 900);
    }

    /** @param {ServiceId} id */
    function disconnect(id) {
        connections[owner] = connections[owner].filter((c) => c.id !== id);
        confirmDisconnect = null;
        onstatus(`${services[id].name} disconnected. We’ve asked ${services[id].name} to revoke access.`);
    }

    /** @param {ServiceId} id */
    function connect(id) {
        // Real flow: redirect to the provider's own sign-in page via our server, then back here.
        connections[owner] = [
            ...connections[owner],
            { id, state: 'connected', details: ['Permissions: read-only'], lastSync: 'just now' }
        ];
        onstatus(`${services[id].name} connected.`);
    }

    /** @param {ServiceId} id */
    function reconnect(id) {
        const c = connections[owner].find((x) => x.id === id);
        if (c) {
            c.state = 'connected';
            c.note = undefined;
            c.details = ['Permissions: read-only'];
            c.lastSync = 'just now';
        }
        onstatus(`${services[id].name} reconnected.`);
    }

    function sendSuggestion() {
        const text = suggestion.trim().slice(0, MAX_SUGGESTION);
        if (!text) return;
        suggesting = false;
        suggestion = '';
        onstatus('Thanks — we’ve noted your suggestion.');
    }

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const outline = 'h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
    const danger = 'h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40';
    const primary = 'h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50';
</script>

<!-- Whose integrations -->
<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
    <p class="m-0 text-xs font-medium text-stone-500 dark:text-stone-400" id="integrations-owner">Managing integrations for</p>
    <div role="radiogroup" aria-labelledby="integrations-owner" class="flex overflow-x-auto rounded-lg bg-stone-100 p-1 [scrollbar-width:none] dark:bg-stone-800">
        {#each owners as o}
            <button
                type="button"
                role="radio"
                aria-checked={owner === o.id}
                onclick={() => { owner = o.id; confirmDisconnect = null; }}
                class="h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3 text-sm font-medium {owner === o.id ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-stone-100' : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}"
            >{o.label}</button>
        {/each}
    </div>
</div>

{#if !ownerInfo.canManage}
    <p role="note" class="m-0 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-600 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-300">
        You’re an {ownerInfo.role} at {ownerInfo.label}. Only owners and admins can connect or change its integrations.
    </p>
{/if}

<!-- Connected -->
<section class={card} aria-labelledby="int-connected">
    <div class="flex items-center justify-between border-b border-stone-200 px-4 py-3 sm:px-5 dark:border-stone-800">
        <h3 id="int-connected" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Connected</h3>
        <span class="text-xs text-stone-500 dark:text-stone-400">{connected.length} {connected.length === 1 ? 'connection' : 'connections'}</span>
    </div>

    {#if connected.length}
        <ul class="m-0 list-none divide-y divide-stone-200 p-0 dark:divide-stone-800">
            {#each connected as c (c.id)}
                {@const s = services[c.id]}
                <li class="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:px-5 {c.state === 'reauth' ? 'bg-red-50/60 dark:bg-red-950/20' : ''}">
                    <div class="flex min-w-0 flex-1 gap-3">
                        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white {s.color}" aria-hidden="true">{s.short}</span>
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <p class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">{s.name}</p>
                                {#if c.state === 'connected'}
                                    <span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"><span class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true"></span>Connected</span>
                                {:else}
                                    <span class="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-400"><Icon name="alert" />Needs re-authorization</span>
                                {/if}
                                <span class="text-xs text-stone-500 dark:text-stone-400">{s.kind}</span>
                            </div>
                            <p class="m-0 mt-1 text-sm text-stone-700 dark:text-stone-300">{c.note ?? s.blurb}</p>
                            <p class="m-0 mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-stone-500 dark:text-stone-400">
                                <span>{c.state === 'reauth' ? 'Last successful sync' : 'Last sync'}: {c.lastSync}</span>
                                {#each c.details as d}<span>{d}</span>{/each}
                            </p>
                        </div>
                    </div>

                    <div class="flex flex-wrap justify-end gap-2 sm:shrink-0">
                        {#if confirmDisconnect === c.id}
                            <span class="self-center text-xs text-stone-600 dark:text-stone-300">Disconnect {s.name}?</span>
                            <button type="button" class={outline} onclick={() => (confirmDisconnect = null)}>Cancel</button>
                            <button type="button" class="{primary} !bg-red-700 hover:!bg-red-800" onclick={() => disconnect(c.id)}>Disconnect</button>
                        {:else}
                            {#if c.state === 'reauth'}
                                <button type="button" class={primary} disabled={!ownerInfo.canManage} onclick={() => reconnect(c.id)}>Reconnect</button>
                            {:else}
                                <button type="button" class={outline} disabled={!ownerInfo.canManage || syncing === c.id} onclick={() => sync(c.id)}>{syncing === c.id ? 'Syncing…' : 'Sync now'}</button>
                                <button type="button" class={outline} disabled={!ownerInfo.canManage} onclick={() => onstatus(`${s.name} settings open here once connected to the server.`)}>Settings</button>
                            {/if}
                            <button type="button" class={danger} disabled={!ownerInfo.canManage} onclick={() => (confirmDisconnect = c.id)}>Disconnect</button>
                        {/if}
                    </div>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="m-0 px-5 py-6 text-center text-sm text-stone-500 dark:text-stone-400">No services connected yet.</p>
    {/if}
</section>

<!-- Available -->
<section aria-labelledby="int-available">
    <h3 id="int-available" class="m-0 mb-2 text-base font-bold text-stone-900 dark:text-stone-100">Available</h3>
    <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {#each available as id (id)}
            {@const s = services[id]}
            <li class="{card} flex flex-col gap-3 p-4">
                <div class="flex items-center gap-3">
                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white {s.color}" aria-hidden="true">{s.short}</span>
                    <div class="min-w-0">
                        <p class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">{s.name}</p>
                        <p class="m-0 text-xs text-stone-500 dark:text-stone-400">{s.kind}</p>
                    </div>
                </div>
                <p class="m-0 flex-1 text-sm text-stone-600 dark:text-stone-300">{s.blurb}</p>
                <button type="button" class="{outline} w-full" disabled={!ownerInfo.canManage} onclick={() => connect(id)} aria-label="Connect {s.name}">Connect</button>
            </li>
        {/each}

        <li class="{card} flex flex-col gap-3 border-dashed bg-stone-50 p-4 dark:bg-stone-900/60">
            <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-200 text-base font-bold text-stone-600 dark:bg-stone-700 dark:text-stone-300" aria-hidden="true">+</span>
                <div>
                    <p class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">More coming</p>
                    <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Suggest a service</p>
                </div>
            </div>
            {#if suggesting}
                <form class="flex flex-col gap-2" onsubmit={(e) => { e.preventDefault(); sendSuggestion(); }}>
                    <label for="suggest-service" class="sr-only">Service name</label>
                    <input id="suggest-service" bind:value={suggestion} maxlength={MAX_SUGGESTION} placeholder="e.g. Bandcamp" class="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800" />
                    <div class="flex gap-2">
                        <button type="button" class="{outline} flex-1" onclick={() => { suggesting = false; suggestion = ''; }}>Cancel</button>
                        <button type="submit" class="{primary} flex-1" disabled={!suggestion.trim()}>Send</button>
                    </div>
                </form>
            {:else}
                <p class="m-0 flex-1 text-sm text-stone-600 dark:text-stone-300">Tell us which platforms you use.</p>
                <button type="button" class="{outline} w-full" onclick={() => (suggesting = true)}>Suggest</button>
            {/if}
        </li>
    </ul>
</section>

<!-- How connections are handled -->
<aside class="flex gap-3 rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-900 dark:bg-orange-950/20">
    <svg class="mt-0.5 h-5 w-5 shrink-0 text-orange-700 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
    <div>
        <p class="m-0 text-sm font-bold text-stone-900 dark:text-stone-100">How we handle your connections</p>
        <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-300">Authorization happens on Acoustoverse’s servers. Access tokens are encrypted and never sent to your browser. You can disconnect at any time, and we revoke access with the provider where they support it.</p>
    </div>
</aside>
