import { orgs, orgHref } from '#lib/organizations.js';

/** @type {import('./$types').PageLoad} */
export function load() {
    // Organizations the signed-in user belongs to, with summary fields only.
    // The API must return only the user's own memberships and roles.
    const mine = Object.entries(orgs)
        .filter(([, o]) => o.viewerRole)
        .map(([slug, o]) => ({
            slug,
            href: orgHref(slug),
            name: o.name,
            initials: o.initials,
            avatarColor: o.avatarColor,
            coverColor: o.coverColor,
            type: o.type,
            location: o.location,
            followers: o.followers,
            verified: o.verified,
            role: o.viewerRole,
            openings: o.openings.length
        }));

    // Pending invitation to join an organization (sample).
    const harbour = orgs['noodle-avalanche'];
    const invitations = harbour && !harbour.viewerRole
        ? [{ id: 1, slug: 'noodle-avalanche', href: orgHref('noodle-avalanche'), name: harbour.name, initials: harbour.initials, avatarColor: harbour.avatarColor, type: harbour.type, role: 'Editor', from: 'Inês Costa', when: 'Yesterday' }]
        : [];

    return { mine, invitations };
}
