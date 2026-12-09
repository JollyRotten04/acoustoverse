<script>
    // "Add work" dialog (UI preview).
    // Client-side checks here are for helpful messages only. The server must re-validate every
    // field, store the cover itself (re-encoding the image, never trusting the file name or type
    // sent by the browser), and only accept the work for the signed-in owner.
    // Nothing is uploaded from here: the cover is previewed locally with an object URL.

    let {
        open = $bindable(false),
        /** @type {(work: any) => void} */
        onsave = () => {}
    } = $props();

    const TYPES = /** @type {const} */ (['Single', 'EP', 'Album', 'Production', 'Live', 'Video']);
    /** Which portfolio filter each type appears under. */
    const CATEGORY = /** @type {Record<string, string>} */ ({
        Single: 'Singles', EP: 'Albums & EPs', Album: 'Albums & EPs', Production: 'Productions', Live: 'Live', Video: 'Videos'
    });
    const SWATCH = /** @type {Record<string, string>} */ ({
        Single: 'bg-orange-600', EP: 'bg-orange-900', Album: 'bg-teal-700', Production: 'bg-amber-700', Live: 'bg-stone-800', Video: 'bg-red-800'
    });
    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_IMAGE = 5 * 1024 * 1024;
    const THIS_YEAR = new Date().getFullYear();
    const LIMITS = { title: 120, role: 80, link: 300 };

    /** @type {HTMLDialogElement | undefined} */
    let dialog = $state();
    let title = $state('');
    let type = $state('Single');
    let year = $state(String(THIS_YEAR));
    let role = $state('');
    let link = $state('');
    /** @type {string | null} */
    let coverUrl = $state(null);
    let coverError = $state('');
    let tried = $state(false);

    $effect(() => {
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        else if (!open && dialog.open) dialog.close();
    });

    /** @param {string} value */
    function linkProblem(value) {
        const v = value.trim();
        if (!v) return '';
        try {
            const u = new URL(v);
            // https only: blocks javascript:, data: and plain-http links.
            if (u.protocol !== 'https:') return 'Use a secure link starting with https://';
            return '';
        } catch {
            return 'Enter a full web address, like https://open.spotify.com/…';
        }
    }

    let errors = $derived({
        title: !title.trim() ? 'Add a title.' : '',
        role: !role.trim() ? 'Say what you did on it, e.g. “Producer, Guitar”.' : '',
        year: !/^\d{4}$/.test(year) || +year < 1900 || +year > THIS_YEAR + 1 ? `Enter a year between 1900 and ${THIS_YEAR + 1}.` : '',
        link: linkProblem(link)
    });
    let valid = $derived(!errors.title && !errors.role && !errors.year && !errors.link);

    /** @param {Event & { currentTarget: HTMLInputElement }} e */
    function pickCover(e) {
        const file = e.currentTarget.files?.[0];
        coverError = '';
        if (!file) return;
        if (!IMAGE_TYPES.includes(file.type)) {
            coverError = 'Use a JPEG, PNG or WebP image.';
            e.currentTarget.value = '';
            return;
        }
        if (file.size > MAX_IMAGE) {
            coverError = 'Images can be up to 5 MB.';
            e.currentTarget.value = '';
            return;
        }
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        coverUrl = URL.createObjectURL(file);
    }

    function reset() {
        title = ''; type = 'Single'; year = String(THIS_YEAR); role = ''; link = '';
        coverUrl = null; coverError = ''; tried = false;
    }

    function cancel() {
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        reset();
        open = false;
    }

    /** @param {SubmitEvent} e */
    function submit(e) {
        e.preventDefault();
        tried = true;
        if (!valid) {
            /** @type {HTMLElement | null | undefined} */ (dialog?.querySelector('[aria-invalid="true"]'))?.focus();
            return;
        }
        onsave({
            id: `new-${Date.now()}`,
            title: title.trim().slice(0, LIMITS.title),
            type,
            role: role.trim().slice(0, LIMITS.role),
            year: +year,
            link: link.trim() || null,
            color: SWATCH[type],
            cover: coverUrl, // kept alive while it's shown; the server will store the real image
            categories: [CATEGORY[type]],
            href: null // no work page until the server saves it
        });
        reset();
        open = false;
    }

    const label = 'block text-sm font-medium text-stone-900 dark:text-stone-100';
    const field = 'mt-1 h-10 w-full rounded-lg border bg-white px-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:bg-stone-800 dark:text-stone-100';
    const ok = 'border-stone-300 dark:border-stone-600';
    const bad = 'border-red-600 dark:border-red-500';
    const err = 'm-0 mt-1 text-xs text-red-700 dark:text-red-400';
