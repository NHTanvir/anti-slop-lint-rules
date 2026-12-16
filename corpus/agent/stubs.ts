// @expect no-elided-code-placeholder,no-stub-todo,no-log-only-catch,no-hedging-comment,no-double-cast
export function build(items: string[]) {
  // ... rest of the implementation
  return items;
}

export function save(path: string) {
  // TODO implement
}

export async function load(url: string) {
  try {
    return await fetch(url);
  } catch (e) {
    console.error(e);
  }
}

// this should work
export const value = (JSON.parse("1") as unknown as string);
