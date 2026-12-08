<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    const opportunities = [
        {
            id: 1,
            initials: 'VS',
            color: 'bg-[#17161c]',
            types: ['Band recruitment', 'Auditions'],
            tag: 'Band recruitment',
            detailTag: 'Band recruitment · Audition',
            tagClass: 'bg-[#fdf0d5] text-[#8a5a00] dark:bg-amber-950 dark:text-amber-200',
            title: 'Bassist — permanent member',
            publisher: 'The Velvet Static',
            publisherNote: '(verified band) · posted by Mara Reyes',
            place: 'Lisbon / Remote',
            pay: 'Revenue share + paid shows',
            posted: '2d ago',
            facts: [
                { label: 'Location', value: 'Lisbon, PT · remote rehearsals OK' },
                { label: 'Compensation', value: 'Revenue share + per-show fee' },
                { label: 'Commitment', value: '2 rehearsals / week, tours' },
                { label: 'Closes', value: '15 Jan 2027, 23:59 WET' }
            ],
            about: 'We’re a five-piece indie soul band with a full 2027 calendar. We’re looking for a bassist who locks in with a live drummer, sings backing vocals and wants to write with us.',
            requirements: [
                'Electric bass, groove-first playing (upright a bonus)',
                'Backing vocals',
                'Available for weekend shows and two short tours',
                'Based in, or able to travel to, Lisbon'
            ],
            skills: ['Bassist', 'Backing vocals', 'Funk', 'Indie soul'],
            howToApply: 'Send a short note, links to two recordings (any portfolio work or external link), and your availability. Shortlisted applicants are invited to an in-person or video audition.',
            match: 'Your profile matches 3 of 4 requirements',
            applicants: '[n]'
        },
        {
            id: 2,
            initials: 'NS',
            color: 'bg-[#17161c]',
            types: ['Employment'],
            tag: 'Employment · Part-time',
            tagClass: 'bg-[var(--accent-soft)] text-[var(--accent)]',
            title: 'Assistant recording engineer',
            publisher: 'Northlight Studio',
            place: 'Manchester, UK',
            pay: '[Salary range]',
            posted: '3d ago'
        },
        {
            id: 3,
            initials: 'CW',
            color: 'bg-[#b5471f]',
            types: ['Session work'],
            tag: 'Session work',
            tagClass: 'bg-[#f6e8f7] text-[#7e2f8e] dark:bg-purple-950 dark:text-purple-200',
            title: 'Session guitar — indie folk EP',
            publisher: 'Chloe Wright',
            publisherNote: '(individual)',
            place: 'Remote',
            pay: 'Fixed fee per track',
            posted: '4d ago'
        },
        {
            id: 4,
            initials: 'HR',
            color: 'bg-[#8a5a00]',
            types: ['Gigs'],
            tag: 'Gig',
            tagClass: 'bg-[#e0f3ef] text-[#0f6b5c] dark:bg-teal-950 dark:text-teal-200',
            title: 'Support act — Producers’ Night',
            publisher: 'Harbour Records',
            place: 'Lisbon',
            pay: 'Paid',
            posted: '1w ago'
        },
        {
            id: 5,
            initials: 'LM',
            color: 'bg-[#2f5da8]',
            types: ['Teaching'],
            tag: 'Teaching',
            tagClass: 'bg-[#ecebe6] text-[#45434d] dark:bg-stone-700 dark:text-stone-200',
            title: 'Guitar tutor — evening classes',
            publisher: 'Lisbon Music Academy',
            place: 'Lisbon',
            pay: 'Hourly',
            posted: '1w ago'
        }
    ];

    const filters = ['All', 'Auditions', 'Band recruitment', 'Gigs', 'Session work', 'Employment', 'Freelance', 'Teaching', 'Internships'];

    let keyword = $state('');
    let place = $state('Lisbon + Remote');
    let compensation = $state('Any compensation');
    let activeFilter = $state('All');
    let selectedId = $state(1);
    let savedIds = $state([]);

    let results = $derived(
        opportunities.filter((o) => {
            const matchesType = activeFilter === 'All' || o.types.includes(activeFilter);
            const text = [o.title, o.publisher, o.tag, ...(o.skills ?? [])].join(' ').toLowerCase();
            return matchesType && text.includes(keyword.trim().toLowerCase());
        })
    );

    // Keeps the detail panel in step with the filtered list.
    let selected = $derived(results.find((o) => o.id === selectedId) ?? results[0]);

    function toggleSave(id) {
        savedIds = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    }

    const publisherLine = (o) =>
        o.publisherNote === '(individual)' ? `${o.publisher} (individual)` : o.publisher;

    const card = 'rounded-[14px] border border-[#e5e3dd] bg-white dark:border-stone-700 dark:bg-stone-800';
    const field = 'h-11 rounded-[10px] border border-[#d6d4ce] bg-white px-3.5 text-sm text-[#17161c] outline-none placeholder:text-[#7a7882] focus:border-[var(--accent)] dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100';
    const outlineButton = 'h-10 cursor-pointer rounded-[10px] border border-[#d6d4ce] bg-white px-4 text-sm font-semibold hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const primaryButton = 'h-10 cursor-pointer rounded-[10px] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:brightness-110';
