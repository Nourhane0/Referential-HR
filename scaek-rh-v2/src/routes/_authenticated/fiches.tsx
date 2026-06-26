import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Target,
  GraduationCap,
  ClipboardCheck,
  CalendarRange,
  User,
  Printer,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DetailSection, DetailText } from "@/components/DetailDialog";
import { LoadingState, EmptyState } from "@/components/StateViews";
import { NiveauBadge, BesoinBadge, CategoriePosteBadge } from "@/components/Badges";
import { AddButton, DeleteButton } from "@/components/Crud";
import { useCanEdit } from "@/lib/mutations";
import { EntityFormDialog, type FieldValue } from "@/components/EntityForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useData } from "@/lib/data";
import { useCrud } from "@/lib/mutations";
import { buildGraph } from "@/lib/selectors";
import {
  ROLE_SIGNATURE_LABEL,
  NIVEAU_LABEL,
  BESOIN_LABEL,
  CATEGORIE_POSTE_LABEL,
  employeNom,
  isFicheActive,
  initials,
} from "@/lib/domain";

interface Search {
  poste?: string;
  version?: string;
}

export const Route = createFileRoute("/_authenticated/fiches")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    poste: typeof s.poste === "string" ? s.poste : undefined,
    version: typeof s.version === "string" ? s.version : undefined,
  }),
  component: FichesPage,
});

