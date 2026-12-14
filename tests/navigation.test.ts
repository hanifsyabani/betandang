import { expect, test } from "bun:test";
import { desilAccessItems, desilMenuPath } from "../src/constants/desil";
import { footerServiceLinks, mobileNavItems, navItems, publicRoutes } from "../src/constants/navigation";
import { searchItems } from "../src/constants/search";
import { isActivePath, normalizePath } from "../src/lib/utils";

test("navigasi seluler mengikuti halaman utama dan rute turunannya", () => {
  const paths = mobileNavItems.map(({ route }) => route.path);
  expect(paths).toEqual(["/", desilMenuPath, "/kegiatan", "/statistik-data"]);
  const active = (current: string) => paths.filter((path) => isActivePath(current, path));
  for (const path of paths) expect(active(path)).toEqual([path]);
  expect(active("/statistik-data/kecamatan/sekayu")).toEqual(["/statistik-data"]);
  expect(active("/perbaikan-data-desil/internal")).toEqual([desilMenuPath]);
  expect(active("/buku-tamu")).toEqual([]);
});

test("menu DTSEN membuka formulir Internal dan memisahkan tautan External", () => {
  expect(navItems.some((item) => item.path === desilMenuPath)).toBe(true);
  const [internal, external] = desilAccessItems;
  expect(internal).toMatchObject({ title: "Internal", external: false, to: "/perbaikan-data-desil/internal" });
  expect(normalizePath(internal.to)).toBe(internal.to);
  expect(normalizePath(internal.to + "/")).toBe(internal.to);
  expect(navItems.some((item) => item.path === internal.to)).toBe(false);
  expect(external).toMatchObject({ title: "External", external: true, to: "https://dtsen.mrxploit.my.id/" });
});

test("Buku Tamu tetap bisa dibuka meski disembunyikan dari navbar", () => {
  const path = "/buku-tamu";
  expect(navItems.some((item) => item.path === path)).toBe(false);
  expect(normalizePath(path)).toBe(path);
  expect(normalizePath(path + "/")).toBe(path);
  expect(publicRoutes.find((route) => route.path === path)?.label).toBe("Buku Tamu");
  expect(footerServiceLinks.some((link) => link.path === path)).toBe(true);
  expect(searchItems.some((item) => item.path === path)).toBe(true);
});

test("rute publik dan kecamatan tetap valid, alamat yang tidak dikenal kembali ke Beranda", () => {
  for (const route of publicRoutes) expect(normalizePath(route.path)).toBe(route.path);
  const kecamatan = "/statistik-data/kecamatan/sekayu";
  expect(normalizePath(kecamatan)).toBe(kecamatan);
  expect(normalizePath("/buku-tamu/tidak-ada")).toBe("/");
});
