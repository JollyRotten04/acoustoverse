import { fail } from '@sveltejs/kit';
import { findProduct, PROMOS, PROPOSED_TAX_RATE, SHIPPING_PER_STORE } from '#lib/shop.js';

// Places an order. Everything the browser sends is treated as a request, not as fact: each line
// is rebuilt from the catalogue (price, options, stock), the promo code is checked here, and the
// total is calculated here. In production this then creates a payment session with the payment
// provider and redirects to it; card details never reach this server. Prototype: no charge.

const MAX_BODY = 8_000;
const MAX_LINES = 50;
const MAX_QTY = 10;
const DELIVERY = new Set(['delivery', 'pickup']);
const PAYMENT = new Set(['card', 'wallet', 'later']);

/** @satisfies {import('./$types').Actions} */
export const actions = {
    place: async ({ request }) => {
        const form = await request.formData();
        const raw = form.get('lines');
        const promoRaw = String(form.get('promo') ?? '').trim().toUpperCase().slice(0, 20);
        const delivery = String(form.get('delivery') ?? '');
        const payment = String(form.get('payment') ?? '');
        const terms = form.get('terms') === 'on';

        if (typeof raw !== 'string' || raw.length > MAX_BODY) return fail(400, { message: 'Your cart could not be read. Refresh and try again.' });
        if (!DELIVERY.has(delivery) || !PAYMENT.has(payment)) return fail(400, { message: 'Choose a delivery and payment option.' });
        if (!terms) return fail(400, { message: 'Agree to the terms of sale to place your order.' });

        /** @type {unknown} */
        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch {
            return fail(400, { message: 'Your cart could not be read. Refresh and try again.' });
        }
        if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > MAX_LINES) return fail(400, { message: 'Your cart is empty or too large.' });

        let items = 0;
        /** @type {Map<string, number>} */
        const byMerchant = new Map();
        const shipFrom = new Set();
        for (const line of parsed) {
            const p = typeof line?.slug === 'string' ? findProduct(line.slug) : undefined;
            if (!p) return fail(400, { message: 'An item in your cart is no longer available.' });
            const option = Number(line.option);
            const finish = Number(line.finish);
            const qty = Number(line.qty);
            if (!Number.isInteger(option) || option < 0 || option >= (p.options?.length ?? 1)) return fail(400, { message: 'An item has an invalid choice.' });
            if (!Number.isInteger(finish) || finish < 0 || finish >= (p.finishes?.length ?? 1)) return fail(400, { message: 'An item has an invalid choice.' });
            const maxQty = p.format === 'physical' ? Math.min(MAX_QTY, p.stock ?? MAX_QTY) : 1;
            if (!Number.isInteger(qty) || qty < 1 || qty > maxQty) return fail(400, { message: `Not enough stock for “${p.title}”.` });
            const unit = p.price + (p.options?.[option]?.delta ?? 0) + (line.addOn === true && p.addOn ? p.addOn.price : 0);
            items += unit * qty;
            byMerchant.set(p.merchant, (byMerchant.get(p.merchant) ?? 0) + unit * qty);
            if (p.format === 'physical') shipFrom.add(p.merchant);
        }

        const promo = Object.hasOwn(PROMOS, promoRaw) ? PROMOS[promoRaw] : null;
        const discount = promo ? (byMerchant.get(promo.merchant) ?? 0) * (promo.pct / 100) : 0;
        const shipping = delivery === 'pickup' ? 0 : shipFrom.size * SHIPPING_PER_STORE;
        const tax = Math.round((items - discount) * PROPOSED_TAX_RATE * 100) / 100;
        const total = Math.round((items - discount + shipping + tax) * 100) / 100;

        // Not a secret or an identifier anyone can use: a reference number for the prototype.
        const orderId = `AV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        return { placed: true, orderId, total, stores: byMerchant.size };
    }
};
