<script>
    // The confirmation dialog (see #lib/confirm.svelte.js). Mounted once in the root layout.
    // A native <dialog> opened with showModal(): it traps focus, closes on Escape (answering
    // "no"), and makes the rest of the page inert while it's open.
    import { tick } from 'svelte';
    import { useConfirm } from '#lib/confirm.svelte.js';

    const confirm = useConfirm();
    /** @type {HTMLDialogElement | undefined} */
    let dialog = $state();
    /** @type {HTMLButtonElement | undefined} */
    let cancelButton = $state();
    /** @type {Element | null} */
    let returnFocus = null;

    $effect(() => {
        const c = confirm.current;
        if (!dialog) return;
        if (c && !dialog.open) {
            returnFocus = document.activeElement;
            dialog.showModal();
            // The safe choice gets focus first, so Enter doesn't confirm by accident.
            tick().then(() => cancelButton?.focus());
        } else if (!c && dialog.open) {
            dialog.close();
            if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus();
        }
    });
</script>

<dialog
    bind:this={dialog}
    aria-labelledby="confirm-title"
    aria-describedby={confirm.current?.body ? 'confirm-body' : undefined}
    oncancel={(e) => { e.preventDefault(); confirm.answer(false); }}
    onclick={(e) => { if (e.target === dialog) confirm.answer(false); }}
    class="confirm-dialog m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-black/40 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
>
    {#if confirm.current}
        {@const c = confirm.current}
        <div class="p-5">
            <div class="flex items-start gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full {c.tone === 'danger' ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400' : 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400'}" aria-hidden="true">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        {#if c.tone === 'danger'}<path d="M12 3l10 18H2zM12 10v4M12 17h.01" />{:else}<path d="M12 21a9 9 0 100-18 9 9 0 000 18zM9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01" />{/if}
                    </svg>
                </span>
                <div class="min-w-0 flex-1">
                    <h2 id="confirm-title" class="m-0 text-base font-bold">{c.title}</h2>
                    {#if c.body}<p id="confirm-body" class="m-0 mt-1 text-sm text-stone-600 dark:text-stone-400">{c.body}</p>{/if}
                </div>
            </div>
            <div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button bind:this={cancelButton} type="button" onclick={() => confirm.answer(false)}
                        class="h-10 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">{c.cancelLabel}</button>
                <button type="button" onclick={() => confirm.answer(true)}
                        class="h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold text-white {c.tone === 'danger' ? 'bg-red-700 hover:bg-red-800' : 'bg-orange-600 hover:bg-orange-700'}">{c.confirmLabel}</button>
            </div>
        </div>
    {/if}
</dialog>

<style>
    /* Fade in and out with the backdrop (skipped for reduced motion). */
    .confirm-dialog[open] { animation: confirm-in 160ms ease-out; }
    .confirm-dialog[open]::backdrop { animation: confirm-fade 160ms ease-out; }
    @keyframes confirm-in { from { opacity: 0; transform: translateY(6px) scale(0.98); } }
    @keyframes confirm-fade { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
        .confirm-dialog[open], .confirm-dialog[open]::backdrop { animation: none; }
    }
</style>
