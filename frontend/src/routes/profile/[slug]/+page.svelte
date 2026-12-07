<script>
    import ProfileView from '../../components/UserProfile/ProfileView.svelte';

    let { data } = $props();
</script>

{#key data.profile.slug}
    <ProfileView
        profile={data.profile}
        about={data.about}
        works={data.works}
        experience={data.experience}
        recommendations={data.recommendations}
        endorsements={data.endorsements}
        organizations={data.organizations}
        integrations={data.integrations}
        videoIntro={data.videoIntro}
        isOwner={false}
    />
{/key}
