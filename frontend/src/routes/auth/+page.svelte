<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { saveAccount } from '#lib/profile';
    import RequiredMark from '#lib/RequiredMark.svelte';

    // 'signin' | 'signup' — can be preset with /Authentication?mode=signup
    let mode = $state('signin');
    let email = $state('');
    let password = $state('');
    let keepSignedIn = $state(false);
    let acceptTerms = $state(false);
    let showPassword = $state(false);
    let loading = $state(false);
    let error = $state('');

    onMount(() => {
        const m = new URLSearchParams(window.location.search).get('mode');
        if (m === 'signup') mode = 'signup';
    });

    const points = [
        'One account for you — add as many professional roles as you have.',
        'Create or join organizations once you’re in.',
        'You choose what’s public, connections-only or private.'
    ];

    function setMode(next) {
        mode = next;
        error = '';
    }

    async function submit(e) {
        e.preventDefault();
        error = '';
        // TEMPORARY: validation is disabled so the button always proceeds (with or without input).
        // Re-enable before launch: require email + password, 8+ chars on signup, and acceptTerms.
        loading = true;
        try {
            // TODO: replace with your real auth call
            // await fetch(mode === 'signin' ? '/api/auth/login' : '/api/auth/register', { ... });

            // Remember the email so onboarding can show it (frontend-only for now).
            saveAccount({ email: email.trim() });

            // New accounts go through the setup flow; returning users go straight in.
            await goto(mode === 'signup' ? '/onboarding' : '/dashboard');
        } catch (err) {
            error = 'Something went wrong. Please try again.';
        } finally {
            loading = false;
        }
    }

    function continueWithGoogle() {
        // TODO: start Google OAuth flow
    }
</script>

