// ============================================================
// SCAEK — Domain Model
// Types, enums, and constants for the RH Referential
// ============================================================

// ─── CATEGORIE COMPETENCE ───
export const CATEGORIES_COMPETENCE = ["savoir", "savoir-faire", "savoir-etre"] as const;
export type CategorieCompetence = (typeof CATEGORIES_COMPETENCE)[number];

export const CATEGORIE_COMPETENCE_LABEL: Record<CategorieCompetence, string> = {
  savoir: "Savoir",
  "savoir-faire": "Savoir-faire",
  "savoir-etre": "Savoir-être",
};

export const CATEGORIE_COMPETENCE_COLOR: Record<CategorieCompetence, string> = {
  savoir: "bg-blue-100 text-blue-800 border-blue-200",
  "savoir-faire": "bg-teal-100 text-teal-800 border-teal-200",
  "savoir-etre": "bg-green-100 text-green-800 border-green-200",
};

// ─── CATEGORIE POSTE ───
export const CATEGORIES_POSTE = ["execution", "maitrise", "encadrement"] as const;
export type CategoriePoste = (typeof CATEGORIES_POSTE)[number];

export const CATEGORIE_POSTE_LABEL: Record<CategoriePoste, string> = {
  execution: "Exécution",
  maitrise: "Maîtrise",
  encadrement: "Encadrement",
};

export const CATEGORIE_POSTE_COLOR: Record<CategoriePoste, string> = {
  execution: "bg-green-100 text-green-800 border-green-200",
  maitrise: "bg-teal-100 text-teal-800 border-teal-200",
  encadrement: "bg-blue-100 text-blue-800 border-blue-200",
};

// ─── NIVEAU & BESOIN ───
export const NIVEAUX = ["faible", "moyen", "eleve"] as const;
export type Niveau = (typeof NIVEAUX)[number];

export const NIVEAU_LABEL: Record<Niveau, string> = {
  faible: "Faible",
  moyen: "Moyen",
  eleve: "Élevé",
};

export const NIVEAU_COLOR: Record<Niveau, string> = {
  faible: "bg-green-100 text-green-800 border-green-200",
  moyen: "bg-amber-100 text-amber-800 border-amber-200",
  eleve: "bg-red-100 text-red-800 border-red-200",
};

export const BESOIN_LABEL: Record<Niveau, string> = {
  faible: "Faible",
  moyen: "Moyen",
  eleve: "Élevé",
};

export const BESOIN_COLOR: Record<Niveau, string> = {
  faible: "bg-green-50 text-green-700 border-green-200",
  moyen: "bg-amber-50 text-amber-700 border-amber-200",
  eleve: "bg-red-50 text-red-700 border-red-200",
};

// ─── ROLE SIGNATURE ───
export const ROLES_SIGNATURE = ["verificateur", "approbateur", "beneficiaire"] as const;
export type RoleSignature = (typeof ROLES_SIGNATURE)[number];

export const ROLE_SIGNATURE_LABEL: Record<RoleSignature, string> = {
  verificateur: "Vérificateur",
  approbateur: "Approbateur",
  beneficiaire: "Bénéficiaire",
};

// ─── INTERFACES ───
export interface Metier {
  id: string;
  intitule: string;
  appelations: string[];
  domaine_expertise: string;
  exigences_habilitation: string;
  metier_parent_id: string | null;
  famille_id: string | null;
  famille_libelle?: string | null; // NEW: Famille de métier
  processus_id: string | null;
  sous_processus_ids: string[];
  created_at: string;
}

export interface Poste {
  id: string;
  intitule: string;
  categorie: CategoriePoste;
  metier_id: string | null;
  created_at: string;
}

export interface Technologie {
  id: string;
  intitule: string;
  description: string;
  created_at: string;
}

export interface Competence {
  id: string;
  description: string;
  categorie: CategorieCompetence;
  formation_base: string | null;
  experience_requise: string | null;
  introduction_futur: boolean;
  created_at: string;
}

export interface Mission {
  id: string;
  intitule: string;
  description: string;
  date_debut: string | null;
  date_fin: string | null;
  poste_id: string | null;
  version_id: string | null;
  created_at: string;
}

export interface FichePoste {
  version_id: string;
  poste_id: string;
  employe_id: string | null;
  numero_version: string;
  date_debut_validite: string;
  date_fin_validite: string | null;
  date_creation: string;
  exigences_professionnelles: string | null;
  taches: string | null;
  responsabilites: string | null;
  autorite: string | null;
  relations_fonctionnelles: string | null;
  hierarchie_interim: string | null;
}

export interface CompetenceRequise {
  version_id: string;
  competence_id: string;
  niveau: Niveau;
  besoin: Niveau;
}

export interface Signature {
  id: string;
  version_id: string;
  employe_id: string | null;
  role: RoleSignature;
  date_signature: string | null;
  statut: string | null;
  commentaire: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Employe {
  id: string;
  nom: string;
  prenom: string;
  email: string | null;
  telephone: string | null;
  created_at: string;
}

export interface FamilleMetier {
  id: string;
  libelle: string;
  created_at: string;
}

export interface Processus {
  id: string;
  libelle: string;
  created_at: string;
}

export interface SousProcessus {
  id: string;
  libelle: string;
  processus_id: string;
  created_at: string;
}

// ─── GRAPH HELPERS ───
export interface GraphData {
  metiers: Metier[];
  postes: Poste[];
  technologies: Technologie[];
  competences: Competence[];
  missions: Mission[];
  fiches: FichePoste[];
  competences_requises: CompetenceRequise[];
  signatures: Signature[];
  employes: Employe[];
  familles: FamilleMetier[];
  processus: Processus[];
  sous_processus: SousProcessus[];
  posteTechnologies: { poste_id: string; technologie_id: string }[];
  posteMissions: { poste_id: string; mission_id: string }[];
  posteCompetences: { poste_id: string; competence_id: string }[];
  metierPostes: { metier_id: string; poste_id: string }[];
}

// ─── UTILS ───
export function employeNom(e: Employe | null | undefined): string {
  if (!e) return "—";
  return `${e.prenom} ${e.nom}`;
}

export function isFicheActive(f: FichePoste): boolean {
  if (!f.date_fin_validite) return true;
  return new Date(f.date_fin_validite) > new Date();
}

export function initials(nom: string, prenom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
}
