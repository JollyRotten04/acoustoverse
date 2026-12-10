<script>
    // The orange check shown next to a verified store's name. The label is for screen readers
    // and as a hover tooltip; verification itself is decided on the server.
    /** @type {{ label?: string, class?: string }} */
    let { label = 'Verified', class: cls = 'h-3.5 w-3.5' } = $props();
</script>

<svg class="inline-block shrink-0 align-[-0.125em] text-orange-600 dark:text-orange-400 {cls}" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={label}>
    <title>{label}</title>
    <path d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z" />
    <path d="M8 12.2l2.6 2.6L16 9.4" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
</svg>
