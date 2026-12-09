import { error } from '@sveltejs/kit';
import { findLegalDoc } from '#lib/legal.js';

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    const doc = findLegalDoc(params.doc);
    if (!doc) error(404, 'Not found');
    return { doc, title: doc.title };
}
