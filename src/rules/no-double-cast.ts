import { rule } from "../util.ts";

/** `x as unknown as T` and `x as any as T` silence the type checker. `as const` is fine. */
export default rule(
  "disallow double type assertions through unknown or any",
  { double: "Double cast through '{{via}}' hides a type error. Fix the types or narrow the value." },
  (ctx) => ({
    TSAsExpression(node: any) {
      const inner = node.expression;
      if (inner?.type !== "TSAsExpression") return;
      const via = inner.typeAnnotation?.type;
      if (via === "TSUnknownKeyword" || via === "TSAnyKeyword")
        ctx.report({
          node,
          messageId: "double",
          data: { via: via === "TSUnknownKeyword" ? "unknown" : "any" },
        });
    },
  }),
);
