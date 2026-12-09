<script>
    let {
        lineup = { title: 'Line-up', subtitle: 'Current members', members: [], openSlots: [], past: [] },
        onopenslot = () => {}
    } = $props();
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">{lineup.title}</h2>
        {#if lineup.subtitle}
            <p class="text-sm text-stone-500 dark:text-stone-400">{lineup.subtitle}</p>
        {/if}
    </div>

    <ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {#each lineup.members as member (member.name)}
            <li>
                <a href={member.href} class="group flex h-full flex-col items-center rounded-xl border border-stone-200 p-4 text-center hover:bg-stone-50 dark:border-stone-800 dark:hover:bg-stone-800/50">
                    <span class="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white {member.color}" aria-hidden="true">{member.initials}</span>
                    <span class="mt-3 text-sm font-semibold text-stone-900 group-hover:underline dark:text-stone-100">{member.name}</span>
                    <span class="mt-1 text-xs text-stone-500 dark:text-stone-400">{member.role} · since {member.since}</span>
                </a>
            </li>
        {/each}
        {#each lineup.openSlots ?? [] as slot (slot.role)}
            <li>
                {#if slot.href}
                    <!-- The whole slot opens the matching opportunity. -->
                    <a href={slot.href} aria-label="{slot.role}: {slot.label}. View the opportunity" class="group flex h-full flex-col items-center rounded-xl border border-dashed border-amber-200 bg-amber-50/60 p-4 text-center hover:border-amber-300 hover:bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 dark:hover:bg-amber-950/50">
                        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-stone-200/70 text-xl font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300" aria-hidden="true">?</span>
                        <span class="mt-3 text-sm font-semibold text-stone-900 dark:text-stone-100">{slot.role}</span>
                        <span class="mt-1 text-xs font-semibold text-orange-700 group-hover:underline dark:text-orange-400">{slot.label} →</span>
                    </a>
                {:else}
                    <div class="flex h-full flex-col items-center rounded-xl border border-dashed border-amber-200 bg-amber-50/60 p-4 text-center dark:border-amber-900 dark:bg-amber-950/30">
                        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-stone-200/70 text-xl font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300" aria-hidden="true">?</span>
                        <span class="mt-3 text-sm font-semibold text-stone-900 dark:text-stone-100">{slot.role}</span>
                        <button type="button" onclick={onopenslot} class="mt-1 cursor-pointer text-xs font-semibold text-orange-700 hover:underline dark:text-orange-400">{slot.label}</button>
                    </div>
                {/if}
            </li>
        {/each}
    </ul>

    {#if lineup.past?.length}
        <details class="mt-4 text-sm">
            <summary class="cursor-pointer font-semibold text-stone-900 dark:text-stone-100">Past members ({lineup.past.length})</summary>
            <p class="mt-2 text-stone-600 dark:text-stone-400">
                {lineup.past.map((/** @type {any} */ p) => `${p.name} — ${p.role}, ${p.years}`).join(' · ')}
            </p>
        </details>
    {/if}
</section>
