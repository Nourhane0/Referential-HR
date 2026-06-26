import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type FieldValue = string | string[] | boolean | number | null | undefined;

interface Field {
  kind: "text" | "textarea" | "select" | "checkbox" | "date" | "creatable" | "relation";
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  niveauOptions?: { value: string; label: string }[];
  besoinOptions?: { value: string; label: string }[];
  hint?: string;
}

export function EntityFormDialog({ open, onOpenChange, title, submitLabel, fields, onSubmit }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  submitLabel: string;
  fields: Field[];
  onSubmit: (v: Record<string, FieldValue>) => void;
}) {
  const [values, setValues] = useState<Record<string, FieldValue>>({});

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(values);
    setValues({});
    onOpenChange(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative max-h-[85vh] w-full max-w-lg overflow-auto rounded-xl border bg-card p-6 shadow-elevated">
        <button onClick={() => onOpenChange(false)} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <h2 className="mb-4 font-display text-xl font-bold">{title}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-1 block text-sm font-medium">{field.label}{field.required && <span className="text-destructive">*</span>}</label>
              {field.kind === "text" && (
                <input
                  type="text"
                  value={(values[field.name] as string) || ""}
                  onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              )}
              {field.kind === "textarea" && (
                <textarea
                  value={(values[field.name] as string) || ""}
                  onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                  placeholder={field.placeholder}
                  rows={3}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              )}
              {field.kind === "select" && (
                <select
                  value={(values[field.name] as string) || ""}
                  onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Choisir...</option>
                  {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )}
              {field.kind === "checkbox" && (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!values[field.name]}
                    onChange={(e) => setValues({ ...values, [field.name]: e.target.checked })}
                    className="h-4 w-4 rounded border-primary"
                  />
                  <span className="text-sm">{field.label}</span>
                </label>
              )}
              {field.kind === "date" && (
                <input
                  type="date"
                  value={(values[field.name] as string) || ""}
                  onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              )}
              {field.hint && <p className="mt-1 text-xs text-muted-foreground">{field.hint}</p>}
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit">{submitLabel}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
