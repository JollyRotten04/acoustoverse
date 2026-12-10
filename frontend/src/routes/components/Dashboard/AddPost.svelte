<script>
    import { MediaQuery } from 'svelte/reactivity';
    import { tick } from 'svelte';
    import RequiredMark from '#lib/RequiredMark.svelte';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const confirm = useConfirm();
    // Identity and audience are chosen in the "Post settings" dialog. They are
    // only a request: the API must check the user may post as the chosen
    // identity (e.g. is an admin of that organization) and must enforce the
    // audience when serving the post.
    let {
        user = { name: 'Mara Reyes', initials: 'MR' },
        identities = ['Mara Reyes', 'Pickle Tornado'],
        defaultAudience = 'public',
        onpost = (/** @type {any} */ post) => console.log(post),
        ondefaultaudience = (/** @type {string} */ audience) => {}
    } = $props();

    /**
     * Accepts plain names or objects so existing callers keep working.
     * @param {any} identity
     * @param {number} i
     */
    function normalize(identity, i) {
        if (typeof identity !== 'string') return identity;
        const isUser = identity === user.name;
        return {
            id: isUser ? 'me' : `identity-${i}`,
            name: identity,
            initials: isUser ? user.initials : identity.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(-2).map((w) => w[0]).join(''),
            kind: isUser ? 'person' : 'organization',
            color: isUser ? 'bg-orange-700' : 'bg-purple-700'
        };
    }

    let options = $derived(identities.map(normalize));

    /** @param {string} kind */
    const audiencesFor = (kind) => [
        { id: 'public', label: 'Public', description: 'Anyone on or off Acoustoverse' },
        kind === 'organization'
            ? { id: 'followers', label: 'Followers', description: 'People who follow this page' }
            : { id: 'connections', label: 'Connections', description: 'Your connections on Acoustoverse' },
        { id: 'only-me', label: 'Only me', description: 'Only visible to you' }
    ];

    let text = $state('');
    let identityId = $state('me');
    let audienceId = $state(defaultAudience);
    /** @type {File | null} */
    let image = $state(null);
    /** @type {File | null} */
    let audio = $state(null);
    let mediaError = $state('');

    // Client-side checks are for quick feedback only; the server must re-check type and size
    // (by content, not the file name) and scan uploads before anyone else can see them.
    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/flac', 'audio/x-flac', 'audio/aac', 'audio/mp4', 'audio/x-m4a'];
    const MAX_IMAGE = 10 * 1024 * 1024;
    const MAX_AUDIO = 50 * 1024 * 1024;

    // Local preview URLs, released when the file changes or the composer goes away.
    let imageUrl = $state('');
    let audioUrl = $state('');
    $effect(() => {
        if (!image) return;
        const url = URL.createObjectURL(image);
        imageUrl = url;
        return () => { URL.revokeObjectURL(url); imageUrl = ''; };
    });
    $effect(() => {
        if (!audio) return;
        const url = URL.createObjectURL(audio);
        audioUrl = url;
        return () => { URL.revokeObjectURL(url); audioUrl = ''; };
    });

    /** @param {number} bytes */
    const size = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

    /** @param {Event & { currentTarget: HTMLInputElement }} e */
    function pickImage(e) {
        const file = e.currentTarget.files?.[0] ?? null;
        mediaError = '';
        if (!file) return;
        if (!IMAGE_TYPES.includes(file.type)) mediaError = 'Images must be JPG, PNG, WebP or GIF.';
        else if (file.size > MAX_IMAGE) mediaError = 'Images can be up to 10 MB.';
        else image = file;
        e.currentTarget.value = '';
    }

    /** @param {Event & { currentTarget: HTMLInputElement }} e */
    function pickAudio(e) {
        const file = e.currentTarget.files?.[0] ?? null;
        mediaError = '';
        if (!file) return;
        if (!AUDIO_TYPES.includes(file.type)) mediaError = 'Audio must be MP3, WAV, OGG, FLAC, AAC or M4A.';
        else if (file.size > MAX_AUDIO) mediaError = 'Audio can be up to 50 MB.';
        else audio = file;
        e.currentTarget.value = '';
    }

    function removeAudio() {
        audio = null;
    }
    /** @type {HTMLInputElement} */
    let audioInput;
    let link = $state('');
    let work = $state('');
    let open = $state({ link: false, work: false });
    /** @type {HTMLInputElement} */
    let fileInput;

    let identity = $derived(options.find((o) => o.id === identityId) ?? options[0]);
    let audiences = $derived(audiencesFor(identity.kind));
    let audience = $derived(audiences.find((a) => a.id === audienceId) ?? audiences[0]);

    let canPost = $derived(Boolean(text.trim() || image || audio || link.trim() || work.trim()));

    // Dialog draft: edits only apply on "Done".
    /** @type {HTMLDialogElement} */
    let dialog;
    let draftIdentityId = $state('me');
    let draftAudienceId = $state('public');
    let makeDefault = $state(false);
    let draftIdentity = $derived(options.find((o) => o.id === draftIdentityId) ?? options[0]);
    let draftAudiences = $derived(audiencesFor(draftIdentity.kind));

    // Keep the draft audience valid when switching between a person and a page.
    $effect(() => {
        if (!draftAudiences.some((a) => a.id === draftAudienceId)) draftAudienceId = 'public';
    });

    function openSettings() {
        draftIdentityId = identity.id;
        draftAudienceId = audience.id;
        makeDefault = false;
        dialog.showModal();
    }

    function applySettings() {
        identityId = draftIdentityId;
        audienceId = draftAudienceId;
        if (makeDefault) ondefaultaudience(draftAudienceId);
        dialog.close();
    }

    /** @param {'link' | 'work'} field */
    function toggle(field) {
        open[field] = !open[field];
        if (!open[field]) {
            if (field === 'link') link = '';
            if (field === 'work') work = '';
        }
    }

    function removeImage() {
        image = null;
    }

    /** @param {SubmitEvent} event */
    async function submit(event) {
        event.preventDefault();
        if (!canPost) return;
        // Asked before anything is cleared, so "Cancel" keeps the draft as it was.
        if (!(await confirm.ask({ title: `Publish as ${identity.name}?`, body: `Audience: ${audience.label}.`, confirmLabel: 'Publish' }))) return;

        onpost({ text: text.trim(), postAs: identity.name, audience: audience.id, image, audio, link: link.trim(), work: work.trim() });

        text = '';
        expanded = false;
        link = '';
        work = '';
        open = { link: false, work: false };
        removeImage();
        removeAudio();
        mediaError = '';
    }

    // Phones start with a one-line prompt; tapping it (or attaching something) opens the full composer.
    const wide = new MediaQuery('min-width: 40rem', true);
    let expanded = $state(false);
    /** @type {HTMLTextAreaElement | undefined} */
    let textArea = $state();
    let compact = $derived(!wide.current && !expanded && !text && !image && !audio && !open.link && !open.work);

    async function expand() {
        expanded = true;
        await tick();
        textArea?.focus();
    }

    const field =
        'rounded-lg border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-400 dark:focus:ring-orange-900';

    const action =
        'flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-stone-100 text-sm font-medium text-stone-700 hover:bg-stone-200 aria-expanded:bg-orange-100 sm:h-auto sm:w-auto sm:justify-start sm:gap-2 sm:rounded-lg sm:bg-transparent sm:px-2.5 sm:py-2 sm:hover:bg-stone-100 sm:aria-expanded:bg-orange-50 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 dark:aria-expanded:bg-orange-950/50 sm:dark:bg-transparent sm:dark:hover:bg-stone-800';

    const pill =
        'inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-stone-100 px-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700';

    const radioRow =
        'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-stone-100 has-[:checked]:bg-orange-50 dark:hover:bg-stone-800 dark:has-[:checked]:bg-orange-950/40';
