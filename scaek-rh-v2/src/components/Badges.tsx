import { Badge } from "@/components/ui/badge";
import {
  CATEGORIE_COMPETENCE_LABEL,
  CATEGORIE_COMPETENCE_COLOR,
  CATEGORIE_POSTE_LABEL,
  CATEGORIE_POSTE_COLOR,
  NIVEAU_LABEL,
  NIVEAU_COLOR,
  BESOIN_LABEL,
  BESOIN_COLOR,
  type CategorieCompetence,
  type CategoriePoste,
  type Niveau,
} from "@/lib/domain";

export function CategorieCompetenceBadge({ categorie }: { categorie: CategorieCompetence }) {
  return (
    <Badge variant="outline" className={CATEGORIE_COMPETENCE_COLOR[categorie]}>
      {CATEGORIE_COMPETENCE_LABEL[categorie]}
    </Badge>
  );
}

export function CategoriePosteBadge({ categorie }: { categorie: CategoriePoste }) {
  return (
    <Badge variant="outline" className={CATEGORIE_POSTE_COLOR[categorie]}>
      {CATEGORIE_POSTE_LABEL[categorie]}
    </Badge>
  );
}

export function NiveauBadge({ niveau }: { niveau: Niveau }) {
  return (
    <Badge variant="outline" className={NIVEAU_COLOR[niveau]}>
      {NIVEAU_LABEL[niveau]}
    </Badge>
  );
}

export function BesoinBadge({ besoin }: { besoin: Niveau }) {
  return (
    <Badge variant="outline" className={BESOIN_COLOR[besoin]}>
      Besoin : {BESOIN_LABEL[besoin]}
    </Badge>
  );
}
