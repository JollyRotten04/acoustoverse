import { communities, communitySummary } from '#lib/communities.js';

/** @type {import('./$types').PageLoad} */
export function load() {
    // Only public summary fields leave this loader.
    const all = communities.map(communitySummary);
    return {
        joined: all.filter((c) => c.joined),
        suggested: all.filter((c) => !c.joined)
    };
}
