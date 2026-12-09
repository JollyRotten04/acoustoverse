<script>
    import AskRecommendationDialog from './AskRecommendationDialog.svelte';

    let {
        recommendations = [],
        endorsements = [],
        isOwner = true,
        /** Requests you've sent that are still waiting (held by the parent so they survive tab switches). */
        /** @type {{ id: string, name: string, relationship: string }[]} */
        pending = [],
        /** @type {(request: { id: string, name: string, relationship: string }) => void} */
        onrequest = () => {}
    } = $props();

    let asking = $state(false);
    let status = $state('');

    /** @param {{ id: string, name: string, relationship: string }} request */
    function sent(request) {
        onrequest(request);
        status = `Request sent to ${request.name}.`;
        setTimeout(() => (status = ''), 4000);
    }
</script>

<section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Recommendations</h2>
        {#if isOwner}
            <button
                type="button"
                onclick={() => (asking = true)}
                class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            >
                Ask for a recommendation
            </button>
        {/if}
    </div>

    {#if isOwner}
        <p role="status" aria-live="polite" class="m-0 text-sm font-medium text-emerald-700 empty:hidden dark:text-emerald-400">{status}</p>
        {#if pending.length}
            <div class="mt-3 rounded-lg bg-stone-50 px-3 py-2 dark:bg-stone-800/60">
                <p class="m-0 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Waiting for a reply</p>
                <ul class="m-0 mt-1 list-none p-0 text-sm text-stone-700 dark:text-stone-300">
                    {#each pending as p (p.id)}<li>{p.name} <span class="text-xs text-stone-500 dark:text-stone-400">· {p.relationship}</span></li>{/each}
                </ul>
            </div>
        {/if}
    {/if}

    {#if recommendations.length}
        <ul class="mt-4 space-y-4">
            {#each recommendations as rec (rec.id)}
                <li class="flex gap-3">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {rec.color}" aria-hidden="true">
                        {rec.initials}
                    </div>
                    <div class="min-w-0">
                        <p class="text-sm">
                            {#if rec.href}
                                <a href={rec.href} class="font-semibold text-stone-900 hover:underline dark:text-stone-100">{rec.author}</a>
                            {:else}
                                <span class="font-semibold text-stone-900 dark:text-stone-100">{rec.author}</span>
                            {/if}
                            <span class="text-xs text-stone-500 dark:text-stone-400"> · {rec.context}</span>
                        </p>
                        <p class="mt-1 text-sm text-stone-600 dark:text-stone-300">{rec.text}</p>
                    </div>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No recommendations yet.</p>
    {/if}

    {#if endorsements.length}
        <div class="mt-4 flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Endorsed for</span>
            <ul class="flex flex-wrap gap-1.5">
                {#each endorsements as e}
                    <li class="rounded-full bg-stone-200/70 px-3 py-1 text-xs text-stone-800 dark:bg-stone-800 dark:text-stone-200">{e.skill} · {e.count}</li>
                {/each}
            </ul>
        </div>
    {/if}
</section>

{#if isOwner}
    <AskRecommendationDialog bind:open={asking} alreadyAsked={pending.map((p) => p.id)} onsend={sent} />
{/if}
