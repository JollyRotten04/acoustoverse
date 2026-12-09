import { error } from '@sveltejs/kit';
import { orgs } from '#lib/organizations.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Organization not found');

    const org = orgs[params.slug];
    if (!org) error(404, 'Organization not found');

    /** @type {Record<string, any>} */
    const result = { ...org, slug: params.slug };
    return { org: result, title: result.name };
}
