// Sample communities for the dashboard, the Communities list and each community page.
// Replace with the Laravel API later. Membership and moderator roles must come from the
// server, and the API must not send a private community's discussions, members or events
// to someone who is not a member: hiding them in the UI is not enough.

/** @param {string} slug */
export const communityHref = (slug) => `/communities/${slug}`;

export const communities = [
    {
        slug: 'session-players-guild',
        name: 'Session Players Guild',
        initials: 'SP',
        avatarColor: 'bg-stone-900',
        coverColor: 'bg-teal-700',
        dashboardColor: 'bg-teal-700',
        privacy: 'Private',
        members: 1240,
        reach: 'Global',
        joined: true,
        about: 'A private space for working session musicians to share rates, gear, gigs and lessons learned.',
        created: '2025',
        approval: 'Members approved by moderators',
        rules: ['Be respectful — no harassment.', 'No unsolicited promotion.', 'Rates talk stays factual.', 'Report suspected scams.'],
        moderators: [
            { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima' },
            { name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', href: null }
        ],
        categories: ['Rates & business', 'Gear', 'Gigs'],
        pinned: {
            title: 'Welcome — read the guild rules before posting',
            body: 'No unsolicited self-promotion, keep rate talk respectful, and report anything that looks like a scam.'
        },
        discussions: [
            {
                id: 'sp-1',
                author: { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', href: '/profile/ana-lima' },
                age: '1d',
                ageHours: 24,
                category: 'Rates & business',
                title: 'How are you quoting remote string sessions in 2027?',
                body: 'Per track, per hour, or per finished stem? Curious how others handle revisions and usage terms.',
                votes: 57,
                replies: 57,
                lastReply: '12m ago by Kofi M.'
            },
            {
                id: 'sp-2',
                author: { name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', role: 'Drummer', href: null },
                age: '2d',
                ageHours: 48,
                category: 'Gear',
                title: 'Travel kit for fly-in sessions — what made the cut?',
                image: 'Drummer’s travel case',
                votes: 31,
                replies: 24
            },
            {
                id: 'sp-3',
                author: { name: 'Luísa Ferreira', initials: 'LF', color: 'bg-orange-700', role: 'Recording engineer', href: null },
                age: '3d',
                ageHours: 72,
                category: 'Gigs',
                title: 'Looking for a pedal steel player for a two-day tracking session',
                votes: 18,
                replies: 9,
                opportunitySlug: 'pedal-steel-tracking-session'
            },
            {
                id: 'sp-4',
                author: { name: 'Jonah Okafor', initials: 'JO', color: 'bg-emerald-700', role: 'Composer', href: '/profile/jonah-okafor' },
                age: '5h',
                ageHours: 5,
                category: 'Rates & business',
                title: 'Do you charge extra for stems with printed effects?',
                body: 'A client asked for dry and wet stems on every track. Flat fee or per-version?',
                votes: 6,
                replies: 3,
                lastReply: '1h ago by Ana L.'
            }
        ],
        memberList: [
            { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', badge: 'Moderator', href: '/profile/ana-lima' },
            { name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', role: 'Drummer', badge: 'Moderator', href: null },
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Producer · Session guitarist', badge: 'You', href: '/profile' },
            { name: 'Jonah Okafor', initials: 'JO', color: 'bg-emerald-700', role: 'Composer · Songwriter', href: '/profile/jonah-okafor' },
            { name: 'Luísa Ferreira', initials: 'LF', color: 'bg-orange-700', role: 'Recording engineer', href: null },
            { name: 'Rui Santos', initials: 'RS', color: 'bg-stone-700', role: 'Drummer', href: '/profile/rui-santos' }
        ],
        events: [
            { month: 'Jan', day: '22', title: 'Rates round-table (online)', meta: 'Members only · 19:00 WET', href: null },
            { month: 'Feb', day: '05', title: 'Session etiquette with Ana Lima', meta: 'Online · 18:30 WET', href: null }
        ]
    },
    {
        slug: 'mix-and-master-clinic',
        name: 'Mix & Master Clinic',
        initials: 'MX',
        avatarColor: 'bg-blue-800',
        coverColor: 'bg-blue-800',
        dashboardColor: 'bg-blue-800',
        privacy: 'Public',
        members: 8630,
        reach: 'Global',
        joined: true,
        about: 'Feedback on mixes and masters, plugin and workflow talk, and weekly listening sessions.',
        created: '2024',
        approval: 'Anyone can join',
        rules: ['Give feedback before asking for it.', 'Post a short reference with every mix.', 'No pirated software or links.', 'Be kind about other people’s work.'],
        moderators: [{ name: 'Dae-jin Kim', initials: 'DK', color: 'bg-emerald-700', href: '/profile/dae-jin-kim' }],
        categories: ['Mix feedback', 'Mastering', 'Plugins'],
        pinned: {
            title: 'How to ask for mix feedback',
            body: 'Share a streaming link, your reference track and two things you’re unsure about.'
        },
        discussions: [
            {
                id: 'mx-1',
                author: { name: 'Dae-jin Kim', initials: 'DK', color: 'bg-emerald-700', role: 'Mastering engineer', href: '/profile/dae-jin-kim' },
                age: '6h',
                ageHours: 6,
                category: 'Mastering',
                title: 'Streaming loudness targets — are you still mastering to −14 LUFS?',
                body: 'Share your current approach for albums versus singles.',
                votes: 42,
                replies: 33,
                lastReply: '20m ago by Sam B.'
            },
            {
                id: 'mx-2',
                author: { name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', role: 'Mixing engineer', href: '/profile/sam-brennan' },
                age: '1d',
                ageHours: 26,
                category: 'Mix feedback',
                title: 'Low end on this indie track feels muddy in the car',
                votes: 15,
                replies: 11
            }
        ],
        memberList: [
            { name: 'Dae-jin Kim', initials: 'DK', color: 'bg-emerald-700', role: 'Mastering engineer', badge: 'Moderator', href: '/profile/dae-jin-kim' },
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Producer · Session guitarist', badge: 'You', href: '/profile' },
            { name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', role: 'Mixing engineer', href: '/profile/sam-brennan' }
        ],
        events: [{ month: 'Feb', day: '21', title: 'Mixing Masterclass (online)', meta: 'Open to all · 18:00 UTC', href: null }]
    },
    {
        slug: 'lisbon-producers-collective',
        name: 'Lisbon Producers Collective',
        initials: 'LP',
        avatarColor: 'bg-amber-800',
        coverColor: 'bg-amber-700',
        dashboardColor: 'bg-amber-800',
        privacy: 'Public',
        members: 412,
        reach: 'Lisbon, PT',
        joined: false,
        about: 'Producers and beatmakers in Lisbon swapping sessions, studio time and showcase slots.',
        created: '2026',
        approval: 'Anyone can join',
        rules: ['Local first — keep it about the Lisbon scene.', 'Credit collaborators.', 'No paid promotion.'],
        moderators: [{ name: 'Tiago Melo', initials: 'TM', color: 'bg-teal-700', href: '/profile/tiago-melo' }],
        categories: ['Collabs', 'Studio time', 'Showcases'],
        pinned: null,
        discussions: [
            {
                id: 'lp-1',
                author: { name: 'Tiago Melo', initials: 'TM', color: 'bg-teal-700', role: 'Producer', href: '/profile/tiago-melo' },
                age: '2d',
                ageHours: 50,
                category: 'Showcases',
                title: 'Producers’ Night line-up is out — who’s going?',
                votes: 12,
                replies: 7,
                eventHref: '/events/producers-night'
            }
        ],
        memberList: [{ name: 'Tiago Melo', initials: 'TM', color: 'bg-teal-700', role: 'Producer', badge: 'Moderator', href: '/profile/tiago-melo' }],
        events: [{ month: 'Jan', day: '18', title: 'Producers’ Night Lisbon', meta: 'Sockpuppet Saloon · 20:00', href: '/events/producers-night' }]
    },
    {
        slug: 'film-and-game-composers',
        name: 'Film & Game Composers',
        initials: 'FG',
        avatarColor: 'bg-purple-700',
        coverColor: 'bg-purple-700',
        dashboardColor: 'bg-purple-700',
        privacy: 'Private',
        members: 2310,
        reach: 'Global',
        joined: false,
        about: 'A members-only group for composers working to picture: briefs, temp tracks, contracts and delivery specs.',
        created: '2023',
        approval: 'Members approved by moderators',
        rules: ['Keep client details confidential.', 'No sharing of unreleased cues.', 'Be respectful.'],
        moderators: [{ name: 'Carla Dias', initials: 'CD', color: 'bg-orange-700', href: '/profile/carla-dias' }],
        categories: [],
        pinned: null,
        discussions: [],
        memberList: [],
        events: []
    }
];

/** Public fields only: safe to show to anyone, member or not. */
export function communitySummary(/** @type {any} */ c) {
    const { slug, name, initials, avatarColor, coverColor, dashboardColor, privacy, members, reach, joined, about, created, approval, rules, moderators } = c;
    return { slug, name, initials, avatarColor, coverColor, dashboardColor, privacy, members, reach, joined, about, created, approval, rules, moderators };
}
