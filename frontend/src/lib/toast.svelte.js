import { getContext, setContext } from 'svelte';

// Toasts: short confirmations after a major action (signing in or out, saving, creating, placing
// an order). Shown top right for 5 seconds with a progress bar, then removed.
//
// Why they can't repeat on navigation (the bug to avoid):
//  - A toast is only ever created by calling `toasts.show()` from the handler of the action
//    itself (a click or a form submit). Nothing creates one from a page load, onMount, $effect,
//    the URL, history state or storage, so going back and forth between pages, reloading or
//    restoring a tab can never replay one.
//  - The list lives in memory in the root layout (through context), so it survives client-side
//    navigation (a "Signed out" toast follows you to the sign-in page) but is never saved.
//  - Once a toast is dismissed or expires it's gone for good; its id is never reused.
//  - The same message fired again while it's still showing (a double click, a repeated save)
//    restarts that toast instead of stacking a copy.
//
// Per request through context (not a module-level variable), so nothing crosses between users
// during server rendering. Messages are plain text, rendered as text (never as HTML).

const KEY = Symbol('toasts');
export const TOAST_MS = 5000;
const MAX_VISIBLE = 3;

/** @typedef {'success' | 'info' | 'error'} ToastTone */
/** @typedef {{ id: number, key: string, title: string, body: string, tone: ToastTone, run: number }} Toast */

export function createToasts() {
    let nextId = 1;
    const state = $state({ items: /** @type {Toast[]} */ ([]) });

    return {
        get items() { return state.items; },

        /**
         * Show a toast. Call only from the handler of the action it confirms.
         * @param {{ title: string, body?: string, tone?: ToastTone, key?: string }} t
         */
        show(t) {
            const title = String(t.title ?? '').slice(0, 80);
            const body = String(t.body ?? '').slice(0, 200);
            if (!title) return;
            const key = t.key ?? `${title}|${body}`;
            const existing = state.items.find((x) => x.key === key);
            if (existing) {
                // Same message again: restart it (the component re-runs its timer) instead of stacking.
                existing.run += 1;
                return;
            }
            state.items = [...state.items, { id: nextId++, key, title, body, tone: t.tone ?? 'success', run: 0 }].slice(-MAX_VISIBLE);
        },

        /** @param {number} id */
        dismiss(id) {
            state.items = state.items.filter((x) => x.id !== id);
        }
    };
}

/** Call once in the root layout. */
export function provideToasts() {
    return setContext(KEY, createToasts());
}

/** @returns {ReturnType<typeof createToasts>} */
export function useToasts() {
    return getContext(KEY) ?? createToasts();
}
