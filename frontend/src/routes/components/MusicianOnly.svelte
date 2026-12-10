<script>
    // Shows its content to musician accounts; organization and merchant accounts get a short explanation.
    // Cosmetic only: the server must refuse Jam and Practice data and actions for organization
    // accounts, based on the account type in the session.
    import { useAccount } from '#lib/accountType.svelte.js';

    let { feature = 'This feature', children } = $props();
    const account = useAccount();
</script>

{#if account.type === 'musician'}
    {@render children()}
{:else}
    <main class="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400" aria-hidden="true">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12M9 18a2 2 0 11-4 0 2 2 0 014 0zM19 16a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
        </span>
        <h1 class="m-0 mt-4 text-xl font-bold text-stone-900 dark:text-stone-100">{feature} is for musician accounts</h1>
        <p class="m-0 mt-2 text-sm text-stone-600 dark:text-stone-400">You’re signed in as {account.type === 'merchant' ? 'a store' : 'an organization'}. Members of your {account.type === 'merchant' ? 'store team' : 'organization'} can use {feature} from their own musician accounts.</p>
        <a href="/dashboard" class="mt-5 inline-flex h-10 items-center rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700">Back to home</a>
    </main>
{/if}
