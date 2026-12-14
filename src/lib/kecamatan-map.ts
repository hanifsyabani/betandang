import { mubaMapGeoJsonPath } from "../constants/maps";
import type { KecamatanGeoJson } from "../types/statistics";

const cacheName = "betandang-map-v1";

async function readMap(response: Response) {
  if (!response.ok) throw new Error("GeoJSON tidak dapat dimuat.");
  const map = await response.json() as KecamatanGeoJson;
  if (map?.type !== "FeatureCollection" || !Array.isArray(map.features) || !map.features.length ||
    !map.features.every((feature) => feature?.type === "Feature" && feature.properties?.nmkec &&
      ["Polygon", "MultiPolygon"].includes(feature.geometry?.type) && feature.geometry.coordinates?.length)) {
    throw new Error("GeoJSON tidak berisi wilayah kecamatan.");
  }
  return map;
}

// The home page can load the map before a service worker controls the first tab.
export async function loadKecamatanMap() {
  const cache = import.meta.env.PROD && "caches" in globalThis
    ? await caches.open(cacheName).catch(() => undefined)
    : undefined;
  try {
    const response = await fetch(mubaMapGeoJsonPath, { cache: "no-cache", credentials: "omit", redirect: "error" });
    const copy = cache && response.clone();
    const map = await readMap(response);
    if (cache && copy) await cache.put(mubaMapGeoJsonPath, copy).catch(() => undefined);
    return map;
  } catch (error) {
    const saved = await cache?.match(mubaMapGeoJsonPath);
    if (!saved) throw error;
    return readMap(saved);
  }
}
