<script>
    import { chip, chipRow } from '#lib/chips.js';
    import Header from '../components/Header.svelte';
    import { projectHref } from '#lib/projects.js';

    let { data } = $props();

    const filters = ['All', 'In progress', 'Planning', 'Completed'];
    let filter = $state('All');

    let shown = $derived(filter === 'All' ? data.projects : data.projects.filter((p) => p.status === filter));

    /** @type {Record<string, string>} */
    const statusClass = {
        'In progress': 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
        Planning: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        Completed: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
    };
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="flex flex-col gap-4">
            <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">Projects</h1>
                    <p class="text-sm text-stone-500 dark:text-stone-400">Work in progress with your collaborators. Only participants can see a project.</p>
                </div>
                <a href="/projects/new" class="flex h-9 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">+ New project</a>
            </div>

            <div class="{chipRow}" role="group" aria-label="Filter projects by status">
                {#each filters as f}
                    <button
                        type="button"
                        aria-pressed={filter === f}
                        onclick={() => (filter = f)}
                        class={chip(filter === f)}
                    >
                        {f}
                    </button>
                {/each}
            </div>

            <ul class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {#each shown as p (p.slug)}
                    <!-- The title link is stretched over the whole card, so the card is one link. -->
                    <li class="relative flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-orange-300 hover:shadow-md focus-within:ring-2 focus-within:ring-orange-400 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-orange-800">
                        <div class="h-2 {p.coverColor}" aria-hidden="true"></div>
                        <div class="flex flex-1 flex-col p-4">
                            <div class="flex flex-wrap gap-2 text-xs">
                                <span class="rounded-full px-2.5 py-0.5 font-medium {statusClass[p.status] ?? ''}">{p.status}</span>
                                <span class="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">{p.kind}</span>
                            </div>
                            <a href={projectHref(p.slug)} class="mt-2 text-sm font-semibold text-stone-900 after:absolute after:inset-0 after:content-[''] focus:outline-none dark:text-stone-100">{p.title}</a>
                            <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">Owned by {p.owner.name} · you are {p.viewerRole}</p>
                            <p class="mt-2 line-clamp-2 text-xs text-stone-600 dark:text-stone-400">{p.summary}</p>

                            <div class="mt-3">
                                <div class="flex justify-between text-[11px] text-stone-500 dark:text-stone-400">
                                    <span>{p.next ? `Next: ${p.next.title} · ${p.next.date}` : p.total ? 'All milestones done' : 'No milestones yet'}</span>
                                    <span>{p.done}/{p.total}</span>
                                </div>
                                <div role="progressbar" aria-label="{p.title} progress" aria-valuemin="0" aria-valuemax={p.total} aria-valuenow={p.done} class="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                                    <div class="h-full rounded-full bg-orange-600" style="width: {p.total ? (p.done / p.total) * 100 : 0}%"></div>
                                </div>
                            </div>

                            <div class="mt-4 flex items-center justify-between">
                                <div class="flex -space-x-2">
                                    {#each p.people as person (person.name)}
                                        <span title={person.name} class="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white dark:border-stone-900 {person.color}">{person.initials}</span>
                                    {/each}
                                </div>
                                <span class="text-[11px] text-stone-500 dark:text-stone-400">Updated {p.updated}</span>
                            </div>
                        </div>
                    </li>
                {:else}
                    <li class="rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No projects here.</li>
                {/each}
            </ul>
        </div>
    </div>
</div>
