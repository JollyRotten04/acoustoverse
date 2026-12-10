<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import { untrack, onMount } from 'svelte';
	import type { LayoutProps } from './$types';
	import { provideNotificationPrefs } from '#lib/notificationPrefs.svelte.js';
	import { provideNotificationInbox } from '#lib/notificationInbox.svelte.js';
	import { providePrivacyPrefs } from '#lib/privacyPrefs.svelte.js';
	import { provideAccount } from '#lib/accountType.svelte.js';
	import { provideOrgActivity } from '#lib/orgActivity.svelte.js';
	import { provideCart } from '#lib/cart.svelte.js';
	import { provideToasts } from '#lib/toast.svelte.js';
	import { provideConfirm } from '#lib/confirm.svelte.js';
	import Toaster from './components/Toaster.svelte';
	import ConfirmDialog from './components/ConfirmDialog.svelte';

	// Per-request/per-app state shared by pages (never a module-level variable; see the file).
	provideNotificationPrefs();
	provideNotificationInbox();
	provideOrgActivity();
	providePrivacyPrefs();
	const cart = provideCart();
	provideToasts();
	provideConfirm();
	onMount(() => cart.restore());
	let { children, data }: LayoutProps = $props();
	// Starts from the server-rendered value so organizations never see the musician view flash.
	provideAccount(untrack(() => data.accountType));

	// Tab title is always "Acoustoverse - <Page name>".
	// Pages with a dynamic name (a person, band or work) return `title` from
	// their load function; fixed pages are named here by route.
	const routeNames: Record<string, string> = {
		'/': 'Home',
		'/dashboard': 'Home',
		'/profile': 'My profile',
		'/profile/edit': 'Edit profile',
		'/network': 'Network',
		'/communities': 'Communities',
		'/projects': 'Projects',
		'/projects/new': 'New project',
		'/events': 'Events',
		'/organizations': 'My organizations',
		'/bookmarks': 'Bookmarks',
		'/discover': 'Discover',
		'/opportunities': 'Opportunities',
		'/messages': 'Messages',
		'/notifications': 'Notifications',
		'/onboarding': 'Set up your profile',
		'/events/[slug]': 'Event',
		'/settings': 'Settings',
		'/analytics': 'Analytics',
		'/jam': 'Jam',
		'/jam/room': 'Jam room',
		'/practice': 'Practice',
		'/practice/lesson': 'Lesson',
		'/practice/gym': 'Practice gym',
		'/shop': 'Shop',
		'/shop/checkout': 'Checkout',
		'/shop/sell': 'Open a store'
	};

	let pageName = $derived.by(() => {
		if (page.error) return page.status === 404 ? 'Page not found' : 'Something went wrong';
		const fromData = page.data?.title;
		if (typeof fromData === 'string' && fromData.trim()) return fromData.trim();
		if (page.route.id === '/auth') return page.url.searchParams.get('mode') === 'signup' ? 'Create account' : 'Sign in';
		return (page.route.id && routeNames[page.route.id]) || 'Home';
	});
</script>

<svelte:head>
	<title>Acoustoverse - {pageName}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<!-- App-wide: toasts after major actions, and the confirmation dialog. -->
<Toaster />
<ConfirmDialog />
