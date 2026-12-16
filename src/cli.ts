import { readFileSync } from "node:fs";
import { eject } from "./eject.ts";
import { hook } from "./hook.ts";
import { rules } from "./index.ts";

const USAGE = `Usage: anti-slop-lint-rules <command>
  rules                          list the rules
  eject [--to DIR]               copy the plugin into your repo (default tools/lint/anti-slop)
  hook --agent claude|codex|gemini   PostToolUse/AfterTool hook: lint the edited file, return findings`;

const [command, ...rest] = process.argv.slice(2);
const flag = (name: string): string | undefined => rest[rest.indexOf(name) + 1];

if (command === "rules") {
  for (const [name, r] of Object.entries(rules))
    console.log(`${name.padEnd(32)} ${r.meta?.docs?.description ?? ""}`);
} else if (command === "eject") {
  console.log(`wrote ${eject(process.cwd(), flag("--to"))}`);
} else if (command === "hook") {
  const agent = flag("--agent");
  if (agent !== "claude" && agent !== "codex" && agent !== "gemini") {
    console.error(USAGE);
    process.exitCode = 2;
  } else {
    try {
      const out = await hook(agent, readFileSync(0, "utf8"), process.cwd());
      if (out) console.log(out);
    } catch (error) {
      console.error(`anti-slop-lint-rules hook: ${(error as Error).message}`);
    }
  }
} else {
  console.error(USAGE);
  process.exitCode = command ? 2 : command === undefined ? 2 : 0;
}
