import { Action, ActionPanel, getPreferenceValues, List } from "@raycast/api";
import { useState } from "react";
import { packages } from "./data/packages";
import { installCommand, isPackageName, loadCommand, PackageLanguage, pageUrl } from "./lib/install";
import { languageNames } from "./lib/languages";

function Row({ name, language, subtitle }: { name: string; language: PackageLanguage; subtitle: string }) {
  const install = installCommand(name, language);
  return (
    <List.Item
      title={name}
      subtitle={subtitle}
      accessories={[{ tag: languageNames[language] }]}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard title="Copy Install Command" content={install} />
          <Action.Paste title="Paste Install Command" content={install} />
          <Action.CopyToClipboard title="Copy Load Command" content={loadCommand(name, language)} />
          <Action.OpenInBrowser title="Open Package Page" url={pageUrl(name, language)} />
        </ActionPanel>
      }
    />
  );
}

export default function Command() {
  const preferred = getPreferenceValues<{ language?: PackageLanguage }>().language ?? "stata";
  const [language, setLanguage] = useState<PackageLanguage | "all">("all");
  const [search, setSearch] = useState("");

  const query = search.trim();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const order = [preferred, ...(Object.keys(languageNames) as PackageLanguage[]).filter((name) => name !== preferred)];
  const shown = order.filter((name) => language === "all" || language === name);
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));

  return (
    <List
      filtering={false}
      onSearchTextChange={setSearch}
      searchBarPlaceholder="Search by name or task, e.g. fixed effects, synthetic control"
      searchBarAccessory={
        <List.Dropdown tooltip="Language" onChange={(value) => setLanguage(value as PackageLanguage | "all")}>
          <List.Dropdown.Item title="All Languages" value="all" />
          {order.map((name) => (
            <List.Dropdown.Item key={name} title={languageNames[name]} value={name} />
          ))}
        </List.Dropdown>
      }
    >
      {shown.map((name) => (
        <List.Section key={name} title={languageNames[name]}>
          {packages
            .filter((entry) => entry.language === name && matches(`${entry.name} ${entry.purpose} ${entry.topic}`))
            // Exact and leading name matches first.
            .sort(
              (a, b) =>
                Number(b.name.toLowerCase().startsWith(words[0])) - Number(a.name.toLowerCase().startsWith(words[0])),
            )
            .map((entry) => (
              <Row key={entry.name} name={entry.name} language={name} subtitle={entry.purpose} />
            ))}
        </List.Section>
      ))}
      {isPackageName(query) && (
        <List.Section title="Any Other Package">
          {shown.map((name) => (
            <Row key={name} name={query} language={name} subtitle="Install command for this name (not checked)" />
          ))}
        </List.Section>
      )}
    </List>
  );
}
