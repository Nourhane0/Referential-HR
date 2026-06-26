import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { MultiSelectFilter, SearchBox, ActiveFilters } from "@/components/Filters";
import { Pagination, usePaginated } from "@/components/Pagination";
import { DetailDialog, DetailSection, DetailText } from "@/components/DetailDialog";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { CategorieCompetenceBadge } from "@/components/Badges";
import { AddButton, DeleteButton, EditButton } from "@/components/Crud";
import { EntityFormDialog, type FieldValue } from "@/components/EntityForm";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/lib/data";
import { useCrud } from "@/lib/mutations";
import { buildGraph } from "@/lib/selectors";
import {
  CATEGORIES_COMPETENCE,
  CATEGORIE_COMPETENCE_LABEL,
  type CategorieCompetence,
  type Competence,
} from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/competences")({
  component: CompetencesPage,
});

const intersects = (s: Set<string>, arr: string[]) =>
  arr.length === 0 || arr.some((a) => s.has(a));

function CompetencesPage() {
  const { data, isLoading } = useData();
  const { create } = useCrud();
  const g = useMemo(() => buildGraph(data), [data]);

  const [q, setQ] = useState("");
  const [posteF, setPosteF] = useState<string[]>([]);
  const [metierF, setMetierF] = useState<string[]>([]);
  const [technoF, setTechnoF] = useState<string[]>([]);
  const [missionF, setMissionF] = useState<string[]>([]);
  const [catF, setCatF] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Competence | null>(null);
  const [adding, setAdding] = useState(false);

  async function handleCreate(v: Record<string, FieldValue>) {
    try {
      await create("competence", {
        description: v.description as string,
        categorie: (v.categorie as CategorieCompetence) || "savoir",
        formation_base: (v.formation_base as string) || null,
        experience_requise: (v.experience_requise as string) || null,
        introduction_futur: !!v.introduction_futur,
      });
      toast.success("Compétence ajoutée.");
      setAdding(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de la création.");
    }
  }

  const derived = useMemo(() => {
    const metiers = new Map<string, Set<string>>();
    const technos = new Map<string, Set<string>>();
    const missions = new Map<string, Set<string>>();
    for (const c of data.competences) {
      const ms = new Set<string>(), ts = new Set<string>(), mis = new Set<string>();
      for (const pid of g.competencePostes.get(c.id) ?? []) {
        for (const mid of g.posteMetiers.get(pid) ?? []) ms.add(mid);
        for (const tid of g.posteTechnos.get(pid) ?? []) ts.add(tid);
        for (const misId of g.posteMissions.get(pid) ?? []) mis.add(misId);
      }
      metiers.set(c.id, ms); technos.set(c.id, ts); missions.set(c.id, mis);
    }
    return { metiers, technos, missions };
  }, [data.competences, g]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.competences.filter((c) => {
      if (needle && !c.description.toLowerCase().includes(needle)) return false;
      if (catF.length && !catF.includes(c.categorie)) return false;
      if (!intersects(g.competencePostes.get(c.id) ?? new Set(), posteF)) return false;
      if (!intersects(derived.metiers.get(c.id) ?? new Set(), metierF)) return false;
      if (!intersects(derived.technos.get(c.id) ?? new Set(), technoF)) return false;
      if (!intersects(derived.missions.get(c.id) ?? new Set(), missionF)) return false;
      return true;
    });
  }, [data.competences, q, posteF, metierF, technoF, missionF, catF, g, derived]);

  const { slice, pageCount, safePage } = usePaginated(filtered, page);
  const activeCount = posteF.length + metierF.length + technoF.length + missionF.length + catF.length;

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Compétences"
        subtitle="Référentiel des savoirs, savoir-faire et savoir-être."
        icon={<GraduationCap className="h-5 w-5" />}
        actions={<AddButton label="Compétence" onClick={() => setAdding(true)} />}
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Rechercher une compétence…" />
        <MultiSelectFilter label="Poste" selected={posteF} onChange={(v) => { setPosteF(v); setPage(1); }} options={data.postes.map((p) => ({ value: p.id, label: p.intitule }))} />
        <MultiSelectFilter label="Métier" selected={metierF} onChange={(v) => { setMetierF(v); setPage(1); }} options={data.metiers.map((m) => ({ value: m.id, label: m.intitule }))} />
        <MultiSelectFilter label="Technologie" selected={technoF} onChange={(v) => { setTechnoF(v); setPage(1); }} options={data.technologies.map((t) => ({ value: t.id, label: t.intitule }))} />
        <MultiSelectFilter label="Mission" selected={missionF} onChange={(v) => { setMissionF(v); setPage(1); }} options={data.missions.map((m) => ({ value: m.id, label: m.intitule }))} />
        <ActiveFilters count={activeCount} onClear={() => { setPosteF([]); setMetierF([]); setTechnoF([]); setMissionF([]); setCatF([]); }} />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-lg border bg-muted/30 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Catégorie</span>
        {CATEGORIES_COMPETENCE.map((c) => (
          <label key={c} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={catF.includes(c)}
              onCheckedChange={(v) => {
                setPage(1);
                setCatF((prev) => (v ? [...prev, c] : prev.filter((x) => x !== c)));
              }}
            />
            {CATEGORIE_COMPETENCE_LABEL[c]}
          </label>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="Aucune compétence ne correspond à votre recherche." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelected(c)}
              className="relative flex cursor-pointer flex-col gap-2 rounded-xl border bg-card p-4 pr-10 text-left shadow-soft transition-shadow hover:shadow-card"
            >
              <div className="absolute right-2 top-2 flex gap-1">
                <EditButton onClick={() => {}} />
                <DeleteButton table="competence" id={c.id} name={c.description} />
              </div>
              <p className="font-display font-semibold leading-snug pr-6">{c.description}</p>
              <CategorieCompetenceBadge categorie={c.categorie} />
              <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                {c.formation_base && <p>Formation : {c.formation_base}</p>}
                {c.experience_requise && <p>Expérience : {c.experience_requise}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={safePage} pageCount={pageCount} total={filtered.length} onPage={setPage} />

      {selected && <CompetenceDetail competence={selected} onClose={() => setSelected(null)} data={data} g={g} />}

      <EntityFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Ajouter une compétence"
        submitLabel="Ajouter"
        fields={[
          { kind: "textarea", name: "description", label: "Description", required: true },
          { kind: "select", name: "categorie", label: "Catégorie", options: CATEGORIES_COMPETENCE.map((c) => ({ value: c, label: CATEGORIE_COMPETENCE_LABEL[c] })) },
          { kind: "text", name: "formation_base", label: "Formation de base" },
          { kind: "text", name: "experience_requise", label: "Expérience requise" },
          { kind: "checkbox", name: "introduction_futur", label: "Compétence à introduire (futur)" },
        ]}
        onSubmit={handleCreate}
      />
    </>
  );
}

function CompetenceDetail({ competence, onClose, data, g }: { competence: Competence; onClose: () => void; data: any; g: any }) {
  const posteIds = [...(g.competencePostes.get(competence.id) ?? [])];
  const postes = data.postes.filter((p: any) => posteIds.includes(p.id));
  const metierIds = new Set<string>();
  posteIds.forEach((pid) => (g.posteMetiers.get(pid) ?? []).forEach((m: string) => metierIds.add(m)));
  const metiers = data.metiers.filter((m: any) => metierIds.has(m.id));

  return (
    <DetailDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={competence.description}
      badges={<CategorieCompetenceBadge categorie={competence.categorie} />}
    >
      <DetailSection label="Formation de base">
        <DetailText>{competence.formation_base ?? undefined}</DetailText>
      </DetailSection>
      <DetailSection label="Expérience requise">
        <DetailText>{competence.experience_requise ?? undefined}</DetailText>
      </DetailSection>
      {competence.introduction_futur && (
        <Badge variant="secondary">Compétence à introduire (futur)</Badge>
      )}
      <DetailSection label={`Postes concernés (${postes.length})`}>
        <div className="flex flex-wrap gap-2">
          {postes.length ? postes.map((p: any) => <Badge key={p.id} variant="outline">{p.intitule}</Badge>) : <DetailText />}
        </div>
      </DetailSection>
      <DetailSection label={`Métiers (${metiers.length})`}>
        <div className="flex flex-wrap gap-2">
          {metiers.length ? metiers.map((m: any) => <Badge key={m.id} variant="outline">{m.intitule}</Badge>) : <DetailText />}
        </div>
      </DetailSection>
    </DetailDialog>
  );
}
