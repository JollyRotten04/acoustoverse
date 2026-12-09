<script>
    import '../../layout.css';
    import Header from '../../components/Header.svelte';
    import { DRAFT_NOTICE, legalDocs } from '#lib/legal.js';

    let { data } = $props();
    let doc = $derived(data.doc);
</script>

<div class="flex h-full flex-col">
    <Header />

    <div class="flex-1 p-4 px-4 lg:px-16">
        <nav aria-label="Breadcrumb" class="text-sm text-stone-500 dark:text-stone-400">
            <a href="/settings?section=legal" class="text-orange-700 hover:underline dark:text-orange-400">Policies &amp; guidelines</a> / {doc.title}
        </nav>

        <div class="mt-3 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
            <article class="max-w-3xl rounded-xl border border-stone-200 bg-white p-4 sm:p-6 dark:border-stone-800 dark:bg-stone-900">
                <h1 class="m-0 text-2xl leading-9 font-bold text-stone-900 dark:text-stone-100">{doc.title}</h1>
                <p class="m-0 mt-1 text-sm text-stone-500 dark:text-stone-400">{doc.summary}</p>

                <p role="note" class="m-0 mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                    {DRAFT_NOTICE}
                </p>

                <ol class="m-0 mt-6 list-none space-y-5 p-0">
                    {#each doc.sections as s, i}
                        <li>
                            <h2 class="m-0 text-base font-bold text-stone-900 dark:text-stone-100">{i + 1}. {s.heading}</h2>
                            <p class="m-0 mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{s.body}</p>
                        </li>
                    {/each}
                </ol>
            </article>

            <aside class="rounded-xl border border-stone-200 bg-white p-2 dark:border-stone-800 dark:bg-stone-900" aria-label="Other policies">
                <p class="m-0 px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Policies</p>
                <ul class="m-0 list-none p-0">
                    {#each legalDocs as d (d.slug)}
                        <li>
                            <a href="/legal/{d.slug}" aria-current={d.slug === doc.slug ? 'page' : undefined}
                               class="block rounded-lg px-3 py-2 text-sm {d.slug === doc.slug ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-400' : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'}">{d.title}</a>
                        </li>
                    {/each}
                </ul>
            </aside>
        </div>
    </div>
</div>
