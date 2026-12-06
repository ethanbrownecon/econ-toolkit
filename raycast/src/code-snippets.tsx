import { Action, ActionPanel, List } from "@raycast/api";
import { useState } from "react";
import data from "./data/code.json";
import { Language, languageNames, ordered } from "./lib/languages";

type Snippet = {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  code: Partial<Record<Language, string>>;
};

const snippets: Snippet[] = data;
const categories = [...new Set(snippets.map((snippet) => snippet.category))];

const names =
  "Replace the placeholder names with yours: data `df`, outcome `y`, regressors `x1 x2`, treatment `d`, " +
  "instrument `z`, unit `id`, time `year`, group `g`.";

function preview(snippet: Snippet, languages: Language[]): string {
  const blocks = languages.map((name) => `**${languageNames[name]}**\n\n\`\`\`${name}\n${snippet.code[name]}\n\`\`\``);
  return [`### ${snippet.title}`, ...blocks, "---", names].join("\n\n");
}

export default function Command() {
  const [category, setCategory] = useState("all");
  const visible = categories.filter((name) => category === "all" || category === name);

  return (
    <List
      isShowingDetail
      searchBarPlaceholder="Search code, e.g. winsorize, event study, merge"
      searchBarAccessory={
        <List.Dropdown tooltip="Topic" onChange={setCategory}>
          <List.Dropdown.Item title="All Topics" value="all" />
          {categories.map((name) => (
            <List.Dropdown.Item key={name} title={name} value={name} />
          ))}
        </List.Dropdown>
      }
    >
      {visible.map((name) => (
        <List.Section key={name} title={name}>
          {snippets
            .filter((snippet) => snippet.category === name)
            .map((snippet) => {
              const languages = ordered(snippet.code);
              return (
                <List.Item
                  key={snippet.id}
                  title={snippet.title}
                  keywords={[...snippet.keywords, ...`${name} ${snippet.title}`.split(/[^\p{L}\p{N}]+/u)].filter(
                    Boolean,
                  )}
                  detail={<List.Item.Detail markdown={preview(snippet, languages)} />}
                  actions={
                    <ActionPanel>
                      {languages.map((language) => (
                        <Action.CopyToClipboard
                          key={language}
                          title={`Copy ${languageNames[language]}`}
                          content={snippet.code[language]!}
                        />
                      ))}
                      <ActionPanel.Section>
                        {languages.map((language) => (
                          <Action.Paste
                            key={language}
                            title={`Paste ${languageNames[language]}`}
                            content={snippet.code[language]!}
                          />
                        ))}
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
