import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Briefcase, History } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchBox } from "@/components/Filters";
import { Pagination, usePaginated } from "@/components/Pagination";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { CategoriePosteBadge } from "@/components/Badges";
import { AddButton, DeleteButton, EditButton } from "@/components/Crud";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/lib/data";
import { buildGraph } from "@/lib/selectors";
import { isFicheActive } from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/postes")({
  component: PostesPage,
});

function PostesPage() {
  const { data, isLoading } = useData();
  const navigate = useNavigate();
  const g = useMemo(() => buildGraph(data), [data]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const filtered = data.postes.filter((p) =>
    q.trim() === "" || p.intitule.toLowerCase().includes(q.toLowerCase())
  );

  const { slice, pageCount, safePage } = usePaginated(filtered, page);

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Postes"
        subtitle="Déclinaisons organisationnelles des métiers et historique de leurs fiches."
        icon={<Briefcase className="h-5 w-5" />}
        actions={<AddButton label="Poste" onClick={() => {}} />}
      />

      <div className="mb-4">
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Rechercher un poste…" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="Aucun poste trouvé." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((p) => {
            const versions = g.posteFiches.get(p.id) ?? [];
            const active = versions.find((v) => isFicheActive(v));
            const nbMissions = (g.posteMissions.get(p.id) ?? new Set()).size;
            return (
              <div key={p.id} className="relative flex flex-col gap-3 rounded-xl border bg-card p-4 pr-10 shadow-soft transition-shadow hover:shadow-card">
                <div className="absolute right-2 top-2 flex gap-1">
                  <EditButton onClick={() => {}} />
                  <DeleteButton table="poste" id={p.id} name={p.intitule} />
                </div>
                <p className="font-display font-semibold leading-snug pr-6">{p.intitule}</p>
                <div className="flex flex-wrap gap-2">
                  <CategoriePosteBadge categorie={p.categorie} />
                  {active ? (
                    <Badge variant="secondary" className="text-xs">Fiche active v{active.numero_version}</Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs text-muted-foreground">Aucune fiche active</Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="gap-1 text-xs">{nbMissions} missions</Badge>
                  <Badge variant="outline" className="gap-1 text-xs">{versions.length} versions</Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit gap-1.5"
                  onClick={() => navigate({ to: "/fiches", search: { poste: p.id } })}
                >
                  <History className="h-3.5 w-3.5" />
                  Voir l'historique ({versions.length})
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Pagination page={safePage} pageCount={pageCount} total={filtered.length} onPage={setPage} />
    </>
  );
}
