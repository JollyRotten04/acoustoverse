import { getContext, setContext } from 'svelte';

// Notification preferences shared by the Notifications page side panel and Settings → Notifications,
// so a change in one shows in the other.
//
// Provided through Svelte context from the root layout (not a module-level variable): during
// server rendering each request gets its own copy, so one user's preferences can never leak into
// another user's page. In production the values come from, and are saved to, the server for the
// signed-in user; this is UI state only.

const KEY = Symbol('notification-prefs');

/** @typedef {{ id: string, label: string, app: boolean, email: boolean }} NotificationPref */

export function createNotificationPrefs() {
    const prefs = $state({
        /** @type {NotificationPref[]} */
        rows: [
            { id: 'requests', label: 'Connection requests', app: true, email: true },
            { id: 'credits', label: 'Credit confirmations', app: true, email: true },
            { id: 'messages', label: 'New messages', app: true, email: false },
            { id: 'mentions', label: 'Mentions and comments', app: true, email: false },
            { id: 'reactions', label: 'Reactions to your posts', app: false, email: false },
            { id: 'opportunities', label: 'Opportunities that match you', app: true, email: true },
            { id: 'events', label: 'Events from people you follow', app: true, email: false },
            { id: 'orgs', label: 'Organization activity', app: true, email: false }
        ],
        /** @type {'daily' | 'weekly' | 'off'} */
        digest: 'weekly'
    });
    return prefs;
}

/** Call once in the root layout. */
export function provideNotificationPrefs() {
    return setContext(KEY, createNotificationPrefs());
}

/** @returns {ReturnType<typeof createNotificationPrefs>} */
export function useNotificationPrefs() {
    return getContext(KEY) ?? createNotificationPrefs();
}

/** @param {NotificationPref} row */
export function channelsLabel(row) {
    if (row.app && row.email) return 'In-app + email';
    if (row.app) return 'In-app';
    if (row.email) return 'Email';
    return 'Off';
}
