<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import AddPost from '../components/Dashboard/AddPost.svelte';
    import DashboardProfileContainer from '../components/Dashboard/DashboardProfileContainer.svelte';
    import DashboardQuickLinks from '../components/Dashboard/DashboardQuickLinks.svelte';
    import YourCommunities from '../components/Dashboard/YourCommunities.svelte';
    import { communities, communityHref } from '#lib/communities.js';
    import PeopleYouMayKnow from '../components/Dashboard/PeopleYouMayKnow.svelte';
    import OpportunitiesForYou from '../components/Dashboard/OpportunitiesForYou.svelte';
    import UpcomingEvents from '../components/Dashboard/UpcomingEvents.svelte';
    import PostCard from '../components/Dashboard/PostCard.svelte';

    let { children } = $props();

    // Sample data. Replace with real data (e.g. from +page.server.js) later.
    const data = {
        user: {
            name: 'Mara Reyes',
            initials: 'MR',
            headline: 'Producer · Session guitarist · Songwriter',
            location: 'Lisbon, Portugal'
        },
        stats: [
            { label: 'Profile views (7d)', value: '128' },
            { label: 'Connections', value: '342' }
        ],
        communities: communities
            .filter((c) => c.joined)
            .map((c) => ({ name: c.name, initials: c.initials, color: c.dashboardColor, href: communityHref(c.slug) })),
        posts: [
            {
                id: 1,
                author: { name: 'Northlight Studio', initials: 'NS', color: 'bg-stone-800', badge: 'Organization', verified: true, headline: 'Recording studio · posted by Tom Ashby' },
                time: '2h',
                audience: 'Public',
                community: null,
                tag: 'Announcement',
                title: '',
                body: 'Live Room B is back after a full acoustic retune. We’re opening weekday tracking slots for January — bands and ensembles up to eight players. Booking details on our profile.',
                image: { src: null, alt: 'Live Room B' },
                work: null,
                reactions: 48,
                reacted: false,
                comments: 6,
                commentList: [
                    { id: 1, author: 'Bruno Faria', initials: 'BF', color: 'bg-amber-800', role: 'Session drummer', href: '/profile/bruno-faria', time: '1h', text: 'Booked us in for the second week. The new room sounds huge.' },
                    { id: 2, author: 'Sam Brennan', initials: 'SB', color: 'bg-stone-700', role: 'Mixing engineer', href: '/profile/sam-brennan', time: '40m', text: 'Any plans for evening slots?' }
                ],
                actions: ['react', 'comment', 'share'],
                bookmarkable: true,
                bookmarked: false,
                featuredComment: null
            },
            {
                id: 2,
                author: { name: 'Jonah Okafor', initials: 'JO', color: 'bg-blue-800', badge: 'Connection', headline: 'Composer · Songwriter' },
                time: '5h',
                audience: 'Connections',
                community: null,
                tag: 'Release',
                title: '',
                body: '“Low Tide” is out today. Thank you to everyone who played on this one — every contributor is credited on the work page.',
                image: null,
                work: { title: 'Low Tide', meta: 'Single · 2026 · Jonah Okafor, Mara Reyes +2', links: 'Also on Spotify · YouTube', href: '#' },
                reactions: 112,
                reacted: true,
                comments: 21,
                commentList: [
                    { id: 1, author: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', href: '/profile/ana-lima', time: '4h', text: 'That string arrangement in the bridge — so good to hear it finished.' }
                ],
                actions: ['react', 'comment', 'repost'],
                bookmarkable: false,
                bookmarked: false,
                featuredComment: { author: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', role: 'Session violinist', text: 'That string arrangement in the bridge — so good to hear it finished.' }
            },
            {
                id: 3,
                author: { name: 'Ana Lima', initials: 'AL', color: 'bg-purple-700', headline: 'Session violinist' },
                time: '1d',
                audience: null,
                community: { name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', visibility: 'Private community', href: communityHref('session-players-guild') },
                tag: 'Discussion',
                title: 'How are you quoting remote string sessions in 2027?',
                body: 'Per track, per hour, or per finished stem? Curious how others handle revisions and usage terms.',
                image: null,
                work: null,
                reactions: 34,
                reacted: false,
                comments: 57,
                actions: ['react', 'reply'],
                bookmarkable: false,
                bookmarked: false,
                featuredComment: null
            }
        ]
    };

    // The feed. New posts go to the top straight away; the real API must save the post,
    // check the user may post as the chosen identity, and enforce its audience.
    /** @type {any[]} */
    let posts = $state(data.posts);

    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const MAX_IMAGE = 10 * 1024 * 1024;

    /** @type {Record<string, string>} */
    const audienceLabels = { public: 'Public', connections: 'Connections', followers: 'Followers', 'only-me': 'Only me' };

    /** Pages the user can post as (sample). */
    /** @type {Record<string, any>} */
    const pages = {
        'The Velvet Static': { initials: 'VS', color: 'bg-purple-700', badge: 'Organization', headline: 'Band', href: '/organizations/the-velvet-static' }
    };

    /** @param {{ text: string, postAs: string, audience: string, image: File | null, audio: File | null, link: string, work: string }} post */
    function createPost(post) {
        const asPage = pages[post.postAs];
        const author = asPage
            ? { name: post.postAs, ...asPage, headline: `${asPage.headline} · posted by ${data.user.name}` }
            : { name: data.user.name, initials: data.user.initials, color: 'bg-orange-700', headline: data.user.headline, href: '/profile' };

        // Preview the picked image locally; only real image types under the size limit.
        const image =
            post.image && IMAGE_TYPES.includes(post.image.type) && post.image.size <= MAX_IMAGE
                ? { src: URL.createObjectURL(post.image), alt: `Image shared by ${author.name}` }
                : null;

        const audio = post.audio && post.audio.type.startsWith('audio/') && post.audio.size <= 50 * 1024 * 1024
            ? { src: URL.createObjectURL(post.audio), name: post.audio.name }
            : null;

        posts = [
            {
                id: Date.now(),
                author,
                time: 'Just now',
                audience: audienceLabels[post.audience] ?? 'Public',
                community: null,
                tag: '',
                title: '',
                body: post.text.slice(0, 3000),
                link: post.link,
                image,
                audio,
                work: post.work ? { title: post.work.slice(0, 120), meta: 'Creative work', links: '', href: null } : null,
                reactions: 0,
                reacted: false,
                comments: 0,
                commentList: [],
                actions: ['react', 'comment', 'share'],
                bookmarkable: true,
                bookmarked: false,
                featuredComment: null
            },
            ...posts
        ];
    }
</script>

<div class="box-border flex h-full min-h-0 w-full flex-col overflow-hidden dark:bg-stone-900">

    <div class="shrink-0">
        <Header />
    </div>

    <div class="box-border flex min-h-0 flex-1 gap-8 overflow-hidden p-4 px-16">

        <div class="flex w-64 shrink-0 flex-col gap-4 overflow-hidden [&>*]:shrink-0">

            <DashboardProfileContainer
                user={data.user}
                stats={data.stats}
                communities={data.communities}
            />

            <DashboardQuickLinks/>

            <YourCommunities communities={data.communities} />
        </div>

        <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-4 self-stretch overflow-y-auto [&>*]:shrink-0">

            <AddPost
                user={data.user}
                identities={['Mara Reyes', 'The Velvet Static']}
                onpost={createPost}
            />

            {#each posts as post (post.id)}
                <PostCard {post} viewer={{ name: data.user.name, initials: data.user.initials, color: 'bg-orange-700', role: data.user.headline.split(' · ')[0], href: '/profile' }} />
            {/each}
        </div>

        <div class="flex w-64 shrink-0 flex-col gap-4 overflow-hidden [&>*]:shrink-0">

            <PeopleYouMayKnow/>

            <OpportunitiesForYou/>

            <UpcomingEvents/>
        </div>
    </div>
</div>