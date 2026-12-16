import tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import plugin, { rules } from "../src/index.ts";

const linter = new Linter();
function lint(
  code: string,
  rule: keyof typeof rules,
  options: unknown[] = [],
  filename = "src/a.ts",
): string[] {
  const config: Linter.Config[] = [
    {
      files: ["**/*.ts"],
      languageOptions: { parser: tsParser as never },
      plugins: { "anti-slop": plugin as never },
      rules: { [`anti-slop/${rule}`]: ["error", ...options] } as never,
    },
  ];
  return linter
    .verify(code, config, { filename })
    .filter((m) => m.ruleId?.startsWith("anti-slop/"))
    .map((m) => `${m.line}:${m.messageId ?? m.message}`);
}

describe("rules (basic checks)", () => {
  it("placeholder comments are flagged but spread syntax is not", () => {
    expect(lint("// ... rest of code\nconst a = 1;", "no-elided-code-placeholder")).toEqual([
      "1:placeholder",
    ]);
    expect(lint("/* existing code */\nconst a = 1;", "no-elided-code-placeholder")).toHaveLength(1);
    expect(lint("const a = [...rest];\nfoo(...args);", "no-elided-code-placeholder")).toEqual([]);
  });
  it("stub todo only in empty functions", () => {
    expect(lint("function f() {\n  // TODO\n}", "no-stub-todo")).toHaveLength(1);
    expect(lint('function f() { throw new Error("Not implemented"); }', "no-stub-todo")).toHaveLength(1);
    expect(lint("function f() {\n  // TODO later\n  return 1;\n}", "no-stub-todo")).toEqual([]);
  });
  it("log-only catch vs handled catch", () => {
    expect(lint("try { a(); } catch (e) { console.error(e); }", "no-log-only-catch")).toHaveLength(1);
    expect(lint("try { a(); } catch (e) {}", "no-log-only-catch")).toHaveLength(1);
    expect(lint("try { a(); } catch (e) { throw e; }", "no-log-only-catch")).toEqual([]);
    expect(lint("try { a(); } catch (e) { /* closed already */ }", "no-log-only-catch")).toEqual([]);
  });
  it("restating comments", () => {
    expect(lint("let counter = 0;\n// increment counter\ncounter++;", "no-restating-comment")).toHaveLength(
      1,
    );
    expect(lint("// retry because the API rate-limits bursts\ncounter++;", "no-restating-comment")).toEqual(
      [],
    );
  });
  it("disable without a reason", () => {
    expect(
      lint("// eslint-disable-next-line no-console\nconsole.log(1);", "require-disable-reason"),
    ).toHaveLength(1);
    expect(
      lint("// eslint-disable-next-line no-console -- CLI output\nconsole.log(1);", "require-disable-reason"),
    ).toEqual([]);
    expect(lint("// @ts-ignore\nconst a: number = 'x';", "require-disable-reason")).toHaveLength(1);
  });
  it("double cast but as const is allowed", () => {
    expect(lint("const a = x as unknown as string;", "no-double-cast")).toHaveLength(1);
    expect(lint("const a = x as any as string;", "no-double-cast")).toHaveLength(1);
    expect(lint("const a = { b: 1 } as const;\nconst c = d as string;", "no-double-cast")).toEqual([]);
  });
  it("debug leftovers respect allowPaths", () => {
    expect(lint("console.log(1);", "no-debug-leftovers")).toHaveLength(1);
    expect(
      lint("console.log(1);", "no-debug-leftovers", [{ allowPaths: ["scripts/**"] }], "scripts/a.ts"),
    ).toEqual([]);
    expect(
      lint("debugger;", "no-debug-leftovers", [{ allowPaths: ["scripts/**"] }], "scripts/a.ts"),
    ).toHaveLength(1);
  });
  it("focused and skipped tests", () => {
    expect(
      lint(
        "describe.only('a', () => {});\nit.skip('b', () => {});\nfit('c', () => {});",
        "no-focused-or-skipped-tests",
      ),
    ).toHaveLength(3);
    expect(lint("it('b', () => {});", "no-focused-or-skipped-tests")).toEqual([]);
  });
  it("hedging and emoji", () => {
    expect(lint("// this should work\nconst a = 1;", "no-hedging-comment")).toHaveLength(1);
    expect(lint("console.info('🚀 started');\n// ✅ ok", "no-emoji-in-comments-or-logs")).toHaveLength(2);
    expect(lint("// ✅ ok", "no-emoji-in-comments-or-logs", [], "__snapshots__/a.ts")).toEqual([]);
  });
  it("configs reference the plugin", () => {
    expect(Object.keys(plugin.configs.strict?.rules ?? {})).toHaveLength(Object.keys(rules).length);
    expect(Object.keys(plugin.configs.recommended?.rules ?? {}).length).toBeLessThan(
      Object.keys(rules).length,
    );
  });
});
