<script>
    import Icon from '#lib/Icon.svelte';
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import { useAccount, isAccountType, setAccountType } from '#lib/accountType.svelte.js';
    import {
        loadAccount, loadDraft, saveDraft, clearDraft, saveProfile,
        displayNameFromEmail, initials
    } from '#lib/profile';
    import RequiredMark from '#lib/RequiredMark.svelte';
    import { useToasts } from '#lib/toast.svelte.js';
    const toasts = useToasts();

    // Place at: src/routes/onboarding/+page.svelte
    // Fully frontend: progress is saved to localStorage, email verification is simulated
    // (any 6-digit code works), and the finished profile is written to localStorage
    // under "acoustoverse.profile" for the dashboard to read.

    // ---- Account type ----
    // Comes from the sign-up choice (?type=), otherwise the account's current type. This is a
    // convenience only: the server sets an account's type when it's created and must never
    // change it from a query parameter.
    const account = useAccount();
    const requestedType = page.url.searchParams.get('type');
    const accountType = isAccountType(requestedType) ? requestedType : account.type;
    setAccountType(account, accountType);
    const isOrg = accountType === 'organization';

    const TOTAL = 5;
    const steps = [
        { n: 1, label: 'Verify email' },
        { n: 2, label: isOrg ? 'Organization type' : 'Professional roles' },
        { n: 3, label: isOrg ? 'Genres & services' : 'Skills & genres' },
        { n: 4, label: 'Location & availability' },
        { n: 5, label: 'Profile visibility' }
    ];

    const orgCopy = {
        2: {
            title: 'What kind of organization is this?',
            sub: 'Pick every type that applies and mark the main one. It decides where you appear in search.'
        },
        3: {
            title: 'What do you offer?',
            sub: 'Add the genres you work with and the services or facilities you provide.'
        },
        4: {
            title: 'Where are you, and what are you looking for?',
            sub: 'Used for local search and opportunities. Share only what you’re comfortable with.'
        },
        5: {
            title: 'Who can see this organization?',
            sub: 'You choose what’s public, connections-only or private. You can change this any time.'
        }
    };

    const musicianCopy = {
        1: { title: 'Verify your email' },
        2: {
            title: 'What do you do in music?',
            sub: 'Pick every role that applies. You’ll be able to mark one as primary and add experience to each later.'
        },
        3: {
            title: 'What’s your sound?',
            sub: 'Add the genres, instruments and tools you work with. These help people find you.'
        },
        4: {
            title: 'Where are you, and when are you free?',
            sub: 'Used for local opportunities and search filters. Share only what you’re comfortable with.'
        },
        5: {
            title: 'Who can see your profile?',
            sub: 'You choose what’s public, connections-only or private. You can change this any time.'
        }
    };
    /** @type {Record<number, { title: string, sub?: string }>} */
    const copy = { ...musicianCopy, ...(isOrg ? orgCopy : {}) };

    // ---- Account / hydration ----
    let email = $state('');
    let hydrated = $state(false);

    // ---- Step 1: verify email (simulated) ----
    let digits = $state(Array(6).fill(''));
    let boxes = $state([]);
    let verified = $state(false);
    let verifying = $state(false);
    let resendIn = $state(30);
    let resendMsg = $state('');
    const code = $derived(digits.join(''));
    const codeComplete = $derived(code.length === 6);

    function onDigit(i, e) {
        const v = e.currentTarget.value.replace(/\D/g, '').slice(-1);
        digits[i] = v;
        e.currentTarget.value = v;
        if (v && i < 5) boxes[i + 1]?.focus();
    }
    function onDigitKey(i, e) {
        if (e.key === 'Backspace' && !digits[i] && i > 0) {
            digits[i - 1] = '';
            boxes[i - 1]?.focus();
        } else if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1]?.focus();
        else if (e.key === 'ArrowRight' && i < 5) boxes[i + 1]?.focus();
    }
    function onPaste(e) {
        e.preventDefault();
        const text = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, 6);
        if (!text) return;
        digits = Array.from({ length: 6 }, (_, i) => text[i] ?? '');
        boxes[Math.min(text.length, 5)]?.focus();
    }
    function resend() {
        digits = Array(6).fill('');
        resendIn = 30;
        resendMsg = 'A new code is on its way.';
        boxes[0]?.focus();
    }

    // Resend countdown while on step 1
    $effect(() => {
        if (step !== 1 || verified) return;
        const id = setInterval(() => {
            if (resendIn > 0) resendIn -= 1;
        }, 1000);
        return () => clearInterval(id);
    });

    // Focus the first code box when step 1 is shown
    $effect(() => {
        if (hydrated && step === 1) boxes[0]?.focus();
    });

    // ---- Step 2: roles ----
    const orgGroups = [
        { label: 'Artists & ensembles', roles: ['Band', 'Orchestra', 'Choir', 'Collective'] },
        { label: 'Recording & business', roles: ['Recording studio', 'Record label', 'Publisher', 'Management company', 'Booking agency', 'Distributor'] },
        { label: 'Live & education', roles: ['Venue', 'Festival', 'Promoter', 'Music school', 'Rehearsal space'] }
    ];
    const musicianGroups = [
        { label: 'Performance', roles: ['Guitarist', 'Bassist', 'Drummer', 'Keyboardist', 'Vocalist', 'Session musician', 'DJ', 'Conductor', 'Orchestral player'] },
        { label: 'Creation & production', roles: ['Songwriter', 'Composer', 'Producer', 'Arranger', 'Mixing engineer', 'Mastering engineer', 'Recording engineer', 'Sound designer', 'Beatmaker'] },
        { label: 'Industry & education', roles: ['Music teacher', 'Music director', 'A&R', 'Artist manager', 'Booking agent', 'Promoter', 'Publisher', 'Music researcher', 'Tour manager'] }
    ];
    const roleGroups = isOrg ? orgGroups : musicianGroups;
    const groupedRoles = roleGroups.flatMap((g) => g.roles);
    const extraRoles = isOrg
        ? ['Radio station', 'Music shop', 'Equipment hire', 'Production company', 'Non-profit', 'Community group', 'Event company', 'Media outlet']
        : [
            'Foley artist', 'Lyricist', 'Live sound engineer', 'Music supervisor', 'Sound editor', 'Vocal coach',
            'Session drummer', 'Choir director', 'Band leader', 'Music journalist', 'Stage manager', 'Label manager'
        ];

    let selectedRoles = $state([]);
    let primaryRole = $state('');
    let roleQuery = $state('');

    // Keep the primary role valid as roles are added/removed.
    $effect(() => {
        if (!selectedRoles.includes(primaryRole)) primaryRole = selectedRoles[0] ?? '';
    });
    const extraSelected = $derived(selectedRoles.filter((r) => !groupedRoles.includes(r)));
    const q = $derived(roleQuery.trim().toLowerCase());
    const roleMatches = $derived(
        q ? extraRoles.filter((r) => r.toLowerCase().includes(q) && !selectedRoles.includes(r)) : []
    );
    const canAddCustomRole = $derived(
        q !== '' && ![...groupedRoles, ...extraRoles, ...selectedRoles].some((r) => r.toLowerCase() === q)
    );

    function toggle(list, item) {
        return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
    }

    function addRole(r) {
        if (!selectedRoles.includes(r)) selectedRoles = [...selectedRoles, r];
        roleQuery = '';
    }

    // ---- Step 3: skills & genres ----
    let genreOptions = $state(['Neo-soul', 'R&B', 'Hip-hop', 'Jazz', 'Rock', 'Indie', 'Pop', 'Electronic', 'House', 'Techno', 'Classical', 'Folk', 'Country', 'Metal', 'Punk', 'Reggae', 'Afrobeats', 'Latin', 'Gospel', 'Ambient', 'Lo-fi', 'Soundtrack']);
    const orgServices = ['Recording', 'Mixing', 'Mastering', 'Rehearsal space', 'Live performances', 'Artist booking', 'Distribution', 'Publishing', 'Artist management', 'Lessons', 'Equipment hire', 'Events'];
    let skillOptions = $state(isOrg ? orgServices : ['Pro Tools', 'Ableton Live', 'Logic Pro', 'FL Studio', 'Cubase', 'Reaper', 'Sight-reading', 'Improvisation', 'Arranging', 'Mixing', 'Mastering', 'Live sound', 'Music theory', 'Teaching', 'Stem delivery']);
    const skillsLabel = isOrg ? 'Services & facilities' : 'Skills, instruments & tools';
    let genres = $state([]);
    let skills = $state([]);
    let genreInput = $state('');
    let skillInput = $state('');

    function addGenre() {
        const v = genreInput.trim();
        if (!v) return;
        if (!genreOptions.some((g) => g.toLowerCase() === v.toLowerCase())) genreOptions = [...genreOptions, v];
        const match = genreOptions.find((g) => g.toLowerCase() === v.toLowerCase());
        if (!genres.includes(match)) genres = [...genres, match];
        genreInput = '';
    }
    function addSkill() {
        const v = skillInput.trim();
        if (!v) return;
        if (!skillOptions.some((s) => s.toLowerCase() === v.toLowerCase())) skillOptions = [...skillOptions, v];
        const match = skillOptions.find((s) => s.toLowerCase() === v.toLowerCase());
        if (!skills.includes(match)) skills = [...skills, match];
        skillInput = '';
    }

    // ---- Step 4: about you, location & availability ----
    const workModes = ['In person', 'Remote', 'Both'];
    const notLooking = isOrg ? 'Not looking right now' : 'Not available right now';
    const availabilityOptions = isOrg
        ? ['Booking artists', 'Hiring', 'Open to partnerships', notLooking]
        : ['Open to sessions', 'Open to collaborations', 'Open to full-time work', notLooking];
    let name = $state('');
    let city = $state('');
    let country = $state('');
    let workMode = $state('Both');
    let availability = $state(availabilityOptions[0]);

    // ---- Step 5: visibility ----
    const visibilityOptions = [
        { value: 'public', title: 'Public', body: 'Anyone can find and view your profile, credits and portfolio.' },
        { value: 'connections', title: 'Connections only', body: 'Only people you’ve connected with can see your full profile. Others see your name and primary role.' },
        { value: 'private', title: 'Private', body: 'Hidden from search. Only you can see your profile until you change this.' }
    ];
    let visibility = $state('public');

    // ---- Flow ----
    let step = $state(1);
    let saving = $state(false);
    let error = $state('');
    let done = $state(false);
    let saved = $state(null);

    const stepperAt = $derived(done ? TOTAL + 1 : step);
    const canContinue = $derived(
        step === 1 ? codeComplete : step === 2 ? selectedRoles.length > 0 : true
    );

    // Restore progress on load
    onMount(() => {
        email = loadAccount().email ?? '';
        const draft = loadDraft();
        // A draft started for the other account type keeps only the email verification.
        const d = draft && (draft.accountType ?? 'musician') === accountType ? draft : null;
        if (draft && !d) verified = !!draft.verified;
        if (d) {
            verified = !!d.verified;
            if (Array.isArray(d.selectedRoles)) selectedRoles = d.selectedRoles;
            primaryRole = d.primaryRole ?? '';
            if (Array.isArray(d.genreOptions)) genreOptions = d.genreOptions;
            if (Array.isArray(d.skillOptions)) skillOptions = d.skillOptions;
            if (Array.isArray(d.genres)) genres = d.genres;
            if (Array.isArray(d.skills)) skills = d.skills;
            name = d.name ?? '';
            city = d.city ?? '';
            country = d.country ?? '';
            workMode = d.workMode ?? 'Both';
            availability = availabilityOptions.includes(d.availability) ? d.availability : availabilityOptions[0];
            visibility = d.visibility ?? 'public';
            const s = Number(d.step);
            step = verified && s >= 2 && s <= TOTAL ? s : 1;
        } else if (verified) {
            step = 2;
        }
        hydrated = true;
    });

    // Auto-save progress so a refresh doesn't lose it
    $effect(() => {
        if (!hydrated || done) return;
        saveDraft(
            $state.snapshot({
                accountType, step, verified, selectedRoles, primaryRole, genreOptions, skillOptions,
                genres, skills, name, city, country, workMode, availability, visibility
            })
        );
    });

    function back() {
        if (step > 2) step -= 1;
        error = '';
    }

    const delay = (ms) => new Promise((r) => setTimeout(r, ms));

    async function next() {
        error = '';
        if (!canContinue || saving || verifying) return;

        if (step === 1) {
            verifying = true;
            await delay(500); // simulated check — any 6-digit code is accepted
            verified = true;
            verifying = false;
            step = 2;
            return;
        }
        if (step < TOTAL) {
            step += 1;
            return;
        }
        await finish();
    }

    function buildProfile(completed) {
        const roles = primaryRole
            ? [primaryRole, ...selectedRoles.filter((r) => r !== primaryRole)]
            : [...selectedRoles];
        return $state.snapshot({
            name: name.trim() || (isOrg ? 'New organization' : displayNameFromEmail(email) || 'New member'),
            accountType,
            email,
            roles,
            primaryRole,
            genres,
            skills,
            city: city.trim(),
            country: country.trim(),
            workMode,
            availability,
            visibility,
            completed,
            updatedAt: new Date().toISOString()
        });
    }

    async function finish() {
        saving = true;
        try {
            await delay(600); // simulated save
            const profile = buildProfile(true);
            saveProfile(profile);
            clearDraft();
            saved = profile;
            done = true;
            toasts.show({ title: 'Profile set up', body: 'You’re all set.' });
        } catch (e) {
            error = 'Something went wrong saving your profile. Please try again.';
        } finally {
            saving = false;
        }
    }

    function skip() {
        saveProfile(buildProfile(false));
        clearDraft();
        goto('/dashboard');
    }

    // ---- Completion preview helpers ----
    const visibilityLabel = { public: 'Public', connections: 'Connections only', private: 'Private' };
    function previewTags(p) {
        const tags = [...p.genres, ...p.skills].slice(0, 3);
        if (p.workMode !== 'In person') tags.push('Remote OK');
        return tags;
    }
    const place = (p) => [p.city, p.country].filter(Boolean).join(', ');

    const chip = 'cursor-pointer rounded-full border px-3 py-1 text-xs transition';
    const chipOn = 'border-orange-300 bg-orange-50 font-medium text-orange-800 dark:border-orange-700 dark:bg-orange-950/40 dark:text-orange-200';
    const chipOff = 'border-stone-300 bg-white text-stone-800 hover:border-stone-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200';
    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const input = 'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900';
    const label = 'mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300';
