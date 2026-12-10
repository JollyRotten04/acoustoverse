import { error, redirect } from '@sveltejs/kit';

// Mock data. Replace with a fetch to the Laravel API later. The API decides
// what a visitor may see (profile visibility, contact details) — never filter
// private fields here on the client.

// Stand-in for the signed-in user's slug; must come from the server session.
const CURRENT_USER_SLUG = 'mara-reyes';

const velvet = { id: 'vs', name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', href: '/organizations/the-velvet-static' };
const northlight = { id: 'ns', name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', href: '/organizations/northlight-studio' };
const harbour = { id: 'hr', name: 'Harbour Records', initials: 'HR', color: 'bg-amber-700', href: '/organizations/harbour-records' };

/**
 * Fills in the fields every profile needs so the shared view never breaks.
 * @param {Record<string, any>} p
 */
function makeProfile(p) {
    return {
        about: { bio: '', skills: [], genres: [], instruments: [], ...p.about },
        works: p.works ?? [],
        experience: p.experience ?? [],
        recommendations: p.recommendations ?? [],
        endorsements: p.endorsements ?? [],
        organizations: p.organizations ?? [],
        integrations: p.integrations ?? [],
        videoIntro: p.videoIntro ?? null,
        // Connections the API returns for this viewer, and who this member lets see them.
        // The API must apply the setting and return an empty list when the viewer isn't allowed.
        connectionList: p.connectionList ?? [],
        connectionsAudience: p.connectionsAudience ?? 'connections',
        profile: {
            coverUrl: null,
            avatarUrl: null,
            remote: null,
            languages: '',
            connections: '[n]',
            followers: '[n]',
            roles: [],
            availability: null,
            ...p.profile
        }
    };
}

/** @type {Record<string, ReturnType<typeof makeProfile>>} */
const users = {
    'jonah-okafor': makeProfile({
        profile: {
            slug: 'jonah-okafor', avatarColor: 'bg-blue-700',
            name: 'Jonah Okafor',
            pronouns: 'he/him',
            initials: 'JO',
            bio: 'Composer and songwriter writing string-led songs for film, theatre and my own records.',
            location: 'Porto, Portugal',
            remote: 'Remote worldwide',
            languages: 'English · Portuguese',
            connections: '518',
            followers: '2.4k',
            roles: ['Composer', 'Songwriter', 'Vocalist'],
            availability: 'Open to co-writes'
        },
        about: {
            bio: 'I write around melody first and arrange for small string sections. Most of my releases are tracked live with as few takes as we can get away with.',
            skills: ['Composition', 'String arranging', 'Logic Pro', 'Topline writing'],
            genres: ['Neo-soul', 'Indie folk', 'Chamber pop'],
            instruments: ['Vocals', 'Piano', 'Acoustic guitar']
        },
        works: [
            { id: 1, title: 'Low Tide', type: 'Single', role: 'Composer, Vocals', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles'], href: '/works/low-tide' },
            { id: 2, title: 'Harbour Lights', type: 'Album', role: 'String arrangements', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' }
        ],
        experience: [
            { id: 1, title: 'Composer in residence', org: '[Theatre name]', orgHref: null, initials: 'TH', color: 'bg-stone-700', meta: '2022 – present · Porto' },
            { id: 2, title: 'Signed songwriter', org: 'Harbour Records', orgHref: harbour.href, initials: 'HR', color: 'bg-amber-700', meta: '2020 – present' }
        ],
        recommendations: [
            { id: 1, author: 'Mara Reyes', href: '/profile', initials: 'MR', color: 'bg-orange-700', context: 'Producer · worked together on “Low Tide”', text: 'Jonah arrives with songs that are already finished in his head and still stays open to the room.' }
        ],
        endorsements: [
            { skill: 'Composition', count: 40 },
            { skill: 'Arranging', count: 22 }
        ],
        organizations: [{ ...harbour, role: 'Artist · Label' }],
        integrations: [
            { name: 'Spotify', connected: true },
            { name: 'YouTube', connected: false }
        ]
    }),

    'ana-lima': makeProfile({
        profile: {
            slug: 'ana-lima', avatarColor: 'bg-purple-700',
            name: 'Ana Lima',
            pronouns: 'she/her',
            initials: 'AL',
            bio: 'Violinist and singer-songwriter. Session strings by day, folk songs by night.',
            location: 'Lisbon, Portugal',
            languages: 'Portuguese · English',
            connections: '204',
            followers: '860',
            roles: ['Session musician', 'Songwriter'],
            availability: 'Booking sessions from February'
        },
        about: {
            bio: 'Classically trained, now mostly recording strings for indie and folk records, and releasing my own songs.',
            skills: ['Session strings', 'Sight-reading', 'Arranging'],
            genres: ['Indie folk', 'Fado fusion'],
            instruments: ['Violin', 'Viola', 'Vocals']
        },
        works: [
            { id: 1, title: 'Salt & Glass', type: 'EP', role: 'Songwriter, Violin', year: 2025, color: 'bg-orange-900', cover: null, categories: ['Albums & EPs'], href: '/works/salt-and-glass' },
            { id: 2, title: 'Low Tide', type: 'Single', role: 'Violin', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles'], href: '/works/low-tide' }
        ],
        organizations: [],
        integrations: [{ name: 'Spotify', connected: true }]
    }),

    'rui-santos': makeProfile({
        profile: { slug: 'rui-santos', avatarColor: 'bg-teal-700', name: 'Rui Santos', pronouns: null, initials: 'RS', bio: 'Lead vocalist of The Velvet Static.', location: 'Lisbon, Portugal', roles: ['Vocalist'] },
        about: { bio: 'Singing soul in Portuguese and English since 2015.', instruments: ['Vocals'] },
        experience: [{ id: 1, title: 'Lead vocalist', org: velvet.name, orgHref: velvet.href, initials: velvet.initials, color: velvet.color, meta: '2019 – present · Band member' }],
        organizations: [{ ...velvet, role: 'Member · Band' }]
    }),

    'ines-costa': makeProfile({
        profile: { slug: 'ines-costa', avatarColor: 'bg-blue-700', name: 'Inês Costa', pronouns: null, initials: 'IC', bio: 'Keys player for The Velvet Static.', location: 'Lisbon, Portugal', roles: ['Keys'] },
        about: { bio: 'Rhodes, organ and synths.', instruments: ['Keys', 'Organ', 'Synths'] },
        experience: [{ id: 1, title: 'Keys', org: velvet.name, orgHref: velvet.href, initials: velvet.initials, color: velvet.color, meta: '2020 – present · Band member' }],
        organizations: [{ ...velvet, role: 'Member · Band' }]
    }),

    'bruno-faria': makeProfile({
        profile: { slug: 'bruno-faria', avatarColor: 'bg-amber-700', name: 'Bruno Faria', pronouns: null, initials: 'BF', bio: 'Drummer for The Velvet Static.', location: 'Lisbon, Portugal', roles: ['Drums'] },
        about: { bio: 'Groove-first drummer.', instruments: ['Drums', 'Percussion'] },
        experience: [{ id: 1, title: 'Drums', org: velvet.name, orgHref: velvet.href, initials: velvet.initials, color: velvet.color, meta: '2019 – present · Band member' }],
        organizations: [{ ...velvet, role: 'Member · Band' }, { ...northlight, role: 'Session drummer · Studio' }]
    }),

    'dae-jin-kim': makeProfile({
        profile: { slug: 'dae-jin-kim', avatarColor: 'bg-teal-700', name: 'Dae-jin Kim', pronouns: null, initials: 'DK', bio: 'Mastering engineer for independent soul, jazz and electronic records.', location: 'Seoul, South Korea', remote: 'Remote worldwide', roles: ['Mastering engineer'], availability: 'Booking masters for March' },
        about: { bio: 'Analog-chain mastering with a focus on low end and dynamics.', skills: ['Mastering', 'Stem mastering', 'Vinyl prep'], genres: ['Neo-soul', 'Jazz', 'Electronic'] },
        integrations: [{ name: 'Spotify', connected: true }]
    }),

    'sam-brennan': makeProfile({
        profile: { slug: 'sam-brennan', avatarColor: 'bg-blue-700', name: 'Sam Brennan', pronouns: null, initials: 'SB', bio: 'Booking agent for touring bands across Ireland and the UK.', location: 'Dublin, Ireland', roles: ['Booking agent'] },
        about: { bio: 'Routing tours and club shows for emerging acts.', skills: ['Tour booking', 'Routing', 'Festival submissions'] }
    }),

    'tiago-melo': makeProfile({
        profile: { slug: 'tiago-melo', avatarColor: 'bg-stone-700', name: 'Tiago Melo', pronouns: null, initials: 'TM', bio: 'Bassist. Former member of The Velvet Static.', location: 'Lisbon, Portugal', roles: ['Bassist'] },
        about: { bio: 'Electric and upright bass.', instruments: ['Electric bass', 'Upright bass'] },
        experience: [{ id: 1, title: 'Bass', org: velvet.name, orgHref: velvet.href, initials: velvet.initials, color: velvet.color, meta: '2019 – 2025 · Band member' }]
    }),

    'luisa-ferreira': makeProfile({
        profile: {
            slug: 'luisa-ferreira', avatarColor: 'bg-orange-700',
            name: 'Luísa Ferreira',
            pronouns: null,
            initials: 'LF',
            bio: 'Recording engineer for live-room sessions: strings, folk and small ensembles.',
            location: 'Porto, Portugal',
            languages: 'Portuguese · English · Spanish',
            connections: '148',
            followers: '410',
            roles: ['Recording engineer', 'Mixing engineer'],
            availability: 'Booking a live-room week in March'
        },
        about: {
            bio: 'I record bands playing together in one room and keep overdubs to a minimum. Most of my work is acoustic and string-led.',
            skills: ['Live-room recording', 'Mic placement', 'Pro Tools', 'Mixing'],
            genres: ['Indie folk', 'Chamber pop', 'Jazz'],
            instruments: ['Piano']
        },
        works: [
            { id: 1, title: 'Harbour Lights', type: 'Album', role: 'Recording engineer', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' }
        ],
        experience: [
            { id: 1, title: 'Recording engineer', org: 'Freelance', orgHref: null, initials: 'LF', color: 'bg-orange-700', meta: '2018 – present · Porto' }
        ],
        endorsements: [
            { skill: 'Recording', count: 12 },
            { skill: 'Mixing', count: 7 }
        ],
        connectionsAudience: 'everyone',
        connectionList: [
            { id: 'al', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima', meta: 'Violinist · Lisbon' },
            { id: 'jo', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto' },
            { id: 'dk', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', href: '/profile/dae-jin-kim', meta: 'Mastering engineer · Seoul' },
            { id: 'bf', name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', meta: 'Drums · Lisbon' }
        ],
        integrations: [{ name: 'SoundCloud', connected: true }]
    }),

    'marta-figueira': makeProfile({
        profile: {
            slug: 'marta-figueira', avatarColor: 'bg-pink-700',
            name: 'Marta Figueira',
            pronouns: null,
            initials: 'MF',
            bio: 'Music and live photographer. Gigs, studio sessions and press shots.',
            location: 'Lisbon, Portugal',
            languages: 'Portuguese · English',
            connections: '96',
            followers: '1.1k',
            roles: ['Photographer'],
            availability: 'Open to studio and live shoots'
        },
        about: {
            bio: 'I photograph bands at work, on stage and in the studio, and shoot press and release artwork.',
            skills: ['Live photography', 'Studio photography', 'Press shots', 'Lightroom']
        },
        experience: [
            { id: 1, title: 'House photographer', org: 'Musicbox Lisboa', orgHref: null, initials: 'MB', color: 'bg-stone-900', meta: '2023 – present · Lisbon' }
        ],
        connectionsAudience: 'connections',
        connectionList: [],
        integrations: [{ name: 'Instagram', connected: true }]
    }),

    'carla-dias': makeProfile({
        profile: { slug: 'carla-dias', avatarColor: 'bg-amber-700', name: 'Carla Dias', pronouns: null, initials: 'CD', bio: 'Trumpet player and horn arranger.', location: 'Lisbon, Portugal', roles: ['Trumpet', 'Horn arranger'] },
        about: { bio: 'Horn sections for soul and funk bands.', instruments: ['Trumpet', 'Flugelhorn'] },
        experience: [{ id: 1, title: 'Trumpet', org: velvet.name, orgHref: velvet.href, initials: velvet.initials, color: velvet.color, meta: '2021 – 2024 · Band member' }]
    })
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Profile not found');

    // Your own public URL goes to your editable profile.
    if (params.slug === CURRENT_USER_SLUG) redirect(307, '/profile');

    const user = users[params.slug];
    if (!user) error(404, 'Profile not found');

    return { ...user, title: user.profile.name };
}