</script>

{#snippet audienceIcon(/** @type {string} */ id, /** @type {string} */ cls)}
    <svg class={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        {#if id === 'public'}
            <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
        {:else if id === 'only-me'}
            <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" />
        {:else}
            <circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a6.5 6.5 0 013.5 6" />
        {/if}
    </svg>
{/snippet}

{#snippet chevron()}
    <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
{/snippet}

<input
    bind:this={fileInput}
    type="file"
    accept={IMAGE_TYPES.join(',')}
    class="hidden"
    onchange={pickImage}
/>
<input
    bind:this={audioInput}
    type="file"
    accept={AUDIO_TYPES.join(',')}
    class="hidden"
    onchange={pickAudio}
/>

{#if compact}
    <!-- Phones: one-line prompt -->
    <div class="flex w-full items-center gap-2.5 rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center text-sm font-bold text-white {identity.kind === 'organization' ? 'rounded-lg' : 'rounded-full'} {identity.color}" aria-hidden="true">{identity.initials}</span>
        <button type="button" onclick={expand} class="h-10 min-w-0 flex-1 cursor-text truncate rounded-full border border-stone-300 bg-stone-50 px-4 text-left text-sm text-stone-500 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700">
            Share an update…
        </button>
        <button type="button" onclick={() => fileInput.click()} aria-label="Add an image" class="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-400">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8.5h.01" /></svg>
        </button>
        <button type="button" onclick={() => audioInput.click()} aria-label="Add audio" class="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-violet-50 text-violet-700 hover:bg-violet-100 dark:bg-violet-950/50 dark:text-violet-400">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4M7 6v12M11 3v18M15 8v8M19 11v2" /></svg>
        </button>
    </div>
{:else}
<form onsubmit={submit} class="w-full h-fit rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <!-- Who is posting, and to whom -->
    <div class="flex items-center gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center text-sm font-bold text-white {identity.kind === 'organization' ? 'rounded-lg' : 'rounded-full'} {identity.color}" aria-hidden="true">
            {identity.initials}
        </span>
        <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{identity.name}</p>
            <div class="mt-0.5 flex flex-wrap gap-1.5">
                {#if options.length > 1}
                    <button type="button" class={pill} onclick={openSettings} aria-haspopup="dialog" aria-label="Posting as {identity.name}. Change post settings">
                        Posting as {identity.kind === 'organization' ? 'page' : 'you'}
                        {@render chevron()}
                    </button>
                {/if}
                <button type="button" class={pill} onclick={openSettings} aria-haspopup="dialog" aria-label="Audience: {audience.label}. Change post settings">
                    {@render audienceIcon(audience.id, 'h-3.5 w-3.5')}
                    {audience.label}
                    {@render chevron()}
                </button>
            </div>
        </div>
        {#if !wide.current && !text && !image && !audio && !open.link && !open.work}
            <button type="button" onclick={() => (expanded = false)} aria-label="Close composer" class="ml-auto grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        {/if}
    </div>

    <textarea
        bind:this={textArea}
        bind:value={text}
        rows={wide.current ? 2 : 4}
        aria-label="Post text"
        placeholder="Share an update, a release, or something you learned…"
        class="mt-3 w-full resize-y px-3 py-2.5 {field}"
    ></textarea>

    {#if image && imageUrl}
        <div class="relative mt-2 overflow-hidden rounded-lg border border-stone-200 bg-stone-100 dark:border-stone-700 dark:bg-stone-800">
            <img src={imageUrl} alt="Preview of the image you're attaching" class="max-h-80 w-full object-contain" />
            <button type="button" onclick={removeImage} aria-label="Remove image" title="Remove image" class="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-stone-900/70 text-white hover:bg-stone-900">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <p class="truncate border-t border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-400">{image.name} · {size(image.size)}</p>
        </div>
    {/if}

    {#if audio && audioUrl}
        <div class="mt-2 flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white" aria-hidden="true">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </span>
            <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-stone-900 dark:text-stone-100">{audio.name}</p>
                <audio controls preload="metadata" src={audioUrl} class="mt-1 h-8 w-full" aria-label="Preview of {audio.name}"></audio>
            </div>
            <button type="button" onclick={removeAudio} aria-label="Remove audio" title="Remove audio" class="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-500 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-700">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        </div>
    {/if}

    {#if mediaError}
        <p class="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">{mediaError}</p>
    {/if}

    {#if open.link}
        <input bind:value={link} type="url" aria-label="Link" placeholder="Paste a link" class="mt-2 w-full px-3 py-2 {field}" />
    {/if}

    {#if open.work}
        <input bind:value={work} type="text" aria-label="Creative work" placeholder="Name of the work" class="mt-2 w-full px-3 py-2 {field}" />
    {/if}

    <!-- Attachments and submit -->
    <div class="mt-3 flex items-center gap-2 border-t border-stone-200 pt-3 sm:flex-wrap sm:gap-1 sm:border-t-0 sm:pt-0 dark:border-stone-800">
        <button type="button" class={action} onclick={() => fileInput.click()}>
            <svg class="h-4 w-4 text-emerald-700 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8.5h.01" />
            </svg>
            <span class="sr-only sm:not-sr-only">Image</span>
        </button>
        <button type="button" class={action} onclick={() => audioInput.click()}>
            <svg class="h-4 w-4 text-violet-700 dark:text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 10v4M7 6v12M11 3v18M15 8v8M19 11v2" />
            </svg>
            <span class="sr-only sm:not-sr-only">Audio</span>
        </button>
        <button type="button" class={action} aria-expanded={open.link} onclick={() => toggle('link')}>
            <svg class="h-4 w-4 text-orange-700 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M10 17H7A5 5 0 017 7h3M14 7h3a5 5 0 010 10h-3M8 12h8" />
            </svg>
            <span class="sr-only sm:not-sr-only">Link / media</span>
        </button>
        <button type="button" class={action} aria-expanded={open.work} onclick={() => toggle('work')}>
            <svg class="h-4 w-4 text-orange-600 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="sr-only sm:not-sr-only">Creative work</span>
        </button>
        <button
            type="submit"
            disabled={!canPost}
            class="ml-auto h-10 cursor-pointer rounded-full bg-orange-600 px-6 text-sm font-semibold sm:h-9 sm:rounded-lg sm:px-5 text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
            Post
        </button>
    </div>
</form>
{/if}

<!-- Post settings -->
<dialog
    bind:this={dialog}
    aria-labelledby="post-settings-title"
    class="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-stone-950/50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
>
    <form method="dialog" onsubmit={(e) => { e.preventDefault(); applySettings(); }}>
        <header class="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-stone-800">
            <h2 id="post-settings-title" class="text-base font-semibold">Post settings</h2>
            <button type="button" onclick={() => dialog.close()} aria-label="Close" class="cursor-pointer rounded-full p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        </header>

        <div class="max-h-[70vh] space-y-5 overflow-y-auto px-5 py-4">
            {#if options.length > 1}
                <fieldset>
                    <legend class="text-sm font-semibold">Post as<RequiredMark /></legend>
                    <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Choose whether this post comes from you or a page you manage.</p>
                    <div class="mt-2 space-y-1">
                        {#each options as option (option.id)}
                            <label class={radioRow}>
                                <span class="flex h-9 w-9 shrink-0 items-center justify-center text-xs font-bold text-white {option.kind === 'organization' ? 'rounded-lg' : 'rounded-full'} {option.color}" aria-hidden="true">{option.initials}</span>
                                <span class="min-w-0 flex-1">
                                    <span class="block text-sm font-medium">{option.name}</span>
                                    <span class="block text-xs text-stone-500 dark:text-stone-400">{option.kind === 'organization' ? 'Page you manage' : 'Your profile'}</span>
                                </span>
                                <input type="radio" name="post-as" value={option.id} bind:group={draftIdentityId} class="h-4 w-4 accent-orange-600" />
                            </label>
                        {/each}
                    </div>
                </fieldset>
            {/if}

            <fieldset>
                <legend class="text-sm font-semibold">Who can see your post?<RequiredMark /></legend>
                <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Your post will show up in Feed, on your profile and in search results.</p>
                <div class="mt-2 space-y-1">
                    {#each draftAudiences as option (option.id)}
                        <label class={radioRow}>
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-200/70 text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                                {@render audienceIcon(option.id, 'h-4 w-4')}
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-sm font-medium">{option.label}</span>
                                <span class="block text-xs text-stone-500 dark:text-stone-400">{option.description}</span>
                            </span>
                            <input type="radio" name="audience" value={option.id} bind:group={draftAudienceId} class="h-4 w-4 accent-orange-600" />
                        </label>
                    {/each}
                </div>
            </fieldset>

            <label class="flex cursor-pointer items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
                <input type="checkbox" bind:checked={makeDefault} class="h-4 w-4 accent-orange-600" />
                Set as default audience
            </label>
        </div>

        <footer class="flex justify-end gap-2 border-t border-stone-200 px-5 py-3 dark:border-stone-800">
            <button type="button" onclick={() => dialog.close()} class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">
                Cancel
            </button>
            <button type="submit" class="h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">
                Done
            </button>
        </footer>
    </form>
</dialog>
