<script>
    import { goto } from '$app/navigation';
    import Header from '../components/Header.svelte';
    import PhotoHeader from '../components/UserProfile/ProfileHeader.svelte';
    import ProfileAbout from '../components/UserProfile/ProfileAbout.svelte';
    import ProfilePortfolio from '../components/UserProfile/ProfilePortfolio.svelte';

    // Mock data. Replace with real data (e.g. from +page.server.js) later.
    const profile = {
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

    let tab = $state('About');
</script>

<div class="flex h-full flex-col">

    <Header />

    <div class="flex flex-1 gap-4 overflow-y-auto p-4 px-16">

        <div class="flex min-w-0 flex-1 flex-col gap-4">
            <PhotoHeader
                {profile}
                isOwner={true}
                bind:active={tab}
                onedit={() => goto('/profile/edit')}
            />

                <ProfileAbout {about} isOwner={true} onedit={() => goto('/profile/edit')} />
            
                <ProfilePortfolio {works} isOwner={true} onadd={() => goto('/works/new')} />

        </div>
    </div>
</div>