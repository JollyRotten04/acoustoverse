<script>
    import { goto } from '$app/navigation';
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
        strength = null,
        videoIntro = null,
        isOwner = false
    } = $props();

    let visibility = $state('public');
    let tab = $state('About');
    let connected = $state(false);

    // "About" is the overview (every section); the other tabs narrow to one.
    const show = (/** @type {string} */ section) => tab === 'About' || tab === section;
</script>

<div class="flex h-full flex-col">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-start">

            <!-- Main column -->
            <div class="flex min-w-0 flex-1 flex-col gap-4">
                <PhotoHeader
                    {profile}
                    {isOwner}
                    {connected}
                    bind:active={tab}
                    onedit={() => goto('/profile/edit')}
                    onconnect={() => (connected = !connected)}
                    onmessage={() => goto(`/messages?to=${encodeURIComponent(profile.slug ?? '')}`)}
                />

                {#if tab === 'About'}
                    <ProfileAbout {about} {isOwner} onedit={() => goto('/profile/edit')} />
                {/if}

                {#if show('Portfolio')}
                    <ProfilePortfolio {works} {isOwner} onadd={() => goto('/works/new')} />
                {/if}

                {#if show('Experience')}
                    <ProfileExperience {experience} {isOwner} onadd={() => goto('/profile/experience/new')} />
                {/if}

                {#if tab === 'Posts'}
                    <section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
                        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Posts</h2>
                        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No posts yet.</p>
                    </section>
                {/if}

                {#if show('Endorsements')}
                    <ProfileRecommendations {recommendations} {endorsements} {isOwner} onask={() => goto('/profile/recommendations/request')} />
                {/if}
            </div>

            <!-- Sidebar -->
            <aside class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:w-80">
                <!-- TODO: wire onupload / onremove to the API -->
                <ProfileVideoIntro video={videoIntro} {isOwner} name={profile.name} />
                {#if isOwner}
                    <ProfileVisibility bind:visibility />
                    {#if strength}
                        <ProfileStrength percent={strength.percent} hint={strength.hint} />
                    {/if}
                {/if}
                <ProfileOrganizations {organizations} {isOwner} oncreate={() => goto('/organizations/new')} />
                <ProfileIntegrations {integrations} {isOwner} />
            </aside>
        </div>
    </div>
</div>
