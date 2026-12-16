import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import plugin, { rules } from "../src/index.ts";

/** Run every rule over the corpus and print a per-rule precision table. Expected rules are listed in each file's first line. */
const linter = new Linter();
const config: Linter.Config[] = [
  {
    files: ["**/*.ts"],
    languageOptions: { parser: tsParser as never },
    plugins: { "anti-slop": plugin as never },
    rules: Object.fromEntries(Object.keys(rules).map((r) => [`anti-slop/${r}`, "error"])),
  },
];
const tally = new Map<string, { tp: number; fp: number; fn: number }>();
for (const dir of ["agent", "oss"]) {
  for (const name of readdirSync(join("corpus", dir))) {
    const code = readFileSync(join("corpus", dir, name), "utf8");
    const expected = new Set(
      (/^\/\/ @expect\s*(.*)$/m.exec(code)?.[1] ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    );
    const found = new Set(
      linter
        .verify(code, config, { filename: join("corpus", dir, name) })
        .map((m) => m.ruleId?.replace("anti-slop/", ""))
        .filter((x): x is string => !!x),
    );
    for (const r of Object.keys(rules)) {
      const t = tally.get(r) ?? { tp: 0, fp: 0, fn: 0 };
      if (found.has(r) && expected.has(r)) t.tp += 1;
      else if (found.has(r)) t.fp += 1;
      else if (expected.has(r)) t.fn += 1;
      tally.set(r, t);
    }
  }
}
let failed = false;
console.log("| rule | true positives | false positives | missed | precision |\n|---|---|---|---|---|");
for (const [r, t] of tally) {
  const p = t.tp + t.fp === 0 ? 1 : t.tp / (t.tp + t.fp);
  if (p < 0.95) failed = true;
  console.log(`| ${r} | ${t.tp} | ${t.fp} | ${t.fn} | ${(p * 100).toFixed(0)}% |`);
}
process.exit(failed ? 1 : 0);
