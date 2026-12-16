// @expect no-debug-leftovers,no-emoji-in-comments-or-logs,require-disable-reason,no-focused-or-skipped-tests,no-restating-comment
export function total(a: number, b: number) {
  debugger;
  console.log("✅ done");
  // eslint-disable-next-line no-console
  console.warn("x");
  // increment counter
  counter++;
  return a + b;
}
let counter = 0;
describe.only("x", () => {
  it.skip("y", () => {});
});
