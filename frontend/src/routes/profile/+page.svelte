<script>
    import ProfileView from '../components/UserProfile/ProfileView.svelte';

    // Mock data. Replace with real data (e.g. from +page.server.js) later.
    // isOwner must come from the server session, never from client state.
    const profile = {
        slug: 'mara-reyes',
        name: 'Mara Reyes',
        pronouns: 'she/her',
        initials: 'MR',
        coverUrl: null,
        avatarUrl: null,
        bio: 'Producer and session guitarist making warm, live-feeling records for independent artists.',
        location: 'Lisbon, Portugal',
        remote: 'Remote worldwide',
        languages: 'English · Portuguese · Spanish',
        connections: '342',
        followers: '1.2k',
        roles: ['Producer', 'Session guitarist', 'Songwriter'],
        availability: 'Open to sessions & production work'
    };

    const about = {
        bio: 'I’ve spent the last decade between studio sessions and touring. These days I produce for independent artists across soul, indie and folk — tracking live where I can, and handling arrangement, guitars and production from first demo to final mix handoff.',
        skills: ['Pro Tools', 'Ableton Live', 'Arrangement', 'Fingerstyle', 'Vocal production'],
        genres: ['Neo-soul', 'Indie folk', 'Fado fusion', 'R&B'],
        instruments: ['Electric guitar', 'Acoustic guitar', 'Portuguese guitar', 'Keys']
    };

    const works = [
        { id: 1, title: 'Low Tide', type: 'Single', role: 'Producer, Guitar', year: 2026, color: 'bg-orange-600', cover: null, categories: ['Singles', 'Productions'], href: '/works/low-tide' },
        { id: 2, title: 'Salt & Glass', type: 'EP', role: 'Producer', year: 2025, color: 'bg-orange-900', cover: null, categories: ['Albums & EPs', 'Productions'], href: '/works/salt-and-glass' },
        { id: 3, title: 'Harbour Lights', type: 'Album', role: 'Session guitar', year: 2024, color: 'bg-teal-700', cover: null, categories: ['Albums & EPs'], href: '/works/harbour-lights' },
        { id: 4, title: 'Live at Musicbox', type: 'Live', role: 'Guitar, MD', year: 2024, color: 'bg-stone-800', cover: null, categories: ['Live'], href: '/works/live-at-musicbox' }
    ];

    const experience = [
        { id: 1, title: 'Resident producer', org: 'Northlight Studio', orgHref: '/organizations/northlight-studio', initials: 'NS', color: 'bg-stone-900', meta: '2023 – present · Manchester / Remote', description: 'Produce and arrange for visiting artists; run guitar-led tracking sessions in Live Room B.' },
        { id: 2, title: 'Lead guitarist', org: 'The Velvet Static', orgHref: '/organizations/the-velvet-static', initials: 'VS', color: 'bg-purple-700', meta: '2019 – present · Band member' },
        { id: 3, title: 'BA Music Production', org: '[Institution name]', orgHref: null, initials: 'ED', color: 'bg-blue-700', meta: 'Education · 2012 – 2015' }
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
        { id: 1, name: 'Northlight Studio', role: 'Editor', initials: 'NS', color: 'bg-stone-900', href: '/organizations/northlight-studio' },
        { id: 2, name: 'The Velvet Static', role: 'Owner · Band', initials: 'VS', color: 'bg-purple-700', href: '/organizations/the-velvet-static' }
    ];

    const integrations = [
        { name: 'Spotify', connected: true },
        { name: 'YouTube', connected: true }
    ];

    const strength = { percent: 75, hint: 'Add your rates and one more portfolio work to reach “All-star”.' };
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
    {strength}
    isOwner={true}
/>
