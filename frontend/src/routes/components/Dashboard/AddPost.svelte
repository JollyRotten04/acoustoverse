<script>
    let {
        user = { name: 'Mara Reyes', initials: 'MR' },
        identities = ['Mara Reyes', 'The Velvet Static'],
        onpost = (post) => console.log(post)
    } = $props();

    const audiences = ['Public', 'Connections'];

    let text = $state('');
    let postAs = $state(user.name);
    let audience = $state('Public');
    let image = $state(null);
    let link = $state('');
    let work = $state('');
    let open = $state({ link: false, work: false });
    let fileInput;

    let canPost = $derived(Boolean(text.trim() || image || link.trim() || work.trim()));

    function toggle(field) {
        open[field] = !open[field];
        if (!open[field]) {
            if (field === 'link') link = '';
            if (field === 'work') work = '';
        }
    }

    function removeImage() {
        image = null;
        fileInput.value = '';
    }

    function submit(event) {
        event.preventDefault();
        if (!canPost) return;

        onpost({ text: text.trim(), postAs, audience, image, link: link.trim(), work: work.trim() });

        text = '';
        link = '';
        work = '';
        open = { link: false, work: false };
        removeImage();``
    }

    const field =
        'rounded-lg border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-400 dark:focus:ring-orange-900';

    const action =
        'flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800';
</script>

<form onsubmit={submit} class="w-full h-fit rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white" aria-hidden="true">
            {user.initials}
        </span>
        <textarea
            bind:value={text}
            rows="2"
            aria-label="Post text"
            placeholder="Share an update, a release, or something you learned…"
            class="min-w-0 flex-1 resize-y px-3 py-2.5 {field}"
        ></textarea>
    </div>

    <!-- Attachment buttons -->
    <div class="mt-3 flex flex-wrap gap-1">
        <button type="button" class={action} onclick={() => fileInput.click()}>
            <svg class="h-4 w-4 text-emerald-700 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8.5h.01" />
            </svg>
            Image
        </button>
        <button type="button" class={action} aria-expanded={open.link} onclick={() => toggle('link')}>
            <svg class="h-4 w-4 text-orange-700 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M10 17H7A5 5 0 017 7h3M14 7h3a5 5 0 010 10h-3M8 12h8" />
            </svg>
            Link / media
        </button>
        <button type="button" class={action} aria-expanded={open.work} onclick={() => toggle('work')}>
            <svg class="h-4 w-4 text-orange-600 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Creative work
        </button>
        <input
            bind:this={fileInput}
            type="file"
            accept="image/*"
            class="hidden"
            onchange={(e) => (image = e.currentTarget.files?.[0] ?? null)}
        />
    </div>

    {#if image}
        <p class="mt-2 flex items-center gap-2 text-sm text-stone-600 dark:text-stone-400">
            <span class="truncate">{image.name}</span>
            <button type="button" class="cursor-pointer font-medium text-orange-700 dark:text-orange-400" onclick={removeImage}>Remove</button>
        </p>
    {/if}

    {#if open.link}
        <input bind:value={link} type="url" aria-label="Link" placeholder="Paste a link" class="mt-2 w-full px-3 py-2 {field}" />
    {/if}

    {#if open.work}
        <input bind:value={work} type="text" aria-label="Creative work" placeholder="Name of the work" class="mt-2 w-full px-3 py-2 {field}" />
    {/if}

    <!-- Publishing options -->
    <div class="mt-3 flex flex-wrap items-center gap-2">
        <label for="post-as" class="text-sm text-stone-600 dark:text-stone-400">Post as</label>
        <select id="post-as" bind:value={postAs} class="h-10 cursor-pointer px-3 {field}">
            {#each identities as identity}
                <option>{identity}</option>
            {/each}
        </select>
        <select bind:value={audience} aria-label="Audience" class="h-10 cursor-pointer px-3 {field}">
            {#each audiences as option}
                <option>{option}</option>
            {/each}
        </select>
        <button
            type="submit"
            disabled={!canPost}
            class="h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
            Post
        </button>
    </div>
</form>