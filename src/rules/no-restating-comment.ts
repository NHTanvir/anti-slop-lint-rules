import { type Comment, comments, rule } from "../util.ts";

const FILLER = new Set([
  "the",
  "a",
  "an",
  "to",
  "of",
  "for",
  "and",
  "is",
  "this",
  "that",
  "in",
  "on",
  "it",
  "we",
]);
const ACTIONS = new Set([
  "increment",
  "decrement",
  "set",
  "get",
  "return",
  "returns",
  "loop",
  "iterate",
  "call",
  "calls",
  "create",
  "creates",
  "initialize",
  "initialise",
  "define",
  "defines",
  "declare",
  "check",
  "checks",
  "add",
  "adds",
  "update",
  "updates",
  "assign",
  "assigns",
  "import",
  "print",
  "log",
  "if",
  "else",
  "end",
  "start",
]);

const words = (s: string): string[] =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** A comment whose meaningful words all appear in the next statement adds nothing. Needs at least one non-action word. */
export default rule(
  "disallow comments that restate the next line",
  { restating: "This comment only restates the next line of code. Explain why, or remove it." },
  (ctx) => ({
    Program() {
      const threshold = (ctx.options[0] as { threshold?: number } | undefined)?.threshold ?? 1;
      const lines = ctx.sourceCode.lines;
      for (const c of comments(ctx) as Comment[]) {
        if (c.type !== "Line") continue;
        const own = lines[c.loc.start.line - 1] ?? "";
        if (own.slice(0, c.loc.start.column).trim() !== "") continue;
        const next = lines[c.loc.end.line] ?? "";
        if (!next.trim() || next.trim().startsWith("//")) continue;
        const cw = words(c.value).filter((w) => !FILLER.has(w));
        const meaningful = cw.filter((w) => !ACTIONS.has(w));
        if (meaningful.length === 0 || cw.length > 6) continue;
        const nw = new Set(words(next));
        const hit = meaningful.filter((w) => nw.has(w) || nw.has(w.replace(/s$/, ""))).length;
        if (hit / meaningful.length >= threshold) ctx.report({ loc: c.loc, messageId: "restating" });
      }
    },
  }),
  [
    {
      type: "object",
      properties: { threshold: { type: "number", minimum: 0.5, maximum: 1 } },
      additionalProperties: false,
    },
  ],
);
