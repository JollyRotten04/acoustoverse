import { projects, projectSummary } from '#lib/projects.js';

/** @type {import('./$types').PageLoad} */
export function load() {
    // Only projects the signed-in user takes part in, and only summary fields.
    return { projects: projects.filter((p) => p.viewerRole).map(projectSummary) };
}
