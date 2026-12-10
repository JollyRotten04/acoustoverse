// Shop (marketplace) sample data: merchants, products and categories.
// Mock data. Replace with the API later. Prices here are for display only: the server sets every
// price, discount, shipping cost and tax, and recalculates the order total before payment.
// Store names are made up on purpose.

/** Line icons for product tiles (24×24, stroke). */
export const SHOP_ICONS = /** @type {const} */ ({
    guitar: 'M14.5 4.5l5 5M17 7l-5.2 5.2M9 11.5a4 4 0 10-1.2 6.9 3 3 0 103.9-3.9A4 4 0 009 11.5zM8.5 15.5h.01',
    wave: 'M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0',
    notes: 'M9 18V6l10-2v12M9 18a2 2 0 11-4 0 2 2 0 014 0zM19 16a2 2 0 11-4 0 2 2 0 014 0z',
    keys: 'M3 6h18v12H3zM7 6v7M11 6v7M15 6v7M19 6v7M5.5 13v5M9 13v5M13 13v5M17 13v5',
    drum: 'M4 8c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8',
    sliders: 'M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 7h4',
    shirt: 'M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 01-8 0z',
    book: 'M4 5a2 2 0 012-2h5v17H6a2 2 0 00-2 2zM20 5a2 2 0 00-2-2h-5v17h5a2 2 0 012 2z',
    pedal: 'M7 3h10v18H7zM12 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM10 15h4',
    violin: 'M15 4l5 5M17.5 6.5L12 12M8.5 12.5a3.5 3.5 0 105 5l-1.5-1.5 1-2-2 1-1.5-1.5z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    ticket: 'M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4zM12 7v2M12 11v2M12 15v2',
    voucher: 'M4 7h16v10H4zM9 7v10M12.5 10.5h4M12.5 13.5h3'
});

/** @typedef {keyof typeof SHOP_ICONS} ShopIcon */
/** @typedef {'physical' | 'digital' | 'service'} ProductFormat */

export const CATEGORIES = ['Instruments', 'Gear & pedals', 'Sheet music & tabs', 'Samples & presets', 'Courses', 'Services', 'Artist merch', 'Tickets'];

/**
 * @typedef {{
 *   slug: string, name: string, initials: string, color: string, kind: string, verified: boolean,
 *   rating: number, reviews: number, sales: string, location: string, replies: string,
 *   tagline: string, banner: string, bannerIcon: ShopIcon, followers: string, founded: string,
 *   onTime: string, topSeller?: boolean, viewerRole: string | null
 * }} Merchant
 */
