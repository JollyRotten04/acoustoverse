import { getContext, setContext } from 'svelte';

// The signed-in account's type: a musician (a person), an organization, or a merchant (a store).
// Jam and Practice are for musician accounts only.
//
// Provided through context from the root layout (not a module-level variable), so during server
// rendering each request gets its own copy and nothing crosses between users.
// Preview only: in production the type comes from the server session, and the server must refuse
// Jam and Practice requests from organization accounts. Hiding links here is cosmetic.

const KEY = Symbol('account-type');

/** @typedef {'musician' | 'organization' | 'merchant'} AccountType */

export const ACCOUNT_TYPES = /** @type {const} */ (['musician', 'organization', 'merchant']);

/** @param {unknown} value @returns {value is AccountType} */
export const isAccountType = (value) => ACCOUNT_TYPES.includes(/** @type {any} */ (value));

/** Preview-only cookie that remembers the type between visits (read by +layout.server.js). */
export const ACCOUNT_COOKIE = 'av_account_type';

/** @param {AccountType} [initial] */
export function createAccount(initial = 'musician') {
    const account = $state({
        /** @type {AccountType} */
        type: initial
    });
    return account;
}

/** Call once in the root layout. @param {AccountType} [initial] */
export function provideAccount(initial) {
    return setContext(KEY, createAccount(initial));
}

/**
 * Switch the account type and remember it for the next visit.
 * PREVIEW ONLY: this cookie is set by the browser, so it can't be trusted for anything. In
 * production the type comes from the server session, and every organization-only or
 * musician-only endpoint checks it on the server.
 * @param {ReturnType<typeof createAccount>} account @param {AccountType} type
 */
export function setAccountType(account, type) {
    if (!isAccountType(type)) return;
    account.type = type;
    if (typeof document !== 'undefined') {
        const secure = location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${ACCOUNT_COOKIE}=${type}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    }
}

/** @returns {ReturnType<typeof createAccount>} */
export function useAccount() {
    return getContext(KEY) ?? createAccount();
}
