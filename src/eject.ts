import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Copy the bundled plugin into the project so it can be vendored, with a provenance header. */
export function eject(root: string, to = "tools/lint/anti-slop"): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const source = [join(here, "index.js"), join(here, "..", "dist", "index.js")].find(existsSync);
  if (!source) throw new Error("dist/index.js not found; build the package first");
  const target = join(root, to, "index.js");
  mkdirSync(dirname(target), { recursive: true });
  const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")) as { version: string };
  writeFileSync(
    target,
    `// Ejected from anti-slop-lint-rules@${pkg.version} (MIT). Re-run \`npx anti-slop-lint-rules eject\` to update.\n${readFileSync(source, "utf8")}`,
  );
  copyFileSync(target, target);
  return target;
}
