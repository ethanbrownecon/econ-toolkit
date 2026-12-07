import {
  Action,
  ActionPanel,
  Alert,
  Clipboard,
  confirmAlert,
  Form,
  getPreferenceValues,
  Icon,
  Keyboard,
  List,
  LocalStorage,
  open,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { randomUUID } from "node:crypto";
import { useEffect, useState } from "react";
import { fence, Kind, kindNames, MySnippet, readSaved, shareIssue, storagePrefix } from "./lib/mine";

const kinds = Object.keys(kindNames) as Kind[];

function SnippetForm({ snippet, onSaved }: { snippet?: MySnippet; onSaved: () => Promise<void> }) {
  const { pop } = useNavigation();
  const { language = "stata" } = getPreferenceValues<{ language?: Kind }>();
  const [titleError, setTitleError] = useState<string>();
  const [codeError, setCodeError] = useState<string>();

  async function save(values: { title: string; kind: string; keywords: string; code: string }) {
    const title = values.title.trim();
    const code = values.code.trimEnd();
    setTitleError(title ? undefined : "Enter a title");
    setCodeError(code ? undefined : "Enter some code");
    if (!title || !code) return;

    const entry: MySnippet = {
      id: snippet?.id ?? randomUUID(),
      title,
      kind: values.kind as Kind,
      keywords: values.keywords.trim(),
      code,
    };
    await LocalStorage.setItem(storagePrefix + entry.id, JSON.stringify(entry));
    await onSaved();
    await showToast({ style: Toast.Style.Success, title: "Snippet saved" });
    pop();
  }

  return (
    <Form
      navigationTitle={snippet ? "Edit Snippet" : "Add Snippet"}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Snippet" onSubmit={save} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="title"
        title="Title"
        placeholder="Winsorize at 1 percent"
        defaultValue={snippet?.title}
        error={titleError}
        onChange={() => setTitleError(undefined)}
      />
      <Form.Dropdown id="kind" title="Type" defaultValue={snippet?.kind ?? language}>
        {kinds.map((kind) => (
          <Form.Dropdown.Item key={kind} value={kind} title={kindNames[kind]} />
        ))}
      </Form.Dropdown>
      <Form.TextField id="keywords" title="Keywords" placeholder="outliers trim" defaultValue={snippet?.keywords} />
      <Form.TextArea
        id="code"
        title="Code"
        placeholder="Paste your code or LaTeX"
        defaultValue={snippet?.code}
        error={codeError}
        onChange={() => setCodeError(undefined)}
      />
    </Form>
  );
}

async function share(snippet: MySnippet) {
  const confirmed = await confirmAlert({
    title: "Share this snippet publicly?",
    message:
      "GitHub opens with the snippet filled in. It is posted only when you submit it there, and anyone can read it. " +
      "Remove passwords, file paths and private data first.",
    primaryAction: { title: "Open GitHub" },
  });
  if (!confirmed) return;

  const issue = shareIssue(snippet);
  if (!issue.fits) {
    await Clipboard.copy(issue.body);
    await showToast({ title: "Too long to fill in", message: "Copied: paste it into the issue" });
  }
  await open(issue.url);
}

export default function Command() {
  const [snippets, setSnippets] = useState<MySnippet[]>();

  async function reload() {
    setSnippets(readSaved(await LocalStorage.allItems()));
  }

  useEffect(() => {
    reload();
  }, []);

  async function remove(snippet: MySnippet) {
    const confirmed = await confirmAlert({
      title: `Delete "${snippet.title}"?`,
      message: "This cannot be undone.",
      primaryAction: { title: "Delete", style: Alert.ActionStyle.Destructive },
    });
    if (!confirmed) return;
    await LocalStorage.removeItem(storagePrefix + snippet.id);
    await reload();
  }

  const add = (
    <Action.Push
      title="Add Snippet"
      icon={Icon.Plus}
      shortcut={Keyboard.Shortcut.Common.New}
      target={<SnippetForm onSaved={reload} />}
    />
  );

  return (
    <List
      isLoading={snippets === undefined}
      isShowingDetail={Boolean(snippets?.length)}
      searchBarPlaceholder="Search your own snippets"
      actions={<ActionPanel>{add}</ActionPanel>}
    >
      {snippets !== undefined && (
        <List.EmptyView
          title={snippets.length ? "No matching snippet" : "No snippets yet"}
          description="Press Enter to add your own code or LaTeX"
          actions={<ActionPanel>{add}</ActionPanel>}
        />
      )}
      {kinds.map((kind) => (
        <List.Section key={kind} title={kindNames[kind]}>
          {snippets
            ?.filter((snippet) => snippet.kind === kind)
            .map((snippet) => (
              <List.Item
                key={snippet.id}
                title={snippet.title}
                keywords={`${snippet.title} ${snippet.keywords} ${kindNames[kind]}`
                  .split(/[^\p{L}\p{N}]+/u)
                  .filter(Boolean)}
                detail={<List.Item.Detail markdown={fence(snippet.code, kind)} />}
                actions={
                  <ActionPanel>
                    <Action.CopyToClipboard title="Copy Snippet" content={snippet.code} />
                    <Action.Paste title="Paste Snippet" content={snippet.code} />
                    <ActionPanel.Section>
                      {add}
                      <Action.Push
                        title="Edit Snippet"
                        icon={Icon.Pencil}
                        shortcut={Keyboard.Shortcut.Common.Edit}
                        target={<SnippetForm snippet={snippet} onSaved={reload} />}
                      />
                      <Action title="Share on GitHub" icon={Icon.Upload} onAction={() => share(snippet)} />
                      <Action
                        title="Delete Snippet"
                        icon={Icon.Trash}
                        style={Action.Style.Destructive}
                        shortcut={{ modifiers: ["ctrl"], key: "x" }}
                        onAction={() => remove(snippet)}
                      />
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
