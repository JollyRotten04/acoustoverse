import { ACCOUNT_COOKIE } from '#lib/accountType.svelte.js';
import { memberRole, PREVIEW_ORG_SLUG } from '#lib/organizations.js';

// PREVIEW ONLY. The account type is read from a cookie the browser sets, purely to pick which
// dashboard and navigation to render. It is not authentication or authorization: in production
// the type comes from the server session, and organization-only or musician-only actions are
// checked on the server. Anything but a member's "organization" falls back to "musician".
/** @type {import('./$types').LayoutServerLoad} */
export function load({ cookies }) {
    const value = cookies.get(ACCOUNT_COOKIE);
    // The organization view is only for official members of that organization.
    /** @type {import('#lib/accountType.svelte.js').AccountType} */
    const accountType = value === 'organization' && memberRole(PREVIEW_ORG_SLUG) !== null ? 'organization' : 'musician';
    return { accountType };
}
