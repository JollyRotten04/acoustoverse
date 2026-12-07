<script>
    import { safeExternalUrl } from '#lib/safeUrl.js';
    import OrgOpenings from './OrgOpenings.svelte';

    let {
        about = [],
        openings = [],
        affiliations = [],
        reportHref = '#'
    } = $props();

    const card = 'rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900';
    const heading = 'text-base font-semibold text-stone-900 dark:text-stone-100';
    const link = 'font-medium text-orange-700 hover:underline dark:text-orange-400';
</script>

<aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-80">
    {#if about.length}
        <section class={card}>
            <h2 class={heading}>About</h2>
            <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {#each about as row}
                    {@const external = safeExternalUrl(row.url)}
                    <dt class="text-stone-500 dark:text-stone-400">{row.label}</dt>
                    <dd class="text-stone-900 dark:text-stone-100">
                        {#if row.href}
                            <a href={row.href} class={link}>{row.value}</a>
                        {:else if external}
                            <a href={external} target="_blank" rel="noopener noreferrer" class={link}>{row.value}</a>
                        {:else}
                            {row.value}
                        {/if}
                    </dd>
                {/each}
            </dl>
        </section>
    {/if}

    {#if openings.length}
        <OrgOpenings {openings} />
    {/if}

    {#if affiliations.length}
        <section class={card}>
            <h2 class={heading}>Affiliated organizations</h2>
            <ul class="mt-3 space-y-3">
                {#each affiliations as org (org.name)}
                    <li>
                        <a href={org.href} class="group flex items-center gap-3">
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white {org.color}" aria-hidden="true">{org.initials}</span>
                            <span class="min-w-0 flex-1 text-sm text-stone-900 group-hover:underline dark:text-stone-100">{org.name}</span>
                            <span class="shrink-0 text-xs text-stone-500 dark:text-stone-400">{org.kind}</span>
                        </a>
                    </li>
                {/each}
            </ul>
        </section>
    {/if}

    <a href={reportHref} class="px-1 text-xs text-stone-500 hover:underline dark:text-stone-400">Report this organization</a>
</aside>