<div class="grid min-h-screen w-full lg:grid-cols-2">
    <!-- ============ LEFT: brand panel ============ -->
    <aside class="hidden flex-col justify-between bg-stone-900 p-10 text-white lg:flex">
        <a href="/" class="flex w-fit items-center gap-2.5">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-orange-600">
                <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                    <circle cx="6" cy="12" r="1.6" fill="white" stroke="none" />
                    <path d="M10.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M14 5.5a9 9 0 0 1 0 13" />
                </svg>
            </span>
            <span class=" text-base font-semibold tracking-tight">Acoustoverse</span>
        </a>

        <div class="max-w-sm">
            <h1 class=" text-4xl font-bold leading-[1.1] tracking-tight">
                Your career in music, all in one place.
            </h1>
            <p class="mt-4 text-sm leading-relaxed text-white/75">
                Profiles, credits, collaborators and opportunities for every role in the industry.
            </p>
        </div>

        <ol class="max-w-sm space-y-2.5 text-xs leading-snug text-white/75">
            {#each points as p, i}
                <li class="flex gap-3">
                    <span class="font-semibold text-orange-300">0{i + 1}</span>
                    <span>{p}</span>
                </li>
            {/each}
        </ol>
    </aside>

    <!-- ============ RIGHT: form ============ -->
    <main class="flex items-center justify-center bg-stone-100 px-6 py-10 dark:bg-stone-900">
        <div class="w-full max-w-[380px]">
            <!-- Mobile logo -->
            <a href="/" class="mb-8 flex w-fit items-center gap-2.5 lg:hidden">
                <span class="grid h-8 w-8 place-items-center rounded-lg bg-orange-600">
                    <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
                        <circle cx="6" cy="12" r="1.6" fill="white" stroke="none" />
                        <path d="M10.5 8.5a5 5 0 0 1 0 7" />
                        <path d="M14 5.5a9 9 0 0 1 0 13" />
                    </svg>
                </span>
                <span class=" text-base font-semibold tracking-tight text-stone-900 dark:text-white">Acoustoverse</span>
            </a>

            <!-- Tabs -->
            <div class="grid grid-cols-2 gap-1 rounded-xl bg-stone-200 p-1 dark:bg-stone-800" role="tablist">
                <button type="button" role="tab" aria-selected={mode === 'signin'}
                        onclick={() => setMode('signin')}
                        class="rounded-lg py-2 text-sm font-semibold transition cursor-pointer
                               {mode === 'signin' ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white' : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'}">
                    Sign in
                </button>
                <button type="button" role="tab" aria-selected={mode === 'signup'}
                        onclick={() => setMode('signup')}
                        class="rounded-lg py-2 text-sm font-semibold transition cursor-pointer
                               {mode === 'signup' ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-white' : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'}">
                    Create account
                </button>
            </div>

            <!-- Heading -->
            <h2 class="mt-7 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
                {mode === 'signin' ? 'Welcome back' : 'Join Acoustoverse'}
            </h2>
            <p class="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
                {mode === 'signin' ? 'Sign in to continue to Acoustoverse.' : 'Free to join. Set up your profile in a few minutes.'}
            </p>

            <!-- Google -->
            <button type="button" onclick={continueWithGoogle}
                    class="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg border border-stone-300 bg-white py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-white dark:hover:bg-stone-700">
                <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                    <path d="M21 12h-9" />
                </svg>
                Continue with Google
            </button>

            <div class="my-5 flex items-center gap-3 text-xs text-stone-500">
                <span class="h-px flex-1 bg-stone-300 dark:bg-stone-700"></span>
                or with email
                <span class="h-px flex-1 bg-stone-300 dark:bg-stone-700"></span>
            </div>

            <!-- Form -->
            <form onsubmit={submit} class="space-y-4" novalidate>
                <p class="text-xs text-stone-500 dark:text-stone-400"><span class="font-semibold text-red-600 dark:text-red-400" aria-hidden="true">*</span> Required</p>
                <div>
                    <label for="email" class="mb-1.5 block text-xs font-medium text-stone-700 dark:text-stone-300">Email<RequiredMark /></label>
                    <input id="email" type="email" aria-required="true" autocomplete="email" placeholder="you@example.com" bind:value={email}
                           class="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white" />
                </div>

                <div>
                    <div class="mb-1.5 flex items-center justify-between">
                        <label for="password" class="text-xs font-medium text-stone-700 dark:text-stone-300">Password<RequiredMark /></label>
                        {#if mode === 'signin'}
                            <a href="/Authentication/forgot-password" class="text-xs font-semibold text-orange-700 hover:underline">Forgot password?</a>
                        {/if}
                    </div>
                    <div class="relative">
                        <input id="password" type={showPassword ? 'text' : 'password'} aria-required="true"
                               autocomplete={mode === 'signin' ? 'current-password' : 'new-password'}
                               placeholder={mode === 'signup' ? 'At least 8 characters' : ''}
                               bind:value={password}
                               class="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-3.5 pr-16 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 dark:border-stone-700 dark:bg-stone-800 dark:text-white" />
                        <button type="button" onclick={() => (showPassword = !showPassword)}
                                class="absolute inset-y-0 right-3 text-xs font-semibold text-stone-500 hover:text-stone-700">
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {#if mode === 'signin'}
                    <label class="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                        <input type="checkbox" bind:checked={keepSignedIn} class="h-4 w-4 rounded border-stone-300 accent-orange-600" />
                        Keep me signed in on this device
                    </label>
                {:else}
                    <label class="flex cursor-pointer items-start gap-2.5 text-xs leading-snug text-stone-700 dark:text-stone-300">
                        <input type="checkbox" bind:checked={acceptTerms} aria-required="true" class="mt-0.5 h-4 w-4 shrink-0 rounded border-stone-300 accent-orange-600" />
                        <span>
                            I agree to the <a href="/terms" class="font-semibold text-orange-700 hover:underline">Terms</a>
                            and <a href="/privacy" class="font-semibold text-orange-700 hover:underline">Privacy policy</a>.<RequiredMark />
                        </span>
                    </label>
                {/if}

                {#if error}
                    <p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">{error}</p>
                {/if}

                <button type="submit" disabled={loading}
                        class="w-full rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer">
                    {#if loading}
                        Please wait…
                    {:else}
                        {mode === 'signin' ? 'Sign in' : 'Create account'}
                    {/if}
                </button>
            </form>
        </div>
    </main>
</div>