/** @type {Record<string, Merchant>} */
export const merchants = {
    'pudding-gorilla': {
        slug: 'pudding-gorilla', name: 'Pudding Gorilla Guitars', initials: 'PG', color: 'bg-emerald-700', kind: 'Business', verified: true,
        rating: 4.8, reviews: 126, sales: '3.2k', location: 'Port Ellery', replies: '~2 h',
        tagline: 'Hand-set-up guitars, pedals and parts from a small workshop in Port Ellery. Repairs and setups by appointment.',
        banner: 'bg-linear-to-r from-emerald-900 via-emerald-700 to-emerald-400', bannerIcon: 'guitar',
        followers: '8,412', founded: '2019', onTime: '99%', topSeller: true,
        // The signed-in user's official role on this store's team (from the server).
        viewerRole: 'Owner'
    },
    'llama-pancake': {
        slug: 'llama-pancake', name: 'Llama Pancake Samples', initials: 'LP', color: 'bg-blue-700', kind: 'Business', verified: true,
        rating: 4.9, reviews: 412, sales: '11k', location: 'Online', replies: '~4 h', tagline: 'Cinematic sample packs and presets, recorded in odd places.',
        banner: 'bg-linear-to-r from-blue-900 via-blue-700 to-sky-400', bannerIcon: 'wave', followers: '21,093', founded: '2017', onTime: '100%', viewerRole: null
    },
    'turnip-disco': {
        slug: 'turnip-disco', name: 'Turnip Disco Sheet Music', initials: 'TD', color: 'bg-fuchsia-700', kind: 'Business', verified: true,
        rating: 4.7, reviews: 88, sales: '1.9k', location: 'Online', replies: '~1 d', tagline: 'Songbooks, charts and parts, engraved by humans.',
        banner: 'bg-linear-to-r from-fuchsia-900 via-fuchsia-700 to-pink-400', bannerIcon: 'notes', followers: '3,210', founded: '2021', onTime: '100%', viewerRole: null
    },
    'waffle-thunder': {
        slug: 'waffle-thunder', name: 'Waffle Thunder Drums', initials: 'WT', color: 'bg-orange-700', kind: 'Business', verified: true,
        rating: 4.6, reviews: 54, sales: '870', location: 'Northgate', replies: '~6 h', tagline: 'Snares, shells and hardware for loud people.',
        banner: 'bg-linear-to-r from-orange-900 via-orange-700 to-amber-400', bannerIcon: 'drum', followers: '1,402', founded: '2015', onTime: '97%', viewerRole: null
    },
    'biscuit-moped': {
        slug: 'biscuit-moped', name: 'Biscuit Moped Studio', initials: 'BM', color: 'bg-red-700', kind: 'Service', verified: true,
        rating: 4.9, reviews: 61, sales: '240', location: 'Port Ellery', replies: '~1 h', tagline: 'Mixing and mastering with two revisions and zero attitude.',
        banner: 'bg-linear-to-r from-red-900 via-orange-700 to-amber-400', bannerIcon: 'sliders', followers: '2,077', founded: '2020', onTime: '98%', viewerRole: null
    },
    'noodle-wizard': {
        slug: 'noodle-wizard', name: 'Noodle Wizard Academy', initials: 'NW', color: 'bg-violet-700', kind: 'Organization', verified: true,
        rating: 4.8, reviews: 302, sales: '5.4k', location: 'Online', replies: '~3 h', tagline: 'Video courses for players who keep meaning to practise.',
        banner: 'bg-linear-to-r from-violet-900 via-violet-700 to-indigo-400', bannerIcon: 'book', followers: '12,880', founded: '2018', onTime: '100%', viewerRole: null
    },
    'mango-tuba': {
        slug: 'mango-tuba', name: 'Mango Tuba Strings', initials: 'MT', color: 'bg-amber-700', kind: 'Business', verified: true,
        rating: 4.7, reviews: 39, sales: '610', location: 'Bellhaven', replies: '~5 h', tagline: 'Violins, violas and cellos, set up for students and pros.',
        banner: 'bg-linear-to-r from-amber-900 via-amber-700 to-yellow-400', bannerIcon: 'violin', followers: '980', founded: '2012', onTime: '96%', viewerRole: null
    },
    'jonah-okafor': {
        slug: 'jonah-okafor', name: 'Jonah Okafor', initials: 'JO', color: 'bg-teal-700', kind: 'Artist store', verified: true,
        rating: 4.9, reviews: 140, sales: '870', location: 'Port Ellery', replies: '~1 d', tagline: 'Merch, songbooks and tickets from my shows.',
        banner: 'bg-linear-to-r from-stone-900 via-stone-700 to-teal-600', bannerIcon: 'shirt', followers: '4,511', founded: '2023', onTime: '99%', viewerRole: null
    },
    'lena-park': {
        slug: 'lena-park', name: 'Lena Park', initials: 'LP', color: 'bg-amber-800', kind: 'Individual', verified: false,
        rating: 5.0, reviews: 3, sales: '3', location: 'Port Ellery', replies: '~1 d', tagline: 'Selling a few things I no longer play.',
        banner: 'bg-linear-to-r from-stone-800 to-stone-500', bannerIcon: 'keys', followers: '212', founded: '2026', onTime: '100%', viewerRole: null
    }
};

/**
 * @typedef {{ label: string, delta: number, note?: string }} Option
 * @typedef {{
 *   slug: string, title: string, merchant: string, category: string, format: ProductFormat,
 *   condition: 'New' | 'Used', price: number, was?: number, rating: number, reviews: number | null,
 *   badge?: string, tag: string, gradient: string, icon: ShopIcon, cta?: 'cart' | 'request',
 *   stock?: number, sold?: string, storeSection?: string, xp?: number,
 *   options?: Option[], optionLabel?: string, finishes?: { name: string, swatch: string }[],
 *   addOn?: { label: string, price: number }, description?: string[], tags?: string[],
 *   specs?: [string, string][], delivery?: string
 * }} Product
 */
