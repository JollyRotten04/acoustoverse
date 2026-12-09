<script>
    import RequiredMark from '#lib/RequiredMark.svelte';

    /** @type {{ id: string, label: string, items?: string[], placeholder?: string, required?: boolean, max?: number, maxLength?: number, error?: string }} */
    let {
        id,
        label,
        items = $bindable([]),
        placeholder = 'Type and press Enter',
        required = false,
        max = 20,
        maxLength = 40,
        error = ''
    } = $props();

    let text = $state('');

    function add() {
        const value = text.trim().replace(/\s+/g, ' ').slice(0, maxLength);
        text = '';
        if (!value || items.length >= max) return;
        if (items.some((i) => i.toLowerCase() === value.toLowerCase())) return;
        items = [...items, value];
    }

    /** @param {number} index */
    function remove(index) {
        items = items.filter((_, i) => i !== index);
    }
</script>

<div>
    <label for={id} class="mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300">
        {label}{#if required}<RequiredMark />{/if}
        <span class="font-normal text-stone-500 dark:text-stone-400">· {items.length}/{max}</span>
    </label>
    {#if items.length}
        <ul class="mb-2 flex flex-wrap gap-1.5">
            {#each items as item, i (item)}
                <li class="flex items-center gap-1 rounded-full bg-stone-200/70 py-1 pl-3 pr-1 text-xs text-stone-800 dark:bg-stone-800 dark:text-stone-200">
                    {item}
                    <button type="button" onclick={() => remove(i)} aria-label="Remove {item}" class="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-stone-500 hover:bg-stone-300 hover:text-stone-900 dark:hover:bg-stone-700 dark:hover:text-stone-100">×</button>
                </li>
            {/each}
        </ul>
    {/if}
    <div class="flex gap-2">
        <input
            {id}
            bind:value={text}
            maxlength={maxLength}
            disabled={items.length >= max}
            aria-required={required}
            aria-invalid={!!error}
            {placeholder}
            onkeydown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    add();
                }
            }}
            class="h-9 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:opacity-50 dark:bg-stone-900 dark:text-stone-100 {error ? 'border-red-500' : 'border-stone-300 dark:border-stone-700'}"
        />
        <button type="button" onclick={add} disabled={!text.trim() || items.length >= max} class="h-9 shrink-0 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">Add</button>
    </div>
    {#if error}
        <p class="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>
    {/if}
</div>
