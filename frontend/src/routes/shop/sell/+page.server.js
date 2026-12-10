import { fail } from '@sveltejs/kit';
import { CATEGORIES, merchants } from '#lib/shop.js';

// Validates a new store on the server (the browser's checks are only for convenience).
// In production this also: requires a signed-in user, records them as the store's Owner,
// starts identity and bank verification with the payment provider (no ID documents or bank
// numbers are collected by this app), and keeps the store hidden until verification passes.

const HANDLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SELLER_TYPES = new Set(['individual', 'business', 'organization']);
const FORMATS = new Set(['physical', 'digital', 'service']);
const PLANS = new Set(['starter', 'pro']);
const SCHEDULES = new Set(['weekly', 'monthly']);
const RETURNS = new Set(['14', '30', 'none']);

/** @param {FormDataEntryValue | null} v */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** @satisfies {import('./$types').Actions} */
export const actions = {
    launch: async ({ request }) => {
        const form = await request.formData();
        const sellerType = text(form.get('sellerType'));
        const name = text(form.get('name'));
        const handle = text(form.get('handle')).toLowerCase();
        const tagline = text(form.get('tagline'));
        const categories = form.getAll('categories').map(text);
        const formats = form.getAll('formats').map(text);
        const plan = text(form.get('plan'));
        const schedule = text(form.get('schedule'));
        const returns = text(form.get('returns'));
        const terms = form.get('terms') === 'on';

        /** @type {Record<string, string>} */
        const errors = {};
        if (!SELLER_TYPES.has(sellerType)) errors.sellerType = 'Choose a seller type.';
        if (name.length < 2 || name.length > 60) errors.name = 'Use 2 to 60 characters.';
        if (!HANDLE.test(handle) || handle.length < 3 || handle.length > 40) errors.handle = 'Use 3 to 40 lowercase letters, numbers and single hyphens.';
        else if (Object.hasOwn(merchants, handle)) errors.handle = 'That store address is taken.';
        if (tagline.length > 120) errors.tagline = 'Keep it under 120 characters.';
        if (categories.length < 1 || categories.length > 4 || !categories.every((c) => CATEGORIES.includes(c))) errors.categories = 'Pick 1 to 4 categories.';
        if (formats.length < 1 || !formats.every((f) => FORMATS.has(f))) errors.formats = 'Pick what you sell.';
        if (!PLANS.has(plan) || !SCHEDULES.has(schedule)) errors.plan = 'Choose a plan and payout schedule.';
        if (!RETURNS.has(returns)) errors.returns = 'Choose a returns policy.';
        if (!terms) errors.terms = 'Agree to the seller terms to launch.';

        if (Object.keys(errors).length) return fail(400, { errors });
        return { launched: true, handle };
    }
};
