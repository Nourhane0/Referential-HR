import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Target, Search, Calendar } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { AddButton, EditButton, DeleteButton } from "@/components/Crud";
import { useData } from "@/lib/data";
import { buildGraph } from "@/lib/selectors";

export const Route = createFileRoute("/_authenticated/missions")({
  component: MissionsPage,
});

function MissionsPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useData();
  const g = useMemo(() => buildGraph(data), [data]);
  const [q, setQ] = useState("");

  const filtered = data.missions.filter((m) =>
    q.trim() === "" || m.intitule.toLowerCase().includes(q.toLowerCase())
  );

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title={t("missions.title")}
        subtitle={t("missions.subtitle")}
        icon={<Target className="h-5 w-5" />}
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
        <EmptyState message="Aucune mission trouvée." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((mission) => {
            const posteIds = g.missionPostes.get(mission.id) ?? new Set();
            const postes = data.postes.filter((p) => posteIds.has(p.id));
            return (
              <div key={mission.id} className="relative rounded-xl border bg-card p-5 shadow-soft transition-shadow hover:shadow-card">
                <div className="absolute right-3 top-3 flex gap-1">
                  <EditButton onClick={() => {}} />
                  <DeleteButton table="mission" id={mission.id} name={mission.intitule} />
                </div>
                <h3 className="font-display text-lg font-semibold pr-8">{mission.intitule}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{mission.description}</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {mission.date_debut ?? "—"} → {mission.date_fin ?? t("missions.enCours")}
                </div>
                {postes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {postes.map((p) => (
                      <span key={p.id} className="rounded-full bg-secondary px-2 py-0.5 text-[11px]">{p.intitule}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
