const ACCOUNT_KEY = 'acoustoverse.account';
const DRAFT_KEY = 'acoustoverse.onboarding-draft';
const PROFILE_KEY = 'acoustoverse.profile';

function read(key, fallback) {
    try {
        if (typeof localStorage === 'undefined') return fallback;
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function write(key, value) {
    try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage unavailable (private mode, quota) - ignore
    }
}

function remove(key) {
    try {
        if (typeof localStorage === 'undefined') return;
        localStorage.removeItem(key);
    } catch {}
}

// ---- Account (set on the sign-in / sign-up page) ----
export function saveAccount(account) {
    write(ACCOUNT_KEY, account);
}

/** Always returns an object, so `loadAccount().email` is safe. */
export function loadAccount() {
    return read(ACCOUNT_KEY, {}) ?? {};
}

export function clearAccount() {
    remove(ACCOUNT_KEY);
}

// ---- Onboarding draft (auto-saved progress) ----
export function saveDraft(draft) {
    write(DRAFT_KEY, draft);
}

/** Returns the draft object, or null if there isn't one. */
export function loadDraft() {
    return read(DRAFT_KEY, null);
}

export function clearDraft() {
    remove(DRAFT_KEY);
}

// ---- Finished profile (read by the dashboard) ----
export function saveProfile(profile) {
    write(PROFILE_KEY, profile);
}

export function loadProfile() {
    return read(PROFILE_KEY, null);
}

// ---- Helpers ----
/** "jane.doe@example.com" -> "Jane Doe" */
export function displayNameFromEmail(email = '') {
    const local = (email || '').split('@')[0] || '';
    return local
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

/** "Jane Doe" -> "JD" */
export function initials(name = '') {
    return (name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w.charAt(0).toUpperCase())
        .join('');
}