<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Tab title is always "Acoustoverse - <Page name>".
	// Pages with a dynamic name (a person, band or work) return `title` from
	// their load function; fixed pages are named here by route.
	const routeNames: Record<string, string> = {
		'/': 'Home',
		'/dashboard': 'Home',
		'/profile': 'My profile',
		'/network': 'Network',
		'/Authentication': 'Authentication'
	};

	let pageName = $derived.by(() => {
		if (page.error) return page.status === 404 ? 'Page not found' : 'Something went wrong';
		const fromData = page.data?.title;
		if (typeof fromData === 'string' && fromData.trim()) return fromData.trim();
		return (page.route.id && routeNames[page.route.id]) || 'Home';
	});
</script>

<svelte:head>
	<title>Acoustoverse - {pageName}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
