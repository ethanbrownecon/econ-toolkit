// "Search Command Library": a reference for each language, and the website's cheat sheet to compare languages.
import { Action, ActionPanel, Keyboard, List } from "@raycast/api";
import { useState } from "react";
import data from "./data/commands.json";
import libraryData from "./data/library.json";
import { CustomActions, useCustom } from "./lib/custom";
import { Language, languageNames, ordered } from "./lib/languages";
import { fence } from "./lib/mine";

type Cell = { text: string; copy?: string };
type Entry = {
  task: string;
  section: string;
  url: string;
  stata?: Cell;
  r?: Cell;
  python?: Cell;
};
type Reference = {
  id: string;
  language: string;
  category: string;
  name: string;
  summary: string;
  aliases: string[];
  code: string;
  note: string;
  keywords: string[];
  url: string;
};

const entries: Entry[] = data;
const library: Reference[] = libraryData;

const assumptions =
  "R examples assume `library(tidyverse)` and `library(fixest)`. Python examples assume `pandas as pd`, " +
  "`numpy as np`, `pyfixest as pf`, `statsmodels.formula.api as smf` and `seaborn as sns`.";

const placeholders = "data with outcome `y`, regressors `x1 x2`, treatment `d`, unit `id` and time `year`.";
const referenceAssumptions: Record<Language, string> = {
  stata: `Examples assume loaded ${placeholders}`,
  r: `Examples assume \`library(tidyverse)\` and a data frame \`df\`: ${placeholders}`,
  python: `Examples assume \`import pandas as pd\`, \`import numpy as np\` and a DataFrame \`df\`: ${placeholders}`,
};

const words = (text: string) => text.split(/[^\p{L}\p{N}_.]+/u).filter(Boolean);

type Store = ReturnType<typeof useCustom>;

function referenceSections(language: Language, store: Store) {
  const shown = library.filter((entry) => entry.language === language);
  return [...new Set(shown.map((entry) => entry.category))].map((category) => (
    <List.Section key={category} title={category}>
      {shown
        .filter((entry) => entry.category === category)
        .map((entry) => {
          const block = { id: `lib:${entry.id}`, name: "Example", original: entry.code };
          const code = store.text(block);
          const detail = [
            `### ${entry.name}`,
            entry.summary,
            entry.aliases.length > 0 && `**Also written:** ${entry.aliases.map((alias) => `\`${alias}\``).join(", ")}`,
            fence(code, language),
            entry.note && `**Watch out:** ${entry.note}`,
            `**[Full documentation](${entry.url})**`,
            "---",
            referenceAssumptions[language],
          ];
          const title = entry.aliases.length ? `${entry.name}  (${entry.aliases.join(", ")})` : entry.name;
          return (
            <List.Item
              key={entry.id}
              title={store.isCustom(block) ? `${title} (custom)` : title}
              keywords={[
                ...new Set(
                  [entry.name, ...entry.aliases, category, entry.summary, ...entry.keywords, code].flatMap(words),
                ),
              ]}
              detail={<List.Item.Detail markdown={detail.filter(Boolean).join("\n\n")} />}
              actions={
                store.ready && (
                  <ActionPanel>
                    <Action.CopyToClipboard title="Copy Example" content={code} />
                    <Action.Paste title="Paste Example" content={code} />
                    <Action.OpenInBrowser
                      title="Open Full Documentation"
                      url={entry.url}
                      shortcut={Keyboard.Shortcut.Common.Open}
                    />
                    <Action.CopyToClipboard title="Copy Documentation Link" content={entry.url} />
                    <CustomActions blocks={[block]} store={store} />
                  </ActionPanel>
                )
              }
            />
          );
        })}
    </List.Section>
  ));
}

function preview(entry: Entry, languages: Language[], custom: Partial<Record<Language, string>>): string {
  const blocks = languages.map((name) => {
    const cell = entry[name as "stata" | "r" | "python"]!;
    // Plain code goes in a block; cells with explanation keep their wording.
    const isCode = cell.copy !== undefined && cell.text.replace(/[`\n]/g, "") === cell.copy.replace(/\n/g, "");
    const own = custom[name];
    const body = own !== undefined ? fence(own, name) : isCode ? fence(cell.copy!, name) : cell.text;
    return `**${languageNames[name]}**\n\n${body}`;
  });
  return [`### ${entry.task}`, ...blocks, "---", assumptions].join("\n\n");
}

function compareSections(store: Store) {
  return [...new Set(entries.map((entry) => entry.section))].map((section) => (
    <List.Section key={section} title={section}>
      {entries
        .filter((entry) => entry.section === section)
        .map((entry, index) => {
          const languages = ordered(entry);
          const blocks = languages.flatMap((language) => {
            const original = entry[language as "stata" | "r" | "python"]?.copy;
            const id = `cheat:${section}:${entry.task}:${language}`;
            return original ? [{ language, id, name: languageNames[language], original }] : [];
          });
          const copyable = blocks.map((block) => ({ ...block, content: store.text(block) }));
          const custom = Object.fromEntries(
            copyable.filter((block) => store.isCustom(block)).map((block) => [block.language, block.content]),
          );
          return (
            <List.Item
              key={`${section}-${index}`}
              title={Object.keys(custom).length ? `${entry.task} (custom)` : entry.task}
              keywords={[section, entry.task, ...copyable.map((block) => block.content)].flatMap(words)}
              detail={<List.Item.Detail markdown={preview(entry, languages, custom)} />}
              actions={
                store.ready && (
                  <ActionPanel>
                    {copyable.map(({ id, name, content }) => (
                      <Action.CopyToClipboard key={id} title={`Copy ${name}`} content={content} />
                    ))}
                    <ActionPanel.Section>
                      {copyable.map(({ id, name, content }) => (
                        <Action.Paste key={id} title={`Paste ${name}`} content={content} />
                      ))}
                      <Action.OpenInBrowser title="Open on Econ Toolkit" url={entry.url} />
                    </ActionPanel.Section>
                    <CustomActions blocks={blocks} store={store} />
                  </ActionPanel>
                )
              }
            />
          );
        })}
    </List.Section>
  ));
}

export default function Command() {
  // Every language can be browsed; the user's main one comes first.
  const languages = ordered({ stata: true, r: true, python: true });
  const [view, setView] = useState<string>(languages[0]);
  const store = useCustom();

  return (
    <List
      isShowingDetail
      searchBarPlaceholder="Command or task, e.g. merge or cluster"
      searchBarAccessory={
        <List.Dropdown tooltip="Language" value={view} onChange={setView}>
          {languages.map((language) => (
            <List.Dropdown.Item key={language} title={languageNames[language]} value={language} />
          ))}
          <List.Dropdown.Item title="Compare Languages" value="compare" />
        </List.Dropdown>
      }
    >
      {view === "compare" ? compareSections(store) : referenceSections(view as Language, store)}
    </List>
  );
}
