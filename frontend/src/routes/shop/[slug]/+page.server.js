import { error } from '@sveltejs/kit';
import { findProduct, findMerchant } from '#lib/shop.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Only known, listed products render; anything else is a 404 (no echo of the requested slug).
/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug) || params.slug.length > 80) error(404, 'Product not found');
    const product = findProduct(params.slug);
    if (!product || !findMerchant(product.merchant)) error(404, 'Product not found');
    return { slug: product.slug, title: product.title };
}
