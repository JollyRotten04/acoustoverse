import { getContext, setContext } from 'svelte';

// Confirmation dialog for actions worth a second look (saving edits, creating, publishing,
// placing an order, logging out, removing something).
//
//   if (!(await confirm.ask({ title: 'Log out?', confirmLabel: 'Log out' }))) return;
//
// One dialog at a time: asking again while one is open answers the open one "no" first.
// This is a UX safeguard only; the server still authorizes and validates every action.
// Provided through context from the root layout, so nothing is shared between users.

const KEY = Symbol('confirm');

/** @typedef {{ title: string, body?: string, confirmLabel?: string, cancelLabel?: string, tone?: 'default' | 'danger' }} ConfirmOptions */

export function createConfirm() {
    const state = $state({
        /** @type {(Required<ConfirmOptions> & { id: number }) | null} */
        current: null
    });
    /** @type {((ok: boolean) => void) | null} */
    let resolve = null;
    let nextId = 1;

    /** @param {boolean} ok */
    function answer(ok) {
        const r = resolve;
        resolve = null;
        state.current = null;
        r?.(ok);
    }

    return {
        get current() { return state.current; },
        answer,

        /** @param {ConfirmOptions} o @returns {Promise<boolean>} */
        ask(o) {
            if (resolve) answer(false);
            state.current = {
                id: nextId++,
                title: String(o.title).slice(0, 100),
                body: String(o.body ?? '').slice(0, 300),
                confirmLabel: o.confirmLabel ?? 'Confirm',
                cancelLabel: o.cancelLabel ?? 'Cancel',
                tone: o.tone ?? 'default'
            };
            return new Promise((r) => (resolve = r));
        }
    };
}

/** Call once in the root layout. */
export function provideConfirm() {
    return setContext(KEY, createConfirm());
}

/** @returns {ReturnType<typeof createConfirm>} */
export function useConfirm() {
    return getContext(KEY) ?? createConfirm();
}
