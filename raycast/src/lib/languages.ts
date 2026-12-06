import { getPreferenceValues } from "@raycast/api";

export type Language = "stata" | "r" | "python";

export const languageNames: Record<Language, string> = { stata: "Stata", r: "R", python: "Python" };

const all = Object.keys(languageNames) as Language[];

/** The languages present in an entry, with the user's preferred one first. */
export function ordered(entry: Partial<Record<Language, unknown>>): Language[] {
  const { language = "stata" } = getPreferenceValues<{ language?: Language }>();
  return [language, ...all.filter((other) => other !== language)].filter((name) => entry[name] !== undefined);
}
