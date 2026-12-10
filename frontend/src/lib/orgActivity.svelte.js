import { getContext, setContext } from 'svelte';

// Organization activity log: who did what while acting as an organization.
//
// PREVIEW ONLY. Entries are kept in per-session app state (provided through context from the
// root layout, never a module-level variable, so nothing crosses between users on the server).
// In production the log is written by the server as each action is performed:
//   - the actor comes from the signed-in session, never from anything the browser sends;
//   - entries are append-only (no edit or delete endpoint), with a server timestamp;
//   - only official members of the organization can read it, checked on the server;
//   - entries record the action and its target, not message contents or private details.

const KEY = Symbol('org-activity');

/** @typedef {'Access' | 'Listings' | 'Applicants' | 'Posts' | 'Events' | 'Team' | 'Settings'} ActivityCategory */
/**
 * @typedef {{
 *   id: number, org: string, actor: string, actorInitials: string, actorColor: string,
 *   action: string, target?: string, category: ActivityCategory, at: number
 * }} ActivityEntry
 */

/** Categories, in display order. */
export const ACTIVITY_CATEGORIES = /** @type {const} */ (['Access', 'Listings', 'Applicants', 'Posts', 'Events', 'Team', 'Settings']);

// Stand-in for the signed-in member (comes from the server session).
const ME = { actor: 'Mara Reyes', actorInitials: 'MR', actorColor: 'bg-orange-700' };

const HOUR = 3600_000;
/** Sample history from the rest of the team. @param {number} now @returns {ActivityEntry[]} */
function seed(now) {
    const rui = { actor: 'Rui Santos', actorInitials: 'RS', actorColor: 'bg-teal-700' };
    const ines = { actor: 'Inês Costa', actorInitials: 'IC', actorColor: 'bg-blue-700' };
    const org = 'pickle-tornado';
    return [
        { id: 1, org, ...rui, action: 'Moved an applicant to Contacted', target: 'Carla Dias · Horn section for album sessions', category: 'Applicants', at: now - 3 * HOUR },
        { id: 2, org, ...ines, action: 'Edited a listing', target: 'Horn section for album sessions', category: 'Listings', at: now - 7 * HOUR },
        { id: 3, org, ...ines, action: 'Posted as the organization', target: 'Live Room B announcement', category: 'Posts', at: now - 26 * HOUR },
        { id: 4, org, ...rui, action: 'Created an event', target: 'Live at Sockpuppet Saloon', category: 'Events', at: now - 50 * HOUR },
        { id: 5, org, ...ME, action: 'Saved a draft listing', target: 'Tour manager, EU spring run', category: 'Listings', at: now - 74 * HOUR },
        { id: 6, org, ...ME, action: 'Changed a team role', target: 'Inês Costa: Member → Editor', category: 'Team', at: now - 120 * HOUR },
        { id: 7, org, ...rui, action: 'Updated the page’s booking details', category: 'Settings', at: now - 170 * HOUR }
    ];
}

export function createOrgActivity() {
    let nextId = 100;
    const log = $state({
        /** @type {ActivityEntry[]} newest first */
        entries: seed(Date.now())
    });
    return {
        get entries() { return log.entries; },
        /**
         * Record an action taken as an organization, signed by the current member.
         * @param {string} org @param {ActivityCategory} category @param {string} action @param {string} [target]
         */
        record(org, category, action, target) {
            log.entries = [{ id: nextId++, org, ...ME, action: action.slice(0, 120), target: target?.slice(0, 160), category, at: Date.now() }, ...log.entries];
        }
    };
}

/** Call once in the root layout. */
export function provideOrgActivity() {
    return setContext(KEY, createOrgActivity());
}

/** @returns {ReturnType<typeof createOrgActivity>} */
export function useOrgActivity() {
    return getContext(KEY) ?? createOrgActivity();
}

/** "Just now", "5 min ago", "3 h ago", "2 d ago". @param {number} at @param {number} [now] */
export function timeAgo(at, now = Date.now()) {
    const s = Math.max(0, Math.round((now - at) / 1000));
    if (s < 60) return 'Just now';
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    return `${Math.round(s / 86400)} d ago`;
}
