import { error } from '@sveltejs/kit';
import { communities, communitySummary } from '#lib/communities.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Community not found');
    const found = communities.find((c) => c.slug === params.slug);
    if (!found) error(404, 'Community not found');

    // Non-members of a private community get the public summary only. The real API
    // must make this decision server-side and never send the private content at all.
    const canSeeContent = found.privacy === 'Public' || found.joined;
    const community = canSeeContent ? found : { ...communitySummary(found), discussions: [], memberList: [], events: [], categories: [], pinned: null };

    return { community, canSeeContent, title: found.name };
}
