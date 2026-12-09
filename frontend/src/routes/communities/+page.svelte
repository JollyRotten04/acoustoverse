<script>
    import Header from '../components/Header.svelte';
    import { communityHref } from '#lib/communities.js';

    let { data } = $props();

    /** @type {string[]} */
    let requested = $state([]);
    /** @type {string[]} */
    let joinedNow = $state([]);

    /** @param {any} c */
    function join(c) {
        // UI only: the server adds the member or files the request.
        if (c.privacy === 'Private') {
            requested = requested.includes(c.slug) ? requested.filter((s) => s !== c.slug) : [...requested, c.slug];
        } else if (!joinedNow.includes(c.slug)) {
            joinedNow = [...joinedNow, c.slug];
        }
    }

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
</script>

{#snippet communityCard(/** @type {any} */ c, /** @type {boolean} */ member)}
    <li class="{card} flex flex-col overflow-hidden">
        <a href={communityHref(c.slug)} class="block h-14 {c.coverColor}" aria-hidden="true" tabindex="-1"></a>
        <div class="flex flex-1 flex-col p-4 pt-0">
            <span class="-mt-6 flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white text-sm font-bold text-white dark:border-stone-900 {c.avatarColor}" aria-hidden="true">{c.initials}</span>
            <a href={communityHref(c.slug)} class="mt-2 text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{c.name}</a>
            <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{c.privacy} · {c.members.toLocaleString('en-GB')} members · {c.reach}</p>
            <p class="mt-2 line-clamp-2 flex-1 text-xs text-stone-600 dark:text-stone-400">{c.about}</p>
            {#if member || joinedNow.includes(c.slug)}
                <a href={communityHref(c.slug)} class="mt-3 inline-flex h-8 items-center justify-center rounded-lg border border-stone-300 text-xs font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800">Open</a>
            {:else}
                <button
                    type="button"
                    onclick={() => join(c)}
                    aria-pressed={requested.includes(c.slug)}
                    class="mt-3 h-8 cursor-pointer rounded-lg text-xs font-semibold {requested.includes(c.slug)
                        ? 'border border-stone-300 text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800'
                        : 'bg-orange-600 text-white hover:bg-orange-700'}"
                >
                    {requested.includes(c.slug) ? 'Request sent' : c.privacy === 'Private' ? 'Request to join' : '+ Join'}
                </button>
            {/if}
        </div>
    </li>
{/snippet}

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-6">
            <div>
                <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">Communities</h1>
                <p class="text-sm text-stone-500 dark:text-stone-400">Spaces to talk shop with people in your corner of music.</p>
            </div>

            <section>
                <h2 class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Your communities</h2>
                <ul class="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {#each data.joined as c (c.slug)}
                        {@render communityCard(c, true)}
                    {:else}
                        <li class="text-sm text-stone-500">You haven’t joined any communities yet.</li>
                    {/each}
                </ul>
            </section>

            {#if data.suggested.length}
                <section>
                    <h2 class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Suggested for you</h2>
                    <ul class="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {#each data.suggested as c (c.slug)}
                            {@render communityCard(c, false)}
                        {/each}
                    </ul>
                </section>
            {/if}
        </div>
    </div>
</div>
