import { motion } from "framer-motion";
import { Loader2, SearchX } from "lucide-react";

export function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-64 items-center justify-center"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </motion.div>
  );
}

export function EmptyState({ message = "Aucun résultat." }: { message?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30"
    >
      <SearchX className="h-10 w-10 text-muted-foreground/50" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </motion.div>
  );
}
