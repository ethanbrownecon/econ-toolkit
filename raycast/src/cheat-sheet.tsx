import { Action, ActionPanel, List } from "@raycast/api";
import data from "./data/commands.json";
import { Language, languageNames, ordered } from "./lib/languages";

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

function preview(entry: Entry, languages: Language[]): string {
  const blocks = languages.map((name) => {
    const cell = entry[name as "stata" | "r" | "python"]!;
    // Plain code goes in a block; cells with explanation keep their wording.
    const isCode = cell.copy !== undefined && cell.text.replace(/[`\n]/g, "") === cell.copy.replace(/\n/g, "");
    const body = isCode ? "```" + name + "\n" + cell.copy + "\n```" : cell.text;
    return `**${languageNames[name]}**\n\n${body}`;
  });
  return [`### ${entry.task}`, ...blocks, "---", assumptions].join("\n\n");
}

export default function Command() {
  return (
    <List isShowingDetail searchBarPlaceholder="Search tasks or commands, e.g. merge, cluster, reghdfe">
      {[...new Set(entries.map((entry) => entry.section))].map((section) => (
        <List.Section key={section} title={section}>
          {entries
            .filter((entry) => entry.section === section)
            .map((entry, index) => {
              const languages = ordered(entry);
              const copyable = languages.flatMap((name) => {
                const content = entry[name as "stata" | "r" | "python"]?.copy;
                return content ? [{ name, content }] : [];
              });
              return (
                <List.Item
                  key={`${section}-${index}`}
                  title={entry.task}
                  keywords={[section, ...copyable.flatMap(({ content }) => content.split(/[^\p{L}\p{N}_.]+/u))].filter(
                    Boolean,
                  )}
                  detail={<List.Item.Detail markdown={preview(entry, languages)} />}
                  actions={
                    <ActionPanel>
                      {copyable.map(({ name, content }) => (
                        <Action.CopyToClipboard key={name} title={`Copy ${languageNames[name]}`} content={content} />
                      ))}
                      <ActionPanel.Section>
                        {copyable.map(({ name, content }) => (
                          <Action.Paste key={name} title={`Paste ${languageNames[name]}`} content={content} />
                        ))}
                        <Action.OpenInBrowser title="Open on Econ Toolkit" url={entry.url} />
                      </ActionPanel.Section>
                    </ActionPanel>
                  }
                />
              );
            })}
        </List.Section>
      ))}
    </List>
  );
}
