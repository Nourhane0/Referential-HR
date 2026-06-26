import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Briefcase, Search } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { AddButton, EditButton, DeleteButton } from "@/components/Crud";
import { useData } from "@/lib/data";
import { buildGraph } from "@/lib/selectors";

export const Route = createFileRoute("/_authenticated/metiers")({
  component: MetiersPage,
});

function MetiersPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useData();
  const g = useMemo(() => buildGraph(data), [data]);
  const [q, setQ] = useState("");

  const filtered = data.metiers.filter((m) =>
    q.trim() === "" || m.intitule.toLowerCase().includes(q.toLowerCase())
  );

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title={t("metiers.title")}
        subtitle={t("metiers.subtitle")}
        icon={<Briefcase className="h-5 w-5" />}
        actions={<AddButton label={t("common.add")} onClick={() => {}} />}
      />

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("common.search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full max-w-md rounded-lg border bg-background py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="Aucun métier trouvé." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((metier) => {
            const postesCount = g.metierPostes.get(metier.id)?.size ?? 0;
            return (
              <div key={metier.id} className="relative rounded-xl border bg-card p-5 shadow-soft transition-shadow hover:shadow-card">
                <div className="absolute right-3 top-3 flex gap-1">
                  <EditButton onClick={() => {}} />
                  <DeleteButton table="metier" id={metier.id} name={metier.intitule} />
                </div>
                <h3 className="font-display text-lg font-semibold pr-8">{metier.intitule}</h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {metier.appelations.join(", ") || "—"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{metier.domaine_expertise}</p>
                {metier.famille_libelle && (
                  <span className="mt-2 inline-block rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                    {metier.famille_libelle}
                  </span>
                )}
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Briefcase className="h-3.5 w-3.5" />
                  {postesCount} {t("metiers.postes")}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
