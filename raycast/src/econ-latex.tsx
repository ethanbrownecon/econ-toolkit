import { Action, ActionPanel, environment, getPreferenceValues, List } from "@raycast/api";
import { useState } from "react";
import { layoutCategory, layouts } from "./data/documents";
import { categories, Snippet, snippets } from "./data/snippets";
import { Format, formatTitles, wrap } from "./lib/format";
import { Block, CustomActions, useCustom } from "./lib/custom";
import { fence } from "./lib/mine";
import { renderSvg } from "./lib/render";

const formats = Object.keys(formatTitles) as Format[];

function preview(snippet: Snippet): string {
  const color = environment.appearance === "dark" ? "#ffffff" : "#000000";
  const source = fence(snippet.tex, "latex");
  try {
    const data = Buffer.from(renderSvg(snippet.tex, color)).toString("base64");
    return `![${snippet.title}](data:image/svg+xml;base64,${data})\n\n${source}`;
  } catch (error) {
    return `Preview unavailable: ${error instanceof Error ? error.message : String(error)}\n\n${source}`;
  }
}

export default function Command() {
  const { format = "equation" } = getPreferenceValues<{ format?: Format }>();
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const ordered = [format, ...formats.filter((other) => other !== format)];
  const store = useCustom();

  return (
    <List
      isShowingDetail
      searchBarPlaceholder="Search, e.g. bellman, 2sls, slutsky, nash"
      onSelectionChange={setSelected}
      searchBarAccessory={
        <List.Dropdown tooltip="Field" onChange={setCategory}>
          <List.Dropdown.Item title="All Fields" value="all" />
          <List.Dropdown.Item title={layoutCategory} value={layoutCategory} />
          {categories.map((name) => (
            <List.Dropdown.Item key={name} title={name} value={name} />
          ))}
        </List.Dropdown>
      }
    >
      {(category === "all" || category === layoutCategory) && (
        <List.Section title={layoutCategory}>
          {layouts.map((layout) => {
            const block: Block = { id: `layout:${layout.id}`, name: "Layout", original: layout.tex };
            const tex = store.text(block);
            return (
              <List.Item
                key={layout.id}
                id={layout.id}
                title={store.isCustom(block) ? `${layout.title} (custom)` : layout.title}
                keywords={[...layout.title.split(" "), ...layout.keywords]}
                detail={<List.Item.Detail markdown={fence(tex.trimEnd(), "latex")} />}
                actions={
                  store.ready && (
                    <ActionPanel>
                      <Action.CopyToClipboard title="Copy Layout" content={tex} />
                      <Action.Paste title="Paste Layout" content={tex} />
                      <CustomActions blocks={[block]} store={store} />
                    </ActionPanel>
                  )
                }
              />
            );
          })}
        </List.Section>
      )}
      {categories
        .filter((name) => category === "all" || category === name)
        .map((name) => (
          <List.Section key={name} title={name}>
            {snippets
              .filter((snippet) => snippet.category === name)
              .map((snippet) => {
                // The user edits the formula itself; the wrapper is still added when copying.
                const block: Block = { id: `latex:${snippet.id}`, name: "Formula", original: snippet.tex };
                const tex = store.text(block);
                return (
                  <List.Item
                    key={snippet.id}
                    id={snippet.id}
                    title={store.isCustom(block) ? `${snippet.title} (custom)` : snippet.title}
                    keywords={[snippet.id, ...snippet.title.split(/[\s()/-]+/), ...snippet.keywords]}
                    // Render only the highlighted item: rendering all of them on launch is slow.
                    detail={<List.Item.Detail markdown={selected === snippet.id ? preview({ ...snippet, tex }) : ""} />}
                    actions={
                      store.ready && (
                        <ActionPanel>
                          {ordered.map((option) => (
                            <Action.CopyToClipboard
                              key={option}
                              title={`Copy ${formatTitles[option]}`}
                              content={wrap(tex, option)}
                            />
                          ))}
                          <ActionPanel.Section>
                            {ordered.map((option) => (
                              <Action.Paste
                                key={option}
                                title={`Paste ${formatTitles[option]}`}
                                content={wrap(tex, option)}
                              />
                            ))}
                          </ActionPanel.Section>
                          <CustomActions blocks={[block]} store={store} />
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
