<script>
    import { goto } from '$app/navigation';
    import Header from '../../components/Header.svelte';
    import RequiredMark from '#lib/RequiredMark.svelte';
    import { orgs } from '#lib/organizations.js';
    import { projectHref } from '#lib/projects.js';
    import { addProject, uniqueSlug } from '#lib/myProjects.svelte.js';
    import { useToasts } from '#lib/toast.svelte.js';
    import { useConfirm } from '#lib/confirm.svelte.js';
    const toasts = useToasts();
    const confirm = useConfirm();

    // Checks here are for quick feedback. The API must validate every field again, make the
    // creator the owner, and only allow an organization owner if they manage that page.

    const me = { name: 'Mara Reyes', initials: 'MR', color: 'bg-orange-700', href: '/profile' };

    const owners = [
        { id: 'me', name: me.name, initials: me.initials, color: me.color, href: me.href, note: 'Your profile', round: true },
        ...Object.entries(orgs)
            .filter(([, o]) => o.viewerRole === 'Owner' || o.viewerRole === 'Admin')
            .map(([slug, o]) => ({ id: slug, name: o.name, initials: o.initials, color: o.avatarColor, href: `/organizations/${slug}`, note: 'Page you manage', round: false }))
    ];

    const kinds = ['Production project', 'Live recording', 'Remix project', 'Songwriting', 'Music video', 'Other'];
    const statuses = ['Planning', 'In progress'];
    const covers = ['bg-orange-900', 'bg-stone-800', 'bg-teal-800', 'bg-purple-900', 'bg-blue-900', 'bg-amber-700'];

    const LIMITS = { title: 120, summary: 500, milestone: 80, milestones: 12 };

    let title = $state('');
    let kind = $state('');
    let ownerId = $state('me');
    let status = $state('Planning');
    let summary = $state('');
    let cover = $state(covers[0]);
    /** @type {{ id: number, title: string, date: string }[]} */
    let milestones = $state([{ id: 1, title: '', date: '' }]);
    /** @type {Record<string, string>} */
    let errors = $state({});
    let saving = $state(false);

    function addMilestone() {
        if (milestones.length >= LIMITS.milestones) return;
        milestones = [...milestones, { id: Date.now(), title: '', date: '' }];
    }

    /** @param {number} id */
    function removeMilestone(id) {
        milestones = milestones.filter((m) => m.id !== id);
    }

    /** "2027-01-20" -> "20 Jan" @param {string} iso */
    const shortDate = (iso) => {
        const d = new Date(`${iso}T00:00:00`);
        return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    };

    function validate() {
        /** @type {Record<string, string>} */
        const e = {};
        const t = title.trim();
        if (!t) e.title = 'Give your project a name.';
        else if (t.length < 3) e.title = 'Use at least 3 characters.';
        if (!kinds.includes(kind)) e.kind = 'Choose a project type.';
        if (!owners.some((o) => o.id === ownerId)) e.owner = 'Choose who owns the project.';
        if (!statuses.includes(status)) e.status = 'Choose a status.';
        milestones.forEach((m) => {
            if (m.date && !m.title.trim()) e[`m${m.id}`] = 'Name this milestone, or remove it.';
        });
        return e;
    }

    /** @param {SubmitEvent} event */
    async function create(event) {
        event.preventDefault();
        errors = validate();
        const first = Object.keys(errors)[0];
        if (first) {
            document.getElementById(first.startsWith('m') ? `milestone-${first.slice(1)}` : first)?.focus();
            return;
        }
        if (!(await confirm.ask({ title: `Create “${title.trim().slice(0, 60)}”?`, body: 'You’ll be its owner and can invite people next.', confirmLabel: 'Create project' }))) return;

        saving = true;
        const owner = owners.find((o) => o.id === ownerId) ?? owners[0];
        const slug = uniqueSlug(title.trim());

        addProject({
            slug,
            title: title.trim().slice(0, LIMITS.title),
            status,
            kind,
            visibility: 'Participants only',
            summary: summary.trim().slice(0, LIMITS.summary),
            owner: { name: owner.name, href: owner.href },
            coverColor: covers.includes(cover) ? cover : covers[0],
            viewerRole: 'Owner',
            updated: 'Just now',
            milestones: milestones
                .filter((m) => m.title.trim())
                .map((m, i) => ({ id: i + 1, title: m.title.trim().slice(0, LIMITS.milestone), done: false, date: shortDate(m.date) || 'No date' })),
            files: [],
            activity: [{ id: 1, who: me.name, initials: me.initials, color: me.color, text: 'created the project.', when: 'now' }],
            participants: [
                { name: me.name, initials: me.initials, color: me.color, role: 'Owner', part: 'Project owner', href: me.href },
                ...(owner.id === 'me' ? [] : [{ name: owner.name, initials: owner.initials, color: owner.color, role: 'Organization', part: 'Owner page', href: owner.href, isOrg: true }])
            ],
            pending: []
        });

        toasts.show({ title: 'Project created', body: title.trim().slice(0, 120) });
        await goto(projectHref(slug));
    }

    const label = 'block text-sm font-medium text-stone-900 dark:text-stone-100';
    const hint = 'mt-0.5 text-xs text-stone-500 dark:text-stone-400';
    const input =
        'mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm text-stone-900 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 dark:bg-stone-900 dark:text-stone-100 dark:focus:ring-orange-900';
    const border = (/** @type {string} */ key) => (errors[key] ? 'border-red-500 dark:border-red-500' : 'border-stone-300 dark:border-stone-700');
    const errorText = 'mt-1 text-xs text-red-600 dark:text-red-400';
    const card = 'rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900';
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 overflow-y-auto p-4 px-4 lg:px-16">
        <form onsubmit={create} novalidate class="mx-auto grid max-w-3xl items-start gap-4 lg:max-w-6xl lg:grid-cols-2">
            <nav class="text-xs text-stone-500 lg:col-span-2 dark:text-stone-400" aria-label="Breadcrumb">
                <a href="/projects" class="text-orange-700 hover:underline dark:text-orange-400">Projects</a> / New project
            </nav>

            <div class="lg:col-span-2">
                <h1 class="text-2xl font-bold text-stone-900 dark:text-stone-100">New project</h1>
                <p class="text-sm text-stone-500 dark:text-stone-400">Only people you add can see a project. <span class="text-stone-500">* Required</span></p>
            </div>

            <!-- Basics -->
            <section class="{card} space-y-4" aria-labelledby="basics">
                <h2 id="basics" class="text-base font-semibold text-stone-900 dark:text-stone-100">Basics</h2>

                <div>
                    <label for="title" class={label}>Project name<RequiredMark /></label>
                    <input id="title" bind:value={title} maxlength={LIMITS.title} placeholder="e.g. Salt & Glass — Deluxe Edition" aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} class="{input} {border('title')}" />
                    {#if errors.title}<p id="title-error" class={errorText}>{errors.title}</p>{/if}
                </div>

                <div class="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label for="kind" class={label}>Type<RequiredMark /></label>
                        <select id="kind" bind:value={kind} aria-invalid={!!errors.kind} aria-describedby={errors.kind ? 'kind-error' : undefined} class="{input} {border('kind')} cursor-pointer">
                            <option value="" disabled>Choose a type</option>
                            {#each kinds as k}<option value={k}>{k}</option>{/each}
                        </select>
                        {#if errors.kind}<p id="kind-error" class={errorText}>{errors.kind}</p>{/if}
                    </div>
                    <div>
                        <label for="status" class={label}>Status<RequiredMark /></label>
                        <select id="status" bind:value={status} class="{input} {border('status')} cursor-pointer">
                            {#each statuses as s}<option value={s}>{s}</option>{/each}
                        </select>
                    </div>
                </div>

                <div>
                    <label for="summary" class={label}>Description</label>
                    <textarea id="summary" bind:value={summary} maxlength={LIMITS.summary} rows="3" placeholder="What are you making, and what do you need from collaborators?" class="{input} {border('summary')} h-auto resize-y py-2"></textarea>
                    <p class="{hint} text-right">{summary.length}/{LIMITS.summary}</p>
                </div>
            </section>

            <!-- Right column on wide screens -->
            <div class="flex flex-col gap-4">
            <!-- Owner -->
            <fieldset class={card}>
                <legend class="float-left w-full text-base font-semibold text-stone-900 dark:text-stone-100">Owner<RequiredMark /></legend>
                <p class="{hint} clear-both">Who the project belongs to. You'll be its owner either way.</p>
                <div class="mt-3 grid gap-2 sm:grid-cols-2">
                    {#each owners as o (o.id)}
                        <label class="flex cursor-pointer items-center gap-3 rounded-lg border border-stone-200 px-3 py-2.5 hover:bg-stone-50 has-[:checked]:border-orange-400 has-[:checked]:bg-orange-50 dark:border-stone-700 dark:hover:bg-stone-800 dark:has-[:checked]:border-orange-700 dark:has-[:checked]:bg-orange-950/40">
                            <input type="radio" name="owner" id={o.id === owners[0].id ? 'owner' : undefined} value={o.id} aria-label="{o.name}, {o.note}" bind:group={ownerId} class="sr-only" />
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center text-xs font-bold text-white {o.round ? 'rounded-full' : 'rounded-lg'} {o.color}" aria-hidden="true">{o.initials}</span>
                            <span class="min-w-0">
                                <span class="block truncate text-sm font-medium text-stone-900 dark:text-stone-100">{o.name}</span>
                                <span class="block text-xs text-stone-500 dark:text-stone-400">{o.note}</span>
                            </span>
                        </label>
                    {/each}
                </div>
                {#if errors.owner}<p class={errorText}>{errors.owner}</p>{/if}
            </fieldset>

            <!-- Milestones -->
            <section class="{card} space-y-3" aria-labelledby="milestones-heading">
                <div>
                    <h2 id="milestones-heading" class="text-base font-semibold text-stone-900 dark:text-stone-100">Milestones</h2>
                    <p class={hint}>Optional. You can add or change these later.</p>
                </div>
                <ol class="space-y-2">
                    {#each milestones as m, i (m.id)}
                        <li>
                            <div class="flex flex-wrap items-start gap-2 sm:flex-nowrap">
                                <span class="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300" aria-hidden="true">{i + 1}</span>
                                <div class="min-w-0 flex-1 basis-[calc(100%-2rem)] sm:basis-auto">
                                    <label for="milestone-{m.id}" class="sr-only">Milestone {i + 1} name</label>
                                    <input id="milestone-{m.id}" bind:value={m.title} maxlength={LIMITS.milestone} placeholder="e.g. Demos approved" aria-invalid={!!errors[`m${m.id}`]} class="{input} {border(`m${m.id}`)} !mt-0" />
                                </div>
                                <label for="milestone-date-{m.id}" class="sr-only">Milestone {i + 1} due date</label>
                                <input id="milestone-date-{m.id}" type="date" bind:value={m.date} class="{input} {border('')} !mt-0 ml-8 !w-auto min-w-0 flex-1 cursor-pointer sm:ml-0 sm:!w-40 sm:flex-none" />
                                <button type="button" onclick={() => removeMilestone(m.id)} aria-label="Remove milestone {i + 1}" title="Remove" class="mt-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-red-600 dark:text-stone-400 dark:hover:bg-stone-800">
                                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                                </button>
                            </div>
                            {#if errors[`m${m.id}`]}<p class="{errorText} ml-8">{errors[`m${m.id}`]}</p>{/if}
                        </li>
                    {/each}
                </ol>
                {#if milestones.length < LIMITS.milestones}
                    <button type="button" onclick={addMilestone} class="h-8 cursor-pointer rounded-lg border border-stone-300 px-3 text-xs font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800">+ Add milestone</button>
                {/if}
            </section>

            <!-- Cover -->
            <fieldset class={card}>
                <legend class="float-left w-full text-base font-semibold text-stone-900 dark:text-stone-100">Card colour</legend>
                <div class="clear-both pt-3 flex flex-wrap gap-2">
                    {#each covers as c, i}
                        <label class="cursor-pointer">
                            <input type="radio" name="cover" value={c} bind:group={cover} class="peer sr-only" aria-label="Colour {i + 1}" />
                            <span class="block h-8 w-8 rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-orange-500 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-300 dark:ring-offset-stone-900 {c}"></span>
                        </label>
                    {/each}
                </div>
            </fieldset>

            </div>

            <p class="text-xs text-stone-500 lg:col-span-2 dark:text-stone-400">After creating the project you can invite collaborators and upload files from its page.</p>

            <div class="flex justify-end gap-2 pb-4 lg:col-span-2">
                <a href="/projects" class="flex h-9 items-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">Cancel</a>
                <button type="submit" disabled={saving} class="h-9 cursor-pointer rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50">Create project</button>
            </div>
        </form>
    </div>
</div>
