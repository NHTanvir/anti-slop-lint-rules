import { rule } from "../util.ts";

const BLOCKS = new Set(["describe", "it", "test", "suite", "context"]);
const BARE = new Set(["fit", "fdescribe", "xit", "xdescribe", "xtest"]);

export default rule(
  "disallow focused and skipped tests",
  {
    focused: "Focused test ({{name}}): the rest of the suite will not run.",
    skipped: "Skipped test ({{name}}). Fix it or delete it.",
  },
  (ctx) => ({
    CallExpression(node: any) {
      const c = node.callee;
      if (c.type === "Identifier" && BARE.has(c.name))
        ctx.report({
          node,
          messageId: c.name.startsWith("f") ? "focused" : "skipped",
          data: { name: c.name },
        });
      else if (
        c.type === "MemberExpression" &&
        c.object.type === "Identifier" &&
        BLOCKS.has(c.object.name) &&
        c.property.type === "Identifier" &&
        ["only", "skip"].includes(c.property.name)
      )
        ctx.report({
          node,
          messageId: c.property.name === "only" ? "focused" : "skipped",
          data: { name: `${c.object.name}.${c.property.name}` },
        });
    },
  }),
);
