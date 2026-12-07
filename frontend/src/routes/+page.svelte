<script>
    // Acoustoverse landing / hero page.
    // Tailwind CSS required. Optional fonts: "Space Grotesk" (headings) + "Inter" (body).
    // Add to app.html: <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">

    const navLinks = [
        { label: 'Features', href: '#features' },
        { label: 'For organizations', href: '#organizations' },
        { label: 'Integrations', href: '#integrations' },
        { label: 'Pricing', href: '#pricing' }
    ];

    const roles = [
        'Musicians', 'Vocalists', 'Songwriters & composers', 'Producers', 'Audio engineers',
        'DJs', 'Educators', 'Bands & ensembles', 'Studios', 'Labels & publishers',
        'Agencies', 'Venues & promoters'
    ];

    const features = [
        {
            title: 'Multi-role professional profile',
            body: 'One identity, many roles. List instruments, skills, genres, experience and availability — and control who sees what.',
            icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'
        },
        {
            title: 'Portfolio with real credits',
            body: 'Songs, albums, live sets and productions with every contributor credited by role — and confirmed by them.',
            icon: 'M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'
        },
        {
            title: 'Gigs, auditions & jobs',
            body: 'Every opportunity names its publisher. Filter by role, genre, location, remote and compensation.',
            icon: 'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'
        },
        {
            title: 'Follow, connect, collaborate',
            body: 'Follow for updates, connect for a working relationship, join communities and projects — each kept distinct.',
            icon: 'M17 21v-2a4 4 0 0 0-3-3.87 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2 M16 3.13a4 4 0 0 1 0 7.75'
        },
        {
            title: 'Messaging with boundaries',
            body: 'Connections message freely. Everyone else sends a request you can accept or decline. Blocking always wins.',
            icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'
        },
        {
            title: 'Connect your platforms',
            body: 'Link streaming and video accounts to import metadata and embed your work. Disconnect any time.',
            icon: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'
        }
    ];

    const orgPoints = [
        'Owner, admin, editor and member roles',
        'Band line-ups with instruments and tenure',
        'Post updates, events and openings as the organization',
        'Verification for established organizations'
    ];

    const orgMembers = [
        { name: 'Priya Nair', role: 'Owner' },
        { name: 'Tom Ashby', role: 'Admin · Head engineer' },
        { name: 'Lena Voss', role: 'Editor · Bookings' }
    ];

    const integrations = ['Spotify', 'YouTube', 'SoundCloud', 'Apple Music', 'Google', 'Discord'];

    // Decorative waveform bars for the credit card (height %, highlighted?)
    const wave = [
        [30, 1], [55, 1], [75, 1], [45, 1], [62, 1], [82, 1], [35, 1],
        [58, 0], [70, 0], [32, 0], [48, 0], [66, 0], [38, 0], [52, 0]
    ];

    const footer = [
        { heading: 'Product', links: ['Features', 'Pricing', 'Integrations'] },
        { heading: 'Company', links: ['About', 'Careers', 'Contact'] },
        { heading: 'Legal', links: ['Terms', 'Privacy', 'Copyright policy'] }
    ];
</script>

