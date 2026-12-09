// Sample opportunities shared by the dashboard card and the Opportunities page.
// Replace with real data (e.g. from +page.server.js) later. The server must decide
// who can see and apply to each listing; nothing here is an access check.

/** Link to one opportunity on the Opportunities page. */
export const opportunityHref = (/** @type {string} */ slug) => `/opportunities?id=${encodeURIComponent(slug)}`;

export const opportunities = [
    {
        id: 1,
        slug: 'bassist-permanent-member',
        initials: 'VS',
        color: 'bg-stone-900',
        types: ['Band recruitment', 'Auditions'],
        tag: 'Band recruitment',
        detailTag: 'Band recruitment · Audition',
        tagClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
        title: 'Bassist — permanent member',
        publisher: 'The Velvet Static',
        publisherHref: '/organizations/the-velvet-static',
        publisherNote: '(verified band) · posted by Mara Reyes',
        place: 'Lisbon / Remote',
        pay: 'Revenue share + paid shows',
        posted: '2d ago',
        facts: [
            { label: 'Location', value: 'Lisbon, PT · remote rehearsals OK' },
            { label: 'Compensation', value: 'Revenue share + per-show fee' },
            { label: 'Commitment', value: '2 rehearsals / week, tours' },
            { label: 'Closes', value: '15 Jan 2027, 23:59 WET' }
        ],
        about: 'We’re a five-piece indie soul band with a full 2027 calendar. We’re looking for a bassist who locks in with a live drummer, sings backing vocals and wants to write with us.',
        requirements: [
            'Electric bass, groove-first playing (upright a bonus)',
            'Backing vocals',
            'Available for weekend shows and two short tours',
            'Based in, or able to travel to, Lisbon'
        ],
        skills: ['Bassist', 'Backing vocals', 'Funk', 'Indie soul'],
        howToApply: 'Send a short note, links to two recordings (any portfolio work or external link), and your availability. Shortlisted applicants are invited to an in-person or video audition.',
        match: 'Your profile matches 3 of 4 requirements',
        applicants: 14
    },
    {
        id: 2,
        slug: 'assistant-recording-engineer',
        initials: 'NS',
        color: 'bg-stone-900',
        types: ['Employment'],
        tag: 'Employment · Part-time',
        tagClass: 'bg-[var(--accent-soft)] text-[var(--accent)]',
        title: 'Assistant recording engineer',
        publisher: 'Northlight Studio',
        publisherHref: '/organizations/northlight-studio',
        publisherNote: '(verified studio)',
        place: 'Manchester, UK',
        pay: '£14–16 / hour',
        posted: '3d ago',
        facts: [
            { label: 'Location', value: 'Manchester, UK · on site' },
            { label: 'Compensation', value: '£14–16 per hour' },
            { label: 'Commitment', value: 'Part-time, 3 days / week' },
            { label: 'Closes', value: '31 Jan 2027' }
        ],
        about: 'Northlight is a two-room studio tracking bands, sessions and podcasts. You’ll set up sessions, patch and mic rooms, run Pro Tools for the lead engineer and keep the live room ready between bookings.',
        requirements: [
            'Working knowledge of Pro Tools and a large-format console',
            'Mic placement for drums, guitars and vocals',
            'Some evening and weekend sessions',
            'Right to work in the UK'
        ],
        skills: ['Recording engineer', 'Pro Tools', 'Mic technique', 'Session setup'],
        howToApply: 'Send your CV and two sessions you tracked (portfolio works or external links), with a line on what you did on each. We’ll invite a shortlist for a paid trial day.',
        match: 'Your profile matches 2 of 4 requirements',
        applicants: 9
    },
    {
        id: 3,
        slug: 'session-guitar-indie-folk-ep',
        initials: 'CW',
        color: 'bg-orange-700',
        types: ['Session work', 'Freelance'],
        tag: 'Session work',
        tagClass: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-200',
        title: 'Session guitar — indie folk EP',
        publisher: 'Chloe Wright',
        publisherNote: '(individual)',
        place: 'Remote',
        pay: 'Fixed fee per track',
        posted: '4d ago',
        facts: [
            { label: 'Location', value: 'Remote · stems delivered online' },
            { label: 'Compensation', value: '€150 per track, 5 tracks' },
            { label: 'Commitment', value: 'About 2 weeks in February' },
            { label: 'Closes', value: '20 Jan 2027' }
        ],
        about: 'I’m finishing a five-song indie folk EP and need acoustic and light electric guitar parts. Demos, charts and click tracks are ready; you record at home and send stems.',
        requirements: [
            'Fingerstyle acoustic and tasteful electric textures',
            'Home recording setup with clean DI and mic’d acoustic',
            'Deliver 24-bit WAV stems at session tempo',
            'One round of revisions per track'
        ],
        skills: ['Session guitarist', 'Acoustic guitar', 'Indie folk', 'Stem delivery'],
        howToApply: 'Message me with two recordings of your acoustic playing and your turnaround time. I’ll send one demo for a short paid test.',
        match: 'Your profile matches 4 of 4 requirements',
        applicants: 6
    },
    {
        id: 4,
        slug: 'support-act-producers-night',
        initials: 'HR',
        color: 'bg-amber-800',
        types: ['Gigs'],
        tag: 'Gig',
        tagClass: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-200',
        title: 'Support act — Producers’ Night',
        publisher: 'Harbour Records',
        publisherHref: '/organizations/harbour-records',
        publisherNote: '(verified label)',
        place: 'Lisbon',
        pay: 'Paid',
        posted: '1w ago',
        facts: [
            { label: 'Location', value: 'Musicbox, Lisbon' },
            { label: 'Compensation', value: '€300 flat fee + drinks' },
            { label: 'Commitment', value: 'One 30-minute set, 18 Jan' },
            { label: 'Closes', value: '10 Jan 2027' }
        ],
        about: 'We’re looking for a solo artist or duo to open Producers’ Night, a showcase of new Lisbon producers. Backline and a house engineer are provided.',
        requirements: [
            'A 30-minute live or hybrid set of original material',
            'Small stage footprint (solo or duo)',
            'Soundcheck at 18:00 on the day',
            'Promote the night on your own channels'
        ],
        skills: ['Live performance', 'Electronic', 'Neo-soul', 'Producer'],
        howToApply: 'Send a link to a live video or recent release and your preferred set length. We confirm the line-up by 12 Jan.',
        match: 'Your profile matches 3 of 4 requirements',
        applicants: 21
    },
    {
        id: 5,
        slug: 'guitar-tutor-evening-classes',
        initials: 'LM',
        color: 'bg-blue-700',
        types: ['Teaching', 'Employment'],
        tag: 'Teaching',
        tagClass: 'bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-200',
        title: 'Guitar tutor — evening classes',
        publisher: 'Lisbon Music Academy',
        publisherNote: '(school)',
        place: 'Lisbon',
        pay: 'Hourly',
        posted: '1w ago',
        facts: [
            { label: 'Location', value: 'Arroios, Lisbon · in person' },
            { label: 'Compensation', value: '€25 per hour' },
            { label: 'Commitment', value: '2 evenings / week, Feb–Jun' },
            { label: 'Closes', value: '25 Jan 2027' }
        ],
        about: 'Teach small-group guitar classes for adult beginners and improvers. The academy provides the curriculum, rooms and instruments; you bring the patience and good humour.',
        requirements: [
            'Strong rhythm and lead guitar, any style',
            'Teaching experience with groups of 4–8',
            'Comfortable teaching in Portuguese or English',
            'Available Tuesday and Thursday evenings'
        ],
        skills: ['Music teacher', 'Guitar', 'Group lessons', 'Music theory'],
        howToApply: 'Send a short intro and, if you have one, a video of you teaching or explaining a technique. Interviews include a 15-minute demo lesson.',
        match: 'Your profile matches 2 of 4 requirements',
        applicants: 4
    },
    {
        id: 6,
        slug: 'pedal-steel-tracking-session',
        initials: 'LF',
        color: 'bg-orange-700',
        types: ['Session work'],
        tag: 'Session work',
        tagClass: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-200',
        title: 'Pedal steel — two-day tracking session',
        publisher: 'Luísa Ferreira',
        publisherNote: '(individual) · shared in Session Players Guild',
        place: 'Porto, PT',
        pay: 'Day rate',
        posted: '3d ago',
        facts: [
            { label: 'Location', value: 'Porto, PT · in studio' },
            { label: 'Compensation', value: '€350 per day + travel' },
            { label: 'Commitment', value: '2 days, early February' },
            { label: 'Closes', value: '18 Jan 2027' }
        ],
        about: 'Tracking an alt-country record with a full band in the room. We need pedal steel on six songs; charts and demos are ready.',
        requirements: [
            'Pedal steel (E9 or universal tuning)',
            'Comfortable reading Nashville number charts',
            'Own instrument and amp',
            'Available both days, 10:00–19:00'
        ],
        skills: ['Pedal steel', 'Session musician', 'Country', 'Live tracking'],
        howToApply: 'Send two recordings of your pedal steel playing and your dates in early February.',
        match: 'Your profile matches 1 of 4 requirements',
        applicants: 3
    }
];

/** Opportunities picked for the current user on the dashboard (sample: the newest three). */
export const recommendedOpportunities = opportunities.slice(0, 3);
