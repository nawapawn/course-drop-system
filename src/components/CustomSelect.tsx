import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badgeClass?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  variant?: "default" | "compact";
  triggerClassName?: string;
  align?: "left" | "right";
}

export default function CustomSelect({
  value,
  onChange,
  options,
  variant = "default",
  triggerClassName = "",
  align = "left",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${variant === "default" ? "w-full" : "inline-block"}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={
          variant === "compact"
            ? `inline-flex items-center justify-between gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer outline-none focus:ring-2 focus:ring-mju-green/20 ${triggerClassName}`
            : `w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white text-sm font-medium text-slate-800 transition-all cursor-pointer outline-none ${
                open
                  ? "bg-white border-mju-green ring-4 ring-mju-green/10"
                  : "hover:border-slate-300"
              } ${triggerClassName}`
        }
      >
        <span className="flex items-center gap-2 truncate">
          {variant === "default" && selected?.badgeClass && (
            <span
              className={`inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-md text-[11px] font-bold border ${selected.badgeClass}`}
            >
              {selected.value}
            </span>
          )}
          <span className="truncate">
            {variant === "compact" ? selected?.value : selected?.label}
          </span>
        </span>
        <svg
          className={`w-4 h-4 flex-shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-mju-green" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 mt-1.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-xl p-1.5 animate-fade-in ${
            variant === "compact" ? "min-w-[120px]" : "w-full min-w-[210px]"
          } ${align === "right" ? "right-0" : "left-0"}`}
        >
          <div className="max-h-60 overflow-y-auto space-y-0.5">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs sm:text-[13px] transition-all cursor-pointer ${
                    isSelected
                      ? "bg-mju-light text-mju-dark font-semibold"
                      : "text-slate-700 hover:bg-slate-100/80 font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {opt.badgeClass && (
                      <span
                        className={`inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-md text-[11px] font-bold border ${opt.badgeClass}`}
                      >
                        {opt.value}
                      </span>
                    )}
                    <span className="truncate">
                      {variant === "compact" ? opt.sublabel || opt.value : opt.label}
                    </span>
                  </span>

                  {isSelected && (
                    <svg
                      className="w-4 h-4 text-mju-green flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
