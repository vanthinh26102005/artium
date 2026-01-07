export const getInputClasses = (hasError?: boolean) =>
  [
    "w-full rounded-2xl border bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition",
    hasError
      ? "border-rose-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
      : "border-slate-200 focus:border-slate-300 focus:ring-2 focus:ring-slate-200",
  ].join(" ");

export const getChipClasses = (selected: boolean) =>
  [
    "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition",
    selected
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-800",
  ].join(" ");