</script>

<dialog
    bind:this={dialog}
    aria-labelledby="add-work-title"
    oncancel={(e) => { e.preventDefault(); cancel(); }}
    class="m-auto w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
>
    <form onsubmit={submit} novalidate class="flex flex-col gap-4 p-5 sm:p-6">
        <div class="flex items-start justify-between gap-3">
            <div>
                <h2 id="add-work-title" class="m-0 text-lg font-bold">Add a work</h2>
                <p class="m-0 mt-0.5 text-sm text-stone-500 dark:text-stone-400">A release, production, live recording or video you worked on.</p>
            </div>
            <button type="button" onclick={cancel} aria-label="Close" class="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        </div>

        <!-- Cover + title -->
        <div class="flex gap-4">
            <label class="group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-stone-300 bg-stone-50 text-stone-500 hover:border-orange-500 dark:border-stone-600 dark:bg-stone-800">
                {#if coverUrl}
                    <img src={coverUrl} alt="Cover preview" class="h-full w-full object-cover" />
                {:else}
                    <span class="flex flex-col items-center gap-0.5 text-[11px] font-medium">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15 8.5h.01" /></svg>
                        Cover
                    </span>
                {/if}
                <input type="file" accept={IMAGE_TYPES.join(',')} onchange={pickCover} class="sr-only" aria-label="Cover image (optional, JPEG, PNG or WebP, up to 5 MB)" />
            </label>
            <div class="min-w-0 flex-1">
                <label for="work-title" class={label}>Title</label>
                <input id="work-title" bind:value={title} maxlength={LIMITS.title} autocomplete="off" placeholder="e.g. Low Tide"
                    aria-invalid={tried && !!errors.title} aria-describedby="work-title-err" class="{field} {tried && errors.title ? bad : ok}" />
                <p id="work-title-err" class={err}>{tried ? errors.title : ''}</p>
                {#if coverError}<p class={err} role="alert">{coverError}</p>{/if}
            </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
            <div>
                <label for="work-type" class={label}>Type</label>
                <select id="work-type" bind:value={type} class="{field} {ok} cursor-pointer">
                    {#each TYPES as t}<option>{t}</option>{/each}
                </select>
            </div>
            <div>
                <label for="work-year" class={label}>Year</label>
                <input id="work-year" bind:value={year} inputmode="numeric" maxlength="4" autocomplete="off"
                    aria-invalid={tried && !!errors.year} aria-describedby="work-year-err" class="{field} {tried && errors.year ? bad : ok}" />
                <p id="work-year-err" class={err}>{tried ? errors.year : ''}</p>
            </div>
        </div>

        <div>
            <label for="work-role" class={label}>Your role</label>
            <input id="work-role" bind:value={role} maxlength={LIMITS.role} autocomplete="off" placeholder="e.g. Producer, Guitar"
                aria-invalid={tried && !!errors.role} aria-describedby="work-role-err" class="{field} {tried && errors.role ? bad : ok}" />
            <p id="work-role-err" class={err}>{tried ? errors.role : ''}</p>
        </div>

        <div>
            <label for="work-link" class={label}>Link <span class="font-normal text-stone-500 dark:text-stone-400">(optional)</span></label>
            <input id="work-link" type="url" bind:value={link} maxlength={LIMITS.link} autocomplete="off" inputmode="url" placeholder="https://open.spotify.com/…"
                aria-invalid={!!errors.link && (tried || link.length > 8)} aria-describedby="work-link-err" class="{field} {errors.link && (tried || link.length > 8) ? bad : ok}" />
            <p id="work-link-err" class={err}>{tried || link.length > 8 ? errors.link : ''}</p>
        </div>

        <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Other people credited on this work can be added from the work’s page once it’s saved.</p>

        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onclick={cancel} class="h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700">Cancel</button>
            <button type="submit" class="h-10 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Add to portfolio</button>
        </div>
    </form>
</dialog>
