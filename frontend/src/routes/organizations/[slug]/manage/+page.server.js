import { error } from '@sveltejs/kit';
import { orgs, memberRole, PREVIEW_ORG_SLUG } from '#lib/organizations.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Managing an organization (listings, auditions and applicants, members) is for its official
// members only. Checked here on the server; in production membership and role come from the
// session, and each management action is authorized again by role.
/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Organization not found');
    const org = /** @type {Record<string, any>} */ (orgs)[params.slug];
    if (!org) error(404, 'Organization not found');
    const role = memberRole(params.slug);
    if (!role) error(403, 'Only members of this organization can manage it');
    // The prototype only has sample management data for one organization.
    if (params.slug !== PREVIEW_ORG_SLUG) error(404, 'Management tools for this organization aren’t in the prototype yet');
    return { slug: params.slug, role, title: `Manage ${org.name}` };
}
