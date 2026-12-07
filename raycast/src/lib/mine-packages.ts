// Packages the user added themselves. No Raycast imports, so the tests can load it.

export type MyPackage = {
  id: string;
  name: string;
  language: "stata" | "r" | "python";
  purpose: string;
  install: string;
  load: string;
  url: string;
};

export const packagePrefix = "my-package:";

export function readPackages(items: Record<string, unknown>): MyPackage[] {
  const saved: MyPackage[] = [];
  for (const [key, value] of Object.entries(items)) {
    if (!key.startsWith(packagePrefix)) continue;
    try {
      const entry = JSON.parse(String(value)) as MyPackage;
      if (entry.id && entry.name && entry.install && ["stata", "r", "python"].includes(entry.language))
        saved.push(entry);
    } catch {
      // Leave an unreadable entry in storage rather than delete what the user typed.
    }
  }
  return saved.sort((a, b) => a.name.localeCompare(b.name));
}

export const isWebAddress = (text: string): boolean => /^https?:\/\/\S+$/.test(text);
