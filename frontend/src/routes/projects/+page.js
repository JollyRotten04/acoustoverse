import { projectSummary } from '#lib/projects.js';
import { allProjects } from '#lib/myProjects.svelte.js';

/** @type {import('./$types').PageLoad} */
export function load() {
    // Only projects the signed-in user takes part in, and only summary fields.
    return { projects: allProjects().filter((p) => p.viewerRole).map(projectSummary) };
}
