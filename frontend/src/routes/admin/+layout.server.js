import { error } from '@sveltejs/kit';

// Server-side gate for the admin console. Hiding links in the UI is not access control:
// this runs on the server for every /admin request, before any admin data is sent.
//
// - Outside local development, only a signed-in user whose server-side session carries the
//   'admin' role gets through. Everyone else gets a plain 404, so the console's existence
//   isn't confirmed to non-admins.
// - In `vite dev` (import.meta.env.DEV) the check is skipped because the prototype has no sign-in yet.
//   Remove that bypass once real sessions exist (hooks.server.js should set locals.user).
// - Each moderation action must ALSO be authorized and audit-logged by its own server
//   endpoint; this gate only protects page loads.

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
    if (import.meta.env.DEV) return {};

    const user = /** @type {{ user?: { roles?: string[] } }} */ (/** @type {unknown} */ (locals)).user;
    if (!user?.roles?.includes('admin')) {
        error(404, 'Not found');
    }
    return {};
}
