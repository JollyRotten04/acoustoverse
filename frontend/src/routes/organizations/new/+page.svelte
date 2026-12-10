<script>
    import '../../layout.css';
    import Header from '../../components/Header.svelte';

    // CREATE AN ORGANIZATION — UI PREVIEW.
    // Checks here only give helpful messages. The server must: require a signed-in user, re-validate
    // every field, decide whether the page address is free (and reserved), store the logo itself
    // (re-encoded; never trusting the browser's file type), record the "authorised to represent"
    // confirmation with the creator's account and time, and rate-limit creation.
    // The creator becomes the owner. New organizations start unverified.

    const KINDS = ['Band', 'Ensemble', 'Studio', 'Label', 'Venue', 'Promoter', 'Collective', 'School', 'Other'];
    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_IMAGE = 5 * 1024 * 1024;
    const LIMITS = { name: 80, slug: 40, location: 80, about: 160, website: 300 };
    // UX hints only; the server is the authority on reserved and taken addresses.
    const RESERVED = ['new', 'edit', 'admin', 'settings', 'api', 'acoustoverse', 'support', 'help'];
    const TAKEN = ['harbour-records', 'northlight-studio', 'the-velvet-static'];

    let name = $state('');
    let kind = $state('Band');
    let slug = $state('');
    let slugTouched = $state(false);
    let location = $state('');
    let about = $state('');
    let website = $state('');
    let authorised = $state(false);
    /** @type {string | null} */
    let logoUrl = $state(null);
    let logoError = $state('');
    let tried = $state(false);
    /** @type {{ name: string, slug: string } | null} */
    let created = $state(null);

    /** @param {string} text */
    const toSlug = (text) =>
        text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
            .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, LIMITS.slug);

    // The address follows the name until the user edits it themselves.
    let address = $derived(slugTouched ? slug : toSlug(name));

    let initials = $derived(
        name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'AB'
    );

    /** @param {string} value */
    function websiteProblem(value) {
        const v = value.trim();
        if (!v) return '';
        try {
            return new URL(v).protocol === 'https:' ? '' : 'Use a secure link starting with https://';
        } catch {
            return 'Enter a full web address, like https://example.com';
        }
    }

    let errors = $derived({
        name: name.trim().length < 2 ? 'Enter the organization’s name.' : '',
        slug: !/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(address)
            ? 'Use 3–40 lowercase letters, numbers and hyphens.'
            : RESERVED.includes(address) ? 'That address is reserved.'
            : TAKEN.includes(address) ? 'That address is already taken.' : '',
        location: !location.trim() ? 'Add a city or “Remote”.' : '',
        website: websiteProblem(website),
        authorised: !authorised ? 'Confirm you can represent this organization.' : ''
    });
    let valid = $derived(Object.values(errors).every((e) => !e));

    /** @param {Event & { currentTarget: HTMLInputElement }} e */
    function pickLogo(e) {
        const file = e.currentTarget.files?.[0];
        logoError = '';
        if (!file) return;
        if (!IMAGE_TYPES.includes(file.type)) { logoError = 'Use a JPEG, PNG or WebP image.'; e.currentTarget.value = ''; return; }
        if (file.size > MAX_IMAGE) { logoError = 'Images can be up to 5 MB.'; e.currentTarget.value = ''; return; }
        if (logoUrl) URL.revokeObjectURL(logoUrl);
        logoUrl = URL.createObjectURL(file);
    }

    /** @param {SubmitEvent} e */
    function submit(e) {
        e.preventDefault();
        tried = true;
        if (!valid) {
            /** @type {HTMLElement | null} */ (document.querySelector('[aria-invalid="true"]'))?.focus();
            return;
        }
        created = { name: name.trim().slice(0, LIMITS.name), slug: address };
        window.scrollTo({ top: 0 });
    }

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const label = 'block text-sm font-medium text-stone-900 dark:text-stone-100';
    const opt = 'font-normal text-stone-500 dark:text-stone-400';
    const field = 'mt-1 h-10 w-full rounded-lg border bg-white px-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:bg-stone-800 dark:text-stone-100';
    const ok = 'border-stone-300 dark:border-stone-600';
    const bad = 'border-red-600 dark:border-red-500';
    const err = 'm-0 mt-1 text-xs text-red-700 dark:text-red-400';
    const hint = 'm-0 mt-1 text-xs text-stone-500 dark:text-stone-400';
