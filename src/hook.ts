import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const MAX = 20;

interface Message {
  ruleId: string | null;
  line: number;
  message: string;
}

/** Lint one file with the project's own ESLint or Oxlint and keep only the anti-slop findings. */
export async function lintFile(cwd: string, file: string): Promise<string[]> {
  const bin = (name: string): string | null => {
    const p = join(cwd, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);
    return existsSync(p) ? p : null;
  };
  const eslint = bin("eslint");
  const oxlint = bin("oxlint");
  const out: string[] = [];
  try {
    if (eslint) {
      const r = await run(eslint, ["--format", "json", file], { cwd, maxBuffer: 16 << 20 }).catch(
        (e: { stdout?: string }) => ({ stdout: e.stdout ?? "[]" }),
      );
      const data = JSON.parse(r.stdout || "[]") as { messages: Message[] }[];
      for (const f of data)
        for (const m of f.messages)
          if (m.ruleId?.startsWith("anti-slop/"))
            out.push(`anti-slop: ${file}:${m.line} ${m.ruleId.slice(10)}: ${m.message}`);
    } else if (oxlint) {
      const r = await run(oxlint, ["--format", "json", file], { cwd, maxBuffer: 16 << 20 }).catch(
        (e: { stdout?: string }) => ({ stdout: e.stdout ?? "{}" }),
      );
      const data = JSON.parse(r.stdout || "{}") as {
        diagnostics?: { code?: string; message: string; labels?: { span?: { line?: number } }[] }[];
      };
      for (const d of data.diagnostics ?? [])
        if (d.code?.includes("anti-slop"))
          out.push(
            `anti-slop: ${file}:${d.labels?.[0]?.span?.line ?? 1} ${d.code.replace(/^.*anti-slop\//, "")}: ${d.message}`,
          );
    }
  } catch {
    return [];
  }
  return out.slice(0, MAX);
}

const EDIT_TOOLS = new Set(["Edit", "MultiEdit", "Write", "write_file", "replace"]);
const FILE = /\.(?:[cm]?[jt]sx?)$/;

/** PostToolUse (Claude, Codex) and AfterTool (Gemini): lint the edited file and hand findings back as context. */
export async function hook(
  agent: "claude" | "codex" | "gemini",
  raw: string,
  fallbackCwd: string,
): Promise<string | null> {
  const input = JSON.parse(raw || "{}") as {
    cwd?: string;
    tool_name?: string;
    tool_input?: Record<string, unknown>;
  };
  if (!EDIT_TOOLS.has(input.tool_name ?? "") && input.tool_name !== "apply_patch") return null;
  const file = [input.tool_input?.file_path, input.tool_input?.path, input.tool_input?.absolute_path].find(
    (v): v is string => typeof v === "string",
  );
  if (!file || !FILE.test(file)) return null;
  const lines = await lintFile(input.cwd ?? fallbackCwd, file);
  if (lines.length === 0) return null;
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: agent === "gemini" ? "AfterTool" : "PostToolUse",
      additionalContext: lines.join("\n"),
    },
  });
}
