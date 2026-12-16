import type { Rule } from "eslint";

export type Ctx = Rule.RuleContext;

export interface Comment {
  type: "Line" | "Block";
  value: string;
  loc: { start: { line: number; column: number }; end: { line: number; column: number } };
  range: [number, number];
}

export const comments = (ctx: Ctx): Comment[] => ctx.sourceCode.getAllComments() as unknown as Comment[];

export const rule = (
  description: string,
  messages: Record<string, string>,
  create: (ctx: Ctx) => Rule.RuleListener,
  schema: object[] = [],
): Rule.RuleModule => ({
  meta: { type: "suggestion", docs: { description }, messages, schema: schema as never },
  create,
});

export const globToRegExp = (glob: string): RegExp => {
  let src = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob.charAt(i);
    if (c === "*" && glob.charAt(i + 1) === "*") {
      src += glob.charAt(i + 2) === "/" ? "(?:.*/)?" : ".*";
      i += glob.charAt(i + 2) === "/" ? 2 : 1;
    } else if (c === "*") src += "[^/]*";
    else src += c.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${src}$`);
};
