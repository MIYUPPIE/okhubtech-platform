/**
 * {token} filling for the editable page documents (/bootcamp, /schools,
 * /studio). The home page has its own copy of the same rule in lib/home.ts.
 *
 * Copy in the admin never types a count: it writes "{BuildCount} builds" and
 * the page fills the number from the data it was built with, so adding a
 * bootcamp project changes the sentence too.
 *
 * Import-free so the gates can load it under Node's type stripping.
 */

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** A count as a word ("six") up to twelve, then as digits ("13"). */
export function numberWord(n: number): string {
  return Number.isInteger(n) && n >= 0 && n < WORDS.length ? WORDS[n]! : String(n);
}

/** The same, capitalised for the start of a sentence ("Six"). */
export function numberWordTitle(n: number): string {
  const word = numberWord(n);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Replace each {token} with its value. Unknown tokens are left as typed (the gates refuse them before this runs). */
export function fillTokens(text: string, facts: Readonly<Record<string, string>>): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) => (Object.hasOwn(facts, name) ? facts[name]! : whole));
}

/** Every string inside a value, filled. Keeps the shape and the types of everything else. */
export function fillDeep<T>(value: T, facts: Readonly<Record<string, string>>): T {
  if (typeof value === "string") return fillTokens(value, facts) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => fillDeep(v, facts)) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillDeep(v, facts)])) as T;
  }
  return value;
}
