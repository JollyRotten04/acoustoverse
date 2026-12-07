<script>
    // Client-side checks here are only for quick feedback. The API must
    // re-validate type, size and duration, scan the upload, and serve it from
    // its own storage; never trust the browser's file.type alone.
    let {
        video = null, // { url, poster?, caption? } from the API, or null
        isOwner = false,
        name = '',
        onupload = (/** @type {File} */ file) => {},
        onremove = () => {}
    } = $props();

    const MAX_BYTES = 100 * 1024 * 1024;
    const MAX_SECONDS = 60;
    const TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

    /** @type {HTMLInputElement | undefined} */
    let fileInput = $state();
    /** @type {string | null} */
    let preview = $state(null);
    let removed = $state(false);
    let error = $state('');
    let busy = $state(false);

    /** Only play videos from our own origin (root-relative) or https. */
    function safeVideoUrl(/** @type {string | undefined} */ value) {
        if (!value) return null;
        if (value.startsWith('/') && !value.startsWith('//')) return value;
        try {
            const url = new URL(value);
            return url.protocol === 'https:' ? url.href : null;
        } catch {
            return null;
        }
    }

    let src = $derived(preview ?? (removed ? null : safeVideoUrl(video?.url)));
    let poster = $derived(preview ? undefined : (safeVideoUrl(video?.poster) ?? undefined));

    /** @param {File} file @returns {Promise<number>} */
    function readDuration(file) {
        return new Promise((resolve) => {
            const url = URL.createObjectURL(file);
            const probe = document.createElement('video');
            probe.preload = 'metadata';
            probe.onloadedmetadata = () => {
                URL.revokeObjectURL(url);
                resolve(probe.duration);
            };
            probe.onerror = () => {
                URL.revokeObjectURL(url);
                resolve(NaN);
            };
            probe.src = url;
        });
    }

    /** @param {Event & { currentTarget: HTMLInputElement }} event */
    async function pick(event) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;

        error = '';
        if (!TYPES.includes(file.type)) {
            error = 'Use an MP4, WebM or MOV file.';
            return;
        }
        if (file.size > MAX_BYTES) {
            error = 'The video must be 100 MB or smaller.';
            return;
        }

        busy = true;
        const seconds = await readDuration(file);
        busy = false;
        if (!Number.isFinite(seconds)) {
            error = 'That video couldn’t be read. Try another file.';
            return;
        }
        if (seconds > MAX_SECONDS + 0.5) {
            error = `Keep it to ${MAX_SECONDS} seconds or less (this one is ${Math.round(seconds)}s).`;
            return;
        }

        if (preview) URL.revokeObjectURL(preview);
        preview = URL.createObjectURL(file);
        removed = false;
        onupload(file);
    }

    function remove() {
        if (preview) URL.revokeObjectURL(preview);
        preview = null;
        removed = true;
        error = '';
        onremove();
    }

    $effect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    });

    const outline =
        'h-9 flex-1 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 disabled:cursor-wait disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
</script>

{#if src || isOwner}
    <section class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Video introduction</h2>

        {#if src}
            <!-- svelte-ignore a11y_media_has_caption -->
            <video
                {src}
                {poster}
                controls
                playsinline
                preload="metadata"
                class="mt-3 aspect-video w-full rounded-xl bg-stone-900 object-cover"
                aria-label="Video introduction{name ? ` from ${name}` : ''}"
            ></video>
            {#if video?.caption && !preview}
                <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">{video.caption}</p>
            {/if}
            {#if preview}
                <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">Preview — this will show on your profile once it’s processed.</p>
            {/if}

            {#if isOwner}
                <div class="mt-3 flex gap-2">
                    <button type="button" class={outline} disabled={busy} onclick={() => fileInput?.click()}>Replace</button>
                    <button type="button" class={outline} disabled={busy} onclick={remove}>Remove</button>
                </div>
            {/if}
        {:else}
            <button
                type="button"
                disabled={busy}
                onclick={() => fileInput?.click()}
                class="mt-3 flex w-full cursor-pointer flex-col items-center rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-center hover:bg-stone-100 disabled:cursor-wait dark:border-stone-700 dark:bg-stone-800/40 dark:hover:bg-stone-800"
            >
                <span class="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400" aria-hidden="true">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3z" />
                    </svg>
                </span>
                <span class="mt-3 text-sm font-semibold text-stone-900 dark:text-stone-100">{busy ? 'Checking video…' : 'Add a video introduction'}</span>
                <span class="mt-1 text-xs text-stone-500 dark:text-stone-400">Say hello in up to 60 seconds. MP4, WebM or MOV, max 100 MB.</span>
            </button>
        {/if}

        {#if error}
            <p class="mt-2 text-xs font-medium text-red-700 dark:text-red-400" role="alert">{error}</p>
        {/if}

        {#if isOwner}
            <input bind:this={fileInput} type="file" accept="video/mp4,video/webm,video/quicktime" class="hidden" onchange={pick} />
        {/if}
    </section>
{/if}
