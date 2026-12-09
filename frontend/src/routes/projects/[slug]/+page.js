import { error } from '@sveltejs/kit';
import { FILE_ACCESS } from '#lib/projects.js';
import { findProject } from '#lib/myProjects.svelte.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Project not found');
    const found = findProject(params.slug);
    // Projects are participants-only. Someone outside the project gets the same 404 as a
    // missing project, so the page doesn't reveal that it exists. The API must do the same.
    if (!found || !found.viewerRole) error(404, 'Project not found');

    const role = found.viewerRole;
    /** @param {string} access */
    const canSee = (access) => (FILE_ACCESS[/** @type {keyof typeof FILE_ACCESS} */ (access)] ?? []).includes(role);

    return {
        project: {
            ...found,
            // Files above the viewer's access level are left out of the page data entirely.
            files: found.files.filter((/** @type {any} */ f) => canSee(f.access))
        },
        // UI hint only: the API decides who may invite, approve or change access.
        canManage: role === 'Owner' || role === 'Lead',
        title: found.title
    };
}
