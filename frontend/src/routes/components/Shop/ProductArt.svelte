<script>
    // Gradient tile with a line icon: the stand-in for product photos in the prototype.
    import { SHOP_ICONS } from '#lib/shop.js';

    /** @type {{ gradient: string, icon: import('#lib/shop.js').ShopIcon, class?: string, iconClass?: string }} */
    let { gradient, icon, class: cls = '', iconClass = 'h-10 w-10' } = $props();
</script>

<div class="grid place-items-center bg-linear-to-br text-white {gradient} {cls}" aria-hidden="true">
    <svg class={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d={SHOP_ICONS[icon]} /></svg>
</div>
