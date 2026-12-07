import { error } from '@sveltejs/kit';

// Mock data. Replace with a fetch to the Laravel API later; the API must apply
// the work's visibility rules server-side before returning it.

const creator = { name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor' };
const jonah = creator;
const mara = { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', href: '/profile' };
const ana = { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima' };
const velvet = { name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', href: '/organizations/the-velvet-static' };
const northlight = { name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', href: '/organizations/northlight-studio' };

/** @param {{ name: string, initials: string, color: string, href: string }} p */
const person = (p) => ({ ...p, shape: 'rounded-full' });
/** @param {{ name: string, initials: string, color: string, href: string }} o */
const org = (o) => ({ ...o, shape: 'rounded-lg' });

/** @type {Record<string, any>} */
const works = {
    'low-tide': {
        title: 'Low Tide',
        coverColor: 'bg-orange-600',
        tags: ['Single', 'Song'],
        visibility: 'Public',
        released: '14 Nov 2026',
        genres: ['Neo-soul', 'Indie folk'],
        creator,
        listen: {
            spotify: 'https://open.spotify.com/',
            youtube: 'https://www.youtube.com/'
        },
        player: { source: 'Spotify', synced: '2h ago', position: 72, duration: 238 },
        credits: [
            { id: 1, name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', shape: 'rounded-full', href: '/profile/jonah-okafor', roles: 'Composer, Songwriter, Vocalist', status: 'creator' },
            { id: 2, name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', shape: 'rounded-full', href: '/profile', roles: 'Producer, Guitarist, Arranger', status: 'confirmed' },
            { id: 3, name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', shape: 'rounded-lg', href: '/organizations/northlight-studio', roles: 'Mixing engineer (org credit) · Tom Ashby', status: 'confirmed' },
            { id: 4, name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', shape: 'rounded-full', href: '/profile/ana-lima', roles: 'Session musician — violin', status: 'pending' }
        ],
        about: 'Written on a ferry crossing and tracked live in two days at Northlight. The arrangement leaves room for the strings to answer the vocal in the last chorus.',
        details: [
            { label: 'Type', value: 'Single (song)' },
            { label: 'Duration', value: '3:58' },
            { label: 'Key', value: 'D minor' },
            { label: 'Tempo', value: '84 BPM' },
            { label: 'Recorded at', value: 'Northlight Studio', href: '/organizations/northlight-studio' },
            { label: 'Label', value: 'Self-released' },
            { label: 'ISRC', value: '[ISRC]' }
        ],
        portfolio: { owner: creator, featuredBy: 2 },
        externalLinks: [
            { name: 'Spotify', kind: 'Imported', url: 'https://open.spotify.com/' },
            { name: 'YouTube — official video', kind: 'Embedded', url: 'https://www.youtube.com/' },
            { name: 'Bandcamp', kind: 'Link', url: 'https://bandcamp.com/' }
        ]
    },

    'salt-and-glass': {
        title: 'Salt & Glass',
        coverColor: 'bg-orange-900',
        tags: ['EP', '5 tracks'],
        visibility: 'Public',
        released: '3 Oct 2025',
        genres: ['Indie folk', 'Fado fusion'],
        creator: ana,
        listen: {
            spotify: 'https://open.spotify.com/',
            youtube: null
        },
        player: { source: 'Spotify', synced: '1d ago', position: 0, duration: 1176 },
        credits: [
            { id: 1, ...person(ana), roles: 'Songwriter, Vocalist, Violin', status: 'creator' },
            { id: 2, ...person(mara), roles: 'Producer, Arranger', status: 'confirmed' },
            { id: 3, ...org(northlight), roles: 'Recording & mixing (org credit)', status: 'confirmed' }
        ],
        about: 'Five songs written between Lisbon and the coast, arranged around violin and nylon-string guitar and recorded with as few overdubs as possible.',
        details: [
            { label: 'Type', value: 'EP (5 tracks)' },
            { label: 'Duration', value: '19:36' },
            { label: 'Recorded at', value: 'Northlight Studio', href: northlight.href },
            { label: 'Label', value: 'Self-released' },
            { label: 'UPC', value: '[UPC]' }
        ],
        portfolio: { owner: ana, featuredBy: 1 },
        externalLinks: [
            { name: 'Spotify', kind: 'Imported', url: 'https://open.spotify.com/' },
            { name: 'Bandcamp', kind: 'Link', url: 'https://bandcamp.com/' }
        ]
    },

    'harbour-lights': {
        title: 'Harbour Lights',
        coverColor: 'bg-teal-700',
        tags: ['Album', '11 tracks'],
        visibility: 'Public',
        released: '22 Mar 2024',
        genres: ['Neo-soul', 'R&B'],
        creator: velvet,
        listen: {
            spotify: 'https://open.spotify.com/',
            youtube: 'https://www.youtube.com/'
        },
        player: { source: 'Spotify', synced: '5h ago', position: 0, duration: 2652 },
        credits: [
            { id: 1, ...org(velvet), roles: 'Artist (band credit)', status: 'creator' },
            { id: 2, ...person(mara), roles: 'Session guitar', status: 'confirmed' },
            { id: 3, ...person(jonah), roles: 'String arrangements (tracks 4, 9)', status: 'pending' }
        ],
        about: 'The band’s debut album, tracked over two weeks with the horn section live in the room.',
        details: [
            { label: 'Type', value: 'Album (11 tracks)' },
            { label: 'Duration', value: '44:12' },
            { label: 'Label', value: '[Label name]' },
            { label: 'UPC', value: '[UPC]' }
        ],
        portfolio: { owner: velvet, featuredBy: 2 },
        externalLinks: [
            { name: 'Spotify', kind: 'Imported', url: 'https://open.spotify.com/' },
            { name: 'YouTube — album playlist', kind: 'Link', url: 'https://www.youtube.com/' }
        ]
    },

    'live-at-musicbox': {
        title: 'Live at Musicbox',
        coverColor: 'bg-stone-800',
        tags: ['Live', 'Video'],
        visibility: 'Public',
        released: '9 Aug 2024',
        genres: ['Neo-soul', 'Indie soul'],
        creator: velvet,
        listen: {
            spotify: null,
            youtube: 'https://www.youtube.com/'
        },
        player: { source: 'YouTube', synced: '3d ago', position: 0, duration: 3480 },
        credits: [
            { id: 1, ...org(velvet), roles: 'Performer (band credit)', status: 'creator' },
            { id: 2, ...person(mara), roles: 'Guitar, Musical director', status: 'confirmed' }
        ],
        about: 'Full set filmed at a sold-out hometown show, mixed from the multitrack desk recording.',
        details: [
            { label: 'Type', value: 'Live recording (video)' },
            { label: 'Duration', value: '58:00' },
            { label: 'Venue', value: '[Venue name]' },
            { label: 'Label', value: 'Self-released' }
        ],
        portfolio: { owner: velvet, featuredBy: 1 },
        externalLinks: [{ name: 'YouTube — full set', kind: 'Embedded', url: 'https://www.youtube.com/' }]
    }
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Work not found');

    const work = works[params.slug];
    if (!work) error(404, 'Work not found');

    return { work: { slug: params.slug, ...work }, title: work.title };
}
