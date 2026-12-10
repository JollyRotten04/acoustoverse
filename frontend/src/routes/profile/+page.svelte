<script>
    import ProfileView from '../components/UserProfile/ProfileView.svelte';
    import { myProfile } from '#lib/myProfile.svelte.js';

    // Mock data. Replace with real data (e.g. from +page.server.js) later.
    // isOwner must come from the server session, never from client state.
    // Profile, about and experience are shared with the edit page.
    const { profile, about, experience } = $derived(myProfile);

    const works = [
        { id: 1, title: 'Low Tide', type: 'Single', role: 'Producer, Guitar', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles', 'Productions'], href: '/works/low-tide' },
        { id: 2, title: 'Salt & Glass', type: 'EP', role: 'Producer', year: 2025, color: 'bg-orange-900', cover: null, categories: ['Albums & EPs', 'Productions'], href: '/works/salt-and-glass' },
        { id: 3, title: 'Harbour Lights', type: 'Album', role: 'Session guitar', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' },
        { id: 4, title: 'Live at Sockpuppet Saloon', type: 'Live', role: 'Guitar, MD', year: 2024, color: 'bg-stone-800', cover: null, categories: ['Live'], href: '/works/live-at-sockpuppet-saloon' }
    ];

    const recommendations = [
        { id: 1, author: 'Jonah Okafor', href: '/profile/jonah-okafor', initials: 'JO', color: 'bg-blue-700', context: 'Composer · worked together on “Low Tide”', text: 'Mara hears the finished record before anyone else does. She kept the session relaxed and the arrangement honest.' }
    ];

    const endorsements = [
        { skill: 'Production', count: 24 },
        { skill: 'Arrangement', count: 17 },
        { skill: 'Guitar', count: 31 }
    ];

    const organizations = [
        { id: 1, name: 'Kazoo Lagoon', role: 'Editor', initials: 'KL', color: 'bg-stone-900', href: '/organizations/kazoo-lagoon' },
        { id: 2, name: 'Pickle Tornado', role: 'Owner · Band', initials: 'PT', color: 'bg-purple-700', href: '/organizations/pickle-tornado' }
    ];

    // Connections shown on the profile's Connections tab (first page; the server pages the rest).
    const connections = [
        { id: 'jo', name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-700', href: '/profile/jonah-okafor', meta: 'Composer · Porto' },
        { id: 'bf', name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-700', href: '/profile/bruno-faria', meta: 'Drums · Lisbon' },
        { id: 'al', name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', href: '/profile/ana-lima', meta: 'Violinist · Lisbon' },
        { id: 'dk', name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', href: '/profile/dae-jin-kim', meta: 'Mastering engineer · Seoul' },
        { id: 'ic', name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', href: '/profile/ines-costa', meta: 'Producer · Lisbon' },
        { id: 'rs', name: 'Rui Santos', initials: 'RS', color: 'bg-stone-700', href: '/profile/rui-santos', meta: 'Drums · Lisbon' },
        { id: 'sb', name: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', href: null, meta: 'Mixing engineer · Manchester' },
        { id: 'cw', name: 'Chloe Wright', initials: 'CW', color: 'bg-orange-700', href: null, meta: 'Singer-songwriter · Bristol' },
        { id: 'tm', name: 'Tomás Moreira', initials: 'TM', color: 'bg-emerald-700', href: null, meta: 'Bassist · Porto' }
    ];

    const integrations = [
        { name: 'Spotify', connected: true },
        { name: 'YouTube', connected: true }
    ];
</script>

<ProfileView
    {profile}
    {about}
    {works}
    {experience}
    {recommendations}
    {endorsements}
    {organizations}
    {integrations}
    {connections}
    isOwner={true}
/>
