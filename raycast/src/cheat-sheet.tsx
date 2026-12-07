import { Action, ActionPanel, List } from "@raycast/api";
import data from "./data/commands.json";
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

const entries: Entry[] = data;

const assumptions =
  "R examples assume `library(tidyverse)` and `library(fixest)`. Python examples assume `pandas as pd`, " +
  "`numpy as np`, `pyfixest as pf`, `statsmodels.formula.api as smf` and `seaborn as sns`.";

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

export default function Command() {
  const store = useCustom();

  return (
    <List isShowingDetail searchBarPlaceholder="Search tasks or commands, e.g. merge, cluster, reghdfe">
      {[...new Set(entries.map((entry) => entry.section))].map((section) => (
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
                  keywords={[
                    section,
                    ...entry.task.split(/\s+/),
                    ...copyable.flatMap(({ content }) => content.split(/[^\p{L}\p{N}_.]+/u)),
                  ].filter(Boolean)}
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
      ))}
    </List>
  );
}
