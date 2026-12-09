<script>
    import { tick } from 'svelte';
    import { safeExternalUrl } from '#lib/safeUrl.js';

    let {
        post = {
            author: {
                name: 'Northlight Studio',
                initials: 'NS',
                color: 'bg-stone-800',
                badge: 'Organization',
                verified: true,
                headline: 'Recording studio · posted by Tom Ashby',
                href: '/organizations/northlight-studio'
            },
            time: '2h',
            audience: 'Public',
            community: null, // { name, initials, color, visibility, href }
            tag: 'Announcement',
            title: '',
            body: 'Live Room B is back after a full acoustic retune. We’re opening weekday tracking slots for January — bands and ensembles up to eight players. Booking details on our profile.',
            image: { src: null, alt: 'Live Room B' },
            work: null, // { title, meta, links, href }
            reactions: 48,
            reacted: false,
            comments: 6,
            actions: ['react', 'comment', 'share'],
            bookmarkable: true,
            bookmarked: false,
            featuredComment: null // { author, initials, color, role, text }
        },
        viewer = { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Producer', href: '/profile' },
        onreact = () => {},
        oncomment = (/** @type {any} */ comment) => {},
        onshare = () => {},
        onbookmark = () => {}
    } = $props();

    let reacted = $state(post.reacted);
    let bookmarked = $state(post.bookmarked);
    let reactions = $state(post.reactions);

    // ---- Comments ----
    // Comments added here only show locally. The API must save them for the signed-in user,
    // check they may see and comment on this post, and moderate the text.
    const MAX_COMMENT = 1000;
    /** @type {any[]} */
    let comments = $state((post.commentList ?? []).map((/** @type {any} */ c) => ({ ...c })));
    let added = $state(0);
    let showComments = $state(false);
    let draft = $state('');
    /** @type {HTMLTextAreaElement | undefined} */
    let commentBox = $state();
    let commentCount = $derived(post.comments + added);
    let link = $derived(safeExternalUrl(post.link));

    async function toggleComments() {
        showComments = !showComments;
        if (showComments) {
            await tick();
            commentBox?.focus();
        }
    }

    /** @param {Event} event */
    function addComment(event) {
        event.preventDefault();
        const text = draft.trim().slice(0, MAX_COMMENT);
        if (!text) return;
        const comment = { id: Date.now(), author: viewer.name, initials: viewer.initials, color: viewer.color, role: viewer.role, href: viewer.href, time: 'Just now', text, mine: true };
        comments = [...comments, comment];
        added += 1;
        draft = '';
        oncomment(comment);
    }

    /** @param {number} id */
    function deleteComment(id) {
        comments = comments.filter((c) => c.id !== id);
        added -= 1;
    }

    const badgeStyle = {
        Organization: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
        Connection: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    };

    const tagStyle = {
        Announcement: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300',
        Release: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
        Discussion: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
    };

    function react() {
        reacted = !reacted;
        reactions += reacted ? 1 : -1;
        onreact(reacted);
    }

    function bookmark() {
        bookmarked = !bookmarked;
        onbookmark(bookmarked);
    }

    const btn =
        'flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-stone-600 sm:gap-1.5 sm:text-sm lg:h-10 lg:gap-2 lg:px-3 lg:text-[0.9375rem] hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800';
</script>

<article class="w-full rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
    {#if post.community}
        <div class="flex items-center gap-2 px-3 pt-3 sm:px-4 text-xs text-stone-500 dark:text-stone-400">
            <span class="flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold text-white {post.community.color}" aria-hidden="true">
                {post.community.initials}
            </span>
            <span>In</span>
            <a href={post.community.href ?? '#'} class="font-medium text-orange-700 hover:underline dark:text-orange-400">{post.community.name}</a>
            <span>· {post.community.visibility}</span>
        </div>
    {/if}

    <!-- Header -->
    <header class="flex items-start gap-3 px-3 pt-3 sm:px-4">
        <a href={post.author.href ?? '#'} class="flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-sm font-bold text-white {post.author.color}" aria-hidden="true" tabindex="-1">
            {post.author.initials}
        </a>
        <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1.5">
                <a href={post.author.href ?? '#'} class="text-sm font-semibold text-stone-900 hover:underline dark:text-stone-100">{post.author.name}</a>
                {#if post.author.badge}
                    <span class="rounded-full px-2 py-0.5 text-[11px] font-medium {badgeStyle[post.author.badge] ?? badgeStyle.Organization}">{post.author.badge}</span>
                {/if}
                {#if post.author.verified}
                    <svg class="h-3.5 w-3.5 text-orange-600" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified">
                        <path d="M12 2l2.4 2 3.1-.3 1 3 2.7 1.6-.9 3 .9 3-2.7 1.6-1 3-3.1-.3L12 22l-2.4-2-3.1.3-1-3L2.8 15.7l.9-3-.9-3L5.5 8l1-3 3.1.3z" />
                        <path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                {/if}
            </div>
            <p class="truncate text-xs text-stone-500 dark:text-stone-400">
                {post.author.headline} · {post.time}{#if post.audience} · {post.audience}{/if}
            </p>
        </div>
        <button type="button" aria-label="More options" class="-mr-1 cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
            </svg>
        </button>
    </header>

    <!-- Content -->
    <div class="px-3 pt-3 sm:px-4">
        {#if post.tag}
            <span class="inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold {tagStyle[post.tag] ?? tagStyle.Discussion}">{post.tag}</span>
        {/if}
        {#if post.title}
            <h3 class="mt-2 text-base font-semibold text-stone-900 dark:text-stone-100">{post.title}</h3>
        {/if}
        {#if post.body}
            <p class="mt-2 text-sm leading-relaxed {post.title ? 'text-stone-600 dark:text-stone-400' : 'text-stone-800 dark:text-stone-200'}">{post.body}</p>
        {/if}
    </div>

    {#if post.audio?.src}
        <div class="mx-3 sm:mx-4 mt-3 flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white" aria-hidden="true">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </span>
            <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-stone-900 dark:text-stone-100">{post.audio.name}</p>
                <audio controls preload="metadata" src={post.audio.src} class="mt-1 h-8 w-full" aria-label="Play {post.audio.name}"></audio>
            </div>
        </div>
    {/if}

    {#if link}
        <a href={link} target="_blank" rel="noopener noreferrer nofollow" class="mx-3 sm:mx-4 mt-3 flex items-center gap-2 truncate rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-stone-50 dark:border-stone-700 dark:text-orange-400 dark:hover:bg-stone-800">
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg>
            <span class="truncate">{link}</span>
        </a>
    {/if}

    {#if post.work}
        <div class="mx-3 sm:mx-4 mt-3 flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800">
            <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white" aria-hidden="true">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </span>
            <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{post.work.title}</p>
                <p class="truncate text-xs text-stone-500 dark:text-stone-400">{post.work.meta}</p>
                {#if post.work.links}
                    <p class="truncate text-xs font-medium text-emerald-700 dark:text-emerald-400">{post.work.links}</p>
                {/if}
            </div>
            {#if post.work.href}
            <a href={post.work.href} class="shrink-0 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-700">
                View work
            </a>
            {/if}
        </div>
    {/if}

    {#if post.image}
        <div class="mt-3 flex aspect-[16/9] w-full items-center justify-center bg-stone-900">
            {#if post.image.src}
                <img src={post.image.src} alt={post.image.alt} class="h-full w-full object-cover" />
            {:else}
                <span class="text-xs text-stone-400">[Photo: {post.image.alt}]</span>
            {/if}
        </div>
    {/if}

    <!-- Actions -->
    <footer class="mt-1 flex items-center gap-0.5 px-1.5 py-1.5 sm:gap-1 sm:px-2 sm:py-2 lg:gap-1.5 lg:px-2.5">
        {#if post.actions.includes('react')}
            <button type="button" onclick={react} aria-pressed={reacted} class="{btn} {reacted ? 'font-medium !text-orange-700 dark:!text-orange-400' : ''}">
                <svg class="h-4 w-4 lg:h-5 lg:w-5" viewBox="0 0 24 24" fill={reacted ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z" />
                </svg>
                <span class="sr-only sm:not-sr-only">{reacted ? 'Reacted' : 'React'}<span aria-hidden="true"> ·</span></span> {reactions}
            </button>
        {/if}
        {#if post.actions.includes('comment')}
            <button type="button" onclick={toggleComments} aria-expanded={showComments} class="{btn} {showComments ? 'font-medium !text-orange-700 dark:!text-orange-400' : ''}">
                <svg class="h-4 w-4 lg:h-5 lg:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H9l-5 4z" /></svg>
                <span class="sr-only sm:not-sr-only">{commentCount === 1 ? 'Comment' : 'Comments'}<span aria-hidden="true"> ·</span></span> {commentCount}
            </button>
        {/if}
        {#if post.actions.includes('reply')}
            <button type="button" onclick={toggleComments} aria-expanded={showComments} class="{btn} {showComments ? 'font-medium !text-orange-700 dark:!text-orange-400' : ''}"><span class="sr-only sm:not-sr-only">Replies<span aria-hidden="true"> ·</span></span><svg class="h-4 w-4 sm:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H9l-5 4z" /></svg> {commentCount}</button>
        {/if}
        {#if post.actions.includes('share')}
            <button type="button" onclick={onshare} class={btn}>
                <svg class="h-4 w-4 lg:h-5 lg:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9" /></svg>
                <span class="sr-only sm:not-sr-only">Share</span>
            </button>
        {/if}
        {#if post.actions.includes('repost')}
            <button type="button" onclick={onshare} class={btn}>
                <svg class="h-4 w-4 lg:h-5 lg:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l4 4-4 4M3 11V9a2 2 0 012-2h16M7 21l-4-4 4-4M21 13v2a2 2 0 01-2 2H3" /></svg>
                <span class="sr-only sm:not-sr-only">Repost</span>
            </button>
        {/if}

        {#if post.bookmarkable}
            <button type="button" onclick={bookmark} aria-pressed={bookmarked} aria-label="Bookmark" class="{btn} ml-auto {bookmarked ? '!text-orange-700 dark:!text-orange-400' : ''}">
                <svg class="h-4 w-4 lg:h-5 lg:w-5" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
            </button>
        {/if}
    </footer>

    {#if showComments}
        <section class="border-t border-stone-200 px-3 py-3 sm:px-4 dark:border-stone-800" aria-label="Comments">
            {#if commentCount > comments.length}
                <p class="mb-2 text-xs text-stone-500 dark:text-stone-400">Showing {comments.length} of {commentCount} comments</p>
            {/if}
            <ul class="space-y-3">
                {#each comments as c (c.id)}
                    <li class="flex gap-2.5">
                        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white {c.color}" aria-hidden="true">{c.initials}</span>
                        <div class="min-w-0 flex-1">
                            <div class="rounded-lg bg-stone-100 px-3 py-2 dark:bg-stone-800">
                                <p class="text-xs">
                                    {#if c.href}
                                        <a href={c.href} class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{c.author}</a>
                                    {:else}
                                        <span class="font-semibold text-stone-900 dark:text-stone-100">{c.author}</span>
                                    {/if}
                                    {#if c.role}<span class="text-stone-500 dark:text-stone-400"> · {c.role}</span>{/if}
                                </p>
                                <p class="whitespace-pre-line break-words text-sm text-stone-800 dark:text-stone-200">{c.text}</p>
                            </div>
                            <p class="mt-1 flex gap-3 px-1 text-[11px] text-stone-500 dark:text-stone-400">
                                <span>{c.time}</span>
                                {#if c.mine}
                                    <button type="button" onclick={() => deleteComment(c.id)} class="cursor-pointer font-medium hover:text-red-600 hover:underline dark:hover:text-red-400">Delete</button>
                                {/if}
                            </p>
                        </div>
                    </li>
                {:else}
                    <li class="text-xs text-stone-500 dark:text-stone-400">No comments yet. Be the first.</li>
                {/each}
            </ul>

            <form onsubmit={addComment} class="mt-3 flex items-start gap-2.5">
                <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white {viewer.color}" aria-hidden="true">{viewer.initials}</span>
                <div class="min-w-0 flex-1">
                    <label for="comment-{post.id}" class="sr-only">Write a comment</label>
                    <textarea
                        id="comment-{post.id}"
                        bind:this={commentBox}
                        bind:value={draft}
                        rows="1"
                        maxlength={MAX_COMMENT}
                        placeholder="Write a comment…"
                        onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey) addComment(e); }}
                        class="field-sizing-content max-h-40 min-h-9 w-full resize-none rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:focus:ring-orange-900"
                    ></textarea>
                    <p class="mt-1 px-1 text-[11px] text-stone-500 dark:text-stone-400">Enter to post · Shift+Enter for a new line</p>
                </div>
                <button type="submit" disabled={!draft.trim()} class="h-9 shrink-0 cursor-pointer rounded-lg bg-orange-600 px-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">Post</button>
            </form>
        </section>
    {:else if post.featuredComment}
        <div class="flex gap-2.5 border-t border-stone-200 px-3 py-3 sm:px-4 dark:border-stone-800">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white {post.featuredComment.color}" aria-hidden="true">
                {post.featuredComment.initials}
            </span>
            <div class="min-w-0 rounded-lg bg-stone-100 px-3 py-2 dark:bg-stone-800">
                <p class="text-xs">
                    <span class="font-semibold text-stone-900 dark:text-stone-100">{post.featuredComment.author}</span>
                    <span class="text-stone-500 dark:text-stone-400"> · {post.featuredComment.role}</span>
                </p>
                <p class="text-sm text-stone-800 dark:text-stone-200">{post.featuredComment.text}</p>
            </div>
        </div>
    {/if}
</article>