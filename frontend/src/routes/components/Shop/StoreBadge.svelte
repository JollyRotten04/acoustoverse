<script>
    // A store's avatar, name and verified mark, as one line.
    import { findMerchant, storeHref } from '#lib/shop.js';

    /** @type {{ slug: string, size?: 'xs' | 'sm', link?: boolean, class?: string }} */
    let { slug, size = 'xs', link = false, class: cls = '' } = $props();
    let m = $derived(findMerchant(slug));
</script>

{#if m}
    <span class="flex min-w-0 items-center gap-1.5 {cls}">
        <span class="grid shrink-0 place-items-center rounded-full font-bold text-white {m.color} {size === 'xs' ? 'h-5 w-5 text-[9px]' : 'h-7 w-7 text-[10px]'}" aria-hidden="true">{m.initials}</span>
        {#if link}
            <a href={storeHref(m.slug)} class="truncate font-medium text-orange-700 hover:underline dark:text-orange-400">{m.name}</a>
        {:else}
            <span class="truncate text-stone-600 dark:text-stone-300">{m.name}</span>
        {/if}
        {#if m.verified}
            <svg class="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-400" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="Verified"><path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z" /><path d="M8 12.2l2.6 2.6L16 9.4" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        {/if}
    </span>
{/if}
