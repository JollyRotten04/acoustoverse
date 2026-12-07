<script>
    let {
        about = {
            bio: 'I’ve spent the last decade between studio sessions and touring. These days I produce for independent artists across soul, indie and folk — tracking live where I can, and handling arrangement, guitars and production from first demo to final mix handoff.',
            skills: ['Pro Tools', 'Ableton Live', 'Arrangement', 'Fingerstyle', 'Vocal production'],
            genres: ['Neo-soul', 'Indie folk', 'Fado fusion', 'R&B'],
            instruments: ['Electric guitar', 'Acoustic guitar', 'Portuguese guitar', 'Keys']
        },
        isOwner = true,
        onedit = () => {}
    } = $props();

    let groups = $derived(
        [
            { label: 'Skills', items: about.skills },
            { label: 'Genres', items: about.genres },
            { label: 'Instruments', items: about.instruments }
        ].filter((group) => group.items?.length)
    );
</script>

<section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex items-center justify-between gap-4">
        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">About</h2>
        {#if isOwner}
            <button type="button" onclick={onedit} aria-label="Edit about" class="cursor-pointer rounded-lg p-2 text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16zM13.5 6.5l4 4" />
                </svg>
            </button>
        {/if}
    </div>

    {#if about.bio}
        <p class="mt-4 text-base leading-relaxed text-stone-900 dark:text-stone-100">{about.bio}</p>
    {/if}

    {#if groups.length}
        <div class="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-3">
            {#each groups as group}
                <div>
                    <h3 class="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">{group.label}</h3>
                    <ul class="mt-2.5 flex flex-wrap gap-1.5">
                        {#each group.items as item}
                            <li class="rounded-full bg-stone-200/70 px-3 py-1 text-[13px] text-stone-800 dark:bg-stone-800 dark:text-stone-200">{item}</li>
                        {/each}
                    </ul>
                </div>
            {/each}
        </div>
    {/if}
</section>