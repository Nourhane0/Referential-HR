// ============================================================
// SCAEK — Graph Selectors
// Build lookup maps for efficient data traversal
// ============================================================

import type { GraphData } from "./domain";

export interface Graph {
  // Poste -> related entities
  posteMetiers: Map<string, Set<string>>;
  posteTechnos: Map<string, Set<string>>;
  posteMissions: Map<string, Set<string>>;
  posteCompetences: Map<string, Set<string>>;
  posteFiches: Map<string, string[]>; // version_ids sorted

  // Competence -> related entities
  competencePostes: Map<string, Set<string>>;

  // Fiche -> related entities
  ficheCompetences: Map<string, { competenceId: string; niveau: string; besoin: string }[]>;
  ficheSignatures: Map<string, string[]>; // signature ids

  // Metier -> related entities
  metierPostes: Map<string, Set<string>>;

  // Technologie -> related entities
  technoPostes: Map<string, Set<string>>;

  // Mission -> related entities
  missionPostes: Map<string, Set<string>>;
}

export function buildGraph(data: GraphData): Graph {
  const posteMetiers = new Map<string, Set<string>>();
  const posteTechnos = new Map<string, Set<string>>();
  const posteMissions = new Map<string, Set<string>>();
  const posteCompetences = new Map<string, Set<string>>();
  const posteFiches = new Map<string, string[]>();
  const competencePostes = new Map<string, Set<string>>();
  const ficheCompetences = new Map<string, { competenceId: string; niveau: string; besoin: string }[]>();
  const ficheSignatures = new Map<string, string[]>();
  const metierPostes = new Map<string, Set<string>>();
  const technoPostes = new Map<string, Set<string>>();
  const missionPostes = new Map<string, Set<string>>();

  // Initialize maps
  for (const p of data.postes) {
    posteMetiers.set(p.id, new Set());
    posteTechnos.set(p.id, new Set());
    posteMissions.set(p.id, new Set());
    posteCompetences.set(p.id, new Set());
    posteFiches.set(p.id, []);
  }
  for (const c of data.competences) {
    competencePostes.set(c.id, new Set());
  }
  for (const f of data.fiches) {
    ficheCompetences.set(f.version_id, []);
    ficheSignatures.set(f.version_id, []);
  }
  for (const m of data.metiers) {
    metierPostes.set(m.id, new Set());
  }
  for (const t of data.technologies) {
    technoPostes.set(t.id, new Set());
  }
  for (const mi of data.missions) {
    missionPostes.set(mi.id, new Set());
  }

  // Fill metier-poste
  for (const { metier_id, poste_id } of data.metierPostes) {
    metierPostes.get(metier_id)?.add(poste_id);
    posteMetiers.get(poste_id)?.add(metier_id);
  }

  // Fill poste-techno
  for (const { poste_id, technologie_id } of data.posteTechnologies) {
    posteTechnos.get(poste_id)?.add(technologie_id);
    technoPostes.get(technologie_id)?.add(poste_id);
  }

  // Fill poste-mission
  for (const { poste_id, mission_id } of data.posteMissions) {
    posteMissions.get(poste_id)?.add(mission_id);
    missionPostes.get(mission_id)?.add(poste_id);
  }

  // Fill poste-competence
  for (const { poste_id, competence_id } of data.posteCompetences) {
    posteCompetences.get(poste_id)?.add(competence_id);
    competencePostes.get(competence_id)?.add(poste_id);
  }

  // Fill poste-fiches (sorted by date)
  for (const f of data.fiches) {
    const arr = posteFiches.get(f.poste_id) ?? [];
    arr.push(f.version_id);
    posteFiches.set(f.poste_id, arr);
  }
  for (const [posteId, versions] of posteFiches) {
    versions.sort((a, b) => {
      const fa = data.fiches.find((f) => f.version_id === a);
      const fb = data.fiches.find((f) => f.version_id === b);
      return (fa?.date_debut_validite ?? "").localeCompare(fb?.date_debut_validite ?? "");
    });
  }

  // Fill fiche-competences
  for (const cr of data.competences_requises) {
    const arr = ficheCompetences.get(cr.version_id) ?? [];
    arr.push({ competenceId: cr.competence_id, niveau: cr.niveau, besoin: cr.besoin });
    ficheCompetences.set(cr.version_id, arr);
  }

  // Fill fiche-signatures
  for (const s of data.signatures) {
    const arr = ficheSignatures.get(s.version_id) ?? [];
    arr.push(s.id);
    ficheSignatures.set(s.version_id, arr);
  }

  return {
    posteMetiers,
    posteTechnos,
    posteMissions,
    posteCompetences,
    posteFiches,
    competencePostes,
    ficheCompetences,
    ficheSignatures,
    metierPostes,
    technoPostes,
    missionPostes,
  };
}
