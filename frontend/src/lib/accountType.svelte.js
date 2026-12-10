import { getContext, setContext } from 'svelte';

// The signed-in account's type: a musician (a person) or an organization.
// Jam and Practice are for musician accounts only.
//
// Provided through context from the root layout (not a module-level variable), so during server
// rendering each request gets its own copy and nothing crosses between users.
// Preview only: in production the type comes from the server session, and the server must refuse
// Jam and Practice requests from organization accounts. Hiding links here is cosmetic.

const KEY = Symbol('account-type');

/** @typedef {'musician' | 'organization'} AccountType */

export const ACCOUNT_TYPES = /** @type {const} */ (['musician', 'organization']);

/** @param {unknown} value @returns {value is AccountType} */
export const isAccountType = (value) => ACCOUNT_TYPES.includes(/** @type {any} */ (value));

export function createAccount() {
    const account = $state({
        /** @type {AccountType} */
        type: 'musician'
    });
    return account;
}

/** Call once in the root layout. */
export function provideAccount() {
    return setContext(KEY, createAccount());
}

/** @returns {ReturnType<typeof createAccount>} */
export function useAccount() {
    return getContext(KEY) ?? createAccount();
}
