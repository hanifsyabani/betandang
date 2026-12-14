import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { transformWithOxc, type Plugin } from "vite";
import { desilInternalPath } from "../src/constants/desil.ts";
import { mubaKecamatanRoutes } from "../src/constants/maps.ts";
import { publicRoutes } from "../src/constants/navigation.ts";

// Use the final Vite filenames, including the lazy KCDA imports for all districts.
export function offlineBuild(): Plugin {
  return {
    name: "betandang-offline",
    apply: "build",
    enforce: "post",
    async writeBundle({ dir }, bundle) {
      if (!dir) this.error("Direktori hasil build PWA tidak tersedia.");
      const assets = [
        "index.html", "manifest.webmanifest", "favicon.ico", "logo.png", "kantor.png", "gambo-pattern.png",
        ...Object.keys(bundle).filter((name) => /^assets\/.+\.(js|css)$/.test(name)),
        ...["icons", "pwa", "publications"].flatMap((folder) =>
          readdirSync(join(dir, folder)).filter((name) => /\.(png|jpg|svg)$/.test(name)).map((name) => `${folder}/${name}`),
        ),
      ].sort();
      const paths = [...publicRoutes, ...mubaKecamatanRoutes].map((route) => route.path);
      paths.push(desilInternalPath);

      const source = readFileSync(new URL("./service-worker.ts", import.meta.url), "utf8");
      const { code } = await transformWithOxc(source, "service-worker.ts");
      const config = JSON.stringify({ files: assets.map((file) => "/" + file), paths });
      const hash = createHash("sha256").update(config).update(code);
      for (const file of assets) hash.update(readFileSync(join(dir, file)));
      const version = hash.digest("hex").slice(0, 16);
      writeFileSync(join(dir, "sw.js"), `const offline = ${config};\nconst version = "${version}";\n${code}`);
    },
  };
}
