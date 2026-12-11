export default function Logo({ dark = false, compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-sm shadow-emerald-500/30">
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 14l4-4 3 3 5-6 4 4" />
          <circle cx="17" cy="6" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Fit<span className="text-emerald-500">Saathi</span>
          </span>
          <span
            className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Campus
          </span>
        </div>
      )}
    </div>
  );
}
