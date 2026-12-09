// Mock data. Replace with a fetch to the Laravel API later. Accepting,
// ignoring, following and connecting must all go through authenticated API
// calls; the list contents here are only what the API chose to return.

/** @type {Record<string, string>} */
const TITLES = {
    invitations: 'Network',
    connections: 'Connections',
    following: 'Following',
    followers: 'Followers',
    organizations: 'Organizations',
    communities: 'Communities',
    projects: 'Projects',
    blocked: 'Blocked accounts',
    suggestions: 'People you may know'
};
const VIEWS = Object.keys(TITLES);

const received = [
    { id: 'dk', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', href: '/profile/dae-jin-kim', meta: 'Mastering engineer · Seoul · 4 mutual connections', message: 'Loved the low end on Salt & Glass — would be great to connect for future masters.' },
    { id: 'al', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima', meta: 'Session violinist · Porto · Worked together on “Low Tide”' },
    { id: 'sb', name: 'Sam Brennan', initials: 'SB', color: 'bg-blue-700', href: '/profile/sam-brennan', meta: 'Booking agent · Dublin · 1 mutual connection' }
];

const sent = [
    { id: 'rs', name: 'Rui Santos', initials: 'RS', color: 'bg-teal-700', href: '/profile/rui-santos', meta: 'Vocalist · Lisbon · Sent 2 days ago' },
    { id: 'ic', name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', href: '/profile/ines-costa', meta: 'Keys · Lisbon · Sent 4 days ago' },
    { id: 'jo', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto · Sent 1 week ago' },
    { id: 'tm', name: 'Tiago Melo', initials: 'TM', color: 'bg-stone-700', href: '/profile/tiago-melo', meta: 'Bassist · Lisbon · Sent 2 weeks ago' },
    { id: 'cd', name: 'Carla Dias', initials: 'CD', color: 'bg-amber-700', href: '/profile/carla-dias', meta: 'Trumpet · Lisbon · Sent 3 weeks ago' }
];

const orgInvitations = [
    { id: 'hr', org: 'Harbour Records', initials: 'HR', color: 'bg-amber-700', href: '/organizations/harbour-records', role: 'Editor', invitedBy: 'Priya Nair', expires: 'expires in 6 days' }
];

const suggestions = [
    { id: 'lf', name: 'Luísa Ferreira', initials: 'LF', color: 'bg-orange-700', href: null, kind: 'person', role: 'Recording engineer', meta: '6 mutual' },
    { id: 'km', name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', href: null, kind: 'person', role: 'Drummer · Session', meta: '3 mutual' },
    { id: 'ev', name: 'Elena Vidal', initials: 'EV', color: 'bg-teal-700', href: null, kind: 'person', role: 'Vocal coach', meta: '2 mutual' },
    { id: 'mb', name: 'Musicbox Lisboa', initials: 'MB', color: 'bg-stone-900', href: null, kind: 'organization', role: 'Venue', meta: 'Organization' },
    { id: 'bf', name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', kind: 'person', role: 'Drums', meta: '5 mutual' },
    { id: 'ns', name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', href: '/organizations/northlight-studio', kind: 'organization', role: 'Recording studio', meta: 'Organization' }
];

const lists = {
    connections: [
        { id: 'jo', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto' },
        { id: 'bf', name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', meta: 'Drums · Lisbon' },
        { id: 'al', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima', meta: 'Violinist · Lisbon' },
        { id: 'dk', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', href: '/profile/dae-jin-kim', meta: 'Mastering engineer · Seoul' },
        { id: 'ic', name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', href: '/profile/ines-costa', meta: 'Producer · Lisbon' },
        { id: 'rs', name: 'Rui Santos', initials: 'RS', color: 'bg-stone-700', href: '/profile/rui-santos', meta: 'Drums · Lisbon' },
        { id: 'sb', name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', href: null, meta: 'Mixing engineer · Manchester' },
        { id: 'cw', name: 'Chloe Wright', initials: 'CW', color: 'bg-orange-700', href: null, meta: 'Singer-songwriter · Bristol' },
        { id: 'tm', name: 'Tomás Moreira', initials: 'TM', color: 'bg-emerald-700', href: null, meta: 'Bassist · Porto' },
        { id: 'ls', name: 'Lena Schulz', initials: 'LS', color: 'bg-amber-800', href: null, meta: 'Studio manager · Berlin' },
        { id: 'ya', name: 'Yara Alves', initials: 'YA', color: 'bg-rose-700', href: null, meta: 'Cellist · Coimbra' },
        { id: 'ok', name: 'Omar Khalil', initials: 'OK', color: 'bg-indigo-700', href: null, meta: 'Sound designer · Remote' }
    ],
    following: [
        { id: 'vs', name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', href: '/organizations/the-velvet-static', meta: 'Band · Lisbon', kind: 'organization' },
        { id: 'jo', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto' }
    ],
    followers: [
        { id: 'al', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima', meta: 'Violinist · Lisbon' },
        { id: 'rs', name: 'Rui Santos', initials: 'RS', color: 'bg-teal-700', href: '/profile/rui-santos', meta: 'Vocalist · Lisbon' },
        { id: 'jo2', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto' },
        { id: 'ev', name: 'Elena Vidal', initials: 'EV', color: 'bg-teal-700', href: null, meta: 'Vocal coach · Madrid' },
        { id: 'km', name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', href: null, meta: 'Drummer · London' },
        { id: 'mf', name: 'Marta Figueira', initials: 'MF', color: 'bg-pink-700', href: null, meta: 'Photographer · Lisbon' },
        { id: 'pd', name: 'Pedro Duarte', initials: 'PD', color: 'bg-stone-800', href: null, meta: 'Booking agent · Lisbon' }
    ],
    organizations: [
        { id: 'ns', name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', href: '/organizations/northlight-studio', meta: 'Editor · Studio', kind: 'organization' },
        { id: 'vs', name: 'The Velvet Static', initials: 'VS', color: 'bg-purple-700', href: '/organizations/the-velvet-static', meta: 'Owner · Band', kind: 'organization' }
    ],
    communities: [
        { id: 'sp', name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', href: '/communities/session-players-guild', meta: 'Community', kind: 'organization' },
        { id: 'mm', name: 'Mix & Master Clinic', initials: 'MM', color: 'bg-blue-700', href: '/communities/mix-and-master-clinic', meta: 'Community', kind: 'organization' }
    ],
    projects: [
        { id: 'ws', name: 'Winter Session 2027', initials: 'WS', color: 'bg-stone-800', href: null, meta: 'Project · The Velvet Static', kind: 'organization' }
    ],
    blocked: []
};

/** @type {import('./$types').PageLoad} */
export function load({ url }) {
    // Only accept known views; anything else falls back to invitations.
    const requested = url.searchParams.get('view') ?? 'invitations';
    const view = VIEWS.includes(requested) ? requested : 'invitations';

    return { view, title: TITLES[view], received, sent, orgInvitations, suggestions, lists };
}
