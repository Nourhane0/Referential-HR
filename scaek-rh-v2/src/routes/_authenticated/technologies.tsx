import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Cpu, Search } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { AddButton, EditButton, DeleteButton } from "@/components/Crud";
import { useData } from "@/lib/data";
import { buildGraph } from "@/lib/selectors";

export const Route = createFileRoute("/_authenticated/technologies")({
  component: TechnologiesPage,
});

function TechnologiesPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useData();
  const g = useMemo(() => buildGraph(data), [data]);
  const [q, setQ] = useState("");

  const filtered = data.technologies.filter((t) =>
    q.trim() === "" || t.intitule.toLowerCase().includes(q.toLowerCase()) || t.description.toLowerCase().includes(q.toLowerCase())
  );

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title={t("technologies.title")}
        subtitle={t("technologies.subtitle")}
        icon={<Cpu className="h-5 w-5" />}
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
        <EmptyState message="Aucune technologie trouvée." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tech) => {
            const postesCount = g.technoPostes.get(tech.id)?.size ?? 0;
            return (
              <div key={tech.id} className="relative rounded-xl border bg-card p-5 shadow-soft transition-shadow hover:shadow-card">
                <div className="absolute right-3 top-3 flex gap-1">
                  <EditButton onClick={() => {}} />
                  <DeleteButton table="technologie" id={tech.id} name={tech.intitule} />
                </div>
                <h3 className="font-display text-lg font-semibold pr-8">{tech.intitule}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{tech.description}</p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                  <Cpu className="h-3 w-3" />
                  {postesCount} postes
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
