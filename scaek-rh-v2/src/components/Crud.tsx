import { useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCrud } from "@/lib/mutations";
import { toast } from "sonner";

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button onClick={onClick} className="gap-1.5">
      <Plus className="h-4 w-4" />
      {label}
    </Button>
  );
}

export function EditButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClick} className={className}>
      <Pencil className="h-4 w-4" />
    </Button>
  );
}

export function DeleteButton({
  table,
  id,
  name,
  variant = "icon",
  className,
}: {
  table: string;
  id: string;
  name: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { remove } = useCrud();

  async function handleDelete() {
    try {
      await remove(table, id);
      toast.success(`${name} supprimé.`);
      setOpen(false);
    } catch (e) {
      toast.error("Échec de la suppression.");
    }
  }

  return (
    <>
      <Button
        variant={variant === "icon" ? "ghost" : "outline"}
        size={variant === "icon" ? "icon" : "sm"}
        onClick={() => setOpen(true)}
        className={className}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
        {variant === "full" && <span className="ml-1.5">Supprimer</span>}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer <strong>{name}</strong> ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
