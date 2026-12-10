import { getContext, setContext } from 'svelte';

// Privacy and messaging choices shared by the profile's "Profile visibility" card and
// Settings → Privacy & visibility / Messaging, so a change in one shows in the other.
//
// Provided through Svelte context from the root layout (not a module-level variable), so during
// server rendering each request gets its own copy and nothing crosses between users.
// UI state only: the server must store these for the signed-in user and enforce them on every
// request. Never rely on the browser to hide private profile data.

const KEY = Symbol('privacy-prefs');

export function createPrivacyPrefs() {
    const prefs = $state({
        visibility: {
            /** @type {'public' | 'connections' | 'private'} */
            profile: 'public',
            searchable: true,
            /** @type {'everyone' | 'connections' | 'only-me'} */
            contact: 'connections',
            /** @type {'everyone' | 'connections' | 'only-me'} */
            connectionsList: 'connections',
            activeStatus: true,
            openBadge: true
        },
        messaging: {
            /** @type {'everyone' | 'connections' | 'nobody'} */
            who: 'connections',
            /** @type {'filtered' | 'all'} */
            requests: 'filtered',
            readReceipts: true,
            typing: true,
            /** @type {'everyone' | 'connections'} */
            links: 'connections'
        }
    });
    return prefs;
}

/** Call once in the root layout. */
export function providePrivacyPrefs() {
    return setContext(KEY, createPrivacyPrefs());
}

/** @returns {ReturnType<typeof createPrivacyPrefs>} */
export function usePrivacyPrefs() {
    return getContext(KEY) ?? createPrivacyPrefs();
}

/** Short labels for showing a choice outside Settings. */
export const privacyLabels = {
    profile: /** @type {Record<string, string>} */ ({ public: 'Public', connections: 'Connections only', private: 'Private' }),
    audience: /** @type {Record<string, string>} */ ({ everyone: 'Everyone', connections: 'Connections', 'only-me': 'Only me' }),
    messageWho: /** @type {Record<string, string>} */ ({ everyone: 'Everyone', connections: 'Connections', nobody: 'Requests only' }),
    requests: /** @type {Record<string, string>} */ ({ filtered: 'Spam filtered', all: 'Show all' })
};
