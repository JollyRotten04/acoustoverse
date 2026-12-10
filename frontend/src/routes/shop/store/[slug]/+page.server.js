import { error } from '@sveltejs/kit';
import { findMerchant, storeRole } from '#lib/shop.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug) || params.slug.length > 80) error(404, 'Store not found');
    const store = findMerchant(params.slug);
    if (!store) error(404, 'Store not found');
    // Whether to show "manage this store": the signed-in user's role on the store team, decided here.
    return { slug: store.slug, title: store.name, role: storeRole(store.slug) };
}
