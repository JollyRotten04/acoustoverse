<script>
    import Icon from '#lib/Icon.svelte';
    import '../../layout.css';
    import Header from '../../components/Header.svelte';

    import { eventHref } from '#lib/events.js';
    import { safeExternalUrl } from '#lib/safeUrl.js';

    let { data } = $props();

    let event = $derived(data.event);
    let lineup = $derived(event.lineup);
    let attendees = $derived(event.attendees);
    let moreEvents = $derived(data.moreEvents);
    let tickets = $derived(safeExternalUrl(event.ticketsUrl));

    let registered = $state(false);
    let interested = $state(false);
    let following = $state(false);
    let copied = $state(false);

    // Registration and interest are UI-only here; the server stores them per user.
    $effect.pre(() => {
        registered = data.event.registered;
        interested = false;
        following = false;
    });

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

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const heading = "m-0 text-xl leading-7 font-bold";
    const sideHeading = 'm-0 text-sm leading-6 font-bold';
    const muted = 'text-stone-500 dark:text-stone-400';
    const outlineButton = 'cursor-pointer rounded-[10px] border border-stone-300 bg-white px-[18px] text-sm font-semibold hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700';
    const iconBox = 'flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] text-[var(--accent)]';
    const link = 'font-semibold text-[var(--accent)] no-underline hover:underline';
</script>

<svelte:head>
    <title>Acoustoverse - {event.title}</title>
</svelte:head>