<div class="font-[Inter,system-ui,sans-serif] text-[#17161c] antialiased dark:text-stone-100">
    <!-- ============ HERO ============ -->
    <section class="bg-[#17161c] text-white">
        <!-- Nav -->
        <header class="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <div class="flex items-center gap-8">
                <a href="/" class="flex items-center gap-2.5">
                    <span class="grid h-8 w-8 place-items-center rounded-lg bg-orange-600">
                        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                            <circle cx="6" cy="12" r="1.6" fill="white" stroke="none" />
                            <path d="M10.5 8.5a5 5 0 0 1 0 7" />
                            <path d="M14 5.5a9 9 0 0 1 0 13" />
                        </svg>
                    </span>
                    <span class="font-[Space_Grotesk,sans-serif] text-base font-semibold tracking-tight">Acoustoverse</span>
                </a>
                <nav class="hidden items-center gap-6 md:flex">
                    {#each navLinks as link}
                        <a href={link.href} class="text-sm text-white/75 transition hover:text-white">{link.label}</a>
                    {/each}
                </nav>
            </div>
            <div class="flex items-center gap-3">
                <a href="/auth" class="px-3 py-2 text-sm font-semibold hover:text-white/80">Sign in</a>
                <a href="/auth?mode=signup"
                   class="rounded-lg bg-orange-600 px-3.5 py-2 text-sm font-semibold transition hover:bg-orange-700">
                    Join Acoustoverse
                </a>
            </div>
        </header>

        <!-- Hero body -->
        <div class="mx-auto grid max-w-5xl items-center gap-8 px-6 pb-14 pt-8 lg:grid-cols-2 lg:pt-10">
            <div>
                <p class="mb-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-300">
                    The professional network for music
                </p>
                <h1 class="font-[Space_Grotesk,sans-serif] text-3xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                    Where the music industry connects.
                </h1>
                <p class="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
                    Build your professional identity, show credited work, find collaborators and opportunities —
                    whether you play, write, produce, engineer, teach, book or run a label.
                </p>
                <div class="mt-6 flex flex-wrap gap-2.5">
                    <a href="/auth?mode=signup"
                       class="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-orange-700">
                        Create your profile
                    </a>
                    <a href="/auth?mode=signup&type=organization"
                       class="rounded-lg border border-white/20 bg-[#17161c] px-4 py-2.5 text-sm font-semibold transition hover:border-white/40 hover:bg-white/5">
                        Set up an organization
                    </a>
                </div>
                <p class="mt-4 text-xs text-white/55">
                    Free to join. Individuals and organizations get separate, connected profiles.
                </p>
            </div>

            <!-- Preview cards -->
            <div class="flex flex-col gap-2.5">
                <!-- Profile card -->
                <div class="rounded-2xl bg-white p-4 text-[#17161c] shadow-xl">
                    <div class="flex items-start gap-3.5">
                        <div class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#b5441f] text-sm font-bold text-white">MR</div>
                        <div class="min-w-0 flex-1">
                            <p class="font-semibold">Mara Reyes</p>
                            <p class="text-sm leading-snug text-stone-500">Producer · Session guitarist · Songwriter</p>
                        </div>
                        <span class="shrink-0 rounded-full bg-[#dff3ea] px-3 py-1 text-xs font-semibold text-[#1c7a57]">Open to sessions</span>
                    </div>
                    <div class="mt-3 flex flex-wrap gap-1.5">
                        {#each ['Neo-soul', 'Pro Tools', 'Remote OK'] as tag}
                            <span class="rounded-full border border-stone-300 px-3 py-1 text-xs text-stone-700">{tag}</span>
                        {/each}
                    </div>
                </div>

                <!-- Credits card -->
                <div class="rounded-2xl bg-[#26242e] p-4">
                    <div class="flex items-baseline justify-between">
                        <p class="font-semibold">“Low Tide” — Single</p>
                        <p class="text-xs text-white/55">4 credited contributors</p>
                    </div>
                    <div class="mt-3 flex h-9 items-end gap-1.5" aria-hidden="true">
                        {#each wave as [h, on]}
                            <span class="flex-1 rounded-sm {on ? 'bg-orange-300' : 'bg-white/20'}" style="height:{h}%"></span>
                        {/each}
                    </div>
                    <p class="mt-3 text-xs text-white/70">
                        Composer · J. Okafor &nbsp;·&nbsp; Producer · M. Reyes &nbsp;·&nbsp; Mix · Northlight Studio
                    </p>
                </div>

                <!-- Audition card -->
                <div class="flex items-center justify-between rounded-2xl bg-orange-400 p-4 text-[#17161c]">
                    <div>
                        <p class="font-semibold">Audition · Bassist wanted</p>
                        <p class="text-sm">The Velvet Static · Lisbon or remote</p>
                    </div>
                    <a href="/auth" class="text-sm font-semibold hover:underline">Apply →</a>
                </div>
            </div>
        </div>
    </section>

    <!-- ============ ROLES ============ -->
    <section class="border-b border-stone-200 bg-[#f6f4f0] py-8 dark:border-stone-800 dark:bg-stone-900">
        <div class="mx-auto max-w-4xl px-6 text-center">
            <p class="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">Built for every role in music</p>
            <div class="flex flex-wrap justify-center gap-2.5">
                {#each roles as role}
                    <span class="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm dark:border-stone-700 dark:bg-stone-800">{role}</span>
                {/each}
            </div>
        </div>
    </section>

    <!-- ============ FEATURES ============ -->
    <section id="features" class="bg-[#f6f4f0] py-14 dark:bg-stone-900">
        <div class="mx-auto max-w-5xl px-6">
            <p class="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-700">What you can do</p>
            <h2 class="max-w-lg font-[Space_Grotesk,sans-serif] text-3xl font-bold leading-tight tracking-tight">
                One place for your work, your people and your next gig.
            </h2>
            <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {#each features as f}
                    <article class="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-800">
                        <span class="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-orange-100 text-orange-700">
                            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <path d={f.icon} />
                            </svg>
                        </span>
                        <h3 class="font-[Space_Grotesk,sans-serif] text-base font-semibold">{f.title}</h3>
                        <p class="mt-1.5 text-[13px] leading-relaxed text-stone-600 dark:text-stone-400">{f.body}</p>
                    </article>
                {/each}
            </div>
        </div>
    </section>

    <!-- ============ ORGANIZATIONS ============ -->
    <section id="organizations" class="border-y border-stone-200 bg-white py-14 dark:border-stone-800 dark:bg-stone-950">
        <div class="mx-auto grid max-w-5xl items-center gap-10 px-6 lg:grid-cols-2">
            <div>
                <p class="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-700">For bands, studios, labels &amp; venues</p>
                <h2 class="font-[Space_Grotesk,sans-serif] text-3xl font-bold leading-tight tracking-tight">Organizations get their own home.</h2>
                <p class="mt-4 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    Create a profile for your band, studio, label, school or venue. Invite members, give them roles,
                    publish as the organization and recruit talent — with permissions scoped to each organization.
                </p>
                <ul class="mt-5 space-y-2 text-sm">
                    {#each orgPoints as p}
                        <li class="flex items-center gap-2.5">
                            <svg viewBox="0 0 24 24" class="h-4 w-4 text-emerald-700" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                            {p}
                        </li>
                    {/each}
                </ul>
                <a href="/organizations/northlight-studio"
                   class="mt-6 inline-block rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700">
                    See an organization profile
                </a>
            </div>

            <div class="rounded-2xl border border-stone-200 bg-[#f6f4f0] p-4 dark:border-stone-700 dark:bg-stone-900">
                <div class="mb-4 flex items-center gap-3.5">
                    <span class="grid h-11 w-11 place-items-center rounded-lg bg-[#17161c] text-xs font-bold text-white">NS</span>
                    <div>
                        <p class="font-semibold">Northlight Studio</p>
                        <p class="text-xs text-stone-500">Recording studio · Manchester, UK</p>
                    </div>
                </div>
                <div class="space-y-2">
                    {#each orgMembers as m}
                        <div class="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-800">
                            <span>{m.name}</span>
                            <span class="text-stone-500">{m.role}</span>
                        </div>
                    {/each}
                </div>
            </div>
        </div>
    </section>

    <!-- ============ INTEGRATIONS ============ -->
    <section id="integrations" class="bg-[#f6f4f0] py-14 dark:bg-stone-900">
        <div class="mx-auto max-w-3xl px-6 text-center">
            <p class="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-700">Integrations</p>
            <h2 class="font-[Space_Grotesk,sans-serif] text-3xl font-bold tracking-tight">Bring your catalog with you.</h2>
            <p class="mx-auto mt-4 max-w-md text-sm text-stone-600 dark:text-stone-400">
                Connect the services you already use. Your Acoustoverse portfolio keeps working even when an external service doesn’t.
            </p>
            <div class="mt-6 flex flex-wrap justify-center gap-2">
                {#each integrations as name}
                    <span class="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm dark:border-stone-700 dark:bg-stone-800">{name}</span>
                {/each}
            </div>
            <!-- TODO: remove once availability of each integration is confirmed -->
            <p class="mt-5 text-xs text-stone-500">[Availability of each integration to be confirmed]</p>
        </div>
    </section>

    <!-- ============ CTA ============ -->
    <section id="pricing" class="bg-[#f6f4f0] px-6 pb-14 dark:bg-stone-900">
        <div class="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-2xl bg-orange-600 p-7 text-white sm:flex-row sm:items-center">
            <div>
                <h2 class="max-w-md font-[Space_Grotesk,sans-serif] text-2xl font-bold leading-tight tracking-tight">Your next collaborator is already here.</h2>
                <p class="mt-2 text-sm text-white/85">Set up your profile in a few minutes.</p>
            </div>
            <a href="/auth?mode=signup"
               class="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#17161c] transition hover:bg-stone-100">
                Join Acoustoverse
            </a>
        </div>
    </section>

    <!-- ============ FOOTER ============ -->
    <footer class="bg-[#17161c] text-white">
        <div class="mx-auto flex max-w-5xl flex-col justify-between gap-8 px-6 py-8 md:flex-row">
            <div>
                <p class="font-[Space_Grotesk,sans-serif] font-semibold">Acoustoverse</p>
                <p class="mt-2 text-sm text-white/55">Where the music industry connects.</p>
                <p class="mt-2 text-sm text-white/55">© 2026 Acoustoverse. All rights reserved.</p>
            </div>
            <div class="flex gap-10">
                {#each footer as col}
                    <div>
                        <p class="mb-3 text-xs font-semibold">{col.heading}</p>
                        <ul class="space-y-2">
                            {#each col.links as l}
                                <li><a href="/" class="text-sm text-white/55 transition hover:text-white">{l}</a></li>
                            {/each}
                        </ul>
                    </div>
                {/each}
            </div>
        </div>
    </footer>
</div>