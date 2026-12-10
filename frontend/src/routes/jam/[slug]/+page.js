import { error } from '@sveltejs/kit';
import { findSong } from '#lib/jam.js';

// Mock data. The API returns the tab, parts and the signed-in musician's progress, and must
// refuse organization accounts.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Song not found');
    const song = findSong(params.slug);
    if (!song) error(404, 'Song not found');
    return { song, title: song.title };
}
