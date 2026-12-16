import { comments, rule } from "../util.ts";

const DISABLE = /^\s*(?:eslint|oxlint)-disable(?:-next-line|-line)?\b/;
const TS = /^\s*@ts-(?:ignore|expect-error)\b(.*)$/;

export default rule(
  "require a reason on lint and type suppressions",
  { reason: "Add a reason after ' -- ' so the next reader knows why this is suppressed." },
  (ctx) => ({
    Program() {
      for (const c of comments(ctx)) {
        const v = c.value;
        if (DISABLE.test(v) && !/\s--\s+\S/.test(v)) ctx.report({ loc: c.loc, messageId: "reason" });
        else {
          const ts = TS.exec(v);
          if (ts && (ts[1] ?? "").replace(/^[\s:-]+/, "").length < 3)
            ctx.report({ loc: c.loc, messageId: "reason" });
        }
      }
    },
  }),
);
