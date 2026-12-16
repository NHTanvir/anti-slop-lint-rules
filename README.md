# anti-slop-lint-rules: ESLint and Oxlint rules that catch AI-generated code smells in TypeScript

```
npm i -D anti-slop-lint-rules
npx anti-slop-lint-rules eject      # or copy the plugin into your repo instead
```

```js
// eslint.config.js
import antiSlop from "anti-slop-lint-rules";
export default [antiSlop.configs.recommended]; // or .strict
```

Oxlint: `jsPlugins: [{ "name": "anti-slop", "specifier": "anti-slop-lint-rules" }]`. The rules use only the ESLint rule API subset Oxlint JS plugins load (`create(context)` visitors, `context.report`, `sourceCode.getAllComments()`).

| Rule | Catches |
|---|---|
| `no-elided-code-placeholder` | `// ... rest of code`, `/* existing code */`, `// your code here` |
| `no-stub-todo` | empty functions holding only a TODO, or only `throw new Error("not implemented")` |
| `no-log-only-catch` | empty or log-only `catch` blocks |
| `no-restating-comment` | comments that restate the next line (option `threshold`) |
| `no-hedging-comment` | "this should work", "hopefully", "I think" |
| `no-emoji-in-comments-or-logs` | emoji in comments and console/logger strings (snapshots ignored) |
| `require-disable-reason` | `eslint-disable` / `@ts-ignore` without a reason |
| `no-double-cast` | `as unknown as T`, `as any as T` (`as const` is fine) |
| `no-debug-leftovers` | `debugger`, `console.log`/`debug` outside `allowPaths` |
| `no-focused-or-skipped-tests` | `.only`, `.skip`, `fit`, `xit`, `fdescribe` |

Agent feedback loop: `anti-slop-lint-rules hook --agent claude|codex|gemini` as a `PostToolUse` / `AfterTool` hook lints the file the agent just edited with your project's ESLint or Oxlint and returns up to 20 `anti-slop:` findings as context. No type-aware rules, no autofixes.

## Precision (honest numbers)

`npm run precision` scores each rule on `corpus/`. The corpus here is **small and hand-written by the author** (two agent-style files, one clean file), not the 300 + 300 snippets the plan calls for, so the 95% gate is a smoke check, not evidence. No OSS snippets are included yet.

MIT licensed.
