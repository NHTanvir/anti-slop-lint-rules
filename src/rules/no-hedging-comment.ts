import { comments, rule } from "../util.ts";

const HEDGE =
  /\b(?:this\s+should\s+work|should\s+work|hopefully|i\s+think|i\s+believe|might\s+work|not\s+sure|probably\s+works?|seems\s+to\s+work|let'?s\s+try|try\s+this|maybe\s+this)\b/i;

export default rule(
  "disallow hedging comments",
  {
    hedge: "This comment hedges ('{{text}}'). State what the code does, or verify it and remove the comment.",
  },
  (ctx) => ({
    Program() {
      for (const c of comments(ctx)) {
        const m = HEDGE.exec(c.value);
        if (m) ctx.report({ loc: c.loc, messageId: "hedge", data: { text: m[0] } });
      }
    },
  }),
);
