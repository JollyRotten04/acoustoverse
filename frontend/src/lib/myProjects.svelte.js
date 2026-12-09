// Projects the signed-in user created in this tab, until the Laravel API exists.
// Security: this list is only ever written in the browser. On the server, module state is
// shared by every visitor, so writing here during server rendering would leak one user's
// projects to everyone; addProject refuses to run there. The API must create the project,
// make the creator its owner, and check they may create it for the chosen organization.

import { projects } from './projects.js';

/** @type {any[]} */
export const createdProjects = $state([]);

/** All projects the viewer can see: ones they created first, then the sample data.
 *  Created projects are handed out as plain copies, so pages can't change the store by accident. */
export const allProjects = () => [...$state.snapshot(createdProjects), ...projects];

/** @param {string} slug */
export const findProject = (slug) => allProjects().find((p) => p.slug === slug);

/** @param {any} project */
export function addProject(project) {
    if (typeof window === 'undefined') throw new Error('addProject only runs in the browser');
    createdProjects.unshift(project);
}

/** Turns a title into a URL slug that no other project (or the /projects/new page) uses. @param {string} title */
export function uniqueSlug(title) {
    const base =
        title
            .normalize('NFKD')
            .replace(/[̀-ͯ]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60)
            .replace(/-+$/g, '') || 'project';
    let slug = base;
    for (let i = 2; slug === 'new' || findProject(slug); i++) slug = `${base}-${i}`;
    return slug;
}
