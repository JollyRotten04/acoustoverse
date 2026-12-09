<script>
    // Uploads are checked here for quick feedback only. The API must re-check type and size,
    // scan the file, and store it with the chosen access level enforced on every download.

    const ALLOWED = ['.wav', '.aif', '.aiff', '.flac', '.mp3', '.pdf', '.zip', '.txt', '.mid', '.midi', '.xlsx', '.docx'];
    const MAX_BYTES = 500 * 1024 * 1024;

    /** @type {{ files: { id: number, name: string, addedBy: string, updated: string, access: string }[], canManage?: boolean, onupload?: (file: { name: string, access: string }) => void }} */
    let { files, canManage = false, onupload = () => {} } = $props();

    /** @type {HTMLInputElement | undefined} */
    let input = $state();
    let access = $state('Participants');
    let message = $state('');
    let failed = $state(false);

    /** @param {Event} event */
    function pick(event) {
        const el = /** @type {HTMLInputElement} */ (event.currentTarget);
        const file = el.files?.[0];
        el.value = '';
        message = '';
        failed = false;
        if (!file) return;
        const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
        if (!ALLOWED.includes(ext)) {
            failed = true;
            message = `That file type isn’t supported. Use ${ALLOWED.join(', ')}.`;
            return;
        }
        if (file.size > MAX_BYTES) {
            failed = true;
            message = 'Files can be up to 500 MB.';
            return;
        }
        // Only the name is kept; it's rendered as text, never as HTML.
        onupload({ name: file.name.slice(0, 120), access });
        message = `Added “${file.name}”.`;
    }
</script>

<section class="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-stone-900 dark:text-stone-100">Files</h2>
        <div class="flex items-center gap-2">
            {#if canManage}
                <label for="upload-access" class="sr-only">Who can access the upload</label>
                <select id="upload-access" bind:value={access} class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-2 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
                    <option>Participants</option>
                    <option>Owners &amp; leads</option>
                </select>
            {/if}
            <button type="button" onclick={() => input?.click()} class="h-9 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800">
                Upload
            </button>
            <input bind:this={input} type="file" accept={ALLOWED.join(',')} class="hidden" onchange={pick} />
        </div>
    </div>

    {#if message}
        <p class="mt-2 text-xs {failed ? 'text-red-600 dark:text-red-400' : 'text-teal-700 dark:text-teal-400'}" role={failed ? 'alert' : 'status'}>{message}</p>
    {/if}

    <div class="mt-3 overflow-x-auto">
        <table class="w-full min-w-[520px] text-left text-sm">
            <thead>
                <tr class="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:text-stone-400">
                    <th scope="col" class="px-3 py-2 font-semibold">Name</th>
                    <th scope="col" class="px-3 py-2 font-semibold">Added by</th>
                    <th scope="col" class="px-3 py-2 font-semibold">Updated</th>
                    <th scope="col" class="px-3 py-2 font-semibold">Access</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-stone-200 dark:divide-stone-800">
                {#each files as f (f.id)}
                    <tr>
                        <td class="px-3 py-2.5 font-medium text-stone-900 dark:text-stone-100">{f.name}</td>
                        <td class="px-3 py-2.5 text-stone-700 dark:text-stone-300">{f.addedBy}</td>
                        <td class="px-3 py-2.5 text-stone-700 dark:text-stone-300">{f.updated}</td>
                        <td class="px-3 py-2.5 text-stone-500 dark:text-stone-400">{f.access}</td>
                    </tr>
                {:else}
                    <tr><td colspan="4" class="px-3 py-6 text-center text-sm text-stone-500 dark:text-stone-400">No files yet.</td></tr>
                {/each}
            </tbody>
        </table>
    </div>
</section>