</script>

<svelte:head><title>Create an organization · Acoustoverse</title></svelte:head>

<Header />

<main class="mx-auto w-full max-w-6xl p-4 px-4 sm:px-6 lg:px-10 xl:px-16">
    <a href="/organizations" class="inline-flex items-center gap-1 text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        My organizations
    </a>

    {#if created}
        <section class="{card} mt-4 text-center" aria-labelledby="created-title">
            <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400" aria-hidden="true">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
            </span>
            <h1 id="created-title" class="m-0 mt-3 text-xl font-bold text-stone-900 dark:text-stone-100">{created.name} is set up</h1>
            <p class="m-0 mx-auto mt-1 max-w-md text-sm text-stone-600 dark:text-stone-400">You’re the owner. Next, invite your members and editors, then request verification to get the badge.</p>
            <p class="m-0 mt-2 text-xs text-stone-500 dark:text-stone-400">acoustoverse.com/organizations/{created.slug} · Unverified</p>
            <div class="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <a href="/organizations" class="inline-flex h-10 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700">Back to my organizations</a>
                <button type="button" onclick={() => { created = null; name = ''; slug = ''; slugTouched = false; location = ''; about = ''; website = ''; authorised = false; logoUrl = null; tried = false; }} class="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Create another</button>
            </div>
            <p class="m-0 mt-4 text-xs text-stone-500 dark:text-stone-400">Preview: the organization isn’t saved until this is connected to the server.</p>
        </section>
    {:else}
        <div class="mt-3">
            <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Create an organization</h1>
            <p class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">A page for your band, studio, label or venue. You’ll be its owner and can invite others to help run it.</p>
        </div>

        <div class="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <form onsubmit={submit} novalidate class="grid gap-4 lg:grid-cols-2">
                <section class={card} aria-labelledby="org-basics">
                    <h2 id="org-basics" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Basics</h2>
                    <div class="mt-4 flex gap-4">
                        <label class="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-stone-300 bg-stone-50 text-stone-500 hover:border-orange-500 dark:border-stone-600 dark:bg-stone-800">
                            {#if logoUrl}
                                <img src={logoUrl} alt="Logo preview" class="h-full w-full object-cover" />
                            {:else}
                                <span class="flex flex-col items-center gap-0.5 text-[11px] font-medium">
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4zM4 15l4-4 5 5M14 13l2-2 4 4M15 8.5h.01" /></svg>
                                    Logo
                                </span>
                            {/if}
                            <input type="file" accept={IMAGE_TYPES.join(',')} onchange={pickLogo} class="sr-only" aria-label="Logo (optional, JPEG, PNG or WebP, up to 5 MB)" />
                        </label>
                        <div class="min-w-0 flex-1">
                            <label for="org-name" class={label}>Name</label>
                            <input id="org-name" bind:value={name} maxlength={LIMITS.name} autocomplete="organization" placeholder="e.g. The Velvet Static"
                                aria-invalid={tried && !!errors.name} aria-describedby="org-name-err" class="{field} {tried && errors.name ? bad : ok}" />
                            <p id="org-name-err" class={err}>{tried ? errors.name : ''}</p>
                            {#if logoError}<p class={err} role="alert">{logoError}</p>{/if}
                        </div>
                    </div>

                    <div class="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label for="org-kind" class={label}>Type</label>
                            <select id="org-kind" bind:value={kind} class="{field} {ok} cursor-pointer">
                                {#each KINDS as k}<option>{k}</option>{/each}
                            </select>
                        </div>
                        <div>
                            <label for="org-location" class={label}>Location</label>
                            <input id="org-location" bind:value={location} maxlength={LIMITS.location} autocomplete="off" placeholder="e.g. Lisbon, Portugal"
                                aria-invalid={tried && !!errors.location} aria-describedby="org-location-err" class="{field} {tried && errors.location ? bad : ok}" />
                            <p id="org-location-err" class={err}>{tried ? errors.location : ''}</p>
                        </div>
                    </div>

                    <div class="mt-4">
                        <label for="org-slug" class={label}>Page address</label>
                        <div class="mt-1 flex items-center overflow-hidden rounded-lg border bg-white focus-within:border-orange-600 dark:bg-stone-800 {(tried || slugTouched) && errors.slug ? bad : ok}">
                            <span class="hidden shrink-0 pl-3 text-sm text-stone-500 sm:inline lg:hidden xl:inline dark:text-stone-400">acoustoverse.com/organizations/</span>
                            <span class="shrink-0 pl-3 text-sm text-stone-500 sm:hidden lg:inline xl:hidden dark:text-stone-400">…/</span>
                            <input id="org-slug" value={address} maxlength={LIMITS.slug} autocomplete="off" spellcheck="false"
                                oninput={(e) => { slugTouched = true; slug = e.currentTarget.value.toLowerCase(); }}
                                aria-invalid={(tried || slugTouched) && !!errors.slug} aria-describedby="org-slug-err"
                                class="h-10 min-w-0 flex-1 bg-transparent pr-3 text-sm text-stone-900 outline-none dark:text-stone-100" />
                        </div>
                        <p id="org-slug-err" class={(tried || slugTouched) && errors.slug ? err : hint}>{(tried || slugTouched) && errors.slug ? errors.slug : 'Filled in from the name. You can change it later.'}</p>
                    </div>
                </section>

                <section class={card} aria-labelledby="org-details">
                    <h2 id="org-details" class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">Details <span class="text-sm {opt}">(optional)</span></h2>
                    <div class="mt-4">
                        <label for="org-about" class={label}>Short description</label>
                        <textarea id="org-about" bind:value={about} maxlength={LIMITS.about} rows="3" placeholder="What you do, in a sentence or two."
                            class="mt-1 w-full resize-y rounded-lg border border-stone-300 bg-white p-3 text-sm text-stone-900 outline-none focus:border-orange-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"></textarea>
                        <p class="{hint} text-right">{about.length}/{LIMITS.about}</p>
                    </div>
                    <div class="mt-2">
                        <label for="org-website" class={label}>Website</label>
                        <input id="org-website" type="url" bind:value={website} maxlength={LIMITS.website} inputmode="url" autocomplete="url" placeholder="https://"
                            aria-invalid={!!errors.website && (tried || website.length > 8)} aria-describedby="org-website-err" class="{field} {errors.website && (tried || website.length > 8) ? bad : ok}" />
                        <p id="org-website-err" class={err}>{tried || website.length > 8 ? errors.website : ''}</p>
                    </div>
                </section>

                <section class="{card} lg:col-span-2">
                    <label class="flex cursor-pointer items-start gap-3">
                        <input type="checkbox" bind:checked={authorised} aria-invalid={tried && !!errors.authorised} aria-describedby="org-auth-err"
                            class="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-orange-600" />
                        <span class="text-sm text-stone-800 dark:text-stone-200">
                            I’m a member or official representative of this organization and I’m allowed to create its page.
                            <span class="mt-1 block text-xs text-stone-500 dark:text-stone-400">Pages that impersonate an organization are removed. See the <a href="/legal/guidelines" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">community guidelines</a>.</span>
                        </span>
                    </label>
                    <p id="org-auth-err" class="{err} pl-8">{tried ? errors.authorised : ''}</p>
                </section>

                <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end lg:col-span-2">
                    <a href="/organizations" class="inline-flex h-10 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700">Cancel</a>
                    <button type="submit" class="h-10 cursor-pointer rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700">Create organization</button>
                </div>
            </form>

            <!-- Live preview -->
            <aside class="lg:sticky lg:top-4" aria-label="Preview">
                <p class="m-0 mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Preview</p>
                <div class="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                    <div class="h-16 bg-stone-800"></div>
                    <div class="px-4 pb-4">
                        <div class="-mt-7 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-purple-700 text-base font-bold text-white dark:border-stone-900">
                            {#if logoUrl}<img src={logoUrl} alt="" class="h-full w-full object-cover" />{:else}{initials}{/if}
                        </div>
                        <p class="m-0 mt-2 truncate text-base font-bold text-stone-900 dark:text-stone-100">{name.trim() || 'Organization name'}</p>
                        <p class="m-0 text-xs text-stone-500 dark:text-stone-400">{kind}{location.trim() ? ` · ${location.trim()}` : ''}</p>
                        {#if about.trim()}<p class="m-0 mt-2 line-clamp-3 text-sm text-stone-700 dark:text-stone-300">{about.trim()}</p>{/if}
                        <span class="mt-3 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300">Unverified</span>
                    </div>
                </div>
            </aside>
        </div>
    {/if}
</main>
