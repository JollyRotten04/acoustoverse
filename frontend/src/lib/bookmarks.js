// Sample bookmarks for the signed-in user. Bookmarks are private: the API must return only the
// requesting user's own bookmarks, and must re-check that each saved item is still visible to
// them (a post or project can be deleted or made private after it was saved).

import { opportunityHref } from './opportunities.js';
import { eventHref } from './events.js';

export const bookmarkTypes = ['Posts', 'Opportunities', 'Works', 'Events', 'People & organizations'];

export const bookmarks = [
    {
        id: 1,
        type: 'Opportunities',
        title: 'Bassist — permanent member',
        subtitle: 'The Velvet Static · Lisbon / Remote',
        meta: 'Closes 15 Jan 2027',
        href: opportunityHref('bassist-permanent-member'),
        initials: 'VS',
        color: 'bg-stone-900',
        saved: '2 days ago'
    },
    {
        id: 2,
        type: 'Posts',
        title: 'Live Room B is back after a full acoustic rebuild',
        subtitle: 'Northlight Studio',
        meta: 'We’re opening weekday tracking slots for January…',
        href: '/organizations/northlight-studio',
        initials: 'NS',
        color: 'bg-stone-900',
        saved: '3 days ago'
    },
    {
        id: 3,
        type: 'Works',
        title: 'Low Tide',
        subtitle: 'Single · Jonah Okafor',
        meta: '4 credited contributors',
        href: '/works/low-tide',
        initials: 'LT',
        color: 'bg-orange-600',
        saved: '1 week ago'
    },
    {
        id: 4,
        type: 'Events',
        title: 'Winter Session',
        subtitle: 'The Velvet Static · Musicbox Lisboa',
        meta: 'Fri 7 Feb 2027 · 21:00',
        href: eventHref('winter-session'),
        initials: 'FEB',
        color: 'bg-stone-800',
        saved: '1 week ago'
    },
    {
        id: 5,
        type: 'People & organizations',
        title: 'Ana Lima',
        subtitle: 'Session violinist · Lisbon',
        meta: 'Open to sessions',
        href: '/profile/ana-lima',
        initials: 'AL',
        color: 'bg-purple-700',
        round: true,
        saved: '2 weeks ago'
    },
    {
        id: 6,
        type: 'Opportunities',
        title: 'Session guitar — indie folk EP',
        subtitle: 'Chloe Wright · Remote',
        meta: 'Closes 20 Jan 2027',
        href: opportunityHref('session-guitar-indie-folk-ep'),
        initials: 'CW',
        color: 'bg-orange-700',
        saved: '2 weeks ago'
    },
    {
        id: 7,
        type: 'People & organizations',
        title: 'Harbour Records',
        subtitle: 'Record label · Lisbon',
        meta: 'Independent label for soul, folk and everything in between.',
        href: '/organizations/harbour-records',
        initials: 'HR',
        color: 'bg-amber-700',
        saved: '1 month ago'
    }
];
