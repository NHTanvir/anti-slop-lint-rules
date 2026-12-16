import { rule } from "../util.ts";

const isLog = (stmt: any): boolean => {
  const e = stmt.type === "ExpressionStatement" ? stmt.expression : null;
  const callee = e?.type === "CallExpression" ? e.callee : null;
  return (
    callee?.type === "MemberExpression" &&
    callee.object?.type === "Identifier" &&
    ["console", "logger", "log"].includes(callee.object.name)
  );
};

/** A catch block that is empty or only logs: the error is swallowed. A comment in an empty catch counts as a reason. */
export default rule(
  "disallow catch blocks that only log or do nothing",
  { swallowed: "This catch block only logs or is empty, so the error is swallowed. Handle it or rethrow." },
  (ctx) => ({
    CatchClause(node: any) {
      const stmts = node.body.body as any[];
      if (stmts.length === 0) {
        const hasComment = ctx.sourceCode
          .getAllComments()
          .some((c) => (c as any).range[0] > node.body.range[0] && (c as any).range[1] < node.body.range[1]);
        if (!hasComment) ctx.report({ node, messageId: "swallowed" });
      } else if (stmts.every(isLog)) ctx.report({ node, messageId: "swallowed" });
    },
  }),
);
