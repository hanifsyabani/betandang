import type { PageRoute } from "../types/prototype.ts";
import { desilMenuPath } from "./desil.ts";
import { contentSources } from "./prototype.ts";

export const loginRoute: PageRoute = { path: "/login", label: "Login admin" };
const homeRoute: PageRoute = { path: "/", label: "Beranda" };
const statisticsRoute: PageRoute = { path: "/statistik-data", label: "Statistik & Data", shortLabel: "Statistik" };
const desilRoute: PageRoute = { path: desilMenuPath, label: "Perbaikan DTSEN", shortLabel: "DTSEN" };
const visitorBookRoute: PageRoute = { path: "/buku-tamu", label: "Buku Tamu", hideFromNavbar: true };
const activitiesRoute: PageRoute = { path: "/kegiatan", label: "Kegiatan" };

export const publicRoutes: PageRoute[] = [
  homeRoute,
  statisticsRoute,
  desilRoute,
  visitorBookRoute,
  activitiesRoute,
];

export const navItems = publicRoutes.filter((route) => !route.hideFromNavbar);

export const mobileNavItems = ([
  { route: homeRoute, icon: "house" },
  { route: desilRoute, icon: "badge" },
  { route: activitiesRoute, icon: "trophy" },
  { route: statisticsRoute, icon: "map" },
] as const).filter(({ route }) => navItems.includes(route));

export const footerServiceLinks: PageRoute[] = [
  { path: desilMenuPath, label: "Perbaikan Data Desil DTSEN" },
  visitorBookRoute,
];

export const footerExternalLinks: PageRoute[] = [
  { path: contentSources.pst, label: "Pelayanan Statistik Terpadu" },
  { path: contentSources.publications, label: "Publikasi BPS" },
  { path: contentSources.complaints, label: "Pengaduan layanan" },
];
