// Sample events for the dashboard, the Events list and each event page. Replace with the
// Laravel API. Registration and "interested" must be saved per signed-in user on the server;
// members-only events must not be sent to people outside the hosting community.

/** @param {string} slug */
export const eventHref = (slug) => `/events/${slug}`;

export const eventTypes = ['Showcases', 'Workshops', 'Gigs', 'Meetups'];

export const events = [
    {
        slug: 'producers-night',
        type: 'Showcases',
        tag: 'Showcase · Networking',
        title: 'Producers’ Night Lisbon',
        host: 'Harbour Records',
        hostHref: '/organizations/harbour-records',
        hostInitials: 'HR',
        hostColor: 'bg-amber-800',
        hostKind: 'Independent label',
        month: 'Jan',
        day: '18',
        date: 'Sat 18 Jan 2027 · 20:00–01:00',
        eventTime: 'Event time: Lisbon (WET, UTC+0)',
        yourTime: 'Your time: 21:00 CET (UTC+1)',
        online: false,
        city: 'Lisbon',
        venue: 'Musicbox Lisboa',
        address: 'Rua Nova do Carvalho, Lisbon',
        price: 'Free',
        ticketsUrl: 'https://tickets.example.com/producers-night',
        about: 'An evening of short live sets from Lisbon producers, followed by open networking. Bring headphones and a USB stick — there’s a listening corner for demos.',
        lineup: [
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', slot: '20:30 · Live set' },
            { name: 'Olu Adeyemi', initials: 'OA', color: 'bg-blue-700', slot: '21:15 · DJ set' },
            { name: 'Luísa Ferreira', initials: 'LF', color: 'bg-teal-700', slot: '22:00 · Panel' }
        ],
        update: { when: '2 days ago', text: 'Doors now open at 19:30. Listening corner sign-ups open at the door.' },
        attendees: [
            { initials: 'JO', color: 'bg-blue-700' },
            { initials: 'AL', color: 'bg-purple-700' },
            { initials: 'DK', color: 'bg-teal-700' }
        ],
        going: 86,
        registered: true
    },
    {
        slug: 'winter-session',
        type: 'Gigs',
        tag: 'Gig · Live',
        title: 'Winter Session',
        host: 'The Velvet Static',
        hostHref: '/organizations/the-velvet-static',
        hostInitials: 'VS',
        hostColor: 'bg-stone-900',
        hostKind: 'Band',
        month: 'Feb',
        day: '07',
        date: 'Fri 7 Feb 2027 · 21:00–23:30',
        eventTime: 'Event time: Lisbon (WET, UTC+0)',
        yourTime: 'Your time: 22:00 CET (UTC+1)',
        online: false,
        city: 'Lisbon',
        venue: 'Musicbox Lisboa',
        address: 'Rua Nova do Carvalho, Lisbon',
        price: '€12',
        ticketsUrl: 'https://tickets.example.com/winter-session',
        about: 'The Velvet Static play the new deluxe tracks live for the first time, with a string trio and special guests.',
        lineup: [
            { name: 'The Velvet Static', initials: 'VS', color: 'bg-stone-900', slot: '21:45 · Headline' },
            { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', slot: '21:45 · Strings' }
        ],
        update: null,
        attendees: [
            { initials: 'RS', color: 'bg-stone-700' },
            { initials: 'BF', color: 'bg-amber-800' }
        ],
        going: 142,
        registered: false
    },
    {
        slug: 'mixing-masterclass',
        type: 'Workshops',
        tag: 'Workshop · Online',
        title: 'Mixing Masterclass (online)',
        host: 'Mix & Master Clinic',
        hostHref: '/communities/mix-and-master-clinic',
        hostInitials: 'MX',
        hostColor: 'bg-blue-800',
        hostKind: 'Community',
        month: 'Feb',
        day: '21',
        date: 'Fri 21 Feb 2027 · 18:00–20:00',
        eventTime: 'Event time: UTC',
        yourTime: 'Your time: 19:00 CET (UTC+1)',
        online: true,
        city: 'Online',
        venue: 'Online',
        address: 'Link shared with registered attendees',
        price: 'Free',
        ticketsUrl: null,
        about: 'Dae-jin Kim walks through a full mix from rough to final, with Q&A on low end, vocals and loudness for streaming.',
        lineup: [{ name: 'Dae-jin Kim', initials: 'DK', color: 'bg-emerald-700', slot: '18:00 · Host' }],
        update: { when: '1 week ago', text: 'Send your questions in the community thread before the session.' },
        attendees: [
            { initials: 'SB', color: 'bg-stone-700' },
            { initials: 'MR', color: 'bg-orange-700' }
        ],
        going: 318,
        registered: false
    },
    {
        slug: 'session-players-meetup',
        type: 'Meetups',
        tag: 'Meetup · Networking',
        title: 'Session Players Meetup',
        host: 'Session Players Guild',
        hostHref: '/communities/session-players-guild',
        hostInitials: 'SP',
        hostColor: 'bg-teal-700',
        hostKind: 'Community',
        month: 'Mar',
        day: '04',
        date: 'Wed 4 Mar 2027 · 19:00–22:00',
        eventTime: 'Event time: Porto (WET, UTC+0)',
        yourTime: 'Your time: 20:00 CET (UTC+1)',
        online: false,
        city: 'Porto',
        venue: 'Maus Hábitos',
        address: 'Rua de Passos Manuel, Porto',
        price: 'Free',
        ticketsUrl: null,
        about: 'An informal evening for session musicians and engineers to meet, swap contacts and talk rates and gear.',
        lineup: [],
        update: null,
        attendees: [{ initials: 'KM', color: 'bg-blue-700' }],
        going: 37,
        registered: false
    }
];
