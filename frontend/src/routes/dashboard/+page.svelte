<script>
    import '../layout.css';
    import Header from '../components/Header.svelte';
    import AddPost from '../components/Dashboard/AddPost.svelte';
    import DashboardProfileContainer from '../components/Dashboard/DashboardProfileContainer.svelte';
    import DashboardQuickLinks from '../components/Dashboard/DashboardQuickLinks.svelte';
    import YourCommunities from '../components/Dashboard/YourCommunities.svelte';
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
        communities: [
            { name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', href: '/communities/session-players-guild' },
            { name: 'Mix & Master Clinic', initials: 'MX', color: 'bg-blue-800', href: '/communities/mix-and-master-clinic' }
        ],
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
                community: { name: 'Session Players Guild', initials: 'SP', color: 'bg-teal-700', visibility: 'Private community' },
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

    function createPost(post) {
        console.log(post); // replace with your API call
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

            {#each data.posts as post (post.id)}
                <PostCard {post} />
            {/each}
        </div>

        <div class="flex w-64 shrink-0 flex-col gap-4 overflow-hidden [&>*]:shrink-0">

            <PeopleYouMayKnow/>

            <OpportunitiesForYou/>

            <UpcomingEvents/>
        </div>
    </div>
</div>