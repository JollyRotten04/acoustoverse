<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import { page } from '$app/state';
    import { onMount } from 'svelte';
    import {
        DEFAULT_PREFS, loadPrefs, savePrefs, loadTheme, saveTheme
    } from '#lib/preferences.js';
    import { faqs, legalDocs } from '#lib/legal.js';
    import { useNotificationPrefs } from '#lib/notificationPrefs.svelte.js';
    import { usePrivacyPrefs } from '#lib/privacyPrefs.svelte.js';
    import Integrations from '../components/Settings/Integrations.svelte';
    import Subscription from '../components/Settings/Subscription.svelte';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();

    // IMPORTANT: everything outside "Display" and "Accessibility" is a UI preview.
    // Account, visibility, notification and privacy settings must be stored and enforced
    // by the server for the signed-in user (e.g. who can message you is checked when a
    // message is sent, not here). Display and accessibility choices are device-only.

    const sections = [
        { id: 'account', group: 'Account', label: 'Account', hint: 'Email, profile address and account type', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0' },
        { id: 'security', group: 'Account', label: 'Sign-in & security', hint: 'Password, Google sign-in and two-step', icon: 'M6 10V8a6 6 0 1112 0v2M5 10h14v11H5zM12 14v3' },
        { id: 'sessions', group: 'Account', label: 'Active sessions', hint: 'Devices where you’re signed in', icon: 'M4 5h16v11H4zM2 20h20M9 16v4M15 16v4' },
        { id: 'visibility', group: 'Account', label: 'Privacy & visibility', hint: 'Who can find and see you, cookies', icon: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z' },
        { id: 'messaging', group: 'Account', label: 'Messaging', hint: 'Who can message you and requests', icon: 'M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z' },
        { id: 'notifications', group: 'Account', label: 'Notifications', hint: 'In-app and email alerts', icon: 'M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4' },
        { id: 'integrations', group: 'Account', label: 'Integrations', hint: 'Spotify, YouTube and other services', icon: 'M9 7V3M15 7V3M7 7h10v4a5 5 0 01-10 0zM12 16v5' },
        { id: 'blocked', group: 'Account', label: 'Blocked accounts', hint: 'People and organizations you’ve blocked', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM5.6 5.6l12.8 12.8' },
        { id: 'subscription', group: 'Account', label: 'Subscription', hint: 'Plans, billing and invoices', icon: 'M3 6h18v12H3zM3 10h18M7 15h4' },
        { id: 'data', group: 'Account', label: 'Your data & deletion', hint: 'Download your data or delete your account', icon: 'M12 3v12M7 10l5 5 5-5M4 21h16' },
        { id: 'display', group: 'Preferences', label: 'Display & language', hint: 'Theme, language, time and dates', icon: 'M3 4h18v12H3zM8 20h8M12 16v4' },
        { id: 'accessibility', group: 'Preferences', label: 'Accessibility', hint: 'Text size, colour, motion and focus', icon: 'M12 6a2 2 0 100-4 2 2 0 000 4zM4 8l8 2 8-2M12 10v5l-3 7M12 15l3 7' },
        { id: 'help', group: 'Support', label: 'Help & FAQs', hint: 'Answers and contacting support', icon: 'M12 22a10 10 0 100-20 10 10 0 000 20zM9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01' },
        { id: 'legal', group: 'Support', label: 'Policies & guidelines', hint: 'Privacy, terms, cookies, community rules', icon: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7' }
    ];
    const groups = ['Account', 'Preferences', 'Support'];
    const ids = sections.map((s) => s.id);

    // ?section= is only honoured for known ids. Phones show the section list when it's absent;
    // from lg up the first section opens by default beside the menu.
    let requested = $derived(page.url.searchParams.get('section'));
    let current = $derived(requested && ids.includes(requested) ? requested : null);
    let shown = $derived(current ?? 'account');
    let currentSection = $derived(sections.find((s) => s.id === shown) ?? sections[0]);

    // ---- Status line (announced to screen readers) ----
    let status = $state('');
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let statusTimer;
    /** @param {string} text */
    function say(text) {
        status = text;
        clearTimeout(statusTimer);
        statusTimer = setTimeout(() => (status = ''), 4000);
    }
    const saved = () => say('Saved.');
    // Bigger account actions ask first and confirm with a toast. Everyday toggles above save
    // instantly with the quiet "Saved." line, so flipping switches doesn't fill the screen.
    /** @param {import('#lib/confirm.svelte.js').ConfirmOptions} ask @param {() => void} run @param {string} done */
    async function confirmThen(ask, run, done) {
        if (!(await confirm.ask(ask))) return;
        run();
        say(done);
        toasts.show({ title: done });
    }

    // ---- Account (preview) ----
    const email = 'mara@example.com';
    let sessions = $state([
        { id: 's1', device: 'Chrome on Windows', place: 'Lisbon, PT', when: 'This device', current: true },
        { id: 's2', device: 'Safari on iPhone', place: 'Lisbon, PT', when: 'Active 2 days ago', current: false }
    ]);
    let googleLinked = $state(true);
    let confirmingDelete = $state(false);
    let deleteText = $state('');

    // ---- Visibility (preview) ----
    // Shared with the profile's "Profile visibility" card (via context), so both stay in sync.
    const privacy = usePrivacyPrefs();
    let visibility = $derived(privacy.visibility);

    // ---- Messaging (preview; enforced by the server when a message is sent) ----
    let messaging = $derived(privacy.messaging);

    // ---- Notifications (preview) ----
    // Shared with the Notifications page side panel (via context), so both stay in sync.
    const notificationPrefs = useNotificationPrefs();
    let notify = $derived(notificationPrefs.rows);

    // ---- Privacy (preview) ----
    let blocked = $state([
        { id: 'b1', name: 'Spam Promo Records', initials: 'SP', color: 'bg-stone-500' }
    ]);
    let cookies = $state({ analytics: false, personalization: false });
    let personalizedSuggestions = $state(true);

    // ---- Display (device) ----
    /** @type {'light' | 'dark' | 'system'} */
    let theme = $state('light');
    let language = $state('en-GB');
    let timezone = $state('Europe/Lisbon');
    let dateFormat = $state('dmy');

    // ---- Accessibility (device) ----
    let prefs = $state({ ...DEFAULT_PREFS });

    onMount(() => {
        theme = loadTheme();
        prefs = loadPrefs();
    });

    /** @param {'light' | 'dark' | 'system'} t */
    function setTheme(t) {
        theme = t;
        saveTheme(t);
        saved();
    }

    /** @param {Partial<typeof prefs>} patch */
    function setPref(patch) {
        prefs = { ...prefs, ...patch };
        savePrefs($state.snapshot(prefs));
        saved();
    }

    function resetPrefs() {
        prefs = { ...DEFAULT_PREFS };
        savePrefs({ ...DEFAULT_PREFS });
        say('Accessibility settings reset to defaults.');
    }

    // ---- Help ----
    let faqQuery = $state('');
    let shownFaqs = $derived(
        faqs.filter((f) => !faqQuery.trim() || `${f.q} ${f.a}`.toLowerCase().includes(faqQuery.trim().toLowerCase()))
    );

    const card = 'rounded-xl border border-stone-200 bg-white p-4 sm:p-5 dark:border-stone-800 dark:bg-stone-900';
    const h2 = 'm-0 text-base font-bold text-stone-900 dark:text-stone-100';
    const sub = 'm-0 mt-1 text-sm text-stone-500 dark:text-stone-400';
    const label = 'text-sm font-medium text-stone-900 dark:text-stone-100';
    const field = 'h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-orange-600 sm:w-64 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outline = 'h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700';
    const row = 'flex flex-col gap-2 border-t border-stone-200 py-4 lg:py-3 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6 dark:border-stone-800';
    const seg = 'h-9 flex-1 cursor-pointer rounded-md px-3 text-sm font-medium sm:flex-none';
    const segOn = 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-stone-100';
    const segOff = 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100';
</script>

{#snippet toggle(/** @type {boolean} */ on, /** @type {string} */ name, /** @type {() => void} */ flip)}
    <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={name}
        onclick={flip}
        class="relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors {on ? 'bg-orange-600' : 'bg-stone-300 dark:bg-stone-600'}"
    >
        <span class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform {on ? 'translate-x-5' : ''}"></span>
    </button>
{/snippet}

{#snippet switchRow(/** @type {string} */ title, /** @type {string} */ hint, /** @type {boolean} */ on, /** @type {() => void} */ flip)}
    <div class="flex items-start justify-between gap-4 border-t border-stone-200 py-4 first:border-t-0 first:pt-0 last:pb-0 dark:border-stone-800">
        <div class="min-w-0">
            <p class="m-0 {label}">{title}</p>
            <p class="m-0 mt-0.5 text-xs text-stone-500 dark:text-stone-400">{hint}</p>
        </div>
        {@render toggle(on, title, flip)}
    </div>
{/snippet}

{#snippet radioCards(/** @type {string} */ name, /** @type {{ value: string, title: string, hint: string }[]} */ options, /** @type {string} */ value, /** @type {(v: string) => void} */ pick)}
    <div class="grid gap-2 sm:grid-cols-3">
        {#each options as o}
            <label class="flex cursor-pointer gap-2.5 rounded-lg border p-3 {value === o.value ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/40' : 'border-stone-200 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800'}">
                <input type="radio" {name} value={o.value} checked={value === o.value} onchange={() => pick(o.value)} class="mt-0.5 accent-orange-600" />
                <span>
                    <span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">{o.title}</span>
                    <span class="block text-xs text-stone-500 dark:text-stone-400">{o.hint}</span>
                </span>
            </label>
        {/each}
    </div>
{/snippet}

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 p-4 px-4 lg:px-16 lg:pt-3">
        <!-- Page heading: hidden on phones while a section is open (the section has its own back link). -->
        <div class="{current ? 'hidden lg:block' : ''} mb-4 lg:mb-3">
            <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">Settings</h1>
            <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Manage your account, privacy, notifications and how Acoustoverse looks and reads.</p>
        </div>

        <div class="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
            <!-- Section menu: the whole page on phones until one is chosen; a sidebar from lg. -->
            <nav aria-label="Settings sections" class="{current ? 'hidden lg:block' : ''} lg:sticky lg:top-4">
                <div class="flex flex-col gap-4 lg:gap-1 lg:rounded-xl lg:border lg:border-stone-200 lg:bg-white lg:p-2 dark:lg:border-stone-800 dark:lg:bg-stone-900">
                    {#each groups as g, gi}
                        <div class="{gi ? 'lg:mt-1 lg:border-t lg:border-stone-200 lg:pt-2 dark:lg:border-stone-800' : ''}">
                            <p class="m-0 mb-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-stone-500 lg:sr-only dark:text-stone-400">{g}</p>
                            <ul class="m-0 list-none divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white p-0 lg:divide-y-0 lg:rounded-none lg:border-0 lg:bg-transparent dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900 dark:lg:bg-transparent">
                            {#each sections.filter((x) => x.group === g) as s}
                                {@const active = shown === s.id}
                                <li>
                                    <a
                                        href="/settings?section={s.id}"
                                        aria-current={current === s.id || (!current && active) ? 'page' : undefined}
                                        class="flex items-center gap-3 px-4 py-3.5 text-sm lg:rounded-lg lg:px-3 lg:py-2.5
                                            {active ? 'lg:bg-orange-50 lg:font-semibold lg:text-orange-700 dark:lg:bg-orange-950/40 dark:lg:text-orange-400' : 'text-stone-700 hover:bg-stone-50 lg:hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'}"
                                    >
                                        <svg class="h-5 w-5 shrink-0 lg:h-4 lg:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={s.icon} /></svg>
                                        <span class="min-w-0 flex-1">
                                            <span class="block font-medium text-stone-900 lg:font-[inherit] lg:text-inherit dark:text-stone-100 dark:lg:text-inherit">{s.label}</span>
                                            <span class="block truncate text-xs text-stone-500 lg:hidden dark:text-stone-400">{s.hint}</span>
                                        </span>
                                        <svg class="h-4 w-4 shrink-0 text-stone-400 lg:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                                    </a>
                                </li>
                            {/each}
                            </ul>
                        </div>
                    {/each}
                </div>
            </nav>

            <!-- Section content -->
            <main class="{current ? '' : 'hidden lg:block'} min-w-0">
                <a href="/settings" class="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-orange-700 lg:hidden dark:text-orange-400">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                    Settings
                </a>
                <div class="mb-4 flex flex-wrap items-end justify-between gap-2 lg:mb-3">
                    <div>
                        <h2 class="m-0 text-xl font-bold text-stone-900 dark:text-stone-100">{currentSection.label}</h2>
                        <p class={sub}>{currentSection.hint}</p>
                    </div>
                    <p role="status" aria-live="polite" class="m-0 min-h-5 text-sm font-medium text-emerald-700 dark:text-emerald-400">{status}</p>
                </div>

                <div class="flex flex-col gap-4 lg:gap-3">
                {#if shown === 'account'}
                    <section class={card} aria-labelledby="acc-details">
                        <h3 id="acc-details" class={h2}>Account details</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <div><p class="m-0 {label}">Email</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">{email}</p></div>
                                <button type="button" class={outline} onclick={() => say('We’ll send a confirmation link to the new address before it changes.')}>Change email</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Profile address</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">acoustoverse.com/mara-reyes</p></div>
                                <a href="/profile/edit" class="{outline} inline-flex items-center">Edit profile</a>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Account type</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Personal · Free plan</p></div>
                                <a href="/settings?section=subscription" class="{outline} inline-flex items-center">See plans</a>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Organizations you manage</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Pickle Tornado (Owner) · Kazoo Lagoon (Editor)</p></div>
                                <a href="/organizations" class="{outline} inline-flex items-center">Manage</a>
                            </div>
                        </div>
                    </section>

                {:else if shown === 'security'}
                    <section class={card} aria-labelledby="sec-signin">
                        <h3 id="sec-signin" class={h2}>Sign-in</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <div><p class="m-0 {label}">Password</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Last changed 3 months ago</p></div>
                                <button type="button" class={outline} onclick={() => say('We’ve emailed you a secure link to set a new password.')}>Change password</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Google</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">{googleLinked ? 'Connected — you can sign in with Google' : 'Not connected'}</p></div>
                                <button type="button" class={outline} onclick={() => confirmThen(googleLinked ? { title: 'Disconnect Google?', body: 'You won’t be able to sign in with Google until you connect it again.', confirmLabel: 'Disconnect', tone: 'danger' } : { title: 'Connect Google?', confirmLabel: 'Connect' }, () => (googleLinked = !googleLinked), googleLinked ? 'Google disconnected' : 'Google connected')}>{googleLinked ? 'Disconnect' : 'Connect'}</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Two-step verification</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Ask for a code from an authenticator app when signing in somewhere new.</p></div>
                                <button type="button" class={outline} onclick={() => say('Two-step setup opens in a secure window.')}>Set up</button>
                            </div>
                        </div>
                    </section>
                    <section class={card} aria-labelledby="sec-alerts">
                        <h3 id="sec-alerts" class={h2}>Security alerts</h3>
                        <p class={sub}>We always email you about a new sign-in, a password change or a new two-step method. These can’t be turned off.</p>
                    </section>

                {:else if shown === 'sessions'}
                    <section class={card} aria-labelledby="acc-sessions">
                        <h3 id="acc-sessions" class={h2}>Where you’re signed in</h3>
                        <ul class="m-0 mt-4 list-none p-0">
                            {#each sessions as s (s.id)}
                                <li class={row}>
                                    <div>
                                        <p class="m-0 {label}">{s.device}</p>
                                        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">{s.place} · {s.when}</p>
                                    </div>
                                    {#if s.current}
                                        <span class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Current session</span>
                                    {:else}
                                        <button type="button" class={outline} onclick={() => confirmThen({ title: `Sign out of ${s.device}?`, confirmLabel: 'Sign out', tone: 'danger' }, () => (sessions = sessions.filter((x) => x.id !== s.id)), `Signed out of ${s.device}`)}>Sign out</button>
                                    {/if}
                                </li>
                            {/each}
                        </ul>
                    </section>
                    {#if sessions.some((x) => !x.current)}
                        <button type="button" class="{outline} self-start" onclick={() => confirmThen({ title: 'Sign out of all other sessions?', body: 'Every other device will need to sign in again.', confirmLabel: 'Sign out all', tone: 'danger' }, () => (sessions = sessions.filter((x) => x.current)), 'Signed out of all other sessions')}>Sign out of all other sessions</button>
                    {/if}
                    <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Don’t recognise a device? Sign it out, then change your password.</p>

                {:else if shown === 'visibility'}
                    <section class={card} aria-labelledby="vis-profile">
                        <h3 id="vis-profile" class={h2}>Who can see your profile</h3>
                        <p class={sub}>Your name and primary role are always shown to people you message.</p>
                        <div class="mt-4">
                            {@render radioCards('profile-visibility', [
                                { value: 'public', title: 'Public', hint: 'Anyone, including people not signed in' },
                                { value: 'connections', title: 'Connections only', hint: 'Others see name and primary role' },
                                { value: 'private', title: 'Private', hint: 'Hidden from search and other members' }
                            ], visibility.profile, (v) => { visibility.profile = /** @type {any} */ (v); saved(); })}
                        </div>
                    </section>

                    <section class={card} aria-labelledby="vis-contact">
                        <h3 id="vis-contact" class={h2}>Discovery and contact</h3>
                        <div class="mt-4">
                            {@render switchRow('Show me in search results', 'People can find you by name, role and skills in Discover.', visibility.searchable, () => { visibility.searchable = !visibility.searchable; saved(); })}
                            {@render switchRow('Show when I’m active', 'Others see a green dot when you’re online. If off, you won’t see theirs either.', visibility.activeStatus, () => { visibility.activeStatus = !visibility.activeStatus; saved(); })}
                            {@render switchRow('Personalized suggestions', 'Use your activity to suggest people, opportunities and events.', personalizedSuggestions, () => { personalizedSuggestions = !personalizedSuggestions; saved(); })}
                            {@render switchRow('Show my “Open to” badge', 'Displays your availability on your profile and in search.', visibility.openBadge, () => { visibility.openBadge = !visibility.openBadge; saved(); })}
                            <div class={row}>
                                <label for="who-contact" class={label}>Who can see your contact details</label>
                                <select id="who-contact" class={field} bind:value={visibility.contact} onchange={saved}>
                                    <option value="everyone">Everyone</option>
                                    <option value="connections">Connections only</option>
                                    <option value="only-me">Only me</option>
                                </select>
                            </div>
                            <div class={row}>
                                <label for="who-connections" class={label}>Who can see your connections</label>
                                <select id="who-connections" class={field} bind:value={visibility.connectionsList} onchange={saved}>
                                    <option value="everyone">Everyone</option>
                                    <option value="connections">Connections only</option>
                                    <option value="only-me">Only me</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    <section class={card} aria-labelledby="priv-cookies">
                        <h3 id="priv-cookies" class={h2}>Cookies</h3>
                        <p class={sub}>Essential cookies keep you signed in and secure, and can’t be turned off. <a href="/legal/cookies" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">Cookie policy</a></p>
                        <div class="mt-4">
                            {@render switchRow('Essential', 'Sign-in, security and your settings.', true, () => say('Essential cookies can’t be turned off.'))}
                            {@render switchRow('Analytics', 'Anonymous usage that helps us improve Acoustoverse.', cookies.analytics, () => { cookies.analytics = !cookies.analytics; saved(); })}
                            {@render switchRow('Personalization', 'Remember choices to tailor what you see.', cookies.personalization, () => { cookies.personalization = !cookies.personalization; saved(); })}
                        </div>
                    </section>

                {:else if shown === 'messaging'}
                    <section class={card} aria-labelledby="msg-who">
                        <h3 id="msg-who" class={h2}>Who can message you</h3>
                        <p class={sub}>Anyone else can still send a message request, which you can accept or ignore.</p>
                        <div class="mt-4">
                            {@render radioCards('message-who', [
                                { value: 'everyone', title: 'Everyone', hint: 'Any member can message you directly' },
                                { value: 'connections', title: 'Connections only', hint: 'Others send a request first' },
                                { value: 'nobody', title: 'No one', hint: 'Requests only, from anyone' }
                            ], messaging.who, (v) => { messaging.who = /** @type {any} */ (v); saved(); })}
                        </div>
                    </section>
                    <section class={card} aria-labelledby="msg-requests">
                        <h3 id="msg-requests" class={h2}>Message requests</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <div><label for="msg-filter" class={label}>Request filtering</label><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Likely spam and bulk promotions go to a separate folder.</p></div>
                                <select id="msg-filter" class={field} bind:value={messaging.requests} onchange={saved}>
                                    <option value="filtered">Filter likely spam</option>
                                    <option value="all">Show all requests</option>
                                </select>
                            </div>
                            <div class={row}>
                                <div><label for="msg-links" class={label}>Allow links from</label><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Links from others show as plain text until you accept.</p></div>
                                <select id="msg-links" class={field} bind:value={messaging.links} onchange={saved}>
                                    <option value="everyone">Everyone</option>
                                    <option value="connections">Connections only</option>
                                </select>
                            </div>
                        </div>
                    </section>
                    <section class={card} aria-labelledby="msg-convo">
                        <h3 id="msg-convo" class={h2}>In conversations</h3>
                        <div class="mt-4">
                            {@render switchRow('Read receipts', 'Let people see when you’ve read their message. If off, you won’t see theirs.', messaging.readReceipts, () => { messaging.readReceipts = !messaging.readReceipts; saved(); })}
                            {@render switchRow('Typing indicator', 'Show when you’re typing a reply.', messaging.typing, () => { messaging.typing = !messaging.typing; saved(); })}
                        </div>
                    </section>

                {:else if shown === 'notifications'}
                    <section class={card} aria-labelledby="notif-matrix">
                        <h3 id="notif-matrix" class={h2}>What we tell you about</h3>
                        <div class="mt-4 overflow-x-auto">
                            <table class="w-full min-w-[20rem] border-collapse text-sm">
                                <thead>
                                    <tr class="text-left text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                                        <th scope="col" class="pb-2 font-semibold">Activity</th>
                                        <th scope="col" class="w-16 pb-2 text-center font-semibold sm:w-24">In app</th>
                                        <th scope="col" class="w-16 pb-2 text-center font-semibold sm:w-24">Email</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {#each notify as n (n.id)}
                                        <tr class="border-t border-stone-200 dark:border-stone-800">
                                            <th scope="row" class="py-3 pr-2 lg:py-2 text-left font-medium text-stone-900 dark:text-stone-100">{n.label}</th>
                                            <td class="py-3 text-center lg:py-2">{@render toggle(n.app, `${n.label} in app`, () => { n.app = !n.app; saved(); })}</td>
                                            <td class="py-3 text-center lg:py-2">{@render toggle(n.email, `${n.label} by email`, () => { n.email = !n.email; saved(); })}</td>
                                        </tr>
                                    {/each}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <section class={card} aria-labelledby="notif-digest">
                        <div class="{row} !border-t-0 !p-0">
                            <div>
                                <h3 id="notif-digest" class={h2}>Email summary</h3>
                                <p class={sub}>A round-up of what you missed.</p>
                            </div>
                            <select class={field} aria-labelledby="notif-digest" bind:value={notificationPrefs.digest} onchange={saved}>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="off">Off</option>
                            </select>
                        </div>
                    </section>

                {:else if shown === 'integrations'}
                    <Integrations onstatus={say} />

                {:else if shown === 'blocked'}
                    <section class={card} aria-labelledby="priv-blocked">
                        <h3 id="priv-blocked" class="sr-only">Blocked accounts</h3>
                        <p class="m-0 text-sm text-stone-500 dark:text-stone-400">Blocked people and organizations can’t see your profile or contact you.</p>
                        {#if blocked.length}
                            <ul class="m-0 mt-4 list-none p-0">
                                {#each blocked as b (b.id)}
                                    <li class={row}>
                                        <div class="flex items-center gap-3">
                                            <span class="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white {b.color}" aria-hidden="true">{b.initials}</span>
                                            <span class={label}>{b.name}</span>
                                        </div>
                                        <button type="button" class={outline} onclick={() => confirmThen({ title: `Unblock ${b.name}?`, body: 'They’ll be able to see your profile and message you again.', confirmLabel: 'Unblock' }, () => (blocked = blocked.filter((x) => x.id !== b.id)), `Unblocked ${b.name}`)}>Unblock</button>
                                    </li>
                                {/each}
                            </ul>
                        {:else}
                            <p class="m-0 mt-4 rounded-lg bg-stone-100 px-4 py-5 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">You haven’t blocked anyone.</p>
                        {/if}
                    </section>
                    <p class="m-0 text-xs text-stone-500 dark:text-stone-400">To block someone, open the ⋯ menu on their profile or a message. They aren’t told.</p>

                {:else if shown === 'subscription'}
                    <Subscription onstatus={say} />

                {:else if shown === 'data'}
                    <section class={card} aria-labelledby="data-download">
                        <h3 id="data-download" class={h2}>Your data</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <div><p class="m-0 {label}">Download your data</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Profile, posts, messages and connections as a file. We email you when it’s ready.</p></div>
                                <button type="button" class={outline} onclick={() => confirmThen({ title: 'Request a copy of your data?', body: 'We’ll email you a download link when it’s ready.', confirmLabel: 'Request' }, () => {}, 'Data download requested')}>Request download</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">How we use your data</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">What we collect, why, and how long we keep it.</p></div>
                                <a href="/legal/privacy" class="{outline} inline-flex items-center">Privacy policy</a>
                            </div>
                        </div>
                    </section>

                    <section class="{card} border-red-200 dark:border-red-900" aria-labelledby="acc-danger">
                        <h3 id="acc-danger" class="{h2} !text-red-700 dark:!text-red-400">Delete account</h3>
                        <p class={sub}>Permanently removes your profile, posts and messages. Organizations you own need a new owner first. This can’t be undone.</p>
                        {#if !confirmingDelete}
                            <button type="button" onclick={() => (confirmingDelete = true)} class="mt-4 h-9 cursor-pointer rounded-lg border border-red-300 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/40">Delete my account…</button>
                        {:else}
                            <div class="mt-4 rounded-lg bg-red-50 p-3 dark:bg-red-950/40">
                                <label for="delete-confirm" class="block text-sm font-medium text-red-800 dark:text-red-300">Type DELETE to confirm</label>
                                <div class="mt-2 flex flex-col gap-2 sm:flex-row">
                                    <input id="delete-confirm" bind:value={deleteText} autocomplete="off" class={field} />
                                    <button type="button" class={outline} onclick={() => { confirmingDelete = false; deleteText = ''; }}>Cancel</button>
                                    <button type="button" disabled={deleteText !== 'DELETE'} onclick={() => { confirmingDelete = false; deleteText = ''; say('We’ve emailed you a link to confirm deletion.'); toasts.show({ title: 'Check your email', body: 'We sent a link to confirm deleting your account.', tone: 'info' }); }} class="h-9 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">Delete account</button>
                                </div>
                                <p class="m-0 mt-2 text-xs text-red-800 dark:text-red-300">For your protection we’ll ask you to confirm from your email before anything is deleted.</p>
                            </div>
                        {/if}
                    </section>

                {:else if shown === 'display'}
                    <section class={card} aria-labelledby="disp-theme">
                        <h3 id="disp-theme" class={h2}>Theme</h3>
                        <p class={sub}>Saved on this device.</p>
                        <div class="mt-4">
                            {@render radioCards('theme', [
                                { value: 'light', title: 'Light', hint: 'Light backgrounds' },
                                { value: 'dark', title: 'Dark', hint: 'Easier on the eyes at night' },
                                { value: 'system', title: 'Match device', hint: 'Follows your system setting' }
                            ], theme, (v) => setTheme(/** @type {'light' | 'dark' | 'system'} */ (v)))}
                        </div>
                    </section>
                    <section class={card} aria-labelledby="disp-lang">
                        <h3 id="disp-lang" class={h2}>Language and region</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <label for="lang" class={label}>Language</label>
                                <select id="lang" class={field} bind:value={language} onchange={saved}>
                                    <option value="en-GB">English (UK)</option>
                                    <option value="en-US">English (US)</option>
                                    <option value="pt-PT">Português (Portugal)</option>
                                    <option value="es-ES">Español</option>
                                </select>
                            </div>
                            <div class={row}>
                                <label for="tz" class={label}>Time zone</label>
                                <select id="tz" class={field} bind:value={timezone} onchange={saved}>
                                    <option value="Europe/Lisbon">Lisbon (WET)</option>
                                    <option value="Europe/London">London (GMT)</option>
                                    <option value="Europe/Madrid">Madrid (CET)</option>
                                    <option value="America/New_York">New York (ET)</option>
                                    <option value="Asia/Seoul">Seoul (KST)</option>
                                </select>
                            </div>
                            <div class={row}>
                                <label for="datefmt" class={label}>Date format</label>
                                <select id="datefmt" class={field} bind:value={dateFormat} onchange={saved}>
                                    <option value="dmy">14 Nov 2026</option>
                                    <option value="mdy">Nov 14, 2026</option>
                                    <option value="iso">2026-11-14</option>
                                </select>
                            </div>
                        </div>
                    </section>

                {:else if shown === 'accessibility'}
                    <section class={card} aria-labelledby="a11y-text">
                        <h3 id="a11y-text" class={h2}>Text size</h3>
                        <p class={sub}>Scales all text and spacing. Works on top of your browser’s own zoom.</p>
                        <div class="mt-4 flex rounded-lg bg-stone-100 p-1 sm:inline-flex dark:bg-stone-800" role="radiogroup" aria-labelledby="a11y-text">
                            {#each [{ v: 'sm', t: 'Small', c: 'text-xs' }, { v: 'md', t: 'Default', c: 'text-sm' }, { v: 'lg', t: 'Large', c: 'text-base' }, { v: 'xl', t: 'Larger', c: 'text-lg' }] as s}
                                <button type="button" role="radio" aria-checked={prefs.textSize === s.v} onclick={() => setPref({ textSize: /** @type {any} */ (s.v) })} class="{seg} {s.c} {prefs.textSize === s.v ? segOn : segOff}">{s.t}</button>
                            {/each}
                        </div>
                        <p class="m-0 mt-4 rounded-lg border border-dashed border-stone-300 p-3 text-sm text-stone-700 dark:border-stone-600 dark:text-stone-300">
                            Preview: Pickle Tornado play the new deluxe tracks live for the first time.
                        </p>
                    </section>

                    <section class={card} aria-labelledby="a11y-colour">
                        <h3 id="a11y-colour" class={h2}>Colour vision</h3>
                        <p class={sub}>Shifts status colours so they stay easy to tell apart. Labels and icons always carry the meaning as well.</p>
                        <div class="mt-4 grid gap-2 sm:grid-cols-2">
                            {#each [
                                { v: 'default', t: 'Standard colours', h: 'No adjustment' },
                                { v: 'protanopia', t: 'Red-weak (protanopia)', h: 'Greens become blue' },
                                { v: 'deuteranopia', t: 'Green-weak (deuteranopia)', h: 'Greens become blue' },
                                { v: 'tritanopia', t: 'Blue-weak (tritanopia)', h: 'Blues become magenta' }
                            ] as o}
                                <label class="flex cursor-pointer gap-2.5 rounded-lg border p-3 {prefs.colorVision === o.v ? 'border-orange-600 bg-orange-50 dark:bg-orange-950/40' : 'border-stone-200 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800'}">
                                    <input type="radio" name="color-vision" checked={prefs.colorVision === o.v} onchange={() => setPref({ colorVision: /** @type {any} */ (o.v) })} class="mt-0.5 accent-orange-600" />
                                    <span>
                                        <span class="block text-sm font-semibold text-stone-900 dark:text-stone-100">{o.t}</span>
                                        <span class="block text-xs text-stone-500 dark:text-stone-400">{o.h}</span>
                                    </span>
                                </label>
                            {/each}
                        </div>
                        <div class="mt-4 flex flex-wrap gap-2" aria-label="Colour preview">
                            <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"><span class="h-2 w-2 rounded-full bg-green-500"></span>Active now</span>
                            <span class="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-400">Recruiting</span>
                            <span class="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-400">Editor</span>
                            <span class="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-400">Closing soon</span>
                        </div>
                    </section>

                    <section class={card} aria-labelledby="a11y-more">
                        <h3 id="a11y-more" class={h2}>Reading and motion</h3>
                        <div class="mt-4">
                            {@render switchRow('More contrast', 'Darker secondary text and stronger borders.', prefs.contrast, () => setPref({ contrast: !prefs.contrast }))}
                            {@render switchRow('Reduce motion', 'Turns off animations, transitions and smooth scrolling.', prefs.reduceMotion, () => setPref({ reduceMotion: !prefs.reduceMotion }))}
                            {@render switchRow('Underline links', 'Makes links stand out without relying on colour.', prefs.underlineLinks, () => setPref({ underlineLinks: !prefs.underlineLinks }))}
                            {@render switchRow('Readable spacing', 'More space between letters, words and lines.', prefs.readableSpacing, () => setPref({ readableSpacing: !prefs.readableSpacing }))}
                            {@render switchRow('Stronger focus outline', 'A thick, high-contrast ring around whatever has keyboard focus.', prefs.strongFocus, () => setPref({ strongFocus: !prefs.strongFocus }))}
                        </div>
                    </section>

                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <p class="m-0 text-xs text-stone-500 dark:text-stone-400">These settings are saved on this device. Your browser and system accessibility settings still apply.</p>
                        <button type="button" class={outline} onclick={resetPrefs}>Reset to defaults</button>
                    </div>

                {:else if shown === 'help'}
                    <section class={card} aria-labelledby="help-faq">
                        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 id="help-faq" class={h2}>Frequently asked questions</h3>
                            <input type="search" bind:value={faqQuery} placeholder="Search questions" aria-label="Search questions" class={field} />
                        </div>
                        {#if shownFaqs.length}
                            <div class="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
                                {#each shownFaqs as f (f.q)}
                                    <details class="group py-1">
                                        <summary class="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-sm font-semibold text-stone-900 dark:text-stone-100 [&::-webkit-details-marker]:hidden">
                                            {f.q}
                                            <svg class="h-4 w-4 shrink-0 text-stone-500 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                                        </summary>
                                        <p class="m-0 pb-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{f.a}</p>
                                    </details>
                                {/each}
                            </div>
                        {:else}
                            <p class="m-0 mt-4 rounded-lg bg-stone-100 px-4 py-5 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No questions match “{faqQuery}”.</p>
                        {/if}
                    </section>

                    <section class={card} aria-labelledby="help-contact">
                        <h3 id="help-contact" class={h2}>Still need help?</h3>
                        <div class="mt-4">
                            <div class={row}>
                                <div><p class="m-0 {label}">Contact support</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">We usually reply within one working day.</p></div>
                                <button type="button" class={outline} onclick={() => say('A support request form opens here once it’s connected.')}>Contact support</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Report a problem</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Something broken or not working as expected.</p></div>
                                <button type="button" class={outline} onclick={() => say('Thanks — the problem report form opens here once it’s connected.')}>Report a problem</button>
                            </div>
                            <div class={row}>
                                <div><p class="m-0 {label}">Report content or an account</p><p class="m-0 text-sm text-stone-500 dark:text-stone-400">Use the ••• menu on any post or profile. See the <a href="/legal/guidelines" class="font-semibold text-orange-700 hover:underline dark:text-orange-400">community guidelines</a>.</p></div>
                            </div>
                        </div>
                    </section>

                {:else if shown === 'legal'}
                    <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                        {#each legalDocs as d (d.slug)}
                            <li>
                                <a href="/legal/{d.slug}" class="{card} flex h-full flex-col gap-1 hover:border-orange-300 dark:hover:border-orange-800">
                                    <span class="text-sm font-bold text-stone-900 dark:text-stone-100">{d.title}</span>
                                    <span class="text-sm text-stone-500 dark:text-stone-400">{d.summary}</span>
                                    <span class="mt-auto pt-2 text-xs font-semibold text-orange-700 dark:text-orange-400">Read {d.title.toLowerCase()} →</span>
                                </a>
                            </li>
                        {/each}
                    </ul>
                    <p class="m-0 text-xs text-stone-500 dark:text-stone-400">Questions about these policies? Contact support from Help &amp; FAQs.</p>
                {/if}
                </div>
            </main>
        </div>
    </div>
</div>