</script>

<div class="min-h-screen text-stone-900 dark:bg-stone-900 dark:text-stone-100">
    <!-- Header -->
    <header class="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <div class="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
            <a href="/" class="flex items-center gap-2.5">
                <span class="grid h-8 w-8 place-items-center rounded-lg bg-orange-600">
                    <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                        <circle cx="6" cy="12" r="1.6" fill="white" stroke="none" />
                        <path d="M10.5 8.5a5 5 0 0 1 0 7" />
                        <path d="M14 5.5a9 9 0 0 1 0 13" />
                    </svg>
                </span>
                <span class=" text-base font-semibold tracking-tight">Acoustoverse</span>
            </a>
            {#if !done}
                <button type="button" onclick={skip} class="text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400 cursor-pointer">Skip for now</button>
            {/if}
        </div>
    </header>

    <div class="mx-auto grid max-w-4xl gap-8 px-6 py-8 md:grid-cols-[190px_1fr]">
        <!-- Stepper -->
        <ol class="hidden space-y-3 pt-1 md:block" aria-label="Setup progress">
            {#each steps as s}
                <li class="flex items-center gap-3 text-xs" aria-current={s.n === stepperAt ? 'step' : undefined}>
                    {#if s.n < stepperAt}
                        <span class="grid h-6 w-6 place-items-center rounded-full bg-emerald-700 text-white">
                            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                        </span>
                        <span class="text-stone-700 dark:text-stone-300">{s.label}</span>
                    {:else if s.n === stepperAt}
                        <span class="grid h-6 w-6 place-items-center rounded-full bg-orange-600 text-xs font-bold text-white">{s.n}</span>
                        <span class="font-semibold">{s.label}</span>
                    {:else}
                        <span class="grid h-6 w-6 place-items-center rounded-full bg-stone-200 text-xs font-semibold text-stone-600 dark:bg-stone-700 dark:text-stone-300">{s.n}</span>
                        <span class="text-stone-500 dark:text-stone-400">{s.label}</span>
                    {/if}
                </li>
            {/each}
        </ol>

        <!-- Content -->
        <main class="min-w-0">
            {#if done && saved}
                <!-- ============ DONE ============ -->
                <div class="flex items-center gap-3">
                    <span class="grid h-10 w-10 place-items-center rounded-full bg-emerald-700 text-white">
                        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                    </span>
                    <p class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Setup complete</p>
                </div>
                <h1 class="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    {isOrg ? `${saved.name} is set up.` : `You’re all set, ${saved.name.split(' ')[0]}.`}
                </h1>
                <p class="mt-2 max-w-xl text-sm text-stone-600 dark:text-stone-400">
                    Your profile is ready. Here’s how it will look to people who can see it.
                </p>

                <div class="mt-5 rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                    <div class="flex items-start gap-3.5">
                        <div class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange-700 text-sm font-bold text-white">{initials(saved.name)}</div>
                        <div class="min-w-0 flex-1">
                            <p class="font-semibold">{saved.name}</p>
                            <p class="text-sm leading-snug text-stone-500 dark:text-stone-400">{saved.roles.slice(0, 3).join(' · ') || (isOrg ? 'Music organization' : 'Music professional')}</p>
                            {#if place(saved)}
                                <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{place(saved)}</p>
                            {/if}
                        </div>
                        <span class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold
                                     {saved.availability === notLooking ? 'bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200' : 'bg-emerald-50 text-emerald-700'}">
                            {saved.availability}
                        </span>
                    </div>
                    {#if previewTags(saved).length}
                        <div class="mt-3 flex flex-wrap gap-1.5">
                            {#each previewTags(saved) as tag}
                                <span class="rounded-full border border-stone-300 px-3 py-1 text-xs text-stone-700 dark:border-stone-600 dark:text-stone-300">{tag}</span>
                            {/each}
                        </div>
                    {/if}
                    <p class="mt-3 border-t border-stone-100 pt-3 text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">
                        Visibility: <span class="font-semibold text-stone-700 dark:text-stone-200">{visibilityLabel[saved.visibility]}</span>
                        · You can change any of this later from your profile menu.
                    </p>
                </div>

                <div class="mt-5 flex flex-wrap items-center gap-3">
                    <button type="button" onclick={() => goto('/dashboard')}
                            class="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 cursor-pointer">
                        Go to your feed
                    </button>
                    {#if !isOrg}<p class="text-xs text-stone-500 dark:text-stone-400">Representing a band, studio or venue? Create an organization from your profile menu.</p>{/if}
                </div>
            {:else}
                <p class="flex flex-wrap items-center gap-2 text-xs font-semibold text-orange-700 dark:text-orange-400">
                    Step {step} of {TOTAL}
                    <span class="rounded-full bg-stone-100 px-2 py-0.5 font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{isOrg ? 'Organization account' : 'Musician account'}</span>
                    <a href="/auth?mode=signup&type={isOrg ? 'musician' : 'organization'}" class="font-medium text-stone-500 hover:underline dark:text-stone-400">Sign up as {isOrg ? 'a musician' : 'an organization'} instead</a>
                </p>
                <h1 class="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">{copy[step].title}</h1>
                <p class="mt-2 max-w-xl text-sm text-stone-600 dark:text-stone-400">
                    {#if step === 1}
                        We sent a 6-digit code to <span class="font-semibold text-stone-800 dark:text-stone-200">{email || 'your email'}</span>. Enter it below to continue.
                    {:else}
                        {copy[step].sub}
                    {/if}
                </p>

                <div class="mt-5 space-y-3">
                    <!-- Step 3 has no required fields -->
                    <p class:hidden={step === 3} class="text-xs text-stone-500 dark:text-stone-400"><span class="font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span> Required</p>
                    {#if step === 1}
                        <div class="{card} space-y-4">
                            <p id="code-label" class="text-xs font-semibold text-stone-700 dark:text-stone-300">Verification code<RequiredMark /></p>
                            <div class="flex gap-2" role="group" aria-labelledby="code-label">
                                {#each digits as d, i}
                                    <input bind:this={boxes[i]} type="text" inputmode="numeric" autocomplete={i === 0 ? 'one-time-code' : 'off'}
                                           maxlength="1" value={d} aria-label="Digit {i + 1}" aria-required="true"
                                           oninput={(e) => onDigit(i, e)} onkeydown={(e) => onDigitKey(i, e)} onpaste={onPaste}
                                           class="h-12 w-11 rounded-lg border border-stone-300 bg-white text-center text-lg font-semibold text-stone-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900" />
                                {/each}
                            </div>
                            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                                {#if resendIn > 0}
                                    <span class="text-stone-500 dark:text-stone-400">Resend code in {resendIn}s</span>
                                {:else}
                                    <button type="button" onclick={resend} class="font-semibold text-orange-700 hover:underline dark:text-orange-400 cursor-pointer">Resend code</button>
                                {/if}
                                <a href="/auth?mode=signup" class="font-semibold text-orange-700 hover:underline dark:text-orange-400 cursor-pointer">Wrong email?</a>
                            </div>
                            {#if resendMsg}
                                <p class="text-xs text-emerald-700 dark:text-emerald-400" role="status">{resendMsg}</p>
                            {/if}
                            <p class="text-xs text-stone-500 dark:text-stone-400">Demo mode: any 6-digit code works.</p>
                        </div>

                    {:else if step === 2}
                        <!-- Role picker -->
                        <div class="{card} space-y-4">
                            <p class="text-sm font-semibold">{isOrg ? 'Organization type' : 'Your roles'}<RequiredMark /> <span class="font-normal text-xs text-stone-500 dark:text-stone-400">· pick at least one</span></p>
                            {#each roleGroups as g}
                                <div>
                                    <p class="mb-2 text-xs font-semibold text-stone-700 dark:text-stone-300">{g.label}</p>
                                    <div class="flex flex-wrap gap-2">
                                        {#each g.roles as r}
                                            <button type="button" aria-pressed={selectedRoles.includes(r)}
                                                    onclick={() => (selectedRoles = toggle(selectedRoles, r))}
                                                    class="{chip} {selectedRoles.includes(r) ? chipOn : chipOff}">{r}</button>
                                        {/each}
                                    </div>
                                </div>
                            {/each}

                            <div>
                                <label for="role-search" class="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">{isOrg ? 'Don’t see your type?' : 'Don’t see your role?'}</label>
                                <input id="role-search" type="text" placeholder={isOrg ? 'Search all types, e.g. “Radio station”' : 'Search all roles, e.g. “Foley artist”'} bind:value={roleQuery}
                                       onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (roleMatches[0]) addRole(roleMatches[0]); else if (canAddCustomRole) addRole(roleQuery.trim()); } }}
                                       class={input} />
                                {#if roleMatches.length || canAddCustomRole}
                                    <div class="mt-2 flex flex-wrap gap-2">
                                        {#each roleMatches as r}
                                            <button type="button" onclick={() => addRole(r)} class="{chip} {chipOff}">+ {r}</button>
                                        {/each}
                                        {#if canAddCustomRole}
                                            <button type="button" onclick={() => addRole(roleQuery.trim())} class="{chip} {chipOff}">+ Add “{roleQuery.trim()}”</button>
                                        {/if}
                                    </div>
                                {/if}
                                {#if extraSelected.length}
                                    <div class="mt-2 flex flex-wrap gap-2">
                                        {#each extraSelected as r}
                                            <button type="button" onclick={() => (selectedRoles = toggle(selectedRoles, r))} class="{chip} {chipOn}">{r}<Icon name="x" class="ml-1.5 h-3 w-3" /></button>
                                        {/each}
                                    </div>
                                {/if}
                            </div>
                        </div>

                        {#if selectedRoles.length}
                            <fieldset class={card}>
                                <div class="flex items-center justify-between">
                                    <legend class="text-base font-semibold">{isOrg ? 'Main type' : 'Your primary role'}<RequiredMark /></legend>
                                    <span class="text-xs text-stone-500">{selectedRoles.length} selected</span>
                                </div>
                                <p class="mt-1.5 text-xs text-stone-500 dark:text-stone-400">Shown first on your profile and in search results.</p>
                                <div class="mt-3 flex flex-wrap gap-2">
                                    {#each selectedRoles as r}
                                        <label class="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition
                                                      {primaryRole === r ? 'border-orange-400 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/40' : 'border-stone-300 bg-white hover:border-stone-400 dark:border-stone-700 dark:bg-stone-800'}">
                                            <input type="radio" name="primary-role" value={r} bind:group={primaryRole} class="h-4 w-4 accent-orange-600" />
                                            {r}
                                        </label>
                                    {/each}
                                </div>
                            </fieldset>
                        {/if}

                        {#if !isOrg}
                        <div class="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
                            <svg viewBox="0 0 24 24" class="mt-0.5 h-4 w-4 shrink-0 text-orange-700" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" /></svg>
                            <p>Representing a band, studio, label or venue? Finish your personal profile first, then create an organization from your profile menu.</p>
                        </div>
                        {/if}

                    {:else if step === 3}
                        <div class="{card} space-y-5">
                            <div>
                                <p class="mb-2 text-xs font-semibold text-stone-700 dark:text-stone-300">Genres <span class="font-normal text-stone-500">· {genres.length} selected</span></p>
                                <div class="flex flex-wrap gap-2">
                                    {#each genreOptions as g}
                                        <button type="button" aria-pressed={genres.includes(g)} onclick={() => (genres = toggle(genres, g))}
                                                class="{chip} {genres.includes(g) ? chipOn : chipOff}">{g}</button>
                                    {/each}
                                </div>
                                <div class="mt-3 flex gap-2">
                                    <input type="text" placeholder="Add another genre" bind:value={genreInput}
                                           onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGenre(); } }} class={input} />
                                    <button type="button" onclick={addGenre} class="shrink-0 rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">Add</button>
                                </div>
                            </div>

                            <div>
                                <p class="mb-2 text-xs font-semibold text-stone-700 dark:text-stone-300">{skillsLabel} <span class="font-normal text-stone-500">· {skills.length} selected</span></p>
                                <div class="flex flex-wrap gap-2">
                                    {#each skillOptions as s}
                                        <button type="button" aria-pressed={skills.includes(s)} onclick={() => (skills = toggle(skills, s))}
                                                class="{chip} {skills.includes(s) ? chipOn : chipOff}">{s}</button>
                                    {/each}
                                </div>
                                <div class="mt-3 flex gap-2">
                                    <input type="text" placeholder={isOrg ? 'Add another service' : 'Add another skill or tool'} bind:value={skillInput}
                                           onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} class={input} />
                                    <button type="button" onclick={addSkill} class="shrink-0 rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">Add</button>
                                </div>
                            </div>
                        </div>

                    {:else if step === 4}
                        <div class="{card} space-y-4">
                            <div>
                                <label for="name" class={label}>{isOrg ? 'Organization name' : 'Display name'}</label>
                                <input id="name" type="text" maxlength="80" autocomplete={isOrg ? 'organization' : 'name'} placeholder={isOrg ? 'e.g. Noodle Avalanche' : 'e.g. Mara Reyes'} bind:value={name} class={input} />
                            </div>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label for="city" class={label}>City</label>
                                    <input id="city" type="text" autocomplete="address-level2" placeholder="e.g. Naga" bind:value={city} class={input} />
                                </div>
                                <div>
                                    <label for="country" class={label}>Country</label>
                                    <input id="country" type="text" autocomplete="country-name" placeholder="e.g. Philippines" bind:value={country} class={input} />
                                </div>
                            </div>

                            <fieldset>
                                <legend class={label}>How do you work?<RequiredMark /></legend>
                                <div class="flex flex-wrap gap-2">
                                    {#each workModes as m}
                                        <button type="button" aria-pressed={workMode === m} onclick={() => (workMode = m)}
                                                class="{chip} {workMode === m ? chipOn : chipOff}">{m}</button>
                                    {/each}
                                </div>
                            </fieldset>
                        </div>

                        <fieldset class={card}>
                            <legend class="text-base font-semibold">Availability<RequiredMark /></legend>
                            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">Shown as a badge on your profile.</p>
                            <div class="mt-3 grid gap-2 sm:grid-cols-2">
                                {#each availabilityOptions as a}
                                    <label class="flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition
                                                  {availability === a ? 'border-orange-400 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/40' : 'border-stone-300 bg-white hover:border-stone-400 dark:border-stone-700 dark:bg-stone-800'}">
                                        <input type="radio" name="availability" value={a} bind:group={availability} class="h-4 w-4 accent-orange-600" />
                                        {a}
                                    </label>
                                {/each}
                            </div>
                        </fieldset>

                    {:else if step === 5}
                        <fieldset class="space-y-2.5">
                            <legend class="mb-1 text-sm font-semibold">Profile visibility<RequiredMark /></legend>
                            {#each visibilityOptions as v}
                                <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition
                                              {visibility === v.value ? 'border-orange-400 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/40' : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-700 dark:bg-stone-800'}">
                                    <input type="radio" name="visibility" value={v.value} bind:group={visibility} class="mt-0.5 h-4 w-4 accent-orange-600" />
                                    <span>
                                        <span class="block text-sm font-semibold">{v.title}</span>
                                        <span class="mt-0.5 block text-xs text-stone-600 dark:text-stone-400">{v.body}</span>
                                    </span>
                                </label>
                            {/each}
                        </fieldset>
                    {/if}

                    {#if error}
                        <p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">{error}</p>
                    {/if}

                    <!-- Actions -->
                    <div class="flex items-center justify-between pt-1">
                        {#if step > 2}
                            <button type="button" onclick={back}
                                    class="cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700">Back</button>
                        {:else}
                            <span></span>
                        {/if}
                        <button type="button" onclick={next} disabled={!canContinue || saving || verifying}
                                class="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                            {#if saving}
                                Saving…
                            {:else if verifying}
                                Verifying…
                            {:else if step === 1}
                                Verify email
                            {:else if step === 2}
                                {isOrg ? 'Continue to genres & services' : 'Continue to skills & genres'}
                            {:else if step === 3}
                                Continue to location &amp; availability
                            {:else if step === 4}
                                Continue to profile visibility
                            {:else}
                                Finish setup
                            {/if}
                        </button>
                    </div>
                </div>
            {/if}
        </main>
    </div>
</div>