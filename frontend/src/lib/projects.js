// Sample projects for the Projects list and each project page. Replace with the Laravel API.
// Projects are participants-only: the API must check that the signed-in user takes part
// before sending milestones, files or activity, and must apply each file's access level
// (for example "Owners & leads") on the server, including on the download itself.

/** @param {string} slug */
export const projectHref = (slug) => `/projects/${slug}`;

/** Access levels a file can have, and which viewer roles may see it. */
export const FILE_ACCESS = {
    Participants: ['Owner', 'Lead', 'Contributor', 'Organization'],
    'Owners & leads': ['Owner', 'Lead']
};

export const projects = [
    {
        slug: 'salt-and-glass-deluxe',
        title: 'Salt & Glass — Deluxe Edition',
        status: 'In progress',
        kind: 'Production project',
        visibility: 'Participants only',
        summary: 'Three new tracks and live string versions for the deluxe reissue.',
        owner: { name: 'The Velvet Static', href: '/organizations/the-velvet-static' },
        coverColor: 'bg-orange-900',
        viewerRole: 'Owner',
        updated: '2h ago',
        milestones: [
            { id: 1, title: 'Demos approved', done: true, date: '3 Nov' },
            { id: 2, title: 'Rhythm section tracking', done: true, date: '24 Nov' },
            { id: 3, title: 'Strings & overdubs', done: false, date: '20 Dec', detail: 'Lead: Ana Lima · 2 of 3 tracks delivered' },
            { id: 4, title: 'Mix', done: false, date: '15 Jan' },
            { id: 5, title: 'Master & deliver', done: false, date: '31 Jan' }
        ],
        files: [
            { id: 1, name: 'Tide_Pool_strings_v2.wav', addedBy: 'Ana Lima', updated: 'Today', access: 'Participants' },
            { id: 2, name: 'Deluxe_session_notes.pdf', addedBy: 'Mara Reyes', updated: '2 days ago', access: 'Participants' },
            { id: 3, name: 'Rhythm_stems_all.zip', addedBy: 'Bruno Faria', updated: '24 Nov', access: 'Owners & leads' }
        ],
        activity: [
            { id: 1, who: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', text: 'logged a contribution: violin & viola on “Tide Pool”.', when: '2h' },
            { id: 2, who: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', text: 'moved “Rhythm section tracking” to Done.', when: '24 Nov' }
        ],
        participants: [
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Owner', part: 'Producer', href: '/profile' },
            { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Lead', part: 'Strings', href: '/profile/ana-lima' },
            { name: 'Bruno Faria', initials: 'BF', color: 'bg-amber-800', role: 'Contributor', part: 'Drums', href: '/profile/bruno-faria' },
            { name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-900', role: 'Organization', part: 'Mixing', href: '/organizations/northlight-studio', isOrg: true }
        ],
        pending: [
            { id: 1, name: 'Dae-jin Kim', initials: 'DK', color: 'bg-teal-700', type: 'invited', part: 'Mastering', href: '/profile/dae-jin-kim' },
            { id: 2, name: 'Kofi Mensah', initials: 'KM', color: 'bg-blue-700', type: 'request', part: 'Percussion', href: null }
        ]
    },
    {
        slug: 'harbour-lights-live-session',
        title: 'Harbour Lights — Live Session',
        status: 'Planning',
        kind: 'Live recording',
        visibility: 'Participants only',
        summary: 'A one-day live-in-the-room session of four album tracks, filmed for release.',
        owner: { name: 'Harbour Records', href: '/organizations/harbour-records' },
        coverColor: 'bg-teal-700',
        viewerRole: 'Contributor',
        updated: 'Yesterday',
        milestones: [
            { id: 1, title: 'Book studio and crew', done: true, date: '28 Nov' },
            { id: 2, title: 'Arrangements locked', done: false, date: '10 Jan', detail: 'Lead: Mara Reyes' },
            { id: 3, title: 'Session day', done: false, date: '24 Jan' },
            { id: 4, title: 'Edit and mix', done: false, date: '21 Feb' }
        ],
        files: [
            { id: 1, name: 'Run_sheet_draft.pdf', addedBy: 'Inês Costa', updated: 'Yesterday', access: 'Participants' },
            { id: 2, name: 'Budget_v3.xlsx', addedBy: 'Inês Costa', updated: '30 Nov', access: 'Owners & leads' }
        ],
        activity: [
            { id: 1, who: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', text: 'uploaded “Run_sheet_draft.pdf”.', when: '1d' },
            { id: 2, who: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', text: 'moved “Book studio and crew” to Done.', when: '28 Nov' }
        ],
        participants: [
            { name: 'Inês Costa', initials: 'IC', color: 'bg-blue-700', role: 'Owner', part: 'Producer', href: '/profile/ines-costa' },
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Contributor', part: 'Guitar, arrangements', href: '/profile' },
            { name: 'Rui Santos', initials: 'RS', color: 'bg-stone-700', role: 'Contributor', part: 'Drums', href: '/profile/rui-santos' }
        ],
        pending: []
    },
    {
        slug: 'low-tide-remixes',
        title: 'Low Tide — Remixes',
        status: 'Completed',
        kind: 'Remix project',
        visibility: 'Participants only',
        summary: 'Three remixes of “Low Tide” for the summer playlist push.',
        owner: { name: 'Jonah Okafor', href: '/profile/jonah-okafor' },
        coverColor: 'bg-orange-600',
        viewerRole: 'Lead',
        updated: '3 weeks ago',
        milestones: [
            { id: 1, title: 'Brief and stems sent', done: true, date: '2 Oct' },
            { id: 2, title: 'First passes', done: true, date: '20 Oct' },
            { id: 3, title: 'Final masters', done: true, date: '12 Nov' }
        ],
        files: [{ id: 1, name: 'Low_Tide_remix_masters.zip', addedBy: 'Mara Reyes', updated: '12 Nov', access: 'Participants' }],
        activity: [{ id: 1, who: 'Jonah Okafor', initials: 'JO', color: 'bg-emerald-700', text: 'marked the project as completed.', when: '12 Nov' }],
        participants: [
            { name: 'Jonah Okafor', initials: 'JO', color: 'bg-emerald-700', role: 'Owner', part: 'Artist', href: '/profile/jonah-okafor' },
            { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', role: 'Lead', part: 'Remix producer', href: '/profile' }
        ],
        pending: []
    }
];

/** Fields that are safe to show in a project list. */
export function projectSummary(/** @type {any} */ p) {
    const done = p.milestones.filter((/** @type {any} */ m) => m.done).length;
    const next = p.milestones.find((/** @type {any} */ m) => !m.done);
    return {
        slug: p.slug,
        title: p.title,
        status: p.status,
        kind: p.kind,
        summary: p.summary,
        owner: p.owner,
        coverColor: p.coverColor,
        viewerRole: p.viewerRole,
        updated: p.updated,
        done,
        total: p.milestones.length,
        next: next ? { title: next.title, date: next.date } : null,
        people: p.participants.slice(0, 4).map((/** @type {any} */ x) => ({ name: x.name, initials: x.initials, color: x.color }))
    };
}
