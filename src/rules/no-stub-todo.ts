import { comments, rule } from "../util.ts";

const STUB = /\b(?:todo|fixme|implement(?:ation)?(?: me| this| later)?)\b/i;
const NOT_IMPLEMENTED = /not\s+(?:yet\s+)?implemented|unimplemented|todo/i;

/** A function whose body is empty except for a TODO comment, or that only throws "not implemented". */
export default rule(
  "disallow stub functions that only contain a TODO",
  { stub: "This function is a stub (only a TODO or 'not implemented'). Implement it or remove it." },
  (ctx) => {
    const check = (node: any): void => {
      const body = node.body;
      if (!body || body.type !== "BlockStatement") return;
      if (body.body.length === 0) {
        const inside = comments(ctx).some(
          (c) => c.range[0] > body.range[0] && c.range[1] < body.range[1] && STUB.test(c.value),
        );
        if (inside) ctx.report({ node, messageId: "stub" });
        return;
      }
      if (body.body.length === 1 && body.body[0].type === "ThrowStatement") {
        const text = ctx.sourceCode.getText(body.body[0]);
        if (NOT_IMPLEMENTED.test(text)) ctx.report({ node, messageId: "stub" });
      }
    };
    return { FunctionDeclaration: check, FunctionExpression: check, ArrowFunctionExpression: check };
  },
);