/** @type {Product[]} */
export const products = [
    {
        slug: 'pg-12-dreadnought', title: 'PG-12 dreadnought acoustic guitar, solid spruce top', merchant: 'pudding-gorilla', category: 'Instruments', format: 'physical', condition: 'New',
        price: 649, rating: 4.8, reviews: 126, badge: 'Bestseller', tag: 'New', gradient: 'from-emerald-700 to-emerald-400', icon: 'guitar', stock: 14, sold: '300+ sold', storeSection: 'Guitars',
        optionLabel: 'Model', options: [{ label: 'Acoustic', delta: 0 }, { label: 'Acoustic-electric', delta: 110 }, { label: 'Left-handed', delta: 40 }],
        finishes: [{ name: 'Natural', swatch: 'bg-linear-to-br from-amber-300 to-amber-500' }, { name: 'Tobacco burst', swatch: 'bg-linear-to-br from-amber-700 to-amber-950' }, { name: 'Midnight', swatch: 'bg-linear-to-br from-stone-700 to-stone-950' }],
        addOn: { label: 'Add a hard case and strap', price: 89 },
        description: [
            'The PG-12 is our workhorse dreadnought: a solid spruce top over laminated mahogany back and sides, with a slim C neck that stays comfortable for long sessions.',
            'Every guitar gets a full setup in our Port Ellery workshop before it ships: fret dress, action at 2.2 mm on the low E, and fresh phosphor-bronze strings.',
            'Pairs with the Low Tide songbook and the Fretboard fundamentals course if you are just starting out.'
        ],
        tags: ['Dreadnought', 'Solid top', 'Setup included', 'Ships in 1–2 days'],
        specs: [['Top', 'Solid Sitka spruce'], ['Back & sides', 'Laminated mahogany'], ['Neck', 'Mahogany, slim C'], ['Scale length', '645 mm'], ['Strings', 'Phosphor bronze 12–53'], ['Weight', '2.1 kg']],
        delivery: 'Free local delivery'
    },
    {
        slug: 'pancake-strings-pack', title: 'Pancake Strings: cinematic sample pack (2.1 GB)', merchant: 'llama-pancake', category: 'Samples & presets', format: 'digital', condition: 'New',
        price: 29, was: 39, rating: 4.9, reviews: 412, badge: '25% off', tag: 'Digital', gradient: 'from-blue-700 to-sky-400', icon: 'wave', sold: '4k+ sold',
        optionLabel: 'Licence', options: [{ label: 'Personal', delta: 0, note: 'Non-commercial' }, { label: 'Commercial', delta: 30, note: 'Releases, sync, client work' }],
        description: ['1,140 string phrases, swells and textures recorded in an empty swimming pool.', 'Delivered as 24-bit WAV with tempo and key in every file name.'],
        tags: ['24-bit WAV', 'Tempo-tagged', 'Instant download'], specs: [['Format', 'WAV, 24-bit / 48 kHz'], ['Size', '2.1 GB'], ['Files', '1,140'], ['Licence', 'Personal or commercial']],
        delivery: 'Instant download'
    },
    {
        slug: 'low-tide-songbook', title: 'Low Tide songbook: tab, chords & sheet music, all parts', merchant: 'turnip-disco', category: 'Sheet music & tabs', format: 'digital', condition: 'New',
        price: 12, rating: 4.7, reviews: 88, tag: 'Digital', gradient: 'from-fuchsia-700 to-pink-400', icon: 'notes', sold: '900+ sold',
        description: ['Every part from Low Tide: lead and rhythm guitar tab, bass, drums, keys, violin and vocal lead sheet.'], tags: ['PDF', 'All parts', 'Opens in Jam'], delivery: 'Instant download'
    },
    {
        slug: 'used-stage-piano', title: 'Used 61-key stage piano with gig bag and pedal', merchant: 'lena-park', category: 'Instruments', format: 'physical', condition: 'Used',
        price: 380, rating: 5.0, reviews: 3, badge: 'Local pickup', tag: 'Used · Very good', gradient: 'from-stone-600 to-stone-400', icon: 'keys', stock: 1,
        description: ['Light use at home, never gigged. Comes with a padded bag and a sustain pedal.'], tags: ['Used', 'Local pickup', 'Port Ellery'], delivery: 'Local pickup or courier'
    },
    {
        slug: 'maple-snare', title: '14" maple snare drum, 6.5" depth, die-cast hoops', merchant: 'waffle-thunder', category: 'Instruments', format: 'physical', condition: 'New',
        price: 239, rating: 4.6, reviews: 54, tag: 'New', gradient: 'from-orange-700 to-amber-400', icon: 'drum', stock: 6, delivery: 'Ships in 2–3 days'
    },
    {
        slug: 'mixing-mastering', title: 'Mixing & mastering, up to 3 songs, 2 revisions', merchant: 'biscuit-moped', category: 'Services', format: 'service', condition: 'New',
        price: 180, rating: 4.9, reviews: 61, badge: 'Fast reply', tag: 'Service', gradient: 'from-red-700 to-amber-400', icon: 'sliders', cta: 'request',
        optionLabel: 'Package', options: [{ label: '1 song', delta: -100, note: '1 revision' }, { label: 'Up to 3 songs', delta: 0, note: '2 revisions' }, { label: 'EP (up to 6)', delta: 160, note: '3 revisions' }],
        description: ['Send stems, get back a mix and a loud-but-not-crushed master. Turnaround is usually 5–7 days.'], tags: ['Stems in', 'WAV + MP3 out', '2 revisions'], delivery: 'Delivered in 5–7 days'
    },
    {
        slug: 'harbour-lights-tee', title: 'Harbour Lights tour tee, organic cotton', merchant: 'jonah-okafor', category: 'Artist merch', format: 'physical', condition: 'New',
        price: 28, rating: 4.9, reviews: 140, badge: 'Artist merch', tag: 'New', gradient: 'from-stone-900 to-stone-600', icon: 'shirt', stock: 40,
        optionLabel: 'Size', options: [{ label: 'S', delta: 0 }, { label: 'M', delta: 0 }, { label: 'L', delta: 0 }, { label: 'XL', delta: 0 }], delivery: 'Ships in 3–5 days'
    },
    {
        slug: 'fretboard-fundamentals', title: 'Fretboard fundamentals: 6-week video course', merchant: 'noodle-wizard', category: 'Courses', format: 'digital', condition: 'New',
        price: 49, rating: 4.8, reviews: 302, badge: '+500 XP', tag: 'Digital', gradient: 'from-violet-700 to-indigo-400', icon: 'book', xp: 500, delivery: 'Instant access'
    },
    {
        slug: 'soupstorm-overdrive', title: 'Soupstorm analog-style overdrive pedal', merchant: 'pudding-gorilla', category: 'Gear & pedals', format: 'physical', condition: 'New',
        price: 129, was: 149, rating: 4.7, reviews: 77, badge: 'Sale', tag: 'New', gradient: 'from-cyan-800 to-cyan-500', icon: 'pedal', stock: 3, storeSection: 'Pedals', delivery: 'Free local delivery'
    },
    {
        slug: 'violin-outfit', title: '4/4 violin outfit with bow, case and pro setup', merchant: 'mango-tuba', category: 'Instruments', format: 'physical', condition: 'New',
        price: 420, rating: 4.7, reviews: 39, tag: 'New', gradient: 'from-amber-800 to-amber-500', icon: 'violin', stock: 4, delivery: 'Ships in 2–4 days'
    },
    {
        slug: 'lofi-keys-presets', title: 'Lo-fi keys preset bank, 120 patches', merchant: 'llama-pancake', category: 'Samples & presets', format: 'digital', condition: 'New',
        price: 19, rating: 4.8, reviews: 196, tag: 'Digital', gradient: 'from-sky-700 to-cyan-400', icon: 'grid', delivery: 'Instant download'
    },
    {
        slug: 'harbour-lights-live-tickets', title: 'Harbour Lights live at the Pier Hall, 2 tickets', merchant: 'jonah-okafor', category: 'Tickets', format: 'digital', condition: 'New',
        price: 45, rating: 0, reviews: null, badge: 'Sat 19 Dec', tag: 'E-ticket', gradient: 'from-rose-800 to-rose-400', icon: 'ticket', delivery: 'E-tickets by email'
    },
    // Store-only items (shown on the merchant's own page).
    { slug: 'pg-12-tobacco', title: 'PG-12 tobacco burst, holiday limited run', merchant: 'pudding-gorilla', category: 'Instruments', format: 'physical', condition: 'New', price: 699, rating: 5.0, reviews: 9, badge: 'New', tag: 'New', gradient: 'from-amber-950 to-amber-600', icon: 'guitar', stock: 2, storeSection: 'Guitars', delivery: 'Free local delivery' },
    { slug: 'pg-8-parlour', title: 'PG-8 parlour guitar, all-solid', merchant: 'pudding-gorilla', category: 'Instruments', format: 'physical', condition: 'New', price: 899, rating: 4.9, reviews: 21, tag: 'New', gradient: 'from-amber-800 to-amber-400', icon: 'guitar', stock: 0, storeSection: 'Guitars', delivery: 'Free local delivery' },
    { slug: 'phosphor-strings-3pack', title: 'Phosphor bronze strings, 3-pack 12–53', merchant: 'pudding-gorilla', category: 'Gear & pedals', format: 'physical', condition: 'New', price: 24, was: 30, rating: 4.8, reviews: 64, badge: 'Sale', tag: 'New', gradient: 'from-stone-600 to-amber-500', icon: 'guitar', stock: 120, storeSection: 'Strings & parts', delivery: 'Ships in 1–2 days' },
    { slug: 'wobble-moose-reverb', title: 'Wobble Moose reverb pedal', merchant: 'pudding-gorilla', category: 'Gear & pedals', format: 'physical', condition: 'New', price: 159, rating: 4.6, reviews: 18, tag: 'New', gradient: 'from-blue-800 to-sky-400', icon: 'pedal', stock: 1, storeSection: 'Pedals', delivery: 'Free local delivery' },
    { slug: 'used-90s-electric', title: 'Used: 1990s-style electric, refretted', merchant: 'pudding-gorilla', category: 'Instruments', format: 'physical', condition: 'Used', price: 540, rating: 4.7, reviews: 5, badge: 'Used', tag: 'Used · Excellent', gradient: 'from-rose-800 to-pink-400', icon: 'guitar', stock: 1, storeSection: 'Used', delivery: 'Free local delivery' },
    { slug: 'full-setup-voucher', title: 'Full setup voucher', merchant: 'pudding-gorilla', category: 'Services', format: 'service', condition: 'New', price: 45, rating: 4.9, reviews: 33, badge: 'Gift', tag: 'Voucher', gradient: 'from-emerald-800 to-lime-500', icon: 'voucher', storeSection: 'Strings & parts', delivery: 'Emailed voucher' }
];

