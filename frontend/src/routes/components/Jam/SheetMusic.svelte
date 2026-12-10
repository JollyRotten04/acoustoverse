<script>
    // Sheet music (and sheet + tab) drawn by alphaTab (@coderline/alphatab, pinned 1.9.0, MPL-2.0).
    // Our player stays in charge of time: this component only draws the score and a playhead at
    // the bar and position it's given. alphaTab's own audio player is off.
    // The score is generated from our own excerpt data, never from user input. When uploaded
    // Guitar Pro or MusicXML files arrive, the server must check them before they're served.
    import { onMount, onDestroy, untrack } from 'svelte';

    /**
     * @type {{
     *   tab: import('#lib/jam.js').Tab, bpm: number, withTab?: boolean, scale?: number, transpose?: number,
     *   bar: number, position: number, playing: boolean, onseek?: (bar: number) => void
     * }}
     */
    let { tab, bpm, withTab = false, scale = 1, transpose = 0, bar, position, playing, onseek } = $props();

    // Our technique tags as alphaTex note effects (on a note) and beat effects (on the whole beat).
    const NOTE_FX = /** @type {Record<string, string>} */ ({
        h: 'h', p: 'h', '/': 'sl', '~': 'v', full: 'b (0 4)', half: 'b (0 2)', t: 'tt', PH: 'ph', PM: 'pm'
    });
    const BEAT_FX = /** @type {Record<string, string>} */ ({ dive: 'tb (0 -8)', squeal: 'tb (0 8 0)' });

    /** Builds alphaTex (alphaTab's text format) for the tab: one guitar staff. */
    function toTex() {
        const bars = tab.bars.map((tb, b) => {
            const div = tb.div ?? 8;
            const sec = tab.sections.find((s) => s.from === b + 1);
            const prevHalf = b > 0 && !!tab.bars[b - 1].half;
            const meta = [
                b === 0 ? `\\ks ${tab.keySig} \\tempo ${bpm}` : '',
                b > 0 && !!tb.half !== prevHalf ? `\\tempo ${tb.half ? Math.round(bpm / 2) : bpm}` : '',
                sec ? `\\section "${sec.name}"` : ''
            ].filter(Boolean).join(' ');
            const beats = tb.notes.map((slot, i) => {
                const list = /** @type {import('#lib/jam.js').TabNote[]} */ (!slot ? [] : Array.isArray(slot[0]) ? slot : [slot]);
                const notes = list.map(([str, fret, tech]) => `${fret}.${str + 1}${tech && NOTE_FX[tech] ? `{${NOTE_FX[tech]}}` : ''}`);
                const body = notes.length === 0 ? 'r' : notes.length === 1 ? notes[0] : `(${notes.join(' ')})`;
                const fx = [i === 0 ? `ch "${tb.chord}"` : '', ...list.map(([, , tech]) => (tech ? BEAT_FX[tech] ?? '' : ''))].filter(Boolean);
                return `${body}.${div}${fx.length ? `{${fx.join(' ')}}` : ''}`;
            });
            return `${meta} ${beats.join(' ')}`.trim();
        });
        return `\\track "Lead guitar"\n\\staff {score tabs}\n${bars.join(' |\n')} |`;
    }

    /** @type {HTMLDivElement} */
    let host;
    /** @type {HTMLDivElement} */
    let wrap;
    /** @type {any} */
    let api = null;
    let ready = $state(false);
    let failed = $state(false);
    let renders = $state(0); // bumps after each render so the playhead re-measures

    /** Any CSS colour (Tailwind v4 uses oklch) as rgb(), which alphaTab understands. @param {string} css */
    function toRgb(css) {
        const c = document.createElement('canvas').getContext('2d');
        if (!c) return 'rgb(41,37,36)';
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
        return `rgb(${r},${g},${b})`;
    }

    /** Score colours follow the page's text colour, so dark mode works. */
    function colours() {
        const style = getComputedStyle(wrap);
        const ink = toRgb(style.color);
        const muted = toRgb(style.getPropertyValue('--sheet-muted').trim() || 'rgb(168,162,158)');
        return { mainGlyphColor: ink, secondaryGlyphColor: ink, scoreInfoColor: ink, staffLineColor: muted, barSeparatorColor: muted, barNumberColor: muted };
    }

    function applySettings() {
        if (!api) return;
        api.settings.display.scale = scale;
        api.settings.display.staveProfile = withTab ? 'ScoreTab' : 'Score';
        api.settings.notation.transpositionPitches = [transpose];
        Object.assign(api.settings.display.resources, colours());
        api.updateSettings();
        api.render();
    }

    onMount(async () => {
        try {
            // Browser-only library: loaded here, never during server rendering.
            const alphaTab = await import('@coderline/alphatab');
            api = new alphaTab.AlphaTabApi(host, {
                core: { fontDirectory: '/alphatab/font/', useWorkers: false, engine: 'svg' },
                display: { scale, staveProfile: withTab ? 'ScoreTab' : 'Score', layoutMode: 'page', resources: colours() },
                notation: { transpositionPitches: [transpose] },
                player: { enablePlayer: false }
            });
            api.renderFinished.on(() => {
                ready = true;
                renders += 1;
            });
            api.error.on((/** @type {any} */ e) => {
                console.error('alphaTab', e);
                failed = true;
            });
            loadedTex = toTex();
            api.tex(loadedTex);
        } catch (e) {
            console.error(e);
            failed = true;
        }
    });
    onDestroy(() => api?.destroy());

    // Load the new score when the song changes.
    let loadedTex = '';
    $effect(() => {
        const tex = toTex();
        untrack(() => {
            if (api && tex !== loadedTex) { loadedTex = tex; ready = false; api.tex(tex); }
        });
    });

    // Re-render when the size, stave choice or transposition changes.
    $effect(() => {
        void scale; void withTab; void transpose;
        untrack(() => { if (ready) applySettings(); });
    });

    /** Where the playhead goes: the current bar's box and an x position between note heads. */
    let head = $derived.by(() => {
        void renders;
        if (!ready || !api?.score) return null;
        const lookup = api.renderer?.boundsLookup;
        const beats = api.score.tracks[0]?.staves[0]?.bars[bar]?.voices[0]?.beats;
        if (!lookup || !beats?.length) return null;
        const f = Math.min(beats.length - 0.001, position * beats.length);
        const i = Math.floor(f);
        const cur = lookup.findBeat(beats[i]);
        if (!cur) return null;
        const barBox = cur.barBounds.masterBarBounds.realBounds;
        const next = beats[i + 1] ? lookup.findBeat(beats[i + 1]) : null;
        const x0 = cur.onNotesX;
        const x1 = next ? next.onNotesX : barBox.x + barBox.w - 4;
        return { bar: barBox, x: x0 + (x1 - x0) * (f - i), w: Math.max(14, (x1 - x0) * 0.9) };
    });

    // Keep the current bar on screen (while playing, and after jumping to a section).
    /** @type {HTMLDivElement | undefined} */
    let barEl = $state();
    $effect(() => {
        void bar; void renders;
        barEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    /** Click a note or bar to move the playhead there. @param {MouseEvent} e */
    function seek(e) {
        const lookup = api?.renderer?.boundsLookup;
        if (!lookup) return;
        const r = host.getBoundingClientRect();
        const beat = lookup.getBeatAtPos(e.clientX - r.left, e.clientY - r.top);
        if (beat) onseek?.(beat.voice.bar.index);
    }
</script>

<div bind:this={wrap} class="relative text-stone-900 [--sheet-muted:var(--color-stone-400)] dark:text-stone-100 dark:[--sheet-muted:var(--color-stone-600)]">
    {#if head}
        <!-- Playhead behind the notation, matching the tab view. -->
        <div bind:this={barEl} class="pointer-events-none absolute scroll-mt-20 scroll-mb-48 rounded-md bg-orange-50 ring-1 ring-orange-300 dark:bg-orange-950/40 dark:ring-orange-800" aria-hidden="true"
            style="left:{head.bar.x}px;top:{head.bar.y}px;width:{head.bar.w}px;height:{head.bar.h}px">
            <div class="absolute inset-y-0 left-0 bg-orange-200/50 dark:bg-orange-900/30" style="width:{head.x - head.bar.x}px"></div>
            <div class="absolute inset-y-0 -translate-x-1/2 border-x-2 border-orange-500 bg-orange-300/70 dark:border-orange-400 dark:bg-orange-700/50" style="left:{head.x - head.bar.x}px;width:{head.w}px"></div>
        </div>
    {/if}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (bars can also be reached with the section buttons and position slider) -->
    <div bind:this={host} onclick={seek} class="relative cursor-pointer" aria-label="Sheet music"></div>
    {#if !ready && !failed}<p class="m-0 p-6 text-center text-sm text-stone-500 dark:text-stone-400">Drawing the score…</p>{/if}
    {#if failed}<p role="alert" class="m-0 p-6 text-center text-sm text-red-700 dark:text-red-400">Couldn’t draw the sheet music. Use the Tab view for now.</p>{/if}
</div>
