import { error } from '@sveltejs/kit';

// Mock data. Replace with a fetch to the Laravel API later.
// viewerRole is the signed-in user's role in this organization and must come
// from the server; the API must re-check it on every management action.

/**
 * Fills in the fields every organization page needs.
 * @param {Record<string, any>} o
 * @returns {Record<string, any>}
 */
function makeOrg(o) {
    return {
        coverUrl: null,
        avatarUrl: null,
        verified: false,
        formed: null,
        followers: '[n]',
        viewerRole: null,
        genres: [],
        recruiting: null,
        lineup: null,
        discography: [],
        shows: [],
        about: [],
        openings: [],
        affiliations: [],
        ...o
    };
}

const harbour = { name: 'Harbour Records', initials: 'HR', color: 'bg-amber-700', kind: 'Label', href: '/organizations/harbour-records' };
const northlight = { name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', kind: 'Studio', href: '/organizations/northlight-studio' };
const velvet = { name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', kind: 'Band', href: '/organizations/the-velvet-static' };

/** @type {Record<string, Record<string, any>>} */
const orgs = {
    'the-velvet-static': makeOrg({
        name: 'The Velvet Static',
        initials: 'VS',
        avatarColor: 'bg-stone-900',
        coverColor: 'bg-purple-700',
        verified: true,
        tagline: 'Five-piece indie soul band from Lisbon. Warm grooves, loud horns, louder choruses.',
        type: 'Band',
        location: 'Lisbon, Portugal',
        formed: '2019',
        viewerRole: 'Owner',
        genres: ['Indie soul', 'Funk', 'Fado fusion'],
        recruiting: 'Bassist',
        lineup: {
            title: 'Line-up',
            subtitle: 'Current members',
            members: [
                { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', href: '/profile', role: 'Lead guitar', since: 2019 },
                { name: 'Rui Santos', initials: 'RS', color: 'bg-teal-700', href: '/profile/rui-santos', role: 'Vocals', since: 2019 },
                { name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', href: '/profile/ines-costa', role: 'Keys', since: 2020 },
                { name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', role: 'Drums', since: 2019 }
            ],
            openSlots: [{ role: 'Bassist', label: 'Open audition' }],
            past: [
                { name: 'Tiago Melo', role: 'Bass', years: '2019–2025' },
                { name: 'Carla Dias', role: 'Trumpet', years: '2021–2024' }
            ]
        },
        discography: [
            { id: 1, title: 'Salt & Glass', meta: 'EP · 2025 · 5 tracks', note: 'Produced by Mara Reyes', color: 'bg-orange-900', href: '/works/salt-and-glass' },
            { id: 2, title: 'Live at Musicbox', meta: 'Live performance · 2024', note: 'Video', color: 'bg-stone-800', href: '/works/live-at-musicbox' },
            { id: 3, title: 'Sundays in Alfama', meta: 'Single · 2023', note: 'Single', color: 'bg-teal-700', href: null }
        ],
        shows: [
            { id: 1, month: 'Feb', day: '07', title: 'Winter Session — headline show', venue: 'Musicbox, Lisbon · 21:30 WET (UTC+0)', ticketsUrl: 'https://example.com/' }
        ],
        about: [
            { label: 'Type', value: 'Band' },
            { label: 'Members', value: '4 active' },
            { label: 'Based in', value: 'Lisbon, PT' },
            { label: 'Label', value: 'Harbour Records', href: harbour.href },
            { label: 'Booking', value: 'Via message' },
            { label: 'Website', value: '[website]', url: null }
        ],
        openings: [{ id: 1, kind: 'Audition', title: 'Bassist — permanent member', meta: 'Lisbon or remote rehearsals · Closes 15 Jan', href: null }],
        affiliations: [harbour, northlight]
    }),

    'northlight-studio': makeOrg({
        name: 'Northlight Studio',
        initials: 'NS',
        avatarColor: 'bg-stone-900',
        coverColor: 'bg-stone-800',
        verified: true,
        tagline: 'Recording studio with a live room built for bands. Tracking, mixing and production.',
        type: 'Recording studio',
        location: 'Manchester, UK',
        formed: '2016',
        viewerRole: 'Editor',
        genres: ['Live tracking', 'Mixing', 'Production'],
        lineup: {
            title: 'Team',
            subtitle: 'Staff & residents',
            members: [
                { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', href: '/profile', role: 'Resident producer', since: 2023 },
                { name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', role: 'Session drummer', since: 2021 }
            ]
        },
        discography: [
            { id: 1, title: 'Low Tide', meta: 'Single · 2026', note: 'Mixed here', color: 'bg-orange-600', href: '/works/low-tide' },
            { id: 2, title: 'Salt & Glass', meta: 'EP · 2025 · 5 tracks', note: 'Recorded here', color: 'bg-orange-900', href: '/works/salt-and-glass' }
        ],
        about: [
            { label: 'Type', value: 'Studio' },
            { label: 'Based in', value: 'Manchester, UK' },
            { label: 'Rooms', value: 'Live Room B, Control A' },
            { label: 'Booking', value: 'Via message' }
        ],
        affiliations: [velvet]
    }),

    'harbour-records': makeOrg({
        name: 'Harbour Records',
        initials: 'HR',
        avatarColor: 'bg-amber-700',
        coverColor: 'bg-amber-800',
        tagline: 'Independent label for soul, folk and everything in between.',
        type: 'Record label',
        location: 'Lisbon, Portugal',
        formed: '2014',
        genres: ['Soul', 'Folk'],
        lineup: {
            title: 'Roster',
            subtitle: 'Signed artists',
            members: [
                { name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', role: 'Songwriter', since: 2020 }
            ]
        },
        about: [
            { label: 'Type', value: 'Label' },
            { label: 'Based in', value: 'Lisbon, PT' },
            { label: 'Demos', value: 'Via message' }
        ],
        affiliations: [velvet]
    })
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Organization not found');

    const org = orgs[params.slug];
    if (!org) error(404, 'Organization not found');

    /** @type {Record<string, any>} */
    const result = { ...org, slug: params.slug };
    return { org: result, title: result.name };
}
