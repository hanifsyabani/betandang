import type { PageRoute } from "../types/prototype.ts";
import { desilMenuPath } from "./desil.ts";
import { contentSources } from "./prototype.ts";

export const loginRoute: PageRoute = { path: "/login", label: "Login admin" };
const visitorBookRoute: PageRoute = { path: "/buku-tamu", label: "Buku Tamu", hideFromNavbar: true };

export const publicRoutes: PageRoute[] = [
  { path: "/", label: "Beranda" },
  { path: "/statistik-data", label: "Statistik & Data", shortLabel: "Statistik" },
  { path: desilMenuPath, label: "Perbaikan DTSEN", shortLabel: "DTSEN" },
  visitorBookRoute,
  { path: "/kegiatan", label: "Kegiatan" },
];

export const navItems = publicRoutes.filter((route) => !route.hideFromNavbar);

export const footerServiceLinks: PageRoute[] = [
  { path: desilMenuPath, label: "Perbaikan Data Desil DTSEN" },
  visitorBookRoute,
];

export const footerExternalLinks: PageRoute[] = [
  { path: contentSources.pst, label: "Pelayanan Statistik Terpadu" },
  { path: contentSources.publications, label: "Publikasi BPS" },
  { path: contentSources.complaints, label: "Pengaduan layanan" },
];
