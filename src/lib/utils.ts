import { desilInternalPath } from "../constants/desil";
import { isKecamatanStatisticsPath } from "../constants/maps";
import { loginRoute, publicRoutes } from "../constants/navigation";
import type { Navigate } from "../types/components";

export { cn } from "cn";
export type WithoutChild<T> = T extends { child?: unknown } ? Omit<T, "child"> : T;
export type WithoutChildren<T> = T extends { children?: unknown } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };

const validPaths = new Set([
  ...publicRoutes.map((route) => route.path),
  desilInternalPath,
  "/admin-dashboard",
  loginRoute.path,
]);

export function normalizePath(path: string) {
  const cleaned = path.replace(/\/+$/, "") || "/";
  return validPaths.has(cleaned) || isKecamatanStatisticsPath(cleaned) ? cleaned : "/";
}

export function isActivePath(currentPath: string, path: string) {
  return currentPath === path || (path !== "/" && currentPath.startsWith(`${path}/`));
}

export function openInternalLink(event: MouseEvent, path: string, navigate: Navigate) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(path);
}

export  function formatCurrentDate() {
    return `${new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta"
    }).format(new Date())} - WIB`;
  }
