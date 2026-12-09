import { getContext, setContext } from 'svelte';

// Unread state shared by the Notifications and Messages pages and the header's dot and badge.
// Provided through context from the root layout (not a module-level variable), so during server
// rendering each request gets its own copy and nothing crosses between users.
// Preview only: in production the unread count and read status come from, and are saved to, the
// server for the signed-in user.

const KEY = Symbol('notification-inbox');

export function createNotificationInbox() {
    const inbox = $state({
        /** Unread notifications (sample data starts with 2). */
        unread: 2,
        /** Ids read in this visit, so they stay read when you come back to the page. */
        read: /** @type {string[]} */ ([]),
        /** Unread conversations, shown on the header's Messages badge (sample data starts with 3). */
        messages: 3,
        /** Conversation ids opened in this visit, so they stay read when you come back. */
        readConversations: /** @type {string[]} */ ([])
    });
    return inbox;
}

/** Call once in the root layout. */
export function provideNotificationInbox() {
    return setContext(KEY, createNotificationInbox());
}

/** @returns {ReturnType<typeof createNotificationInbox>} */
export function useNotificationInbox() {
    return getContext(KEY) ?? createNotificationInbox();
}
