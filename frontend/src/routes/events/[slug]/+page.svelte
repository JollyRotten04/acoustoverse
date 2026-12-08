<script>
    import '../../layout.css';
    import Header from '../../components/Header.svelte';

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    const event = {
        tag: 'Showcase · Networking',
        title: 'Producers’ Night Lisbon',
        host: 'Harbour Records',
        date: 'Sat 18 Jan 2027 · 20:00–01:00',
        eventTime: 'Event time: Lisbon (WET, UTC+0)',
        yourTime: 'Your time: 21:00 CET (UTC+1)',
        venue: 'Musicbox Lisboa',
        address: 'Rua Nova do Carvalho, Lisbon',
        about: 'An evening of short live sets from Lisbon producers, followed by open networking. Bring headphones and a USB stick — there’s a listening corner for demos.'
    };

    const lineup = [
        { name: 'Mara Reyes', initials: 'MR', color: 'bg-[#b5471f]', slot: '20:30 · Live set' },
        { name: 'Olu Adeyemi', initials: 'OA', color: 'bg-[#2f5da8]', slot: '21:15 · DJ set' },
        { name: 'Luísa Ferreira', initials: 'LF', color: 'bg-[#0f7a68]', slot: '22:00 · Panel' }
    ];

    const attendees = [
        { initials: 'JO', color: 'bg-[#2f5da8]' },
        { initials: 'AL', color: 'bg-[#8b3d9e]' },
        { initials: 'DK', color: 'bg-[#0f7a68]' }
    ];

    const moreEvents = [
        { month: 'Feb', day: '07', title: 'Winter Session', meta: 'The Velvet Static · Musicbox' },
        { month: 'Feb', day: '21', title: 'Mixing Masterclass (online)', meta: 'Mix & Master Clinic · 18:00 UTC' }
    ];

    let registered = $state(false);
    let interested = $state(false);
    let following = $state(false);
    let copied = $state(false);

    async function share() {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: event.title, url });
            } else {
                await navigator.clipboard.writeText(url);
                copied = true;
                setTimeout(() => (copied = false), 2000);
            }
        } catch {
            // Share sheet dismissed or clipboard blocked.
        }
    }

    const card = 'rounded-[14px] border border-[#e5e3dd] bg-white dark:border-stone-700 dark:bg-stone-800';
    const heading = "m-0 font-['Space_Grotesk',sans-serif] text-xl leading-7 font-bold";
    const sideHeading = 'm-0 text-[15px] leading-6 font-bold';
    const muted = 'text-[#6b6973] dark:text-stone-400';
    const outlineButton = 'cursor-pointer rounded-[10px] border border-[#d6d4ce] bg-white px-[18px] text-sm font-semibold hover:bg-[#f6f5f1] dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const iconBox = 'flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)]';
    const link = 'font-semibold text-[var(--accent)] no-underline hover:underline';
</script>

