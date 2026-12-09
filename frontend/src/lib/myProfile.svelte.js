// The signed-in user's own profile (mock). Shared by /profile and /profile/edit so a save
// shows up straight away. Replace with the Laravel API: load it per request and save with
// an authenticated PUT that re-validates every field server-side.
//
// Security note: this is module-level state. On the server, module state is shared by every
// request, so it is only ever changed in the browser (see saveMyProfile). Real user data must
// never live here on the server.

export const myProfile = $state({
    profile: {
        slug: 'mara-reyes',
        name: 'Mara Reyes',
        pronouns: 'she/her',
        initials: 'MR',
        coverUrl: /** @type {string | null} */ (null),
        avatarUrl: /** @type {string | null} */ (null),
        bio: 'Producer and session guitarist making warm, live-feeling records for independent artists.',
        location: 'Lisbon, Portugal',
        remote: 'Remote worldwide',
        languages: 'English · Portuguese · Spanish',
        connections: '342',
        followers: '1.2k',
        roles: ['Producer', 'Session guitarist', 'Songwriter'],
        availability: 'Open to sessions & production work'
    },
    about: {
        bio: 'I’ve spent the last decade between studio sessions and touring. These days I produce for independent artists across soul, indie and folk — tracking live where I can, and handling arrangement, guitars and production from first demo to final mix handoff.',
        skills: ['Pro Tools', 'Ableton Live', 'Arrangement', 'Fingerstyle', 'Vocal production'],
        genres: ['Neo-soul', 'Indie folk', 'Fado fusion', 'R&B'],
        instruments: ['Electric guitar', 'Acoustic guitar', 'Portuguese guitar', 'Keys']
    },
    experience: [
        { id: 1, title: 'Resident producer', org: 'Northlight Studio', orgHref: /** @type {string | null} */ ('/organizations/northlight-studio'), initials: 'NS', color: 'bg-stone-900', meta: '2023 – present · Manchester / Remote', description: 'Produce and arrange for visiting artists; run guitar-led tracking sessions in Live Room B.' },
        { id: 2, title: 'Lead guitarist', org: 'The Velvet Static', orgHref: '/organizations/the-velvet-static', initials: 'VS', color: 'bg-purple-700', meta: '2019 – present · Band member', description: '' },
        { id: 3, title: 'BA Music Production', org: '[Institution name]', orgHref: null, initials: 'ED', color: 'bg-blue-700', meta: 'Education · 2012 – 2015', description: '' }
    ]
});

/**
 * Applies an edited copy of the profile. Browser only (see the note above).
 * @param {{ profile: typeof myProfile.profile, about: typeof myProfile.about, experience: typeof myProfile.experience }} next
 */
export function saveMyProfile(next) {
    if (typeof window === 'undefined') return; // never on the server
    myProfile.profile = next.profile;
    myProfile.about = next.about;
    myProfile.experience = next.experience;
}
