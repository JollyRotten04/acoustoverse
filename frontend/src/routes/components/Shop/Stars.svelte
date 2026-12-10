<script>
    // Star rating with the number and review count; the text carries the meaning.
    import Icon from '#lib/Icon.svelte';

    /** @type {{ rating: number, reviews?: number | null, class?: string }} */
    let { rating, reviews = null, class: cls = '' } = $props();
</script>

{#if reviews}
    <span class="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 {cls}">
        <span class="flex text-amber-500" aria-hidden="true">{#each [0, 1, 2, 3, 4] as i}<Icon name="star" class={i < Math.round(rating) ? '' : 'opacity-30'} />{/each}</span>
        <span><span class="sr-only">Rated </span>{rating.toFixed(1)}<span class="sr-only"> out of 5 from</span> ({reviews.toLocaleString('en-US')}<span class="sr-only"> reviews</span>)</span>
    </span>
{:else}
    <span class="text-xs text-stone-500 dark:text-stone-400 {cls}">New listing</span>
{/if}
