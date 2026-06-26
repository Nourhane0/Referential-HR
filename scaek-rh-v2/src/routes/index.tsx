import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Briefcase, Building2, GraduationCap, FileText, Layers } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useData } from "@/lib/data";
import { isFicheActive } from "@/lib/domain";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { t } = useTranslation();
  const { data } = useData();

  const kpis = [
    { label: t("dashboard.kpi.postes"), value: data.postes.length, icon: Building2, color: "bg-blue-50 text-blue-600" },
    { label: t("dashboard.kpi.metiers"), value: data.metiers.length, icon: Briefcase, color: "bg-teal-50 text-teal-600" },
    { label: t("dashboard.kpi.competences"), value: data.competences.length, icon: GraduationCap, color: "bg-green-50 text-green-600" },
    { label: t("dashboard.kpi.fichesActives"), value: data.fiches.filter(isFicheActive).length, icon: FileText, color: "bg-amber-50 text-amber-600" },
    { label: t("dashboard.kpi.versions"), value: data.fiches.length, icon: Layers, color: "bg-rose-50 text-rose-600" },
  ];

  const competencesByCategory = [
    { name: "Savoir", value: data.competences.filter(c => c.categorie === "savoir").length, color: "#0e7490" },
    { name: "Savoir-faire", value: data.competences.filter(c => c.categorie === "savoir-faire").length, color: "#0d9488" },
    { name: "Savoir-être", value: data.competences.filter(c => c.categorie === "savoir-etre").length, color: "#16a34a" },
  ];

  const postesByCategory = [
    { name: "Exécution", value: data.postes.filter(p => p.categorie === "execution").length },
    { name: "Maîtrise", value: data.postes.filter(p => p.categorie === "maitrise").length },
    { name: "Encadrement", value: data.postes.filter(p => p.categorie === "encadrement").length },
  ];

  const masteryData = [
    { name: "Élevé", value: data.competences_requises.filter(cr => cr.niveau === "eleve").length },
    { name: "Moyen", value: data.competences_requises.filter(cr => cr.niveau === "moyen").length },
    { name: "Faible", value: data.competences_requises.filter(cr => cr.niveau === "faible").length },
  ];

  const besoinData = [
    { name: "Élevé", value: data.competences_requises.filter(cr => cr.besoin === "eleve").length },
    { name: "Moyen", value: data.competences_requises.filter(cr => cr.besoin === "moyen").length },
    { name: "Faible", value: data.competences_requises.filter(cr => cr.besoin === "faible").length },
  ];

  return (
    <>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.subtitle")}
        icon={<Layers className="h-5 w-5" />}
      />

      {/* KPI Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl border bg-card p-5 shadow-soft"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${kpi.color}`}>
              <kpi.icon className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold">{kpi.value}</p>
            <p className="text-sm text-muted-foreground">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title={t("dashboard.charts.competencesByCategory")}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={competencesByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">
                {competencesByCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {competencesByCategory.map(c => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                <span>{c.name} ({c.value})</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title={t("dashboard.charts.postesByCategory")}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={postesByCategory}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0e7490" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* NEW Charts Row 2 - Mastery & Besoin Donuts */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title={t("dashboard.charts.masteryLevel")}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={masteryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">
                <Cell fill="#dc2626" />
                <Cell fill="#d97706" />
                <Cell fill="#16a34a" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-red-600" />Élevé ({masteryData[0].value})</div>
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-amber-600" />Moyen ({masteryData[1].value})</div>
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-green-600" />Faible ({masteryData[2].value})</div>
          </div>
        </ChartCard>

        <ChartCard title={t("dashboard.charts.reinforcementNeed")}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={besoinData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">
                <Cell fill="#dc2626" />
                <Cell fill="#d97706" />
                <Cell fill="#16a34a" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-red-600" />Élevé ({besoinData[0].value})</div>
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-amber-600" />Moyen ({besoinData[1].value})</div>
            <div className="flex items-center gap-1.5 text-xs"><div className="h-3 w-3 rounded-full bg-green-600" />Faible ({besoinData[2].value})</div>
          </div>
        </ChartCard>
      </div>

      {/* Heatmaps */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title={t("dashboard.charts.masteryLevel")}>
          <MasteryHeatmap data={data} type="niveau" />
        </ChartCard>
        <ChartCard title={t("dashboard.charts.reinforcementNeed")}>
          <MasteryHeatmap data={data} type="besoin" />
        </ChartCard>
      </div>
    </>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border bg-card p-5 shadow-soft"
    >
      <h3 className="mb-4 font-display font-semibold">{title}</h3>
      {children}
    </motion.div>
  );
}

function MasteryHeatmap({ data, type }: { data: any; type: "niveau" | "besoin" }) {
  const activeFiches = data.fiches.filter(isFicheActive);
  const postes = data.postes.filter((p: any) => activeFiches.some((f: any) => f.poste_id === p.id));
  const competences = data.competences.slice(0, 10);

  const colors = { eleve: "bg-red-100 text-red-800", moyen: "bg-amber-100 text-amber-800", faible: "bg-green-100 text-green-800" };

  return (
    <div className="overflow-auto">
      <table className="w-full text-xs">
        <thead>
          <tr>
            <th className="p-2"></th>
            {competences.map((c: any) => (
              <th key={c.id} className="p-2 text-center" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", whiteSpace: "nowrap" }}>
                {c.description.substring(0, 20)}...
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {postes.map((p: any) => (
            <tr key={p.id}>
              <td className="p-2 font-medium text-right text-xs">{p.intitule}</td>
              {competences.map((c: any) => {
                const fiche = activeFiches.find((f: any) => f.poste_id === p.id);
                const cr = fiche ? data.competences_requises.find((cr: any) => cr.version_id === fiche.version_id && cr.competence_id === c.id) : null;
                const value = cr ? cr[type] : null;
                return (
                  <td key={c.id} className="p-1 text-center">
                    {value && (
                      <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${colors[value as keyof typeof colors]}`}>
                        {value === "eleve" ? "É" : value === "moyen" ? "M" : "F"}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex gap-3 text-xs">
        <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-green-100" /> Faible</span>
        <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-amber-100" /> Moyen</span>
        <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-red-100" /> Élevé</span>
      </div>
    </div>
  );
}
