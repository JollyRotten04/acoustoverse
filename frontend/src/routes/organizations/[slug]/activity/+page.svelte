<script>
    import Header from '../../../components/Header.svelte';
    import { chip, chipRow } from '#lib/chips.js';
    import { orgHref } from '#lib/organizations.js';
    import { useOrgActivity, ACTIVITY_CATEGORIES, timeAgo } from '#lib/orgActivity.svelte.js';

    let { data } = $props();
    const activity = useOrgActivity();

    let category = $state(/** @type {string} */ ('All'));
    let member = $state('Everyone');
    let query = $state('');

    let mine = $derived(activity.entries.filter((e) => e.org === data.org.slug));
    let members = $derived([...new Set(mine.map((e) => e.actor))].sort());
    let shown = $derived.by(() => {
        const q = query.trim().toLowerCase();
        return mine.filter((e) =>
            (category === 'All' || e.category === category) &&
            (member === 'Everyone' || e.actor === member) &&
            (!q || `${e.actor} ${e.action} ${e.target ?? ''}`.toLowerCase().includes(q))
        );
    });

    /** Group by calendar day, newest first. */
    let groups = $derived.by(() => {
        /** @type {{ day: string, items: typeof shown }[]} */
        const out = [];
        for (const e of shown) {
            const day = new Date(e.at).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
            const g = out.at(-1);
            if (g && g.day === day) g.items.push(e); else out.push({ day, items: [e] });
        }
        return out;
    });

    /** @type {Record<string, string>} */
    const catCls = {
        Access: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
        Listings: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
        Applicants: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        Posts: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
        Events: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
        Team: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
        Settings: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
    };

    const card = 'rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900';
    const muted = 'text-stone-500 dark:text-stone-400';
    const field = 'h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100';
</script>

<Header />

<main class="mx-auto w-full max-w-4xl p-4 sm:px-6 lg:py-8">
    <a href={orgHref(data.org.slug)} class="text-sm font-semibold text-orange-700 hover:underline dark:text-orange-400">← {data.org.name}</a>
    <div class="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
            <h1 class="m-0 text-2xl font-bold text-stone-900 dark:text-stone-100">Activity log</h1>
            <p class="m-0 mt-1 text-sm {muted}">Everything done as {data.org.name}, and who did it. Visible to members only; entries can’t be edited or deleted.</p>
        </div>
        <span class="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">You’re a member · {data.role}</span>
    </div>

    <section class="{card} mt-5 p-4" aria-label="Filter activity">
        <div class={chipRow} role="group" aria-label="Category">
            {#each ['All', ...ACTIVITY_CATEGORIES] as c}
                <button type="button" aria-pressed={category === c} onclick={() => (category = c)} class={chip(category === c)}>{c}</button>
            {/each}
        </div>
        <div class="mt-3 flex flex-wrap gap-3">
            <label class="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">Member
                <select bind:value={member} class={field}>
                    <option>Everyone</option>{#each members as m}<option>{m}</option>{/each}
                </select>
            </label>
            <input type="search" bind:value={query} placeholder="Search actions, listings, people…" aria-label="Search the activity log" maxlength="80" class="{field} min-w-0 flex-1" />
        </div>
    </section>

    <section class="mt-5" aria-label="Activity">
        {#if groups.length}
            {#each groups as g}
                <h2 class="m-0 mb-2 mt-5 text-xs font-semibold uppercase tracking-wider {muted}">{g.day}</h2>
                <ol class="{card} m-0 list-none divide-y divide-stone-100 p-0 dark:divide-stone-800">
                    {#each g.items as e (e.id)}
                        <li class="flex items-start gap-3 px-4 py-3">
                            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white {e.actorColor}" aria-hidden="true">{e.actorInitials}</span>
                            <div class="min-w-0 flex-1">
                                <p class="m-0 text-sm text-stone-800 dark:text-stone-200"><strong class="font-semibold text-stone-900 dark:text-stone-100">{e.actor}</strong> {e.action.charAt(0).toLowerCase() + e.action.slice(1)}</p>
                                {#if e.target}<p class="m-0 truncate text-xs {muted}">{e.target}</p>{/if}
                            </div>
                            <div class="flex shrink-0 flex-col items-end gap-1">
                                <span class="rounded-full px-2 py-0.5 text-[11px] font-semibold {catCls[e.category]}">{e.category}</span>
                                <time datetime={new Date(e.at).toISOString()} title={new Date(e.at).toLocaleString()} class="text-xs {muted}">{timeAgo(e.at)}</time>
                            </div>
                        </li>
                    {/each}
                </ol>
            {/each}
        {:else}
            <p class="{card} m-0 p-6 text-center text-sm {muted}">No activity matches these filters.</p>
        {/if}
    </section>
</main>
