<script>
    import Icon from '#lib/Icon.svelte';
    import Header from '../../components/Header.svelte';
    import ProjectMilestones from '../../components/Project/ProjectMilestones.svelte';
    import ProjectFiles from '../../components/Project/ProjectFiles.svelte';
    import ProjectSidebar from '../../components/Project/ProjectSidebar.svelte';
    import RequiredMark from '#lib/RequiredMark.svelte';

    // Everything below changes local UI state only; the API saves and authorizes each action.
    let { data } = $props();

    /** @type {any} */
    let project = $state({});
    let canManage = $derived(data.canManage);

    // Fresh copy per project so local changes don't leak between pages.
    $effect.pre(() => {
        project = structuredClone(data.project);
    });

    let done = $derived(project.milestones?.filter((/** @type {any} */ m) => m.done).length ?? 0);
    let total = $derived(project.milestones?.length ?? 0);

    const me = { who: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700' };

    /** @param {string} text */
    function log(text) {
        project.activity = [{ id: Date.now(), ...me, text, when: 'now' }, ...project.activity];
    }

    /** @param {{ name: string, access: string }} file */
    function addFile(file) {
        project.files = [{ id: Date.now(), name: file.name, addedBy: me.who, updated: 'Just now', access: file.access }, ...project.files];
        log(`uploaded “${file.name}”.`);
    }

    /** @param {any} p */
    function approve(p) {
        project.pending = project.pending.filter((/** @type {any} */ x) => x.id !== p.id);
        project.participants = [...project.participants, { name: p.name, initials: p.initials, color: p.color, role: 'Contributor', part: p.part, href: p.href }];
        log(`approved ${p.name} to join as ${p.part}.`);
    }
    /** @param {any} p */
    function decline(p) {
        project.pending = project.pending.filter((/** @type {any} */ x) => x.id !== p.id);
    }
    /** @param {any} p */
    function resend(p) {
        p.sent = true;
    }

    // ---- Dialogs ----
    /** @type {HTMLDialogElement | undefined} */
    let inviteDialog = $state();
    /** @type {HTMLDialogElement | undefined} */
    let contributionDialog = $state();

    let invite = $state({ name: '', part: '', error: '' });
    let contribution = $state({ text: '', track: '', error: '' });

    /** @param {SubmitEvent} e */
    function sendInvite(e) {
        e.preventDefault();
        const name = invite.name.trim().slice(0, 80);
        const part = invite.part.trim().slice(0, 60);
        if (!name || !part) {
            invite.error = 'Add a name and their part in the project.';
            return;
        }
        const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
        project.pending = [...project.pending, { id: Date.now(), name, initials, color: 'bg-stone-700', type: 'invited', part, href: null, sent: true }];
        log(`invited ${name} as ${part}.`);
        invite = { name: '', part: '', error: '' };
        inviteDialog?.close();
    }

    /** @param {SubmitEvent} e */
    function addContribution(e) {
        e.preventDefault();
        const text = contribution.text.trim().slice(0, 140);
        const track = contribution.track.trim().slice(0, 80);
        if (!text) {
            contribution.error = 'Describe what you contributed.';
            return;
        }
        log(`logged a contribution: ${text}${track ? ` on “${track}”` : ''}.`);
        contribution = { text: '', track: '', error: '' };
        contributionDialog?.close();
    }

    const statusClass = {
        'In progress': 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
        Planning: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        Completed: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
    };
    const chip = 'rounded-full px-2.5 py-0.5 text-xs font-medium';
    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
    const outline = 'h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800';
    const primary = 'h-9 cursor-pointer rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700';
    const label = 'mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300';
    const field = 'h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100';
    const dialogCls = 'm-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-stone-900/50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100';
</script>

<div class="flex h-full flex-col">
    <Header />

    {#if project.slug}
        <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
            <div class="flex flex-col gap-4">
                <nav aria-label="Breadcrumb" class="text-xs text-stone-500 dark:text-stone-400">
                    <a href="/projects" class="font-medium text-orange-700 hover:underline dark:text-orange-400">Projects</a>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">{project.title}</span>
                </nav>

                <!-- Header -->
                <section class="{card} flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div class="min-w-0">
                        <div class="flex flex-wrap gap-2">
                            <span class="{chip} {statusClass[/** @type {keyof typeof statusClass} */ (project.status)] ?? 'bg-stone-100 text-stone-700'}">{project.status}</span>
                            <span class="{chip} bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300">{project.kind}</span>
                            <span class="{chip} bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300">{project.visibility}</span>
                        </div>
                        <h1 class="mt-2 text-2xl font-bold text-stone-900 dark:text-stone-100">{project.title}</h1>
                        <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
                            {project.summary} Owned by
                            <a href={project.owner.href} class="font-medium text-orange-700 hover:underline dark:text-orange-400">{project.owner.name}</a>.
                        </p>
                    </div>
                    <div class="w-full shrink-0 md:w-80">
                        <div class="flex items-baseline justify-between text-xs">
                            <span class="text-stone-500 dark:text-stone-400">Progress</span>
                            <span class="font-semibold text-stone-900 dark:text-stone-100">{done} of {total} milestones</span>
                        </div>
                        <div role="progressbar" aria-label="Milestones done" aria-valuemin="0" aria-valuemax={total} aria-valuenow={done} class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                            <div class="h-full rounded-full bg-orange-600" style="width: {total ? (done / total) * 100 : 0}%"></div>
                        </div>
                        <div class="mt-3 flex justify-end gap-2">
                            {#if canManage}
                                <button type="button" class={outline} onclick={() => inviteDialog?.showModal()}>Invite participant</button>
                            {/if}
                            <button type="button" class={primary} onclick={() => contributionDialog?.showModal()}>+ Add contribution</button>
                        </div>
                    </div>
                </section>

                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
                    <div class="flex min-w-0 flex-1 flex-col gap-4">
                        <ProjectMilestones milestones={project.milestones} />
                        <ProjectFiles files={project.files} {canManage} onupload={addFile} />

                        <section class={card}>
                            <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Activity</h2>
                            <ul class="mt-3 space-y-3">
                                {#each project.activity as a (a.id)}
                                    <li class="flex items-start gap-3 text-sm">
                                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white {a.color}" aria-hidden="true">{a.initials}</span>
                                        <p class="pt-1.5 text-stone-700 dark:text-stone-300">
                                            <span class="font-semibold text-stone-900 dark:text-stone-100">{a.who}</span>
                                            {a.text}
                                            <span class="text-stone-500 dark:text-stone-400">· {a.when}</span>
                                        </p>
                                    </li>
                                {:else}
                                    <li class="text-sm text-stone-500">No activity yet.</li>
                                {/each}
                            </ul>
                        </section>
                    </div>

                    <ProjectSidebar
                        participants={project.participants}
                        pending={project.pending}
                        {canManage}
                        onapprove={approve}
                        ondecline={decline}
                        onresend={resend}
                    />
                </div>
            </div>
        </div>
    {/if}
</div>

<dialog bind:this={inviteDialog} class={dialogCls} aria-labelledby="invite-title">
    <form onsubmit={sendInvite} novalidate>
        <header class="flex items-center justify-between border-b border-stone-200 px-5 py-3 dark:border-stone-800">
            <h2 id="invite-title" class="text-sm font-semibold">Invite participant</h2>
            <button type="button" aria-label="Close" class="cursor-pointer rounded p-1 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" onclick={() => inviteDialog?.close()}><Icon name="x" class="h-4 w-4" /></button>
        </header>
        <div class="space-y-4 px-5 py-4">
            <p class="text-xs text-stone-500 dark:text-stone-400"><span class="font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span> Required</p>
            <div>
                <label for="invite-name" class={label}>Person or organization<RequiredMark /></label>
                <input id="invite-name" bind:value={invite.name} maxlength="80" placeholder="Search by name" aria-required="true" class={field} />
            </div>
            <div>
                <label for="invite-part" class={label}>Their part<RequiredMark /></label>
                <input id="invite-part" bind:value={invite.part} maxlength="60" placeholder="e.g. Mastering" aria-required="true" class={field} />
            </div>
            {#if invite.error}<p class="text-xs text-red-600 dark:text-red-400" role="alert">{invite.error}</p>{/if}
        </div>
        <footer class="flex justify-end gap-2 border-t border-stone-200 px-5 py-3 dark:border-stone-800">
            <button type="button" class={outline} onclick={() => inviteDialog?.close()}>Cancel</button>
            <button type="submit" class={primary}>Send invite</button>
        </footer>
    </form>
</dialog>

<dialog bind:this={contributionDialog} class={dialogCls} aria-labelledby="contribution-title">
    <form onsubmit={addContribution} novalidate>
        <header class="flex items-center justify-between border-b border-stone-200 px-5 py-3 dark:border-stone-800">
            <h2 id="contribution-title" class="text-sm font-semibold">Add contribution</h2>
            <button type="button" aria-label="Close" class="cursor-pointer rounded p-1 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" onclick={() => contributionDialog?.close()}><Icon name="x" class="h-4 w-4" /></button>
        </header>
        <div class="space-y-4 px-5 py-4">
            <p class="text-xs text-stone-500 dark:text-stone-400"><span class="font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span> Required</p>
            <div>
                <label for="contribution-text" class={label}>What did you contribute?<RequiredMark /></label>
                <input id="contribution-text" bind:value={contribution.text} maxlength="140" placeholder="e.g. Acoustic guitar overdubs" aria-required="true" class={field} />
            </div>
            <div>
                <label for="contribution-track" class={label}>Track</label>
                <input id="contribution-track" bind:value={contribution.track} maxlength="80" placeholder="e.g. Tide Pool" class={field} />
            </div>
            {#if contribution.error}<p class="text-xs text-red-600 dark:text-red-400" role="alert">{contribution.error}</p>{/if}
            <p class="text-xs text-stone-500 dark:text-stone-400">Contributions can become credits when the project ships.</p>
        </div>
        <footer class="flex justify-end gap-2 border-t border-stone-200 px-5 py-3 dark:border-stone-800">
            <button type="button" class={outline} onclick={() => contributionDialog?.close()}>Cancel</button>
            <button type="submit" class={primary}>Add contribution</button>
        </footer>
    </form>
</dialog>
