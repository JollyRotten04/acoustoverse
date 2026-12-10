import { error } from '@sveltejs/kit';
import { findMerchant, storeRole } from '#lib/shop.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// The store dashboard (sales, orders, products, payouts, team) is for the store's team only.
// Checked here on the server; in production the role comes from the session and every store
// action is authorized again by role (e.g. only Owners manage payouts and the team).
/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug) || params.slug.length > 80) error(404, 'Store not found');
    const store = findMerchant(params.slug);
    if (!store) error(404, 'Store not found');
    const role = storeRole(params.slug);
    if (!role) error(403, 'Only this store’s team can open its dashboard');
    return { slug: store.slug, role, title: `${store.name} dashboard` };
}
