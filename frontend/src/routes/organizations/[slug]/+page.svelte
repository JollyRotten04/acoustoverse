<script>
    import { goto } from '$app/navigation';
    import Header from '../../components/Header.svelte';
    import OrgHeader from '../../components/Organization/OrgHeader.svelte';
    import OrgLineup from '../../components/Organization/OrgLineup.svelte';
    import OrgDiscography from '../../components/Organization/OrgDiscography.svelte';
    import OrgShows from '../../components/Organization/OrgShows.svelte';
    import OrgOpenings from '../../components/Organization/OrgOpenings.svelte';
    import OrgSidebar from '../../components/Organization/OrgSidebar.svelte';

    let { data } = $props();

    let org = $derived(data.org);

    // UI hint only; the server enforces who can manage the organization.
    let canManage = $derived(org.viewerRole === 'Owner' || org.viewerRole === 'Admin');

    let tabs = $derived(
        [
            'Overview',
            org.lineup ? org.lineup.title : null,
            org.discography.length ? 'Music' : null,
            org.shows.length ? 'Shows' : null,
            'Posts',
            org.openings.length ? 'Openings' : null
        ].filter((t) => t !== null)
    );

    let tab = $state('Overview');
    let following = $state(false);

    // Reset per-page state when navigating between organizations.
    $effect(() => {
        org.slug;
        tab = 'Overview';
        following = false;
    });

    // "Overview" shows every section; the other tabs narrow to one.
    const show = (/** @type {string | undefined} */ section) => tab === 'Overview' || tab === section;
</script>

<div class="flex h-full flex-col">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-start">

            <!-- Main column -->
            <div class="flex min-w-0 flex-1 flex-col gap-4">
                <OrgHeader
                    {org}
                    {tabs}
                    {following}
                    {canManage}
                    bind:active={tab}
                    onfollow={() => (following = !following)}
                    onmessage={() => goto(`/messages?to=${encodeURIComponent(org.slug)}`)}
                    onmanage={() => goto(`/organizations/${org.slug}/manage`)}
                />

                {#if org.lineup && show(org.lineup.title)}
                    <OrgLineup lineup={org.lineup} onopenslot={() => (tab = 'Openings')} />
                {/if}

                {#if org.discography.length && show('Music')}
                    <OrgDiscography releases={org.discography} seeAllHref="/organizations/{org.slug}/music" />
                {/if}

                {#if org.shows.length && show('Shows')}
                    <OrgShows shows={org.shows} />
                {/if}

                {#if tab === 'Posts'}
                    <section class="w-full rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
                        <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">Posts</h2>
                        <p class="mt-4 rounded-lg bg-stone-100 px-4 py-6 text-center text-sm text-stone-500 dark:bg-stone-800 dark:text-stone-400">No posts yet.</p>
                    </section>
                {/if}

                {#if tab === 'Openings'}
                    <OrgOpenings openings={org.openings} compact={false} />
                {/if}
            </div>

            <OrgSidebar
                about={org.about}
                openings={org.openings}
                affiliations={org.affiliations}
                reportHref="/organizations/{org.slug}/report"
            />
        </div>
    </div>
</div>
