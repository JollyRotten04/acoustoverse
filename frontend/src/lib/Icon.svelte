<script>
    // Small inline icons that replace emoji-style glyphs (✓ ✕ ★ ▶ ▲ ▼ ▾ ● ↗).
    // Decorative only: the text next to an icon, or the control's aria-label, carries the meaning.
    // Size defaults to the surrounding text (1em); pass h-*/w-* classes to override.

    /** @typedef {'check' | 'x' | 'star' | 'play' | 'up' | 'down' | 'chevron-down' | 'dot' | 'external' | 'alert'} IconName */

    /** @type {{ name: IconName, class?: string }} */
    let { name, class: cls = '' } = $props();

    const FILLED = new Set(['star', 'play', 'up', 'down', 'dot']);
</script>

<svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    class="inline-block shrink-0 align-[-0.125em] {cls}"
    fill={FILLED.has(name) ? 'currentColor' : 'none'}
    stroke={FILLED.has(name) ? 'none' : 'currentColor'}
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
>
    {#if name === 'check'}
        <path d="M5 12.5l4.5 4.5L19 7.5" />
    {:else if name === 'x'}
        <path d="M6 6l12 12M18 6L6 18" />
    {:else if name === 'star'}
        <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
    {:else if name === 'play'}
        <path d="M7 4.5v15l12.5-7.5z" />
    {:else if name === 'up'}
        <path d="M12 5.5l8 12H4z" />
    {:else if name === 'down'}
        <path d="M12 18.5l-8-12h16z" />
    {:else if name === 'chevron-down'}
        <path d="M6 9l6 6 6-6" />
    {:else if name === 'dot'}
        <circle cx="12" cy="12" r="5" />
    {:else if name === 'external'}
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    {:else if name === 'alert'}
        <path d="M12 3.5L2.5 20h19zM12 10v4.5M12 17.5v.01" />
    {/if}
</svg>
