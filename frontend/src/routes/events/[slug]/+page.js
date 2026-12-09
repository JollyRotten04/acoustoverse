import { error } from '@sveltejs/kit';
import { events } from '#lib/events.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
    if (!SLUG.test(params.slug)) error(404, 'Event not found');
    const event = events.find((e) => e.slug === params.slug);
    if (!event) error(404, 'Event not found');
    const moreEvents = events.filter((e) => e.slug !== event.slug).slice(0, 3);
    return { event, moreEvents, title: event.title };
}
