<script>
    import Header from '../../components/Header.svelte';
    import WorkHero from '../../components/Work/WorkHero.svelte';
    import WorkPlayer from '../../components/Work/WorkPlayer.svelte';
    import WorkCredits from '../../components/Work/WorkCredits.svelte';
    import WorkSidebar from '../../components/Work/WorkSidebar.svelte';

    let { data } = $props();

    let work = $derived(data.work);
    let playing = $state(false);
    let saved = $state(false);
</script>

<div class="flex h-full flex-col">

    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <div class="mx-auto max-w-7xl">

            <nav aria-label="Breadcrumb" class="mb-4 text-sm">
                <ol class="flex flex-wrap items-center gap-1.5 text-stone-500 dark:text-stone-400">
                    <li><a href={work.portfolio.owner.href} class="text-orange-700 hover:underline dark:text-orange-400">{work.portfolio.owner.name}</a></li>
                    <li aria-hidden="true">/</li>
                    <li><a href="{work.portfolio.owner.href}#portfolio" class="text-orange-700 hover:underline dark:text-orange-400">Portfolio</a></li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page">{work.title}</li>
                </ol>
            </nav>

            <div class="flex flex-col gap-4 lg:flex-row lg:items-start">
                <!-- Main column -->
                <div class="flex min-w-0 flex-1 flex-col gap-4">
                    <WorkHero {work} {playing} bind:saved onplay={() => (playing = !playing)} />
                    <WorkPlayer player={work.player} bind:playing />
                    <WorkCredits credits={work.credits} />

                    {#if work.about}
                        <section class="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
                            <h2 class="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">About this work</h2>
                            <p class="mt-3 text-base leading-relaxed text-stone-900 dark:text-stone-100">{work.about}</p>
                        </section>
                    {/if}
                </div>

                <WorkSidebar
                    details={work.details}
                    portfolio={work.portfolio}
                    externalLinks={work.externalLinks}
                    reportHref="/works/{work.slug}/report"
                />
            </div>
        </div>
    </div>
</div>
