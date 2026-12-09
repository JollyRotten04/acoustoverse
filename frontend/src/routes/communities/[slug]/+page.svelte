<script>
    import Header from '../../components/Header.svelte';
    import CommunityHeader from '../../components/Community/CommunityHeader.svelte';
    import DiscussionCard from '../../components/Community/DiscussionCard.svelte';
    import CommunitySidebar from '../../components/Community/CommunitySidebar.svelte';

    let { data } = $props();

    let community = $derived(data.community);

    const tabs = ['Discussions', 'Members', 'Events', 'About & rules'];

    let tab = $state('Discussions');
    let joined = $state(false);
    let requested = $state(false);
    let sort = $state('Hot');
    let draft = $state('');
    /** @type {any[]} */
    let posted = $state([]);

    // Reset per-page state when moving between communities (before paint, so no flicker).
    $effect.pre(() => {
        joined = data.community.joined;
        requested = false;
        tab = 'Discussions';
        sort = 'Hot';
        draft = '';
        posted = [];
    });

    // Only members of a private community see its content (the loader already strips it).
    let locked = $derived(!data.canSeeContent);

    let filters = $derived(['Hot', 'New', ...community.categories]);

    let discussions = $derived.by(() => {
        const list = [...posted, ...community.discussions];
        if (sort === 'Hot') return list.sort((a, b) => b.votes - a.votes);
        if (sort === 'New') return list.sort((a, b) => a.ageHours - b.ageHours);
        return list.filter((d) => d.category === sort);
    });

    function join() {
        // UI only: the server adds the member or files the request.
        if (joined) return;
        if (community.privacy === 'Private') requested = !requested;
        else joined = true;
    }

    /** @param {SubmitEvent} e */
    function startDiscussion(e) {
        e.preventDefault();
        const title = draft.trim();
        if (!title) return;
        // Svelte escapes this text when rendering; the server must still validate and moderate it.
        posted = [
            {
                id: `new-${posted.length + 1}`,
                author: { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Producer', href: '/profile' },
                age: 'now',
                ageHours: 0,
                category: null,
                title: title.slice(0, 200),
                votes: 0,
                replies: 0
            },
            ...posted
        ];
        draft = '';
        sort = 'New';
    }

    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const empty = 'rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400';
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-4">
            <CommunityHeader
                {community}
                {tabs}
                {joined}
                {requested}
                bind:active={tab}
                onjoin={join}
            />

            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
                <div class="flex min-w-0 flex-1 flex-col gap-3">
                    {#if locked}
                        <section class="{card} text-center">
                            <svg class="mx-auto h-8 w-8 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>
                            <h2 class="mt-2 text-base font-semibold text-stone-900 dark:text-stone-100">This is a private community</h2>
                            <p class="mx-auto mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">
                                Discussions, members and events are visible to members only. {requested ? 'Your request is with the moderators.' : 'Request to join and a moderator will review it.'}
                            </p>
                        </section>
                    {:else if tab === 'Discussions'}
                        <form class="{card} flex items-center gap-3" onsubmit={startDiscussion}>
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-700 text-xs font-bold text-white" aria-hidden="true">MR</span>
                            <input
                                bind:value={draft}
                                maxlength="200"
                                aria-label="Discussion title"
                                placeholder="Start a discussion in {community.name}…"
                                class="h-9 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                            />
                            {#if draft.trim()}
                                <button type="submit" class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Post</button>
                            {/if}
                        </form>

                        <div class="flex flex-wrap gap-2" role="group" aria-label="Sort and filter discussions">
                            {#each filters as f}
                                <button
                                    type="button"
                                    aria-pressed={sort === f}
                                    onclick={() => (sort = f)}
                                    class="h-7 cursor-pointer rounded-full px-3 text-xs font-medium {sort === f
                                        ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                        : 'bg-stone-200/70 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'}"
                                >
                                    {f}
                                </button>
                            {/each}
                        </div>

                        {#if community.pinned && (sort === 'Hot' || sort === 'New')}
                            <article class="flex gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                                <svg class="mt-0.5 h-4 w-8 shrink-0 text-amber-800 dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" /></svg>
                                <div class="min-w-0">
                                    <p class="text-xs text-stone-500 dark:text-stone-400">
                                        <span class="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">Pinned</span>
                                        by Moderators
                                    </p>
                                    <h3 class="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">{community.pinned.title}</h3>
                                    <p class="mt-1 text-xs text-stone-600 dark:text-stone-400">{community.pinned.body}</p>
                                </div>
                            </article>
                        {/if}

                        {#each discussions as discussion (discussion.id)}
                            <DiscussionCard {discussion} />
                        {:else}
                            <p class={empty}>No discussions here yet. Start one above.</p>
                        {/each}
                    {:else if tab === 'Members'}
                        <section class={card}>
                            <div class="flex items-baseline justify-between gap-2">
                                <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Members</h2>
                                <span class="text-xs text-stone-500 dark:text-stone-400">{community.members.toLocaleString('en-GB')} total</span>
                            </div>
                            <ul class="mt-3 divide-y divide-stone-200 dark:divide-stone-800">
                                {#each community.memberList as m (m.name)}
                                    <li class="flex items-center gap-3 py-2.5">
                                        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {m.color}" aria-hidden="true">{m.initials}</span>
                                        <div class="min-w-0 flex-1">
                                            {#if m.href}
                                                <a href={m.href} class="text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{m.name}</a>
                                            {:else}
                                                <span class="text-sm font-semibold text-stone-900 dark:text-stone-100">{m.name}</span>
                                            {/if}
                                            <p class="truncate text-xs text-stone-500 dark:text-stone-400">{m.role}</p>
                                        </div>
                                        {#if m.badge}
                                            <span class="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{m.badge}</span>
                                        {/if}
                                    </li>
                                {:else}
                                    <li class={empty}>No members to show.</li>
                                {/each}
                            </ul>
                        </section>
                    {:else if tab === 'Events'}
                        <section class={card}>
                            <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Upcoming events</h2>
                            <ul class="mt-3 space-y-3">
                                {#each community.events as ev (ev.title)}
                                    <li class="flex items-center gap-3">
                                        <div class="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-stone-900 text-white dark:bg-stone-950">
                                            <span class="text-[10px] font-semibold uppercase text-amber-400">{ev.month}</span>
                                            <span class="text-base font-bold leading-none">{ev.day}</span>
                                        </div>
                                        <div class="min-w-0">
                                            {#if ev.href}
                                                <a href={ev.href} class="text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{ev.title}</a>
                                            {:else}
                                                <p class="text-sm font-semibold text-stone-900 dark:text-stone-100">{ev.title}</p>
                                            {/if}
                                            <p class="text-xs text-stone-500 dark:text-stone-400">{ev.meta}</p>
                                        </div>
                                    </li>
                                {:else}
                                    <li class={empty}>No upcoming events.</li>
                                {/each}
                            </ul>
                        </section>
                    {:else}
                        <section class={card}>
                            <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">About</h2>
                            <p class="mt-2 text-sm text-stone-700 dark:text-stone-300">{community.about}</p>
                            <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">Created {community.created} · {community.approval} · {community.reach}</p>
                            <h3 class="mt-4 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Rules</h3>
                            <ol class="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700 dark:text-stone-300">
                                {#each community.rules as rule}
                                    <li>{rule}</li>
                                {/each}
                            </ol>
                        </section>
                    {/if}
                </div>

                <CommunitySidebar {community} messageHref="/messages" />
            </div>
        </div>
    </div>
</div>
