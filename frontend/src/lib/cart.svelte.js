import { getContext, setContext } from 'svelte';
import { findProduct, PROMOS, PROPOSED_TAX_RATE, SHIPPING_PER_STORE } from '#lib/shop.js';

// Shopping cart for the Shop.
//
// Provided through context from the root layout (not a module-level variable), so during server
// rendering each request gets its own cart and nothing crosses between users. Kept in this tab's
// sessionStorage for the prototype: it holds product slugs and choices only, never prices that
// are trusted, nor anything personal.
//
// Totals here are a preview. The server rebuilds every line from its own catalogue (price,
// option, stock), checks promo codes, and sets shipping and tax before handing the order to the
// payment provider. Card details never touch this app.

const KEY = Symbol('cart');
const STORAGE_KEY = 'av_cart_v1';
export const MAX_QTY = 10;

/** @typedef {{ id: string, slug: string, option: number, finish: number, addOn: boolean, qty: number }} CartLine */

/** @param {CartLine} l */
const lineId = (l) => `${l.slug}|${l.option}|${l.finish}|${l.addOn ? 1 : 0}`;

/** Keep only lines that point at a real product with valid choices (storage can be edited). @param {any} raw @returns {CartLine[]} */
function sanitize(raw) {
    if (!Array.isArray(raw)) return [];
    /** @type {CartLine[]} */
    const out = [];
    for (const r of raw.slice(0, 50)) {
        const p = typeof r?.slug === 'string' ? findProduct(r.slug) : undefined;
        if (!p) continue;
        const option = Number.isInteger(r.option) && r.option >= 0 && r.option < (p.options?.length ?? 1) ? r.option : 0;
        const finish = Number.isInteger(r.finish) && r.finish >= 0 && r.finish < (p.finishes?.length ?? 1) ? r.finish : 0;
        const addOn = Boolean(r.addOn && p.addOn);
        const qty = p.format === 'physical' ? Math.min(MAX_QTY, Math.max(1, Math.trunc(Number(r.qty)) || 1)) : 1;
        const line = { id: '', slug: p.slug, option, finish, addOn, qty };
        line.id = lineId(line);
        out.push(line);
    }
    return out;
}

/** Unit price for a line, from the catalogue. @param {CartLine} l */
export function unitPrice(l) {
    const p = findProduct(l.slug);
    if (!p) return 0;
    return p.price + (p.options?.[l.option]?.delta ?? 0) + (l.addOn && p.addOn ? p.addOn.price : 0);
}

/** "Natural · Acoustic" style description of a line's choices. @param {CartLine} l */
export function lineDetail(l) {
    const p = findProduct(l.slug);
    if (!p) return '';
    const parts = [];
    if (p.finishes) parts.push(p.finishes[l.finish]?.name);
    if (p.options) parts.push(p.options[l.option]?.label + (p.optionLabel === 'Licence' ? ' licence' : ''));
    if (l.addOn && p.addOn) parts.push('with case and strap');
    if (!p.options && !p.finishes) parts.push(p.format === 'digital' ? 'Digital' : 'Standard');
    return parts.filter(Boolean).join(' · ');
}

export function createCart() {
    const cart = $state({
        /** @type {CartLine[]} */
        lines: [],
        /** @type {CartLine[]} */
        saved: [],
        /** @type {string | null} */
        promo: null
    });

    function persist() {
        if (typeof sessionStorage === 'undefined') return;
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ lines: cart.lines, saved: cart.saved }));
        } catch {
            // Storage full or blocked: the cart still works for this page view.
        }
    }

    return {
        get lines() { return cart.lines; },
        get saved() { return cart.saved; },
        get promo() { return cart.promo; },
        get count() { return cart.lines.reduce((n, l) => n + l.qty, 0); },

        /** Restore this tab's cart; call once in the browser. */
        restore() {
            try {
                const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
                cart.lines = sanitize(data.lines);
                cart.saved = sanitize(data.saved);
            } catch {
                cart.lines = [];
            }
        },

        /** How many of this product are in the cart (any options). @param {string} slug */
        quantityOf(slug) {
            return cart.lines.filter((l) => l.slug === slug).reduce((n, l) => n + l.qty, 0);
        },

        /** @param {string} slug @param {{ option?: number, finish?: number, addOn?: boolean, qty?: number }} [choice] */
        add(slug, choice = {}) {
            const [line] = sanitize([{ slug, option: choice.option ?? 0, finish: choice.finish ?? 0, addOn: choice.addOn ?? false, qty: choice.qty ?? 1 }]);
            if (!line) return;
            const existing = cart.lines.find((l) => l.id === line.id);
            const p = findProduct(slug);
            if (existing) existing.qty = p?.format === 'physical' ? Math.min(MAX_QTY, existing.qty + line.qty) : 1;
            else cart.lines.push(line);
            persist();
        },

        /** @param {string} id @param {number} qty */
        setQty(id, qty) {
            const l = cart.lines.find((x) => x.id === id);
            if (!l || findProduct(l.slug)?.format !== 'physical') return;
            l.qty = Math.min(MAX_QTY, Math.max(1, Math.trunc(qty) || 1));
            persist();
        },

        /** @param {string} id */
        remove(id) {
            cart.lines = cart.lines.filter((l) => l.id !== id);
            persist();
        },

        /** @param {string} id */
        saveForLater(id) {
            const l = cart.lines.find((x) => x.id === id);
            if (!l) return;
            cart.lines = cart.lines.filter((x) => x.id !== id);
            if (!cart.saved.some((x) => x.id === id)) cart.saved.push(l);
            persist();
        },

        /** @param {string} id */
        moveToCart(id) {
            const l = cart.saved.find((x) => x.id === id);
            if (!l) return;
            cart.saved = cart.saved.filter((x) => x.id !== id);
            if (!cart.lines.some((x) => x.id === id)) cart.lines.push(l);
            persist();
        },

        /** Preview a promo code; the server checks it again. @param {string} code @returns {boolean} */
        applyPromo(code) {
            const c = code.trim().toUpperCase().slice(0, 20);
            if (!Object.hasOwn(PROMOS, c)) return false;
            cart.promo = c;
            return true;
        },
        clearPromo() { cart.promo = null; },

        clear() {
            cart.lines = [];
            cart.promo = null;
            persist();
        },

        /** Preview totals (the server's numbers are the ones charged). */
        get totals() {
            const items = cart.lines.reduce((s, l) => s + unitPrice(l) * l.qty, 0);
            const promo = cart.promo ? PROMOS[cart.promo] : null;
            const discount = promo
                ? cart.lines.filter((l) => findProduct(l.slug)?.merchant === promo.merchant).reduce((s, l) => s + unitPrice(l) * l.qty, 0) * (promo.pct / 100)
                : 0;
            const shippingStores = new Set(cart.lines.filter((l) => findProduct(l.slug)?.format === 'physical').map((l) => findProduct(l.slug)?.merchant));
            const shipping = shippingStores.size * SHIPPING_PER_STORE;
            const tax = Math.round((items - discount) * PROPOSED_TAX_RATE * 100) / 100;
            return { items, discount, shipping, tax, total: Math.round((items - discount + shipping + tax) * 100) / 100 };
        }
    };
}

/** Call once in the root layout. */
export function provideCart() {
    return setContext(KEY, createCart());
}

/** @returns {ReturnType<typeof createCart>} */
export function useCart() {
    return getContext(KEY) ?? createCart();
}
