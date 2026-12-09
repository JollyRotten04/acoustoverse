// Shared filter-chip styles, so every filter row in the app looks and behaves the same.
// Compact pills; the selected one uses the soft orange of selected rows elsewhere.

/** A row of chips: one swipeable line on phones (inside the page padding), wrapping from sm. */
export const chipRow =
    'flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible';

const base = 'h-7 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 text-xs font-medium transition-colors';
const on = 'border-orange-600 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300';
const off = 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700';

/** Classes for one chip. @param {boolean} selected */
export const chip = (selected) => `${base} ${selected ? on : off}`;
