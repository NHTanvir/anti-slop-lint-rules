import { globToRegExp, rule } from "../util.ts";

export default rule(
  "disallow debugger and console.log left in code",
  {
    debugger: "Remove this debugger statement.",
    log: "Remove this console.{{method}} call, or use the project's logger.",
  },
  (ctx) => {
    const allow = ((ctx.options[0] as { allowPaths?: string[] } | undefined)?.allowPaths ?? []).map(
      globToRegExp,
    );
    const rel = ctx.filename.replaceAll("\\", "/").replace(`${ctx.cwd.replaceAll("\\", "/")}/`, "");
    const allowed = allow.some((re) => re.test(rel));
    return {
      DebuggerStatement(node) {
        ctx.report({ node, messageId: "debugger" });
      },
      CallExpression(node: any) {
        if (allowed) return;
        const c = node.callee;
        if (
          c.type === "MemberExpression" &&
          c.object.type === "Identifier" &&
          c.object.name === "console" &&
          c.property.type === "Identifier" &&
          ["log", "debug"].includes(c.property.name)
        )
          ctx.report({ node, messageId: "log", data: { method: c.property.name } });
      },
    };
  },
  [
    {
      type: "object",
      properties: { allowPaths: { type: "array", items: { type: "string" } } },
      additionalProperties: false,
    },
  ],
);
