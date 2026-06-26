// ============================================================
// SCAEK — CRUD Mutations (Mock)
// Simulates Supabase operations with local state
// ============================================================

import { useState, useCallback } from "react";
import { mockData } from "./data";
import type { FieldValue } from "@/components/EntityForm";

let idCounter = 1000;
function generateId(): string {
  return `gen_${++idCounter}_${Date.now()}`;
}

export function useCrud() {
  const [version, setVersion] = useState(0);

  const create = useCallback(async (table: string, values: Record<string, unknown>) => {
    const id = generateId();
    const row = { id, ...values, created_at: new Date().toISOString() };

    switch (table) {
      case "metier":
        mockData.metiers.push(row as typeof mockData.metiers[0]);
        break;
      case "poste":
        mockData.postes.push(row as typeof mockData.postes[0]);
        break;
      case "technologie":
        mockData.technologies.push(row as typeof mockData.technologies[0]);
        break;
      case "competence":
        mockData.competences.push(row as typeof mockData.competences[0]);
        break;
      case "mission":
        mockData.missions.push(row as typeof mockData.missions[0]);
        break;
      case "fiche_poste":
        mockData.fiches.push(row as typeof mockData.fiches[0]);
        break;
      case "signature":
        mockData.signatures.push(row as typeof mockData.signatures[0]);
        break;
    }

    setVersion((v) => v + 1);
    return row;
  }, []);

  const update = useCallback(async (table: string, id: string, values: Record<string, unknown>) => {
    let item: Record<string, unknown> | undefined;
    switch (table) {
      case "metier":
        item = mockData.metiers.find((m) => m.id === id);
        break;
      case "poste":
        item = mockData.postes.find((p) => p.id === id);
        break;
      case "technologie":
        item = mockData.technologies.find((t) => t.id === id);
        break;
      case "competence":
        item = mockData.competences.find((c) => c.id === id);
        break;
      case "mission":
        item = mockData.missions.find((m) => m.id === id);
        break;
    }
    if (item) {
      Object.assign(item, values);
      setVersion((v) => v + 1);
    }
    return item;
  }, []);

  const remove = useCallback(async (table: string, id: string) => {
    switch (table) {
      case "metier":
        mockData.metiers = mockData.metiers.filter((m) => m.id !== id);
        break;
      case "poste":
        mockData.postes = mockData.postes.filter((p) => p.id !== id);
        break;
      case "technologie":
        mockData.technologies = mockData.technologies.filter((t) => t.id !== id);
        break;
      case "competence":
        mockData.competences = mockData.competences.filter((c) => c.id !== id);
        break;
      case "mission":
        mockData.missions = mockData.missions.filter((m) => m.id !== id);
        break;
      case "fiche_poste":
        mockData.fiches = mockData.fiches.filter((f) => f.version_id !== id);
        break;
      case "signature":
        mockData.signatures = mockData.signatures.filter((s) => s.id !== id);
        break;
    }
    setVersion((v) => v + 1);
  }, []);

  const resolveSelection = useCallback(async (table: string, ids: string[]) => {
    return ids;
  }, []);

  const linkUnique = useCallback(async (
    table: string,
    rows: Record<string, string>[],
    _key: string
  ) => {
    if (table === "poste_competence") {
      for (const row of rows) {
        mockData.posteCompetences.push({ poste_id: row.poste_id, competence_id: row.competence_id });
      }
    } else if (table === "metier_competence") {
      for (const row of rows) {
        mockData.metierPostes.push({ metier_id: row.metier_id, poste_id: row.poste_id });
      }
    }
    setVersion((v) => v + 1);
  }, []);

  return { create, update, remove, resolveSelection, linkUnique, version };
}

export function useCanEdit(): boolean {
  return true; // Admin mode
}
