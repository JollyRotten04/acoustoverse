<script>
    import Header from '../components/Header.svelte';
    import NetworkNav from '../components/Network/NetworkNav.svelte';
    import Invitations from '../components/Network/Invitations.svelte';
    import OrgInvitations from '../components/Network/OrgInvitations.svelte';
    import Suggestions from '../components/Network/Suggestions.svelte';
    import PersonRow from '../components/Network/PersonRow.svelte';
    import Pager, { pageOf } from '#lib/Pager.svelte';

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
    // 5 per page; back to page 1 whenever the section changes.
    const PER_PAGE = 5;
    let page = $state(1);
    $effect.pre(() => {
        data.view;
        page = 1;
    });
    let list = $derived(lists[data.view] ?? []);
    let shownList = $derived(pageOf(list, page, PER_PAGE));
    let shownSuggestions = $derived(pageOf(data.suggestions, page, PER_PAGE));

    /** @type {HTMLElement | undefined} */
    let top = $state();
    const toTop = () => top?.scrollIntoView({ block: 'start', behavior: 'smooth' });

    let title = $derived(data.view === 'suggestions' ? 'People you may know' : (current?.label ?? 'Network'));
</script>

<div class="flex h-full flex-col dark:bg-stone-900">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mb-4">
            <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Network</h1>
            <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Your connections, followers, organizations and communities.</p>
        </div>
        <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:items-start">

            <div class="w-full shrink-0 lg:sticky lg:top-0 lg:w-64">
                <NetworkNav {items} active={data.view} />
            </div>

            <main bind:this={top} class="flex min-w-0 flex-1 scroll-mt-4 flex-col gap-4">
                {#if data.view === 'invitations'}
                    <Invitations bind:received bind:sent />
                    <OrgInvitations bind:invitations={orgInvitations} />
                    <Suggestions
                        title="People you may know — producers and engineers near Lisbon"
                        suggestions={data.suggestions}
                        limit={10}
                        layout="row"
                        seeAllHref="?view=suggestions"
                    />
                {:else if data.view === 'suggestions'}
                    <Suggestions title="People you may know" suggestions={shownSuggestions} />
                    <Pager bind:page total={data.suggestions.length} perPage={PER_PAGE} label="Suggestions pages" onchange={toTop} />
                {:else}
                    <section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">{title}</h2>
                        {#if list.length}
                            <ul class="mt-2 divide-y divide-stone-200 dark:divide-stone-800">
                                {#each shownList as person (person.id)}
                                    <li><PersonRow {person} size="sm" /></li>
                                {/each}
                            </ul>
                            <div class="mt-3 border-t border-stone-200 pt-3 empty:hidden dark:border-stone-800"><Pager bind:page total={list.length} perPage={PER_PAGE} label="{title} pages" onchange={toTop} /></div>
                        {:else}
                            <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">Nothing here yet.</p>
                        {/if}
                    </section>
                {/if}
            </main>
        </div>
    </div>
</div>
