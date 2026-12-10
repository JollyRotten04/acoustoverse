<script>
    import Icon from '#lib/Icon.svelte';
    import { opportunityHref } from '#lib/opportunities.js';

    // Votes are local UI state; the server records one vote per member.
    let { discussion } = $props();

    let vote = $state(0); // -1, 0 or 1

    let score = $derived(discussion.votes + vote);

    /** @param {number} dir */
    function cast(dir) {
        vote = vote === dir ? 0 : dir;
    }

    const voteButton = 'flex h-6 w-6 cursor-pointer items-center justify-center rounded text-xs hover:bg-stone-100 dark:hover:bg-stone-800';
</script>

<article class="flex gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex w-8 shrink-0 flex-col items-center gap-0.5 pt-0.5">
        <button type="button" aria-label="Upvote" aria-pressed={vote === 1} onclick={() => cast(1)}
                class="{voteButton} {vote === 1 ? 'text-orange-700 dark:text-orange-400' : 'text-stone-500'}"><Icon name="up" /></button>
        <span class="text-sm font-semibold text-stone-900 dark:text-stone-100" aria-label="{score} votes">{score}</span>
        <button type="button" aria-label="Downvote" aria-pressed={vote === -1} onclick={() => cast(-1)}
                class="{voteButton} {vote === -1 ? 'text-orange-700 dark:text-orange-400' : 'text-stone-500'}"><Icon name="down" /></button>
    </div>

    <div class="min-w-0 flex-1">
        <p class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
            <span class="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white {discussion.author.color}" aria-hidden="true">{discussion.author.initials}</span>
            {#if discussion.author.href}
                <a href={discussion.author.href} class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{discussion.author.name}</a>
            {:else}
                <span class="font-semibold text-stone-900 dark:text-stone-100">{discussion.author.name}</span>
            {/if}
            <span>· {discussion.author.role} · {discussion.age}</span>
            {#if discussion.category}
                <span class="ml-1 rounded-full bg-stone-100 px-2 py-0.5 font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{discussion.category}</span>
            {/if}
        </p>

        <h3 class="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">{discussion.title}</h3>
        {#if discussion.body}
            <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">{discussion.body}</p>
        {/if}
        {#if discussion.image}
            <div class="mt-3 flex h-40 items-center justify-center rounded-lg bg-stone-900 text-xs text-stone-400 dark:bg-stone-950">[Image: {discussion.image}]</div>
        {/if}

        <p class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
            <span>{discussion.replies} {discussion.replies === 1 ? 'reply' : 'replies'}</span>
            {#if discussion.lastReply}<span>Last reply {discussion.lastReply}</span>{/if}
            {#if discussion.opportunitySlug}
                <a href={opportunityHref(discussion.opportunitySlug)} class="font-medium text-orange-700 hover:underline dark:text-orange-400">Linked opportunity</a>
            {/if}
            {#if discussion.eventHref}
                <a href={discussion.eventHref} class="font-medium text-orange-700 hover:underline dark:text-orange-400">Linked event</a>
            {/if}
        </p>
    </div>
</article>
