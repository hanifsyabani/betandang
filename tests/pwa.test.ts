import { expect, test } from "bun:test";
import { runInNewContext } from "node:vm";

test("manifest Betandang memakai ikon PNG persegi dengan ukuran yang sesuai", async () => {
  const manifest = await Bun.file(new URL("../public/manifest.webmanifest", import.meta.url)).json();
  expect(manifest).toMatchObject({ short_name: "Betandang", display: "standalone", start_url: "/", scope: "/" });
  const sizes = new Set<string>();
  for (const icon of manifest.icons) {
    const bytes = await Bun.file(new URL("../public" + icon.src, import.meta.url)).arrayBuffer();
    const png = new DataView(bytes);
    expect(png.getUint32(0)).toBe(0x89504e47);
    expect(png.getUint32(16)).toBe(png.getUint32(20));
    expect(icon.sizes).toBe(`${png.getUint32(16)}x${png.getUint32(20)}`);
    if (!icon.purpose || icon.purpose === "any") sizes.add(icon.sizes);
  }
  expect(sizes.has("192x192")).toBe(true);
  expect(sizes.has("512x512")).toBe(true);
});

test("service worker hanya melayani navigasi publik dan aset build dari cache", async () => {
  const source = await Bun.file(new URL("../scripts/service-worker.ts", import.meta.url)).text();
  const origin = "https://betandang.example";
  const listeners = new Map<string, (event: Partial<FetchEvent>) => void>();
  runInNewContext(new Bun.Transpiler({ loader: "ts" }).transformSync(source), {
    URL,
    location: { origin },
    offline: { paths: ["/", "/buku-tamu"], files: ["/index.html", "/logo.png"] },
    version: "test",
    addEventListener: (type: string, listener: (event: Partial<FetchEvent>) => void) => listeners.set(type, listener),
    caches: { match: async (path: string) => new Response(path) },
    Response,
  });

  async function cachedPath(path: string, init?: RequestInit) {
    const request = new Request(new URL(path, origin), init);
    if (!init) Object.defineProperty(request, "mode", { value: "navigate" });
    let result: Promise<Response> | undefined;
    listeners.get("fetch")!({ request, respondWith(response) { result = Promise.resolve(response); } });
    return (await result)?.text();
  }

  expect(await cachedPath("/buku-tamu/?asal=menu")).toBe("/index.html");
  expect(await cachedPath("/logo.png", {})).toBe("/logo.png");
  expect(await cachedPath("/buku-tamu", { method: "POST", body: "data latihan" })).toBeUndefined();
  expect(await cachedPath("/logo.png", { headers: { Authorization: "data latihan" } })).toBeUndefined();
  expect(await cachedPath("/api/pengajuan")).toBeUndefined();
  expect(await cachedPath("https://external.example/")).toBeUndefined();
});