function FichesPage() {
  const { data, isLoading } = useData();
  const navigate = useNavigate();
  const { create } = useCrud();
  const canEdit = useCanEdit();
  const { poste: posteParam, version: versionParam } = Route.useSearch();
  const g = useMemo(() => buildGraph(data), [data]);
  const [adding, setAdding] = useState(false);
  const [addingSig, setAddingSig] = useState(false);

  async function handleCreate(v: Record<string, FieldValue>) {
    try {
      const row = await create("fiche_poste", {
        poste_id: v.poste_id as string,
        numero_version: (v.numero_version as string) || "1.0",
        date_debut_validite: (v.date_debut_validite as string) || undefined,
        exigences_professionnelles: (v.exigences_professionnelles as string) || null,
        taches: (v.taches as string) || null,
        responsabilites: (v.responsabilites as string) || null,
        autorite: (v.autorite as string) || null,
        relations_fonctionnelles: (v.relations_fonctionnelles as string) || null,
        hierarchie_interim: (v.hierarchie_interim as string) || null,
      });
      toast.success("Fiche de poste créée.");
      navigate({ to: "/fiches", search: { version: row.version_id } });
    } catch (e) {
      toast.error("Échec de la création.");
    }
  }

  async function handleCreateSignature(v: Record<string, FieldValue>) {
    if (!current) return;
    try {
      await create("signature", {
        version_id: current.version_id,
        role: v.role as string,
        employe_id: (v.employe_id as string) || null,
        date_signature: (v.date_signature as string) || undefined,
        statut: (v.statut as string) || null,
        commentaire: (v.commentaire as string) || null,
        created_by: "e1",
      });
      toast.success("Signature ajoutée.");
      setAddingSig(false);
    } catch (e) {
      toast.error("Échec de la création.");
    }
  }

  const postesWithFiches = useMemo(
    () => data.postes.filter((p) => (g.posteFiches.get(p.id)?.length ?? 0) > 0),
    [data.postes, g]
  );

  let posteId = posteParam;
  if (versionParam) {
    const f = data.fiches.find((x) => x.version_id === versionParam);
    if (f) posteId = f.poste_id;
  }
  if (!posteId && postesWithFiches.length) posteId = postesWithFiches[0].id;

  const poste = data.postes.find((p) => p.id === posteId) ?? null;

  const versions = useMemo(() => {
    const arr = [...(posteId ? g.posteFiches.get(posteId) ?? [] : [])];
    arr.sort((a, b) => (a.date_debut_validite ?? "").localeCompare(b.date_debut_validite ?? ""));
    return arr;
  }, [posteId, g]);

  let current =
    versions.find((v) => v.version_id === versionParam) ??
    versions.find(isFicheActive) ??
    versions[versions.length - 1] ??
    null;

  const idx = current ? versions.findIndex((v) => v.version_id === current!.version_id) : -1;
  const prev = idx > 0 ? versions[idx - 1] : null;
  const next = idx >= 0 && idx < versions.length - 1 ? versions[idx + 1] : null;

  const competences = current ? g.ficheCompetences.get(current.version_id) ?? [] : [];
  const compById = new Map(data.competences.map((c) => [c.id, c]));
  const missions = current
    ? data.missions.filter((m) => m.version_id === current!.version_id)
    : [];
  const signatures = current
    ? data.signatures.filter((s) => s.version_id === current!.version_id)
    : [];
  const empById = new Map(data.employes.map((e) => [e.id, e]));

  const hasSignature = signatures.length > 0;

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Fiches de poste"
        subtitle="Consultation détaillée et historique des versions (validité dans le temps)."
        icon={<FileText className="h-5 w-5" />}
        actions={
          <>
            <Select
              value={posteId ?? undefined}
              onValueChange={(v) => navigate({ to: "/fiches", search: { poste: v } })}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Choisir un poste" />
              </SelectTrigger>
              <SelectContent>
                {postesWithFiches.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.intitule}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <AddButton label="Fiche" onClick={() => setAdding(true)} />
          </>
        }
      />

      {!poste || !current ? (
        <EmptyState message="Aucune fiche de poste à afficher." />
      ) : (
        <div className="space-y-6">
          {/* En-tête fiche + navigation versions */}
          <div className="rounded-xl border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">{poste.intitule}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CategoriePosteBadge categorie={poste.categorie} />
                  <Badge variant="secondary">Version {current.numero_version}</Badge>
                  {isFicheActive(current) ? (
                    <Badge className="bg-skill/15 text-skill border-skill/30" variant="outline">Active</Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">Archivée</Badge>
                  )}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CalendarRange className="h-4 w-4" />
                  Validité : {current.date_debut_validite} → {current.date_fin_validite ?? "en cours"}
                </p>
                {current.employe_id && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    Titulaire : {employeNom(empById.get(current.employe_id))}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={!prev} onClick={() => prev && navigate({ to: "/fiches", search: { version: prev.version_id } })}>
                  <ChevronLeft className="h-4 w-4" /> Précédente
                </Button>
                <span className="text-xs text-muted-foreground">{idx + 1} / {versions.length}</span>
                <Button variant="outline" size="sm" disabled={!next} onClick={() => next && navigate({ to: "/fiches", search: { version: next.version_id } })}>
                  Suivante <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="default" size="sm" className="gap-1.5" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Imprimer
                </Button>
                <DeleteButton table="fiche_poste" id={current.version_id} name={`${poste.intitule} — v${current.numero_version}`} variant="full" />
              </div>
            </div>
          </div>

          {/* Contenu détaillé */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5 rounded-xl border bg-card p-5 shadow-soft">
              <DetailSection label="Exigences professionnelles"><DetailText>{current.exigences_professionnelles ?? undefined}</DetailText></DetailSection>
              <DetailSection label="Tâches"><DetailText>{current.taches ?? undefined}</DetailText></DetailSection>
              <DetailSection label="Responsabilités"><DetailText>{current.responsabilites ?? undefined}</DetailText></DetailSection>
            </div>
            <div className="space-y-5 rounded-xl border bg-card p-5 shadow-soft">
              <DetailSection label="Autorité"><DetailText>{current.autorite ?? undefined}</DetailText></DetailSection>
              <DetailSection label="Relations fonctionnelles"><DetailText>{current.relations_fonctionnelles ?? undefined}</DetailText></DetailSection>
              <DetailSection label="Hiérarchie / Intérim"><DetailText>{current.hierarchie_interim ?? undefined}</DetailText></DetailSection>
            </div>
          </div>

          {/* Missions */}
          <div className="rounded-xl border bg-card p-5 shadow-soft">
            <DetailSection label={`Missions associées (${missions.length})`} icon={<Target className="h-3.5 w-3.5" />}>
              {missions.length ? (
                <div className="space-y-2">
                  {missions.map((m) => (
                    <div key={m.id} className="rounded-md border px-3 py-2">
                      <p className="text-sm font-medium">{m.intitule}</p>
                      {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">{m.date_debut ?? "—"} → {m.date_fin ?? "en cours"}</p>
                    </div>
                  ))}
                </div>
              ) : <DetailText />}
            </DetailSection>
          </div>

          {/* Compétences requises */}
          <div className="rounded-xl border bg-card p-5 shadow-soft">
            <DetailSection label={`Compétences requises (${competences.length})`} icon={<GraduationCap className="h-3.5 w-3.5" />}>
              {competences.length ? (
                <div className="space-y-2">
                  {competences.map((c) => (
                    <div key={c.competenceId} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2">
                      <span className="text-sm font-medium">{compById.get(c.competenceId)?.description}</span>
                      <div className="flex items-center gap-2">
                        <NiveauBadge niveau={c.niveau} />
                        <BesoinBadge besoin={c.besoin} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : <DetailText />}
            </DetailSection>
          </div>

          {/* Signatures (NEW - replaces revisions) */}
          <div className="rounded-xl border bg-card p-5 shadow-soft">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Signatures ({signatures.length})
              </h3>
              {canEdit && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => setAddingSig(true)}
                  disabled={hasSignature}
                  title={hasSignature ? "Une signature existe déjà pour cette fiche" : ""}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une signature
                </Button>
              )}
            </div>
            {hasSignature && (
              <p className="mb-2 text-xs text-muted-foreground">Cette fiche possède déjà une signature. Une seule signature est autorisée par fiche.</p>
            )}
            {signatures.length ? (
              <div className="space-y-2">
                {signatures.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2">
                    <div>
                      <p className="text-sm font-medium">
                        {ROLE_SIGNATURE_LABEL[s.role]} — {employeNom(s.employe_id ? empById.get(s.employe_id) : null)}
                      </p>
                      {s.commentaire && <p className="text-xs text-muted-foreground">{s.commentaire}</p>}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {s.statut && <Badge variant="secondary">{s.statut}</Badge>}
                      {s.date_signature}
                    </div>
                  </div>
                ))}
              </div>
            ) : <DetailText />}
          </div>
        </div>
      )}

      <EntityFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Nouvelle fiche de poste"
        submitLabel="Créer"
        fields={[
          { kind: "select", name: "poste_id", label: "Poste", required: true, options: data.postes.map((p) => ({ value: p.id, label: p.intitule })) },
          { kind: "text", name: "numero_version", label: "Numéro de version", placeholder: "1.0" },
          { kind: "date", name: "date_debut_validite", label: "Début de validité" },
          { kind: "textarea", name: "exigences_professionnelles", label: "Exigences professionnelles" },
          { kind: "textarea", name: "taches", label: "Tâches" },
          { kind: "textarea", name: "responsabilites", label: "Responsabilités" },
          { kind: "textarea", name: "autorite", label: "Autorité" },
          { kind: "textarea", name: "relations_fonctionnelles", label: "Relations fonctionnelles" },
          { kind: "textarea", name: "hierarchie_interim", label: "Hiérarchie / Intérim" },
        ]}
        onSubmit={handleCreate}
      />

      <EntityFormDialog
        open={addingSig}
        onOpenChange={setAddingSig}
        title="Ajouter une signature"
        submitLabel="Ajouter"
        fields={[
          { kind: "select", name: "role", label: "Rôle", required: true, options: (["verificateur", "approbateur", "beneficiaire"] as const).map((r) => ({ value: r, label: ROLE_SIGNATURE_LABEL[r] })) },
          { kind: "select", name: "employe_id", label: "Employé", placeholder: "Choisir un employé…", options: data.employes.map((e) => ({ value: e.id, label: employeNom(e) })) },
          { kind: "date", name: "date_signature", label: "Date de signature" },
          { kind: "text", name: "statut", label: "Statut", placeholder: "ex : Validé, En attente…" },
          { kind: "textarea", name: "commentaire", label: "Commentaire" },
        ]}
        onSubmit={handleCreateSignature}
      />
    </>
  );
}
