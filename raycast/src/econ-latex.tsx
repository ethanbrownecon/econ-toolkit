import { Action, ActionPanel, environment, getPreferenceValues, List } from "@raycast/api";
import { useState } from "react";
import { layoutCategory, layouts } from "./data/documents";
import { categories, Snippet, snippets } from "./data/snippets";
import { Format, formatTitles, wrap } from "./lib/format";
import { renderSvg } from "./lib/render";

const formats = Object.keys(formatTitles) as Format[];

function preview(snippet: Snippet): string {
  const color = environment.appearance === "dark" ? "#ffffff" : "#000000";
  const source = "```latex\n" + snippet.tex + "\n```";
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
          {layouts.map((layout) => (
            <List.Item
              key={layout.id}
              id={layout.id}
              title={layout.title}
              keywords={[...layout.title.split(" "), ...layout.keywords]}
              detail={<List.Item.Detail markdown={"```latex\n" + layout.tex + "```"} />}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard title="Copy Layout" content={layout.tex} />
                  <Action.Paste title="Paste Layout" content={layout.tex} />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}
      {categories
        .filter((name) => category === "all" || category === name)
        .map((name) => (
          <List.Section key={name} title={name}>
            {snippets
              .filter((snippet) => snippet.category === name)
              .map((snippet) => (
                <List.Item
                  key={snippet.id}
                  id={snippet.id}
                  title={snippet.title}
                  keywords={[snippet.id, ...snippet.title.split(/[\s()/-]+/), ...snippet.keywords]}
                  // Render only the highlighted item: rendering all of them on launch is slow.
                  detail={<List.Item.Detail markdown={selected === snippet.id ? preview(snippet) : ""} />}
                  actions={
                    <ActionPanel>
                      {ordered.map((option) => (
                        <Action.CopyToClipboard
                          key={option}
                          title={`Copy ${formatTitles[option]}`}
                          content={wrap(snippet.tex, option)}
                        />
                      ))}
                      <ActionPanel.Section>
                        {ordered.map((option) => (
                          <Action.Paste
                            key={option}
                            title={`Paste ${formatTitles[option]}`}
                            content={wrap(snippet.tex, option)}
                          />
                        ))}
                      </ActionPanel.Section>
                    </ActionPanel>
                  }
                />
              ))}
          </List.Section>
        ))}
    </List>
  );
}
