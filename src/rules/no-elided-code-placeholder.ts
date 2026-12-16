import { type Comment, comments, rule } from "../util.ts";

const PLACEHOLDER =
  /^\s*(?:\.{3}|…)\s*(?:rest|existing|remaining|other|same|previous|unchanged|more|the rest|code)\b|\b(?:existing|rest of(?: the)?|remaining|previous|unchanged|other)\s+(?:code|implementation|logic|methods|functions|file|content)\b|\byour\s+(?:code|implementation|logic)\s+here\b|\bimplementation\s+(?:goes\s+)?here\b|\bcode\s+goes\s+here\b|\badd\s+(?:your\s+)?(?:code|logic)\s+here\b/i;

/** Placeholders an agent leaves where it skipped writing code. Spread syntax is code, not a comment, so it is never touched. */
export default rule(
  "disallow comments that stand in for elided code",
  { placeholder: "This comment stands in for code that was left out ({{text}}). Write the code." },
  (ctx) => ({
    Program() {
      for (const c of comments(ctx) as Comment[]) {
        if (PLACEHOLDER.test(c.value.trim()))
          ctx.report({ loc: c.loc, messageId: "placeholder", data: { text: c.value.trim().slice(0, 40) } });
      }
    },
  }),
);