<!-- Change the accent color here -->
<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden text-stone-900 [--accent-soft:var(--color-orange-50)] [--accent:var(--color-orange-700)] dark:bg-stone-900 dark:text-stone-100 dark:[--accent-soft:var(--color-orange-950)] dark:[--accent:var(--color-orange-600)]">

    <div class="shrink-0">
        <Header />
    </div>

    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="box-border w-full p-4 px-4 lg:px-16">

            <nav class="text-xs leading-5 {muted}" aria-label="Breadcrumb">
                <a href="/events" class="text-[var(--accent)] no-underline hover:underline">Events</a> / {event.title}
            </nav>

            <div class="mt-4 flex flex-col items-start gap-6 lg:flex-row">

                <div class="flex w-full min-w-0 flex-1 flex-col gap-[18px]">

                    <!-- Hero -->
                    <section class="{card} overflow-hidden">
                        <div class="relative flex h-[280px] flex-col justify-end overflow-hidden bg-stone-900 p-7 pb-[30px] text-white">
                            <svg class="pointer-events-none absolute top-0 left-[725px] h-full w-px overflow-visible" aria-hidden="true">
                                {#each [50, 100, 150, 200, 250] as r}
                                    <circle cx="0" cy="140" {r} fill="none" stroke="var(--color-stone-700)" stroke-width="1.5" />
                                {/each}
                                <circle cx="0" cy="140" r="14" fill="var(--color-amber-500)" />
                            </svg>
                            <span class="relative self-start rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-stone-900">{event.tag}</span>
                            <h1 class="relative m-0 mt-2.5 text-4xl leading-[44px] font-bold">{event.title}</h1>
                            <p class="relative m-0 mt-2 text-sm leading-6 text-stone-300">Hosted by {event.host}</p>
                        </div>

                        <div class="px-6 pt-6 pb-6">
                            <div class="grid gap-4 sm:grid-cols-2">
                                <div class="flex gap-3">
                                    <span class={iconBox}>
                                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
                                    </span>
                                    <div class="text-xs leading-5">
                                        <div class="text-sm font-semibold">{event.date}</div>
                                        <div class={muted}>{event.eventTime}</div>
                                        <div class="font-semibold text-[var(--accent)]">{event.yourTime}</div>
                                    </div>
                                </div>
                                <div class="flex gap-3">
                                    <span class={iconBox}>
                                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                                    </span>
                                    <div class="text-xs leading-5">
                                        <div class="text-sm font-semibold">{event.venue}</div>
                                        <div class={muted}>{event.address}</div>
                                        {#if !event.online}<a class={link} target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query={encodeURIComponent(`${event.venue}, ${event.address}`)}">Get directions</a>{/if}
                                    </div>
                                </div>
                            </div>

                            <div class="mt-5 flex flex-wrap gap-2.5">
                                <button type="button" aria-pressed={registered} onclick={() => (registered = !registered)} class="h-11 cursor-pointer rounded-[10px] border-0 bg-[var(--accent)] px-[18px] text-sm font-semibold text-white hover:brightness-110">
                                    {#if registered}<Icon name="check" class="mr-1.5" />Registered{:else}{event.price === 'Free' ? 'Register — free' : `Register — ${event.price}`}{/if}
                                </button>
                                {#if tickets}
                                    <a href={tickets} target="_blank" rel="noopener noreferrer" class="{outlineButton} inline-flex h-11 items-center">Buy tickets (external)<Icon name="external" class="ml-1.5" /></a>
                                {/if}
                                <button type="button" aria-pressed={interested} onclick={() => (interested = !interested)} class="{outlineButton} h-11">
                                    {#if interested}<Icon name="check" class="mr-1.5" />{/if}Interested
                                </button>
                                <button type="button" onclick={share} class="{outlineButton} h-11">{copied ? 'Link copied' : 'Share'}</button>
                            </div>
                        </div>
                    </section>

                    <section class="{card} p-6">
                        <h2 class={heading}>About this event</h2>
                        <p class="m-0 mt-3 text-sm leading-[22px] text-stone-700 dark:text-stone-300">{event.about}</p>
                    </section>

                    {#if lineup.length}
                    <section class="{card} p-6">
                        <h2 class={heading}>Line-up</h2>
                        <ul class="m-0 mt-3.5 flex list-none flex-wrap gap-3 p-0">
                            {#each lineup as act}
                                <li class="flex h-[70px] w-[205px] items-center gap-3 rounded-xl border border-stone-200 px-3 dark:border-stone-700">
                                    <span class="{act.color} flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">{act.initials}</span>
                                    <span class="text-xs leading-5">
                                        <span class="block text-sm font-bold">{act.name}</span>
                                        <span class="block {muted}">{act.slot}</span>
                                    </span>
                                </li>
                            {/each}
                        </ul>
                    </section>
                    {/if}

                    {#if event.update}
                    <section class="{card} p-6">
                        <h2 class={heading}>Updates from the organizer</h2>
                        <div class="mt-3.5 flex gap-3">
                            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg {event.hostColor} text-xs font-bold text-white">{event.hostInitials}</span>
                            <div>
                                <div class="text-xs leading-5 {muted}"><strong class="text-stone-900 dark:text-stone-100">{event.host}</strong> · {event.update.when}</div>
                                <p class="m-0 text-sm leading-5">{event.update.text}</p>
                            </div>
                        </div>
                    </section>
                    {/if}
                </div>

                <!-- Sidebar -->
                <aside class="flex w-full shrink-0 flex-col gap-4 lg:w-[300px]">

                    <section class="{card} p-[23px]">
                        <h2 class={sideHeading}>Organizer</h2>
                        <div class="mt-3 flex items-center gap-3">
                            <span class="flex size-11 shrink-0 items-center justify-center rounded-[10px] {event.hostColor} text-sm font-bold text-white">{event.hostInitials}</span>
                            <div class="text-xs leading-5">
                                <a href={event.hostHref} class="text-sm font-bold text-stone-900 hover:underline dark:text-stone-100">{event.host}</a>
                                <div class={muted}>{event.hostKind}</div>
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
                            <p class="m-0 text-xs leading-[19px] {muted}">{attendees.length} {attendees.length === 1 ? 'connection' : 'connections'} and {event.going - attendees.length} others</p>
                        </div>
                    </section>

                    <div class="flex h-[200px] items-center justify-center rounded-xl border border-stone-200 bg-stone-100 text-xs dark:border-stone-700 dark:bg-stone-800 {muted}">
                        [Map — via mapping integration]
                    </div>

                    <section class="{card} p-[23px]">
                        <h2 class={sideHeading}>More events</h2>
                        <ul class="m-0 mt-3 flex list-none flex-col gap-3 p-0">
                            {#each moreEvents as item}
                                <li class="flex items-start gap-3">
                                    <span class="flex h-[52px] w-14 shrink-0 flex-col items-center justify-center rounded-[10px] border border-stone-200 dark:border-stone-700">
                                        <span class="text-[11px] leading-4 font-bold text-orange-700 uppercase dark:text-orange-400">{item.month}</span>
                                        <span class="text-base leading-5 font-bold">{item.day}</span>
                                    </span>
                                    <span class="text-xs leading-[19px]">
                                        <a href={eventHref(item.slug)} class="block text-sm leading-5 font-bold text-stone-900 hover:underline dark:text-stone-100">{item.title}</a>
                                        <span class="mt-0.5 block {muted}">{item.host} · {item.city}</span>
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