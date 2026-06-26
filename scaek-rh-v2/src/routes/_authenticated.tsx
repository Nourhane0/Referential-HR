import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: () => {
    return { user: { id: "1", nom: "Benali", prenom: "Karim", role: "Administrateur" } };
  },
  component: () => null,
});
