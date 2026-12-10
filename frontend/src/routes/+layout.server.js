import { ACCOUNT_COOKIE } from '#lib/accountType.svelte.js';
import { memberRole, PREVIEW_ORG_SLUG } from '#lib/organizations.js';
import { storeRole, PREVIEW_STORE_SLUG } from '#lib/shop.js';

// PREVIEW ONLY, not authentication. The cookie just remembers which view the prototype shows.
// In production the account type and the user's roles come from the server session, and every
// organization or store action is authorized on the server.
// A view is honoured only if the user is an official member of that organization or store team;
// anything else falls back to the musician view.
/** @type {import('./$types').LayoutServerLoad} */
export function load({ cookies }) {
    const value = cookies.get(ACCOUNT_COOKIE);
    /** @type {import('#lib/accountType.svelte.js').AccountType} */
    let accountType = 'musician';
    if (value === 'organization' && memberRole(PREVIEW_ORG_SLUG) !== null) accountType = 'organization';
    else if (value === 'merchant' && storeRole(PREVIEW_STORE_SLUG) !== null) accountType = 'merchant';
    return { accountType };
}