/** Products listed in the main Shop (the store-only ones appear on their store page). */
export const marketplace = products.slice(0, 12);

/** @param {string} slug */
export const findProduct = (slug) => products.find((p) => p.slug === slug);
/** @param {string} slug */
export const findMerchant = (slug) => merchants[slug];
/** @param {string} slug */
export const productHref = (slug) => `/shop/${slug}`;
/** @param {string} slug */
export const storeHref = (slug) => `/shop/store/${slug}`;

/** The store the preview's merchant view acts as. */
export const PREVIEW_STORE_SLUG = 'pudding-gorilla';
/** The signed-in user's official role on a store's team, or null. @param {string} slug */
export const storeRole = (slug) => merchants[slug]?.viewerRole ?? null;

/** "$1,234" or "$12.50". @param {number} n */
export const money = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
/** Always two decimals, for order totals. @param {number} n */
export const money2 = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Store-wide promo for the prototype. The server validates codes; this only previews the discount.
export const PROMOS = /** @type {Record<string, { merchant: string, pct: number, label: string }>} */ ({
    GORILLA10: { merchant: 'pudding-gorilla', pct: 10, label: '10% off Pudding Gorilla items' }
});

// Proposed values pending Finance and Legal review (see the Open a store flow).
export const PROPOSED_TAX_RATE = 0.08;
export const SHIPPING_PER_STORE = 5;
