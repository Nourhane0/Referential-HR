import { X } from "lucide-react";
import { ReactNode } from "react";

export function DetailDialog({ open, onOpenChange, title, badges, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; badges?: ReactNode; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative max-h-[85vh] w-full max-w-2xl overflow-auto rounded-xl border bg-card p-6 shadow-elevated">
        <button onClick={() => onOpenChange(false)} className="absolute right-4 top-4 rounded-sm text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {badges}
        </div>
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
}

export function DetailSection({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {icon}
        {label}
      </h3>
      <div className="text-sm">{children}</div>
    </div>
  );
}

export function DetailText({ children }: { children?: ReactNode }) {
  if (!children) return <p className="text-sm text-muted-foreground italic">—</p>;
  return <p className="text-sm">{children}</p>;
}
