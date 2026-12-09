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
        { id: 4, title: 'Live at Musicbox', type: 'Live', role: 'Guitar, MD', year: 2024, color: 'bg-stone-800', cover: null, categories: ['Live'], href: '/works/live-at-musicbox' }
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
