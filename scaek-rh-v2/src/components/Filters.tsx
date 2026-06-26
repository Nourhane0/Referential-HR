import { X } from "lucide-react";
import { useState } from "react";

interface Option { value: string; label: string; }

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Rechercher..."}
        className="w-[240px] rounded-lg border bg-background py-2 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {value && (
        <button onClick={() => onChange("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function MultiSelectFilter({ label, selected, onChange, options }: { label: string; selected: string[]; onChange: (v: string[]) => void; options: Option[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm hover:bg-accent"
      >
        {label}
        {selected.length > 0 && <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">{selected.length}</span>}
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-56 rounded-lg border bg-popover p-2 shadow-lg">
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-accent">
              <input
                type="checkbox"
                checked={selected.includes(o.value)}
                onChange={(e) => {
                  if (e.target.checked) onChange([...selected, o.value]);
                  else onChange(selected.filter((s) => s !== o.value));
                }}
                className="h-4 w-4 rounded border-primary"
              />
              {o.label}
            </label>
          ))}
          <button onClick={() => setOpen(false)} className="mt-2 w-full rounded bg-secondary py-1 text-xs">Fermer</button>
        </div>
      )}
    </div>
  );
}

export function ActiveFilters({ count, onClear }: { count: number; onClear: () => void }) {
  if (count === 0) return null;
  return (
    <button onClick={onClear} className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive hover:bg-destructive/10">
      <X className="h-3.5 w-3.5" />
      {count} filtre{count > 1 ? "s" : ""}
    </button>
  );
}
