import { Action, ActionPanel, List } from "@raycast/api";
import jel from "./data/jel.json";

type JelCode = { code: string; name: string };

const codes: JelCode[] = jel;
const names = new Map(codes.map((entry) => [entry.code, entry.name]));
const categories = codes.filter((entry) => entry.code.length === 1);

/** Names of the parent groups, e.g. J22 -> ["Labor and Demographic Economics", "Demand and Supply of Labor"]. */
function parents(code: string): string[] {
  return [code.slice(0, 1), code.slice(0, 2)]
    .filter((parent) => parent.length < code.length)
    .map((parent) => names.get(parent) ?? parent);
}

function words(text: string): string[] {
  return text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

export default function Command() {
  return (
    <List searchBarPlaceholder="Search by topic or code, e.g. labor supply or J22">
      {categories.map((category) => (
        <List.Section key={category.code} title={`${category.code}  ${category.name}`}>
          {codes
            .filter((entry) => entry.code.startsWith(category.code))
            .map((entry) => (
              <List.Item
                key={entry.code}
                title={entry.code}
                subtitle={entry.name}
                keywords={[...words(entry.name), ...parents(entry.code).flatMap(words)]}
                actions={
                  <ActionPanel>
                    <Action.CopyToClipboard title="Copy Code" content={entry.code} />
                    <Action.Paste title="Paste Code" content={entry.code} />
                    <Action.CopyToClipboard title="Copy Code and Name" content={`${entry.code} - ${entry.name}`} />
                    <Action.OpenInBrowser
                      title="Open AEA JEL Guide"
                      url={`https://www.aeaweb.org/jel/guide/jel.php?class=${entry.code.slice(0, 1)}`}
                    />
                  </ActionPanel>
                }
              />
            ))}
        </List.Section>
      ))}
    </List>
  );
}
