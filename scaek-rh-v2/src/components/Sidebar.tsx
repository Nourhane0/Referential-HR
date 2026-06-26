import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  Cpu,
  GraduationCap,
  Target,
  FileText,
  LogOut,
  Moon,
  Sun,
  Languages,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { initials } from "@/lib/domain";

const menuItems = [
  { to: "/", icon: LayoutDashboard, labelKey: "dashboard" },
  { to: "/metiers", icon: Briefcase, labelKey: "metiers" },
  { to: "/postes", icon: Building2, labelKey: "postes" },
  { to: "/technologies", icon: Cpu, labelKey: "technologies" },
  { to: "/competences", icon: GraduationCap, labelKey: "competences" },
  { to: "/missions", icon: Target, labelKey: "missions" },
  { to: "/fiches", icon: FileText, labelKey: "fiches" },
];

export function Sidebar() {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [darkMode, setDarkMode] = useState(false);

  function toggleDarkMode() {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  }

  function toggleLanguage() {
    i18n.changeLanguage(i18n.language === "fr" ? "en" : "fr");
  }

  const user = { nom: "Benali", prenom: "Karim", role: "Administrateur" };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex items-center gap-3 p-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg">
          {initials(user.nom, user.prenom)}
        </div>
        <div>
          <h1 className="font-display font-bold text-sm text-sidebar-foreground">SCAEK</h1>
          <p className="text-[11px] text-sidebar-foreground/60">{t("app.subtitle")}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {t(`nav.${item.labelKey}`)}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-sidebar-foreground/50">{t("access.level")}</span>
          <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-foreground">
            {user.role}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={toggleDarkMode}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-sidebar-border py-2 text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {darkMode ? t("theme.light") : t("theme.dark")}
          </button>
          <button
            onClick={toggleLanguage}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-sidebar-border py-2 text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            <Languages className="h-3.5 w-3.5" />
            {i18n.language === "fr" ? "EN" : "FR"}
          </button>
        </div>
        <button className="flex w-full items-center gap-2 rounded-lg py-2 text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent">
          <LogOut className="h-3.5 w-3.5" />
          {t("auth.logout")}
        </button>
      </div>
    </aside>
  );
}
