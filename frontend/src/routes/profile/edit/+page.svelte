<script>
    import { beforeNavigate, goto } from '$app/navigation';
    import Header from '../../components/Header.svelte';
    import TagInput from '../../components/UserProfile/TagInput.svelte';
    import RequiredMark from '#lib/RequiredMark.svelte';
    import { myProfile, saveMyProfile } from '#lib/myProfile.svelte.js';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();

    // Mock editor. The real save must go to an authenticated API that checks the user owns
    // this profile and re-validates every field and upload; the checks here are for feedback only.

    const LIMITS = { name: 80, pronouns: 30, headline: 160, location: 80, remote: 60, languages: 120, bio: 2000, expTitle: 80, expOrg: 80, expMeta: 80, expDesc: 500 };
    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_AVATAR = 5 * 1024 * 1024;
    const MAX_COVER = 8 * 1024 * 1024;

    const availabilityOptions = [
        'Open to sessions & production work',
        'Open to collaborations',
        'Open to full-time work',
        'Not available right now'
    ];

    // Work on a copy; nothing changes until Save.
    const initial = $state.snapshot(myProfile);
    let draft = $state(structuredClone(initial));
    let primaryRole = $state(initial.profile.roles[0] ?? '');

    /** @type {Record<string, string>} */
    let errors = $state({});
    let saved = false;
    let imageError = $state('');
    /** Object URLs created on this page, so unused ones can be released. */
    const created = new Set();

    let dirty = $derived(JSON.stringify(draft) !== JSON.stringify(initial) || primaryRole !== (initial.profile.roles[0] ?? ''));

    // Keep the primary role valid as roles are added or removed.
    $effect(() => {
        if (!draft.profile.roles.includes(primaryRole)) primaryRole = draft.profile.roles[0] ?? '';
    });

    // Leaving with unsaved edits: hold the navigation, ask in the app's dialog, then continue
    // only if the user chooses to discard (navigation hooks can't wait for an answer).
    let discarding = false;
    beforeNavigate((nav) => {
        if (saved || !dirty || discarding) return;
        nav.cancel(); // for a tab close or reload the browser shows its own "leave site?" prompt
        if (nav.type === 'leave' || !nav.to) return;
        const to = nav.to.url;
        confirm.ask({ title: 'Discard your unsaved changes?', body: 'Your edits to this profile will be lost.', confirmLabel: 'Discard', cancelLabel: 'Keep editing', tone: 'danger' }).then((ok) => {
            if (!ok) return;
            discarding = true;
            goto(to.pathname + to.search + to.hash);
        });
    });

    // Release previews that were picked but not saved.
    $effect(() => () => {
        const keep = [myProfile.profile.avatarUrl, myProfile.profile.coverUrl];
        for (const url of created) if (!keep.includes(url)) URL.revokeObjectURL(url);
    });

    /**
     * @param {Event} event
     * @param {'avatarUrl' | 'coverUrl'} field
     */
    function pickImage(event, field) {
        const input = /** @type {HTMLInputElement} */ (event.currentTarget);
        const file = input.files?.[0];
        input.value = '';
        imageError = '';
        if (!file) return;
        if (!IMAGE_TYPES.includes(file.type)) {
            imageError = 'Use a JPG, PNG or WebP image.';
            return;
        }
        const max = field === 'avatarUrl' ? MAX_AVATAR : MAX_COVER;
        if (file.size > max) {
            imageError = `That image is over ${max / 1024 / 1024} MB.`;
            return;
        }
        const url = URL.createObjectURL(file);
        created.add(url);
        draft.profile[field] = url;
    }

    /** @param {string} name */
    const initialsOf = (name) =>
        name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';

    function addExperience() {
        const id = Math.max(0, ...draft.experience.map((e) => e.id)) + 1;
        draft.experience = [...draft.experience, { id, title: '', org: '', orgHref: null, initials: '', color: 'bg-stone-700', meta: '', description: '' }];
    }

    /** @param {number} id */
    function removeExperience(id) {
        draft.experience = draft.experience.filter((e) => e.id !== id);
    }

    function validate() {
        /** @type {Record<string, string>} */
        const e = {};
        const p = draft.profile;
        const need = (/** @type {string} */ key, /** @type {string} */ value, /** @type {number} */ max, required = true) => {
            const v = value.trim();
            if (required && !v) e[key] = 'Required.';
            else if (v.length > max) e[key] = `Keep it under ${max} characters.`;
        };
        need('name', p.name, LIMITS.name);
        need('pronouns', p.pronouns, LIMITS.pronouns, false);
        need('headline', p.bio, LIMITS.headline);
        need('location', p.location, LIMITS.location);
        need('remote', p.remote, LIMITS.remote, false);
        need('languages', p.languages, LIMITS.languages, false);
        need('bio', draft.about.bio, LIMITS.bio, false);
        if (!p.roles.length) e.roles = 'Add at least one role.';
        for (const x of draft.experience) {
            need(`exp-${x.id}-title`, x.title, LIMITS.expTitle);
            need(`exp-${x.id}-org`, x.org, LIMITS.expOrg);
            need(`exp-${x.id}-meta`, x.meta, LIMITS.expMeta, false);
            need(`exp-${x.id}-description`, x.description, LIMITS.expDesc, false);
        }
        errors = e;
        return Object.keys(e).length === 0;
    }

    /** @param {SubmitEvent} event */
    async function save(event) {
        event.preventDefault();
        if (!validate()) {
            // Move focus to the first field with a problem.
            const first = Object.keys(errors)[0];
            document.getElementById(first === 'headline' ? 'headline' : first)?.focus();
            return;
        }
        if (!(await confirm.ask({ title: 'Save changes to your profile?', body: 'Your updated profile will be visible to people who can see it.', confirmLabel: 'Save changes' }))) return;
        const p = draft.profile;
        const roles = [primaryRole, ...p.roles.filter((r) => r !== primaryRole)].filter(Boolean);
        saveMyProfile({
            profile: {
                ...p,
                name: p.name.trim(),
                initials: initialsOf(p.name),
                pronouns: p.pronouns.trim(),
                bio: p.bio.trim(),
                location: p.location.trim(),
                remote: p.remote.trim(),
                languages: p.languages.trim(),
                roles
            },
            about: { ...draft.about, bio: draft.about.bio.trim() },
            experience: draft.experience.map((x) => {
                const orig = initial.experience.find((o) => o.id === x.id);
                const org = x.org.trim();
                return {
                    ...x,
                    title: x.title.trim(),
                    org,
                    meta: x.meta.trim(),
                    description: x.description.trim(),
                    initials: initialsOf(org),
                    // A renamed organization no longer points at the old organization page.
                    orgHref: orig && orig.org === org ? orig.orgHref : null
                };
            })
        });
        saved = true;
        toasts.show({ title: 'Profile updated', body: 'Your changes are saved.' });
        await goto('/profile');
    }

    function cancel() {
        goto('/profile');
    }

    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const heading = 'text-base font-semibold text-stone-900 dark:text-stone-100';
    const label = 'mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300';
    const hint = 'mt-1 text-xs text-stone-500 dark:text-stone-400';
    const errorText = 'mt-1 text-xs text-red-600 dark:text-red-400';
    const inputBase = 'w-full rounded-lg border bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:bg-stone-900 dark:text-stone-100';
    const input = (/** @type {string} */ key) => `${inputBase} h-9 ${errors[key] ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}`;
    const area = (/** @type {string} */ key) => `${inputBase} py-2 ${errors[key] ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}`;
    const outline = 'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50';
