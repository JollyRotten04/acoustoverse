<script>
    import { safeExternalUrl } from '#lib/safeUrl.js';

    let {
        work,
        saved = $bindable(false),
        playing = false,
        onplay = () => {}
    } = $props();

    let spotify = $derived(safeExternalUrl(work.listen?.spotify));
    let youtube = $derived(safeExternalUrl(work.listen?.youtube));

    const outline =
        'inline-flex h-10 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const tag = 'rounded-full px-3 py-1 text-xs font-medium';
</script>

<section class="flex flex-col gap-6 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row dark:border-stone-800 dark:bg-stone-900">
    <!-- Cover -->
    <div class="relative aspect-square w-full max-w-60 shrink-0 overflow-hidden rounded-xl {work.coverColor}">
        {#if work.cover}
            <img src={work.cover} alt="{work.title} cover" class="h-full w-full object-cover" />
        {:else}
            <div class="flex h-full items-center justify-center px-4 text-center text-2xl font-bold uppercase tracking-tight text-white">{work.title}</div>
            <svg class="absolute inset-x-0 bottom-6 w-full text-white/30" viewBox="0 0 240 60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="M0 10c20 0 20 8 40 8s20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8" />
                <path d="M0 28c20 0 20 8 40 8s20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8" />
                <path d="M0 46c20 0 20 8 40 8s20-8 40-8 20 8 40 8 20-8 40-8 20 8 40 8 20-8 40-8" />
            </svg>
        {/if}
    </div>

    <!-- Info -->
    <div class="min-w-0 flex-1">
        <ul class="flex flex-wrap gap-2">
            {#each work.tags as t}
                <li class="{tag} bg-stone-200/70 text-stone-800 dark:bg-stone-800 dark:text-stone-200">{t}</li>
            {/each}
            <li class="{tag} bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{work.visibility}</li>
        </ul>

        <h1 class="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl dark:text-stone-100">{work.title}</h1>
        <p class="mt-2 text-sm text-stone-500 dark:text-stone-400">Released {work.released} · {work.genres.join(' / ')}</p>

        <div class="mt-3 flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
            Created by
            <a href={work.creator.href} class="flex items-center gap-2 font-semibold text-stone-900 hover:underline dark:text-stone-100">
                <span class="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white {work.creator.color}" aria-hidden="true">{work.creator.initials}</span>
                {work.creator.name}
            </a>
        </div>

        <div class="mt-5 flex flex-wrap gap-2">
            <button type="button" onclick={onplay} class="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">
                {#if playing}
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
                    Pause preview
                {:else}
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
                    Play preview
                {/if}
            </button>
            {#if spotify}
                <a href={spotify} target="_blank" rel="noopener noreferrer" class={outline}>Open on Spotify <svg class="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg></a>
            {/if}
            {#if youtube}
                <a href={youtube} target="_blank" rel="noopener noreferrer" class={outline}>Watch on YouTube <svg class="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg></a>
            {/if}
            <button
                type="button"
                aria-pressed={saved}
                aria-label={saved ? 'Remove bookmark' : 'Bookmark this work'}
                onclick={() => (saved = !saved)}
                class="{outline} px-3"
            >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true">
                    <path d="M6 3h12v18l-6-4-6 4z" />
                </svg>
            </button>
        </div>
    </div>
</section>
