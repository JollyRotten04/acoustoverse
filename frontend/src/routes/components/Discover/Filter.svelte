<script>
    const roles = [
        { label: 'Mixing engineer', count: 42, checked: true },
        { label: 'Mastering engineer', count: 31, checked: true },
        { label: 'Producer', count: 87, checked: false },
        { label: 'Recording engineer', count: 38, checked: false }
    ];
    const genres = [
        { label: 'Indie / alternative', checked: true },
        { label: 'Electronic', checked: false },
        { label: 'Jazz', checked: false },
        { label: 'Classical', checked: false }
    ];
    const relationships = ['Anyone', '2nd-degree connections', 'Members of my communities'];

    const card = 'rounded-2xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800';
    const input = 'w-full rounded-lg border border-stone-300 bg-white py-2.5 text-sm text-[#17161c] outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:focus:ring-orange-900';
    const heading = 'mb-2 text-[13px] font-semibold text-stone-800 dark:text-stone-200';
    const row = 'flex cursor-pointer items-center justify-between gap-2 py-1.5 text-sm text-stone-800 dark:text-stone-200';
</script>

<div>

    <aside class="{card} h-fit p-4" aria-label="Filters">
            <div class="mb-3 flex items-center justify-between">
                <h2 class="font-[Space_Grotesk,sans-serif] text-base font-semibold">Filters</h2>
                <button type="button" class="text-[13px] font-semibold text-orange-700 hover:underline dark:text-orange-400 cursor-pointer">Clear all</button>
            </div>

            <fieldset class="mb-5">
                <legend class={heading}>Professional role</legend>
                {#each roles as r}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="checkbox" checked={r.checked} class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                            {r.label}
                        </span>
                        <span class="text-xs text-stone-400">{r.count}</span>
                    </label>
                {/each}
                <button type="button" class="mt-1 text-[13px] font-semibold text-orange-700 hover:underline dark:text-orange-400 cursor-pointer">Show all roles</button>
            </fieldset>

            <fieldset class="mb-5">
                <legend class={heading}>Genre</legend>
                {#each genres as g}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="checkbox" checked={g.checked} class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                            {g.label}
                        </span>
                    </label>
                {/each}
            </fieldset>

            <div class="mb-5">
                <label for="skills" class={heading}>Skills &amp; tools</label>
                <input id="skills" type="text" placeholder="e.g. Dolby Atmos, Pro Tools" class="{input} px-3 text-[13px]" />
            </div>

            <fieldset class="mb-5">
                <legend class={heading}>Availability</legend>
                <label class={row}>
                    <span class="flex items-center gap-2.5">
                        <input type="checkbox" checked class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                        Open to work now
                    </span>
                </label>
                <label class={row}>
                    <span class="flex items-center gap-2.5">
                        <input type="checkbox" checked class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                        Works remotely
                    </span>
                </label>
            </fieldset>

            <fieldset>
                <legend class={heading}>Relationship</legend>
                {#each relationships as r, i}
                    <label class={row}>
                        <span class="flex items-center gap-2.5">
                            <input type="radio" name="relationship" checked={i === 0} class="h-4 w-4 accent-orange-600" />
                            {r}
                        </span>
                    </label>
                {/each}
            </fieldset>
        </aside>
</div>