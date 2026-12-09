<script>
    import Header from '../components/Header.svelte';

    let { data } = $props();

    // Accept and decline only change the UI; the API checks the invitation belongs to this user.
    /** @type {Record<number, 'accepted' | 'declined'>} */
    let answered = $state({});

    /** Roles that can manage an organization (UI hint; the server enforces it). */
    const MANAGERS = ['Owner', 'Admin'];

    /** @type {Record<string, string>} */
    const roleClass = {
        Owner: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
        Admin: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
        Editor: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
    };

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const outline = 'inline-flex h-8 cursor-pointer items-center rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'inline-flex h-8 cursor-pointer items-center rounded-lg bg-orange-600 px-3 text-xs font-semibold text-white hover:bg-orange-700';
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="flex flex-col gap-6">
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">My organizations</h1>
                    <p class="text-sm text-stone-500 dark:text-stone-400">Bands, studios, labels and venues you’re part of.</p>
                </div>
                <a href="/organizations/new" class="inline-flex h-9 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">+ Create organization</a>
            </div>

            {#if data.invitations.length}
                <section>
                    <h2 class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Invitations</h2>
                    <ul class="mt-2 flex flex-col gap-3">
                        {#each data.invitations as inv (inv.id)}
                            <li class="{card} flex flex-wrap items-center gap-3 p-4">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white {inv.avatarColor}" aria-hidden="true">{inv.initials}</span>
                                <p class="min-w-0 flex-1 text-sm text-stone-700 dark:text-stone-300">
                                    <span class="font-semibold text-stone-900 dark:text-stone-100">{inv.from}</span>
                                    invited you to join
                                    <a href={inv.href} class="font-semibold text-orange-700 hover:underline dark:text-orange-400">{inv.name}</a>
                                    as <span class="font-semibold text-stone-900 dark:text-stone-100">{inv.role}</span>.
                                    <span class="block text-xs text-stone-500 dark:text-stone-400">{inv.type} · {inv.when}</span>
                                </p>
                                {#if answered[inv.id]}
                                    <span class="text-xs font-medium text-stone-500 dark:text-stone-400" role="status">
                                        {answered[inv.id] === 'accepted' ? `You joined ${inv.name}.` : 'Invitation declined.'}
                                    </span>
                                {:else}
                                    <div class="flex basis-full justify-end gap-2 sm:basis-auto">
                                        <button type="button" class={outline} onclick={() => (answered[inv.id] = 'declined')}>Decline</button>
                                        <button type="button" class={primary} onclick={() => (answered[inv.id] = 'accepted')}>Accept</button>
                                    </div>
                                {/if}
                            </li>
                        {/each}
                    </ul>
                </section>
            {/if}

            <section>
                <h2 class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Your organizations · {data.mine.length}</h2>
                <ul class="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {#each data.mine as org (org.slug)}
                        <li class="{card} flex flex-col overflow-hidden">
                            <a href={org.href} class="block h-16 {org.coverColor}" aria-hidden="true" tabindex="-1"></a>
                            <div class="flex flex-1 flex-col p-4 pt-0">
                                <span class="-mt-7 flex h-14 w-14 items-center justify-center rounded-lg border-2 border-white text-base font-bold text-white dark:border-stone-900 {org.avatarColor}" aria-hidden="true">{org.initials}</span>
                                <div class="mt-2 flex items-start justify-between gap-2">
                                    <a href={org.href} class="text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{org.name}</a>
                                    <span class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium {roleClass[org.role] ?? 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'}">{org.role}</span>
                                </div>
                                <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{org.type} · {org.location}</p>
                                <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                    {org.followers} followers{#if org.openings} · {org.openings} open {org.openings === 1 ? 'position' : 'positions'}{/if}
                                </p>
                                <div class="mt-4 flex gap-2">
                                    <a href={org.href} class="{outline} flex-1 justify-center">View page</a>
                                    {#if MANAGERS.includes(org.role)}
                                        <a href="{org.href}/manage" class="{primary} flex-1 justify-center">Manage</a>
                                    {/if}
                                </div>
                            </div>
                        </li>
                    {:else}
                        <li class="rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">You’re not part of any organizations yet.</li>
                    {/each}
                </ul>
            </section>
        </div>
    </div>
</div>
