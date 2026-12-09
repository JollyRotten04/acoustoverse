<script>
    import { goto } from '$app/navigation';
    import { tick } from 'svelte';
    import Header from '../Header.svelte';
    import PhotoHeader from './ProfileHeader.svelte';
    import ProfileAbout from './ProfileAbout.svelte';
    import ProfilePortfolio from './ProfilePortfolio.svelte';
    import ProfileExperience from './ProfileExperience.svelte';
    import ProfileRecommendations from './ProfileRecommendations.svelte';
    import ProfileVisibility from './ProfileVisibility.svelte';
    import ProfileStrength from './ProfileStrength.svelte';
    import ProfileOrganizations from './ProfileOrganizations.svelte';
    import ProfileIntegrations from './ProfileIntegrations.svelte';
    import ProfileVideoIntro from './ProfileVideoIntro.svelte';

    // Shared layout for your own profile (isOwner) and other people's profiles.
    // isOwner only toggles UI; every owner action must be authorized server-side.
    let {
        profile,
        about,
        works = [],
        experience = [],
        recommendations = [],
        endorsements = [],
        organizations = [],
        integrations = [],
        videoIntro = null,
        isOwner = false
    } = $props();

    let visibility = $state('public');
    // Works added in this session (preview until the server saves them). Kept here so they
    // survive switching tabs; newest first.
    /** @type {any[]} */
    let addedWorks = $state([]);
    let allWorks = $derived([...addedWorks, ...works]);
    /** @type {{ id: string, name: string, relationship: string }[]} */
    let pendingRecommendations = $state([]);

    /** True if the About data has any written text or list items in it. */
    /** @param {unknown} value */
    const hasContent = (value) =>
        typeof value === 'string' ? value.trim().length > 0
        : Array.isArray(value) ? value.length > 0
        : value && typeof value === 'object' ? Object.values(value).some(hasContent)
        : false;

    // Profile strength checklist, worked out from what's on the profile (100 points in total).
    // Guidance for the owner only; the server should compute the same score if it's ever stored.
    let strengthChecks = $derived([
        { id: 'about', label: 'Write your About section', action: 'Write your About section', points: 15, earned: hasContent(about) ? 15 : 0, href: '/profile/edit' },
        { id: 'experience', label: 'Add your experience', action: 'Add your experience', points: 15, earned: experience.length ? 15 : 0, href: '/profile/edit#experience' },
        { id: 'works', label: 'Show 3 or more works', action: allWorks.length ? `Add ${3 - Math.min(3, allWorks.length)} more portfolio work${3 - allWorks.length === 1 ? '' : 's'}` : 'Add your first portfolio work', points: 20, earned: Math.round((Math.min(3, allWorks.length) / 3) * 20) },
        { id: 'recommendation', label: 'Get a recommendation', action: 'Ask for a recommendation', points: 15, earned: recommendations.length ? 15 : 0 },
        { id: 'skills', label: 'Be endorsed for 3 skills', action: 'Get endorsed for more skills', points: 10, earned: Math.round((Math.min(3, endorsements.length) / 3) * 10) },
        { id: 'video', label: 'Add a video introduction', action: 'Add a video introduction', points: 10, earned: videoIntro ? 10 : 0 },
        { id: 'integrations', label: 'Connect a music service', action: 'Connect Spotify, YouTube or SoundCloud', points: 10, earned: integrations.some((/** @type {any} */ i) => i.connected) ? 10 : 0, href: '/settings?section=integrations' },
        { id: 'organization', label: 'Join or create an organization', action: 'Join or create an organization', points: 5, earned: organizations.length ? 5 : 0, href: '/organizations' }
    ]);

    async function seeAllWorks() {
        tab = 'Portfolio';
        await tick();
        document.getElementById('portfolio-title')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    let tab = $state('About');
    let connected = $state(false);

    // "View as visitor": shows your own profile the way other people see it.
    // Purely a preview of the UI; it grants and removes no permissions.
    let previewing = $state(false);
    let ownerView = $derived(isOwner && !previewing);

    const visibilityLabel = /** @type {Record<string, string>} */ ({
        public: 'Everyone',
        members: 'Acoustoverse members',
        connections: 'Your connections only'
    });

    // "About" is the overview (every section); the other tabs narrow to one.
    const show = (/** @type {string} */ section) => tab === 'About' || tab === section;
</script>

<div class="flex h-full flex-col">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="flex flex-col gap-4 lg:flex-row lg:gap-8 lg:items-start">

            <!-- Main column -->
            <div class="flex min-w-0 flex-1 flex-col gap-4">
                {#if previewing}
                    <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200" role="status">
                        <span>
                            You’re viewing your profile as a visitor.
                            <span class="text-orange-800/80 dark:text-orange-300/80">Who can see your full profile: {visibilityLabel[visibility] ?? visibility}.</span>
                        </span>
                        <button type="button" onclick={() => (previewing = false)} class="h-8 cursor-pointer rounded-lg bg-orange-600 px-3 text-xs font-semibold text-white hover:bg-orange-700">Exit visitor view</button>
                    </div>
                {/if}

                <PhotoHeader
                    {profile}
                    isOwner={ownerView}
                    {connected}
                    bind:active={tab}
                    onedit={() => goto('/profile/edit')}
                    onconnect={() => (connected = !connected)}
                    onviewasvisitor={() => { previewing = true; tab = 'About'; }}
                    onmessage={() => { if (!previewing) goto(`/messages?to=${encodeURIComponent(profile.slug ?? '')}`); }}
                />

                {#if tab === 'About'}
                    <ProfileAbout {about} isOwner={ownerView} onedit={() => goto('/profile/edit')} />
                {/if}

                {#if show('Portfolio')}
                    <ProfilePortfolio works={allWorks} isOwner={ownerView} preview={tab === 'About'} onseeall={seeAllWorks} onadd={(/** @type {any} */ w) => (addedWorks = [w, ...addedWorks])} />
                {/if}

                {#if show('Experience')}
                    <ProfileExperience {experience} isOwner={ownerView} onadd={() => goto('/profile/edit#experience')} />
                {/if}

                {#if tab === 'Posts'}
                    <section class="w-full rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Posts</h2>
                        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No posts yet.</p>
                    </section>
                {/if}

                {#if show('Endorsements')}
                    <ProfileRecommendations {recommendations} {endorsements} isOwner={ownerView} pending={pendingRecommendations} onrequest={(/** @type {any} */ r) => (pendingRecommendations = [...pendingRecommendations, r])} />
                {/if}
            </div>

            <!-- Sidebar -->
            <aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-80">
                <!-- TODO: wire onupload / onremove to the API -->
                <ProfileVideoIntro video={videoIntro} isOwner={ownerView} name={profile.name} />
                {#if ownerView}
                    <ProfileVisibility bind:visibility />
                    <ProfileStrength checks={strengthChecks} />
                {/if}
                <ProfileOrganizations {organizations} isOwner={ownerView} oncreate={() => goto('/organizations/new')} />
                <ProfileIntegrations {integrations} isOwner={ownerView} />
            </aside>
        </div>
    </div>
</div>
