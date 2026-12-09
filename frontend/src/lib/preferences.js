// Display and accessibility preferences.
//
// These are device-level display choices (not personal data), kept in localStorage so they
// apply before the page paints. app.html runs a copy of `applyPreferences` inline; keep the
// two in step. Stored values are never trusted: anything outside the allowed lists below
// falls back to the default, and values are only ever written to data-* attributes and
// class names on <html>, never into markup.

export const TEXT_SIZES = /** @type {const} */ (['sm', 'md', 'lg', 'xl']);
export const COLOR_VISION = /** @type {const} */ (['default', 'protanopia', 'deuteranopia', 'tritanopia']);
export const THEMES = /** @type {const} */ (['light', 'dark', 'system']);

/** Boolean switches and the class each one puts on <html>. */
export const FLAGS = /** @type {const} */ ({
    contrast: 'pref-contrast',
    reduceMotion: 'pref-reduce-motion',
    underlineLinks: 'pref-underline-links',
    readableSpacing: 'pref-readable',
    strongFocus: 'pref-strong-focus'
});

/**
 * @typedef {{
 *   textSize: typeof TEXT_SIZES[number],
 *   colorVision: typeof COLOR_VISION[number],
 *   contrast: boolean,
 *   reduceMotion: boolean,
 *   underlineLinks: boolean,
 *   readableSpacing: boolean,
 *   strongFocus: boolean
 * }} Prefs
 */

/** @type {Prefs} */
export const DEFAULT_PREFS = {
    textSize: 'md',
    colorVision: 'default',
    contrast: false,
    reduceMotion: false,
    underlineLinks: false,
    readableSpacing: false,
    strongFocus: false
};

/**
 * Keep only known keys with allowed values.
 * @param {unknown} raw
 * @returns {Prefs}
 */
export function sanitizePrefs(raw) {
    const r = /** @type {Record<string, unknown>} */ (raw && typeof raw === 'object' ? raw : {});
    /** @type {Prefs} */
    const out = { ...DEFAULT_PREFS };
    if (TEXT_SIZES.includes(/** @type {any} */ (r.textSize))) out.textSize = /** @type {any} */ (r.textSize);
    if (COLOR_VISION.includes(/** @type {any} */ (r.colorVision))) out.colorVision = /** @type {any} */ (r.colorVision);
    for (const key of /** @type {(keyof typeof FLAGS)[]} */ (Object.keys(FLAGS))) out[key] = r[key] === true;
    return out;
}

/** @returns {Prefs} */
export function loadPrefs() {
    try {
        return sanitizePrefs(JSON.parse(localStorage.getItem('a11y') ?? 'null'));
    } catch {
        return { ...DEFAULT_PREFS };
    }
}

/** @param {Prefs} prefs */
export function applyPreferences(prefs) {
    const root = document.documentElement;
    root.dataset.textSize = prefs.textSize;
    root.dataset.colorVision = prefs.colorVision;
    for (const [key, cls] of Object.entries(FLAGS)) root.classList.toggle(cls, /** @type {any} */ (prefs)[key]);
}

/** @param {Prefs} prefs */
export function savePrefs(prefs) {
    const clean = sanitizePrefs(prefs);
    applyPreferences(clean);
    try {
        localStorage.setItem('a11y', JSON.stringify(clean));
    } catch {}
}

/** @returns {typeof THEMES[number]} */
export function loadTheme() {
    try {
        const t = localStorage.getItem('theme');
        return THEMES.includes(/** @type {any} */ (t)) ? /** @type {any} */ (t) : 'light';
    } catch {
        return 'light';
    }
}

/** @param {typeof THEMES[number]} theme */
export function applyTheme(theme) {
    const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    return dark;
}

/** @param {typeof THEMES[number]} theme */
export function saveTheme(theme) {
    const t = THEMES.includes(theme) ? theme : 'light';
    try {
        localStorage.setItem('theme', t);
    } catch {}
    return applyTheme(t);
}
