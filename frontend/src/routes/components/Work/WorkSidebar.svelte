<script>
    import { safeExternalUrl } from '#lib/safeUrl.js';

    let {
        details = [],
        portfolio,
        externalLinks = [],
        reportHref = '#',
        onaddtoportfolio = () => {}
    } = $props();

    let links = $derived(
        externalLinks.map((link) => ({ ...link, url: safeExternalUrl(link.url) })).filter((link) => link.url)
    );

    const card = 'rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900';
    const heading = 'text-base font-semibold text-stone-900 dark:text-stone-100';
</script>

<aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-80">
    {#if details.length}
        <section class={card}>
            <h2 class={heading}>Details</h2>
            <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {#each details as row}
                    <dt class="text-stone-500 dark:text-stone-400">{row.label}</dt>
                    <dd class="text-stone-900 dark:text-stone-100">
                        {#if row.href}
                            <a href={row.href} class="font-medium text-orange-700 hover:underline dark:text-orange-400">{row.value}</a>
                        {:else}
                            {row.value}
                        {/if}
                    </dd>
                {/each}
            </dl>
        </section>
    {/if}

    {#if portfolio}
        <section class={card}>
            <h2 class={heading}>Portfolio entry</h2>
            <p class="mt-2 text-sm text-stone-500 dark:text-stone-400">
                Published in the portfolio of
                <a href={portfolio.owner.href} class="font-medium text-orange-700 hover:underline dark:text-orange-400">{portfolio.owner.name}</a>.
                {#if portfolio.featuredBy}Also featured by {portfolio.featuredBy} {portfolio.featuredBy === 1 ? 'contributor' : 'contributors'}.{/if}
            </p>
            <button
                type="button"
                onclick={onaddtoportfolio}
                class="mt-4 h-10 w-full cursor-pointer rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            >
                Add to my portfolio
            </button>
        </section>
    {/if}

    {#if links.length}
        <section class={card}>
            <h2 class={heading}>External links</h2>
            <ul class="mt-3 space-y-2.5">
                {#each links as link (link.name)}
                    <li>
                        <a href={link.url} target="_blank" rel="noopener noreferrer" class="group flex items-start justify-between gap-3 text-sm">
                            <span class="text-stone-900 group-hover:underline dark:text-stone-100">{link.name}</span>
                            <span class="shrink-0 text-xs text-stone-500 dark:text-stone-400">{link.kind} <svg class="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg></span>
                        </a>
                    </li>
                {/each}
            </ul>
        </section>
    {/if}

    <a href={reportHref} class="px-1 text-xs text-stone-500 hover:underline dark:text-stone-400">Report this work or file a copyright complaint</a>
</aside>
