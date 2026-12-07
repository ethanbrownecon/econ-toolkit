import { Action, ActionPanel, List } from "@raycast/api";
import { useState } from "react";
import data from "./data/code.json";
import { Block, CustomActions, useCustom } from "./lib/custom";
import { Language, languageNames, ordered } from "./lib/languages";
import { fence } from "./lib/mine";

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

function preview(title: string, code: { language: Language; text: string }[]): string {
  const blocks = code.map(({ language, text }) => `**${languageNames[language]}**\n\n${fence(text, language)}`);
  return [`### ${title}`, ...blocks, "---", names].join("\n\n");
}

export default function Command() {
  const [category, setCategory] = useState("all");
  const store = useCustom();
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
              const blocks = ordered(snippet.code).map((language) => ({
                language,
                id: `code:${snippet.id}:${language}`,
                name: languageNames[language],
                original: snippet.code[language]!,
              }));
              const code = blocks.map((block) => ({ ...block, text: store.text(block) }));
              const isCustom = blocks.some((block: Block) => store.isCustom(block));
              return (
                <List.Item
                  key={snippet.id}
                  title={isCustom ? `${snippet.title} (custom)` : snippet.title}
                  keywords={[...snippet.keywords, ...`${name} ${snippet.title}`.split(/[^\p{L}\p{N}]+/u)].filter(
                    Boolean,
                  )}
                  detail={<List.Item.Detail markdown={preview(snippet.title, code)} />}
                  actions={
                    store.ready && (
                      <ActionPanel>
                        {code.map(({ id, name: language, text }) => (
                          <Action.CopyToClipboard key={id} title={`Copy ${language}`} content={text} />
                        ))}
                        <ActionPanel.Section>
                          {code.map(({ id, name: language, text }) => (
                            <Action.Paste key={id} title={`Paste ${language}`} content={text} />
                          ))}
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
