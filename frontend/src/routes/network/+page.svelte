<script>
    import Header from '../components/Header.svelte';
    import NetworkNav from '../components/Network/NetworkNav.svelte';
    import Invitations from '../components/Network/Invitations.svelte';
    import OrgInvitations from '../components/Network/OrgInvitations.svelte';
    import Suggestions from '../components/Network/Suggestions.svelte';
    import PersonRow from '../components/Network/PersonRow.svelte';

    let { data } = $props();

    // Local copies so Accept / Ignore / Decline update the counts right away.
    let received = $state(data.received);
    let sent = $state(data.sent);
    let orgInvitations = $state(data.orgInvitations);

    /** @type {Record<string, any[]>} */
    const lists = data.lists;

    let items = $derived([
        { id: 'invitations', label: 'Requests', count: received.length },
        { id: 'connections', label: 'Connections', count: lists.connections.length },
        { id: 'following', label: 'Following', count: lists.following.length },
        { id: 'followers', label: 'Followers', count: lists.followers.length },
        { id: 'organizations', label: 'Organizations', count: lists.organizations.length },
        { id: 'communities', label: 'Communities', count: lists.communities.length },
        { id: 'projects', label: 'Projects', count: lists.projects.length },
        { id: 'blocked', label: 'Blocked accounts', separated: true }
    ]);

    let current = $derived(items.find((i) => i.id === data.view));
    let title = $derived(data.view === 'suggestions' ? 'People you may know' : (current?.label ?? 'Network'));
</script>

<div class="flex h-full flex-col dark:bg-stone-900">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-start">

            <div class="w-full shrink-0 lg:sticky lg:top-0 lg:w-64">
                <NetworkNav {items} active={data.view} />
            </div>

            <main class="flex min-w-0 flex-1 flex-col gap-4">
                {#if data.view === 'invitations'}
                    <Invitations bind:received bind:sent />
                    <OrgInvitations bind:invitations={orgInvitations} />
                    <Suggestions
                        title="People you may know — producers and engineers near Lisbon"
                        suggestions={data.suggestions}
                        limit={4}
                        seeAllHref="?view=suggestions"
                    />
                {:else if data.view === 'suggestions'}
                    <Suggestions title="People you may know" suggestions={data.suggestions} />
                {:else}
                    <section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
                        <h1 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">{title}</h1>
                        {#if lists[data.view]?.length}
                            <ul class="mt-2 divide-y divide-stone-200 dark:divide-stone-800">
                                {#each lists[data.view] as person (person.id)}
                                    <li><PersonRow {person} size="sm" /></li>
                                {/each}
                            </ul>
                        {:else}
                            <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">Nothing here yet.</p>
                        {/if}
                    </section>
                {/if}
            </main>
        </div>
    </div>
</div>
