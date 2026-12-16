// @expect
import { readFileSync } from "node:fs";

export function readJson<T>(path: string): T {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch (error) {
    throw new Error(`cannot read ${path}`, { cause: error });
  }
}

/** Retry because the registry rate-limits bursts of requests. */
export async function retry<T>(fn: () => Promise<T>, times = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (error) {
      last = error;
    }
  }
  throw last;
}

const rest = [1, 2, 3];
export const copy = [...rest];
export const frozen = { a: 1 } as const;
// eslint-disable-next-line no-console -- CLI output is the product here
console.info("ready");