</script>

<svelte:head>
    <title>Opportunities · Acoustoverse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
</svelte:head>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#f6f5f1] font-['Inter',sans-serif] text-[#17161c] [--accent-soft:#fff3ea] [--accent:#c2410c] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:#3b2216] dark:[--accent:#ea580c]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto box-border w-full max-w-[1280px] px-6 pt-7 pb-12">

            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 class="m-0 font-['Space_Grotesk',sans-serif] text-[28px] leading-9 font-bold">Opportunities</h1>
                    <p class="m-0 text-[15px] text-[#6b6973] dark:text-stone-400">Gigs, auditions, jobs and session work. Every listing names its publisher.</p>
                </div>
                <div class="flex gap-2">
                    <button type="button" class={outlineButton}>My applications</button>
                    <button type="button" class={primaryButton}>+ Post an opportunity</button>
                </div>
            </div>

            <div class="{card} mt-5 p-3.5">
                <div class="flex flex-col gap-2.5 md:flex-row">
                    <input class="{field} min-w-0 flex-1" bind:value={keyword} placeholder="Role, instrument or keyword" aria-label="Role, instrument or keyword" />
                    <input class="{field} md:w-[372px]" bind:value={place} placeholder="Location" aria-label="Location" />
                    <select class="{field} md:w-[192px]" bind:value={compensation} aria-label="Compensation">
                        <option>Any compensation</option>
                        <option>Paid</option>
                        <option>Revenue share</option>
                        <option>Unpaid</option>
                    </select>
                </div>
                <div class="mt-2.5 flex flex-wrap gap-2">
                    {#each filters as filter}
                        <button
                            type="button"
                            aria-pressed={activeFilter === filter}
                            onclick={() => (activeFilter = filter)}
                            class="h-9 cursor-pointer rounded-full border px-4 text-[13px] font-semibold
                                {activeFilter === filter
                                    ? 'border-[#17161c] bg-[#17161c] text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                                    : 'border-[#d6d4ce] bg-white text-[#34323b] hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700'}"
                        >
                            {filter}
                        </button>
                    {/each}
                </div>
            </div>

            <div class="mt-5 flex flex-col items-start gap-5 md:flex-row">

                <!-- Results list -->
                <section class="{card} w-full shrink-0 overflow-hidden md:w-[340px]">
                    <div class="flex h-11 items-center justify-between border-b border-[#e5e3dd] px-[18px] text-[13px] text-[#6b6973] dark:border-stone-700 dark:text-stone-400">
                        <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
                        <span>Newest first</span>
                    </div>

                    {#each results as o (o.id)}
                        <button
                            type="button"
                            onclick={() => (selectedId = o.id)}
                            aria-current={selected?.id === o.id}
                            class="flex w-full cursor-pointer gap-3.5 border-0 border-b border-l-[3px] border-solid border-b-[#e5e3dd] py-4 pr-4 pl-[15px] text-left last:border-b-0 dark:border-b-stone-700
                                {selected?.id === o.id
                                    ? 'border-l-[var(--accent)] bg-[var(--accent-soft)]'
                                    : 'border-l-transparent bg-transparent hover:bg-[#faf9f6] dark:hover:bg-stone-700/50'}"
                        >
                            <span class="{o.color} flex size-12 shrink-0 items-center justify-center rounded-[10px] text-sm font-bold text-white">{o.initials}</span>
                            <span class="flex min-w-0 flex-col items-start">
                                <span class="{o.tagClass} rounded-full px-2.5 py-0.5 text-xs font-semibold">{o.tag}</span>
                                <span class="mt-1.5 text-[15px] leading-5 font-bold">{o.title}</span>
                                <span class="mt-1 text-[13px] leading-6 text-[#6b6973] dark:text-stone-400">{publisherLine(o)} · {o.place}</span>
                                <span class="text-[13px] leading-6 text-[#6b6973] dark:text-stone-400">{o.pay} · {o.posted}</span>
                            </span>
                        </button>
                    {:else}
                        <p class="m-0 p-[18px] text-sm text-[#6b6973] dark:text-stone-400">No opportunities match your search.</p>
                    {/each}
                </section>

                <!-- Detail panel -->
                {#if selected}
                    <article class="{card} w-full min-w-0 flex-1 p-6">
                        <header class="flex flex-wrap items-start gap-4">
                            <span class="{selected.color} flex size-16 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white">{selected.initials}</span>
                            <div class="min-w-0 flex-1">
                                <span class="{selected.tagClass} inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold">{selected.detailTag ?? selected.tag}</span>
                                <h2 class="m-0 mt-1.5 font-['Space_Grotesk',sans-serif] text-[26px] leading-8 font-bold">{selected.title}</h2>
                                <p class="m-0 mt-1 text-sm text-[#6b6973] dark:text-stone-400">
                                    Published by <a href="#publisher" class="font-semibold text-[var(--accent)] no-underline hover:underline">{selected.publisher}</a>
                                    {selected.publisherNote ?? ''}
                                </p>
                            </div>
                            <div class="flex gap-2">
                                <button type="button" class={outlineButton} aria-pressed={savedIds.includes(selected.id)} onclick={() => toggleSave(selected.id)}>
                                    {savedIds.includes(selected.id) ? 'Saved' : 'Save'}
                                </button>
                                <button type="button" class={primaryButton}>Apply</button>
                            </div>
                        </header>

                        <dl class="m-0 mt-6 grid grid-cols-2 gap-4 border-b border-[#e5e3dd] pb-6 lg:grid-cols-4 dark:border-stone-700">
                            {#each selected.facts ?? [{ label: 'Location', value: selected.place }, { label: 'Compensation', value: selected.pay }] as fact}
                                <div>
                                    <dt class="text-xs font-medium tracking-wide text-[#6b6973] uppercase dark:text-stone-400">{fact.label}</dt>
                                    <dd class="m-0 mt-1 text-sm leading-5 font-semibold">{fact.value}</dd>
                                </div>
                            {/each}
                        </dl>

                        {#if selected.about}
                            <h3 class="m-0 mt-5 text-base font-bold">About the role</h3>
                            <p class="m-0 mt-2.5 text-[15px] leading-6 text-[#34323b] dark:text-stone-300">{selected.about}</p>

                            <h3 class="m-0 mt-6 text-base font-bold">Requirements</h3>
                            <ul class="m-0 mt-2.5 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-[#34323b] dark:text-stone-300">
                                {#each selected.requirements as requirement}
                                    <li>{requirement}</li>
                                {/each}
                            </ul>

                            <div class="mt-3.5 flex flex-wrap gap-2">
                                {#each selected.skills as skill}
                                    <span class="rounded-full bg-[#ecebe6] px-3 py-1 text-xs font-semibold text-[#45434d] dark:bg-stone-700 dark:text-stone-200">{skill}</span>
                                {/each}
                            </div>

                            <div class="mt-6 rounded-xl bg-[#f6f5f1] p-[18px] dark:bg-stone-900">
                                <h3 class="m-0 text-base font-bold">How to apply</h3>
                                <p class="m-0 mt-2 text-sm leading-[22px] text-[#34323b] dark:text-stone-300">{selected.howToApply}</p>
                                <p class="m-0 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                                    <span><span class="mr-1.5 font-bold text-[#0f6b5c] dark:text-teal-400" aria-hidden="true">✓</span>{selected.match}</span>
                                    <span class="text-[#6b6973] dark:text-stone-400">{selected.applicants} applicants</span>
                                </p>
                            </div>
                        {:else}
                            <p class="m-0 mt-5 text-[15px] text-[#6b6973] dark:text-stone-400">Full details for this listing haven’t been added yet.</p>
                        {/if}

                        <button type="button" class="mt-4 cursor-pointer border-0 bg-transparent p-0 text-[13px] text-[#6b6973] hover:underline dark:text-stone-400">
                            Report this listing as fraudulent or misleading
                        </button>
                    </article>
                {/if}
            </div>
        </div>
    </main>
</div>