</script>

<svelte:window onbeforeunload={(e) => { if (dirty && !saved) e.preventDefault(); }} />

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <form class="mx-auto flex max-w-3xl flex-col gap-4" onsubmit={save} novalidate>
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <a href="/profile" class="text-xs font-medium text-orange-700 hover:underline dark:text-orange-400">‹ Back to profile</a>
                    <h1 class="mt-1 text-2xl font-bold text-stone-900 dark:text-stone-100">Edit profile</h1>
                    <p class="text-xs text-stone-500 dark:text-stone-400"><span class="font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span> Required</p>
                </div>
                <div class="flex gap-2">
                    <button type="button" class={outline} onclick={cancel}>Cancel</button>
                    <button type="submit" class={primary} disabled={!dirty}>Save changes</button>
                </div>
            </div>

            {#if Object.keys(errors).length}
                <p class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
                    Some fields need attention before you can save.
                </p>
            {/if}

            <!-- Photos -->
            <section class={card} aria-labelledby="photos-heading">
                <h2 id="photos-heading" class={heading}>Photos</h2>
                <div class="relative mt-3 h-32 overflow-hidden rounded-lg bg-stone-900 dark:bg-stone-800">
                    {#if draft.profile.coverUrl}
                        <img src={draft.profile.coverUrl} alt="Cover preview" class="h-full w-full object-cover" />
                    {/if}
                    <div class="absolute right-3 top-3 flex gap-2">
                        <label class="cursor-pointer rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-white">
                            Change cover
                            <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" onchange={(e) => pickImage(e, 'coverUrl')} />
                        </label>
                        {#if draft.profile.coverUrl}
                            <button type="button" class="cursor-pointer rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-white" onclick={() => (draft.profile.coverUrl = null)}>Remove</button>
                        {/if}
                    </div>
                </div>
                <div class="mt-4 flex items-center gap-4">
                    <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-700 text-2xl font-bold text-white">
                        {#if draft.profile.avatarUrl}
                            <img src={draft.profile.avatarUrl} alt="Your new profile picture" class="h-full w-full object-cover" />
                        {:else}
                            {initialsOf(draft.profile.name)}
                        {/if}
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <label class="{outline} inline-flex items-center">
                            Upload photo
                            <input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" onchange={(e) => pickImage(e, 'avatarUrl')} />
                        </label>
                        {#if draft.profile.avatarUrl}
                            <button type="button" class={outline} onclick={() => (draft.profile.avatarUrl = null)}>Remove</button>
                        {/if}
                    </div>
                </div>
                <p class={hint}>JPG, PNG or WebP. Photo up to 5 MB, cover up to 8 MB.</p>
                {#if imageError}<p class={errorText} role="alert">{imageError}</p>{/if}
            </section>

            <!-- Basic info -->
            <section class={card} aria-labelledby="basic-heading">
                <h2 id="basic-heading" class={heading}>Basic info</h2>
                <div class="mt-3 grid gap-4 sm:grid-cols-[2fr_1fr]">
                    <div>
                        <label for="name" class={label}>Display name<RequiredMark /></label>
                        <input id="name" bind:value={draft.profile.name} maxlength={LIMITS.name} autocomplete="name" aria-required="true" aria-invalid={!!errors.name} class={input('name')} />
                        {#if errors.name}<p class={errorText}>{errors.name}</p>{/if}
                    </div>
                    <div>
                        <label for="pronouns" class={label}>Pronouns</label>
                        <input id="pronouns" bind:value={draft.profile.pronouns} maxlength={LIMITS.pronouns} placeholder="e.g. they/them" class={input('pronouns')} />
                    </div>
                </div>
                <div class="mt-4">
                    <label for="headline" class={label}>Headline<RequiredMark /></label>
                    <textarea id="headline" rows="2" bind:value={draft.profile.bio} maxlength={LIMITS.headline} aria-required="true" aria-invalid={!!errors.headline} class={area('headline')}></textarea>
                    <p class="{errors.headline ? errorText : hint}">{errors.headline ?? `Shown under your name. ${draft.profile.bio.length}/${LIMITS.headline}`}</p>
                </div>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                        <label for="location" class={label}>Location<RequiredMark /></label>
                        <input id="location" bind:value={draft.profile.location} maxlength={LIMITS.location} placeholder="City, country" aria-required="true" aria-invalid={!!errors.location} class={input('location')} />
                        {#if errors.location}<p class={errorText}>{errors.location}</p>{/if}
                    </div>
                    <div>
                        <label for="remote" class={label}>Remote work</label>
                        <input id="remote" bind:value={draft.profile.remote} maxlength={LIMITS.remote} placeholder="e.g. Remote worldwide" class={input('remote')} />
                    </div>
                </div>
                <div class="mt-4">
                    <label for="languages" class={label}>Languages</label>
                    <input id="languages" bind:value={draft.profile.languages} maxlength={LIMITS.languages} placeholder="e.g. English · Portuguese" class={input('languages')} />
                </div>
            </section>

            <!-- Roles & availability -->
            <section class={card} aria-labelledby="roles-heading">
                <h2 id="roles-heading" class={heading}>Roles &amp; availability</h2>
                <div class="mt-3">
                    <TagInput id="roles" label="Professional roles" bind:items={draft.profile.roles} required max={8} placeholder="e.g. Producer" error={errors.roles} />
                </div>
                {#if draft.profile.roles.length > 1}
                    <fieldset class="mt-4">
                        <legend class={label}>Primary role<RequiredMark /></legend>
                        <div class="flex flex-wrap gap-2">
                            {#each draft.profile.roles as role (role)}
                                <label class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm {primaryRole === role ? 'border-orange-400 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/40' : 'border-stone-300 dark:border-stone-700'}">
                                    <input type="radio" name="primary-role" value={role} bind:group={primaryRole} class="h-4 w-4 accent-orange-600" />
                                    {role}
                                </label>
                            {/each}
                        </div>
                        <p class={hint}>Shown first on your profile and in search results.</p>
                    </fieldset>
                {/if}
                <div class="mt-4">
                    <label for="availability" class={label}>Availability badge</label>
                    <select id="availability" bind:value={draft.profile.availability} class="{input('availability')} cursor-pointer">
                        {#each availabilityOptions as option}
                            <option value={option}>{option}</option>
                        {/each}
                        <option value="">Don’t show a badge</option>
                    </select>
                </div>
            </section>

            <!-- About -->
            <section class={card} aria-labelledby="about-heading">
                <h2 id="about-heading" class={heading}>About</h2>
                <div class="mt-3">
                    <label for="bio" class={label}>Bio</label>
                    <textarea id="bio" rows="5" bind:value={draft.about.bio} maxlength={LIMITS.bio} aria-invalid={!!errors.bio} class={area('bio')}></textarea>
                    <p class={hint}>{draft.about.bio.length}/{LIMITS.bio}</p>
                </div>
                <div class="mt-4 grid gap-4">
                    <TagInput id="skills" label="Skills" bind:items={draft.about.skills} placeholder="e.g. Pro Tools" />
                    <TagInput id="genres" label="Genres" bind:items={draft.about.genres} placeholder="e.g. Neo-soul" />
                    <TagInput id="instruments" label="Instruments" bind:items={draft.about.instruments} placeholder="e.g. Electric guitar" />
                </div>
            </section>

            <!-- Experience -->
            <section id="experience" class="{card} scroll-mt-4" aria-labelledby="experience-heading">
                <div class="flex items-center justify-between gap-3">
                    <h2 id="experience-heading" class={heading}>Experience &amp; education</h2>
                    <button type="button" class={outline} onclick={addExperience}>+ Add</button>
                </div>
                {#each draft.experience as x, i (x.id)}
                    <fieldset class="mt-3 rounded-lg border border-stone-200 p-3 dark:border-stone-800">
                        <legend class="px-1 text-xs font-medium text-stone-500 dark:text-stone-400">Entry {i + 1}</legend>
                        <div class="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label for="exp-{x.id}-title" class={label}>Title<RequiredMark /></label>
                                <input id="exp-{x.id}-title" bind:value={x.title} maxlength={LIMITS.expTitle} placeholder="e.g. Resident producer" aria-required="true" aria-invalid={!!errors[`exp-${x.id}-title`]} class={input(`exp-${x.id}-title`)} />
                                {#if errors[`exp-${x.id}-title`]}<p class={errorText}>{errors[`exp-${x.id}-title`]}</p>{/if}
                            </div>
                            <div>
                                <label for="exp-{x.id}-org" class={label}>Organization or school<RequiredMark /></label>
                                <input id="exp-{x.id}-org" bind:value={x.org} maxlength={LIMITS.expOrg} aria-required="true" aria-invalid={!!errors[`exp-${x.id}-org`]} class={input(`exp-${x.id}-org`)} />
                                {#if errors[`exp-${x.id}-org`]}<p class={errorText}>{errors[`exp-${x.id}-org`]}</p>{/if}
                            </div>
                        </div>
                        <div class="mt-3">
                            <label for="exp-{x.id}-meta" class={label}>Dates and place</label>
                            <input id="exp-{x.id}-meta" bind:value={x.meta} maxlength={LIMITS.expMeta} placeholder="e.g. 2023 – present · Lisbon" class={input(`exp-${x.id}-meta`)} />
                        </div>
                        <div class="mt-3">
                            <label for="exp-{x.id}-description" class={label}>Description</label>
                            <textarea id="exp-{x.id}-description" rows="2" bind:value={x.description} maxlength={LIMITS.expDesc} class={area(`exp-${x.id}-description`)}></textarea>
                        </div>
                        <button type="button" class="mt-2 cursor-pointer text-xs font-medium text-red-600 hover:underline dark:text-red-400" onclick={() => removeExperience(x.id)}>Remove entry</button>
                    </fieldset>
                {:else}
                    <p class="mt-3 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No experience added yet.</p>
                {/each}
            </section>

            <div class="flex justify-end gap-2 pb-4">
                <button type="button" class={outline} onclick={cancel}>Cancel</button>
                <button type="submit" class={primary} disabled={!dirty}>Save changes</button>
            </div>
        </form>
    </div>
</div>
