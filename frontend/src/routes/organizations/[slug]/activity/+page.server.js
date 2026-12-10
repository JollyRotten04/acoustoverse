import { error } from '@sveltejs/kit';
import { orgs, memberRole } from '#lib/organizations.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// The activity log is only for official members of the organization. This check runs on the
// server; in production membership comes from the session and the log itself from the server's
// append-only audit table (see orgActivity.svelte.js).
/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Organization not found');
    const org = /** @type {Record<string, any>} */ (orgs)[params.slug];
    if (!org) error(404, 'Organization not found');
    const role = memberRole(params.slug);
    if (!role) error(403, 'Only members of this organization can see its activity log');
    return {
        org: { slug: params.slug, name: org.name, initials: org.initials, avatarColor: org.avatarColor },
        role,
        title: `${org.name} activity log`
    };
}
