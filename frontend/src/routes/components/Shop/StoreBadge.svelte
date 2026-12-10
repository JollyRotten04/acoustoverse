<script>
    import VerifiedBadge from './VerifiedBadge.svelte';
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
            <VerifiedBadge />
        {/if}
    </span>
{/if}
