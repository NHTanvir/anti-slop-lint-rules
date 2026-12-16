import type { ESLint, Linter } from "eslint";
import noDebugLeftovers from "./rules/no-debug-leftovers.ts";
import noDoubleCast from "./rules/no-double-cast.ts";
import noElided from "./rules/no-elided-code-placeholder.ts";
import noEmoji from "./rules/no-emoji-in-comments-or-logs.ts";
import noFocused from "./rules/no-focused-or-skipped-tests.ts";
import noHedging from "./rules/no-hedging-comment.ts";
import noLogOnlyCatch from "./rules/no-log-only-catch.ts";
import noRestating from "./rules/no-restating-comment.ts";
import noStubTodo from "./rules/no-stub-todo.ts";
import requireReason from "./rules/require-disable-reason.ts";

export const rules = {
  "no-elided-code-placeholder": noElided,
  "no-stub-todo": noStubTodo,
  "no-log-only-catch": noLogOnlyCatch,
  "no-restating-comment": noRestating,
  "no-hedging-comment": noHedging,
  "no-emoji-in-comments-or-logs": noEmoji,
  "require-disable-reason": requireReason,
  "no-double-cast": noDoubleCast,
  "no-debug-leftovers": noDebugLeftovers,
  "no-focused-or-skipped-tests": noFocused,
};

const plugin = {
  meta: { name: "anti-slop-lint-rules", version: "0.1.0" },
  rules,
  configs: {} as Record<string, Linter.Config>,
} satisfies ESLint.Plugin & { configs: Record<string, Linter.Config> };

const RECOMMENDED = [
  "no-elided-code-placeholder",
  "no-stub-todo",
  "no-log-only-catch",
  "no-double-cast",
  "no-focused-or-skipped-tests",
  "require-disable-reason",
];
const level = (names: string[]): Linter.RulesRecord =>
  Object.fromEntries(names.map((n) => [`anti-slop/${n}`, "error"]));

plugin.configs.recommended = {
  plugins: { "anti-slop": plugin as unknown as ESLint.Plugin },
  rules: level(RECOMMENDED),
};
plugin.configs.strict = {
  plugins: { "anti-slop": plugin as unknown as ESLint.Plugin },
  rules: level(Object.keys(rules)),
};

export default plugin;