<svelte:head>
    <title>{event.title} · Acoustoverse</title>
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
        <div class="mx-auto box-border w-full max-w-[1280px] px-6 pt-6 pb-12">

            <nav class="text-[13px] leading-5 {muted}" aria-label="Breadcrumb">
                <a href="/event" class="text-[var(--accent)] no-underline hover:underline">Events</a> / {event.title}
            </nav>

            <div class="mt-4 flex flex-col items-start gap-6 lg:flex-row">

                <div class="flex w-full min-w-0 flex-1 flex-col gap-[18px]">

                    <!-- Hero -->
                    <section class="{card} overflow-hidden">
                        <div class="relative flex h-[280px] flex-col justify-end overflow-hidden bg-[#17161c] p-7 pb-[30px] text-white">
                            <svg class="pointer-events-none absolute top-0 left-[725px] h-full w-px overflow-visible" aria-hidden="true">
                                {#each [50, 100, 150, 200, 250] as r}
                                    <circle cx="0" cy="140" {r} fill="none" stroke="#3a3842" stroke-width="1.5" />
                                {/each}
                                <circle cx="0" cy="140" r="14" fill="#e8a33d" />
                            </svg>
                            <span class="relative self-start rounded-full bg-[#e8a33d] px-2.5 py-1 text-xs font-semibold text-[#17161c]">{event.tag}</span>
                            <h1 class="relative m-0 mt-2.5 font-['Space_Grotesk',sans-serif] text-[38px] leading-[44px] font-bold">{event.title}</h1>
                            <p class="relative m-0 mt-2 text-[15px] leading-6 text-[#d6d4ce]">Hosted by {event.host}</p>
                        </div>

                        <div class="px-6 pt-6 pb-6">
                            <div class="grid gap-4 sm:grid-cols-2">
                                <div class="flex gap-3">
                                    <span class={iconBox}>
                                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
                                    </span>
                                    <div class="text-[13px] leading-5">
                                        <div class="text-[15px] font-semibold">{event.date}</div>
                                        <div class={muted}>{event.eventTime}</div>
                                        <div class="font-semibold text-[var(--accent)]">{event.yourTime}</div>
                                    </div>
                                </div>
                                <div class="flex gap-3">
                                    <span class={iconBox}>
                                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                                    </span>
                                    <div class="text-[13px] leading-5">
                                        <div class="text-[15px] font-semibold">{event.venue}</div>
                                        <div class={muted}>{event.address}</div>
                                        <a class={link} target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query={encodeURIComponent(`${event.venue}, ${event.address}`)}">Get directions</a>
                                    </div>
                                </div>
                            </div>

                            <div class="mt-5 flex flex-wrap gap-2.5">
                                <button type="button" aria-pressed={registered} onclick={() => (registered = !registered)} class="h-11 cursor-pointer rounded-[10px] border-0 bg-[var(--accent)] px-[18px] text-sm font-semibold text-white hover:brightness-110">
                                    {registered ? 'Registered ✓' : 'Register — free'}
                                </button>
                                <button type="button" class="{outlineButton} h-11">Buy tickets (external) ↗</button>
                                <button type="button" aria-pressed={interested} onclick={() => (interested = !interested)} class="{outlineButton} h-11">
                                    {interested ? 'Interested ✓' : 'Interested'}
                                </button>
                                <button type="button" onclick={share} class="{outlineButton} h-11">{copied ? 'Link copied' : 'Share'}</button>
                            </div>
                        </div>
                    </section>

                    <section class="{card} p-6">
                        <h2 class={heading}>About this event</h2>
                        <p class="m-0 mt-3 text-[15px] leading-[22px] text-[#34323b] dark:text-stone-300">{event.about}</p>
                    </section>

                    <section class="{card} p-6">
                        <h2 class={heading}>Line-up</h2>
                        <ul class="m-0 mt-3.5 flex list-none flex-wrap gap-3 p-0">
                            {#each lineup as act}
                                <li class="flex h-[70px] w-[205px] items-center gap-3 rounded-xl border border-[#e5e3dd] px-3 dark:border-stone-700">
                                    <span class="{act.color} flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">{act.initials}</span>
                                    <span class="text-[13px] leading-5">
                                        <span class="block text-sm font-bold">{act.name}</span>
                                        <span class="block {muted}">{act.slot}</span>
                                    </span>
                                </li>
                            {/each}
                        </ul>
                    </section>

                    <section class="{card} p-6">
                        <h2 class={heading}>Updates from the organizer</h2>
                        <div class="mt-3.5 flex gap-3">
                            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#8a5a00] text-xs font-bold text-white">HR</span>
                            <div>
                                <div class="text-[13px] leading-5 {muted}"><strong class="text-[#17161c] dark:text-stone-100">{event.host}</strong> · 2 days ago</div>
                                <p class="m-0 text-[15px] leading-5">Doors now open at 19:30. Listening corner sign-ups open at the door.</p>
                            </div>
                        </div>
                    </section>
                </div>

                <!-- Sidebar -->
                <aside class="flex w-full shrink-0 flex-col gap-4 lg:w-[300px]">

                    <section class="{card} p-[23px]">
                        <h2 class={sideHeading}>Organizer</h2>
                        <div class="mt-3 flex items-center gap-3">
                            <span class="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#8a5a00] text-sm font-bold text-white">HR</span>
                            <div class="text-[13px] leading-5">
                                <div class="text-[15px] font-bold">{event.host}</div>
                                <div class={muted}>Independent label</div>
                            </div>
                        </div>
                        <div class="mt-3 grid grid-cols-2 gap-2">
                            <button type="button" aria-pressed={following} onclick={() => (following = !following)} class="{outlineButton} h-10">
                                {following ? 'Following' : 'Follow'}
                            </button>
                            <button type="button" class="{outlineButton} h-10">Contact</button>
                        </div>
                    </section>

                    <section class="{card} p-[23px]">
                        <h2 class={sideHeading}>Who’s going</h2>
                        <div class="mt-3 flex items-center gap-3">
                            <div class="flex shrink-0">
                                {#each attendees as person}
                                    <span class="{person.color} -ml-2 flex size-9 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white first:ml-0 dark:border-stone-800">{person.initials}</span>
                                {/each}
                            </div>
                            <p class="m-0 text-[13px] leading-[19px] {muted}">3 connections and [n] others</p>
                        </div>
                    </section>

                    <div class="flex h-[200px] items-center justify-center rounded-[14px] border border-[#e5e3dd] bg-[#ecebe6] text-[13px] dark:border-stone-700 dark:bg-stone-800 {muted}">
                        [Map — via mapping integration]
                    </div>

                    <section class="{card} p-[23px]">
                        <h2 class={sideHeading}>More events near you</h2>
                        <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
                            {#each moreEvents as item}
                                <li class="flex items-start gap-3">
                                    <span class="flex h-[52px] w-14 shrink-0 flex-col items-center justify-center rounded-[10px] border border-[#e5e3dd] dark:border-stone-700">
                                        <span class="text-[11px] leading-4 font-bold text-[#b5471f] uppercase dark:text-orange-400">{item.month}</span>
                                        <span class="text-base leading-5 font-bold">{item.day}</span>
                                    </span>
                                    <span class="text-[13px] leading-[19px]">
                                        <span class="block text-[15px] leading-5 font-bold">{item.title}</span>
                                        <span class="mt-0.5 block {muted}">{item.meta}</span>
                                    </span>
                                </li>
                            {/each}
                        </ul>
                    </section>
                </aside>
            </div>
        </div>
    </main>
</div>