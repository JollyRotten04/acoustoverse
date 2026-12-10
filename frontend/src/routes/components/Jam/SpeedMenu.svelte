<script>
    import Icon from '#lib/Icon.svelte';

    // Playback-speed picker: a button that opens a small listbox above it (the transport bar sits
    // at the bottom of the screen). Keyboard: arrows move, Enter/Space pick, Escape closes.

    /** @type {{ value: number, bpm: number, options?: number[], onchange: (v: number) => void }} */
    let { value, bpm, options = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2], onchange } = $props();

    let open = $state(false);
    // The transport bar scrolls sideways (overflow-x), which would clip an absolutely positioned
    // menu, so the menu is fixed to the viewport just above the button.
    let pos = $state(/** @type {{ left: number, top?: number, bottom?: number, max: number }} */ ({ left: 0, bottom: 0, max: 300 }));
    /** @type {HTMLDivElement} */
    let root;
    /** @type {HTMLButtonElement} */
    let trigger;
    /** @type {HTMLButtonElement[]} */
    let items = $state([]);
    /** @type {HTMLDivElement | undefined} */
    let menu = $state();

    // The transport bar uses backdrop-blur, which turns it into the containing block for
    // position:fixed children; moving the open menu to <body> keeps it anchored to the viewport.
    /** @param {HTMLElement} node */
    function portal(node) {
        document.body.appendChild(node);
        return { destroy: () => node.remove() };
    }

    const id = `speed-${Math.random().toString(36).slice(2, 8)}`;
    /** @param {number} v */
    const label = (v) => `${Number(v.toFixed(2))}×`;

    /** @param {number} [focusIndex] */
    async function show(focusIndex) {
        const r = trigger.getBoundingClientRect();
        // Open above the button when there's room (or more room than below); scroll if still too tall.
        const above = r.top - 16;
        const below = innerHeight - r.bottom - 16;
        const left = Math.max(8, Math.min(r.left, innerWidth - 200));
        pos = above >= 280 || above >= below
            ? { left, bottom: innerHeight - r.top + 8, max: above }
            : { left, top: r.bottom + 8, max: below };
        open = true;
        await Promise.resolve();
        const i = focusIndex ?? Math.max(0, options.indexOf(value));
        items[i]?.focus();
    }
    function hide(returnFocus = true) {
        open = false;
        if (returnFocus) trigger?.focus();
    }
    /** @param {number} v */
    function pick(v) {
        onchange(v);
        hide();
    }

    /** @param {KeyboardEvent} e @param {number} i */
    function onItemKey(e, i) {
        const n = options.length;
        const go = (/** @type {number} */ j) => { e.preventDefault(); items[(j + n) % n]?.focus(); };
        if (e.key === 'ArrowDown') go(i + 1);
        else if (e.key === 'ArrowUp') go(i - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(n - 1);
        else if (e.key === 'Escape') { e.preventDefault(); hide(); }
        else if (e.key === 'Tab') hide(false);
    }

    /** @param {KeyboardEvent} e */
    function onTriggerKey(e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); }
    }

    /** @param {PointerEvent} e */
    function onOutside(e) {
        const t = /** @type {Node} */ (e.target);
        if (open && root && !root.contains(t) && !menu?.contains(t)) hide(false);
    }
</script>

<svelte:window onpointerdown={onOutside} onresize={() => open && hide(false)} onscroll={() => open && hide(false)} />

<div class="relative shrink-0" bind:this={root}>
    <button
        bind:this={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Playback speed, {label(value)}"
        onclick={() => (open ? hide() : show())}
        onkeydown={onTriggerKey}
        class="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors
            {open || value !== 1
                ? 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/50 dark:text-orange-300'
                : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700'}"
    >
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="M12 13l4-4.5" />
        </svg>
        <span class="min-w-[2.6em] text-left font-mono tabular-nums">{label(value)}</span>
        <Icon name="chevron-down" class="h-3 w-3 transition-transform {open ? 'rotate-180' : ''}" />
    </button>

    {#if open}
        <div
            id={id}
            use:portal
            bind:this={menu}
            role="listbox"
            aria-label="Playback speed"
            style="left:{pos.left}px;max-height:{pos.max}px;{pos.top !== undefined ? `top:${pos.top}px` : `bottom:${pos.bottom}px`}"
            class="fixed z-50 w-48 overflow-y-auto overscroll-contain rounded-xl border border-stone-200 bg-white p-1 shadow-lg shadow-stone-900/10 dark:border-stone-700 dark:bg-stone-900 dark:shadow-black/40"
        >
            <p class="m-0 px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Playback speed</p>
            {#each options as v, i}
                {@const on = v === value}
                <button
                    bind:this={items[i]}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onclick={() => pick(v)}
                    onkeydown={(e) => onItemKey(e, i)}
                    class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm outline-none
                        focus-visible:bg-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 dark:focus-visible:bg-stone-800
                        {on ? 'font-semibold text-orange-700 dark:text-orange-400' : 'text-stone-800 dark:text-stone-200'}"
                >
                    <span class="w-4 shrink-0">{#if on}<Icon name="check" class="h-3.5 w-3.5" />{/if}</span>
                    <span class="font-mono tabular-nums">{label(v)}</span>
                    {#if v === 1}<span class="text-xs font-normal text-stone-500 dark:text-stone-400">Normal</span>{/if}
                    <span class="ml-auto font-mono text-xs font-normal tabular-nums text-stone-500 dark:text-stone-400">{Math.round(bpm * v)} BPM</span>
                </button>
            {/each}
        </div>
    {/if}
</div>
