/**
 * Returns the URL only if it is an absolute https:// link, otherwise null.
 * Use for any user- or API-supplied link rendered into an href/src so values
 * like `javascript:` or `data:` can never become clickable.
 * @param {string | null | undefined} value
 * @returns {string | null}
 */
export function safeExternalUrl(value) {
    if (!value) return null;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' ? url.href : null;
    } catch {
        return null;
    }
}
