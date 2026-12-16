import { comments, rule } from "../util.ts";

const EMOJI = /\p{Extended_Pictographic}/u;
const LOGGERS = new Set(["console", "logger", "log"]);

export default rule(
  "disallow emoji in comments and log messages",
  { emoji: "Emoji in {{where}}. Remove it." },
  (ctx) => {
    const file = ctx.filename.replaceAll("\\", "/");
    if (/\.snap$|__snapshots__/.test(file)) return {};
    return {
      Program() {
        for (const c of comments(ctx))
          if (EMOJI.test(c.value))
            ctx.report({ loc: c.loc, messageId: "emoji", data: { where: "a comment" } });
      },
      CallExpression(node: any) {
        const callee = node.callee;
        if (
          callee.type !== "MemberExpression" ||
          callee.object.type !== "Identifier" ||
          !LOGGERS.has(callee.object.name)
        )
          return;
        for (const arg of node.arguments) {
          const text =
            arg.type === "Literal" || arg.type === "TemplateLiteral" ? ctx.sourceCode.getText(arg) : "";
          if (EMOJI.test(text))
            ctx.report({ node: arg, messageId: "emoji", data: { where: "a log message" } });
        }
      },
    };
  },
);
