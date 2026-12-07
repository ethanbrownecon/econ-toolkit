import {
  Action,
  ActionPanel,
  Alert,
  confirmAlert,
  Form,
  getPreferenceValues,
  Icon,
  Keyboard,
  List,
  LocalStorage,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { randomUUID } from "node:crypto";
import { useEffect, useState } from "react";
import docsData from "./data/package-docs.json";
import { packages } from "./data/packages";
import { Block, CustomActions, useCustom } from "./lib/custom";
import { installCommand, isPackageName, loadCommand, PackageLanguage, pageUrl } from "./lib/install";
import { languageNames } from "./lib/languages";
import { fence } from "./lib/mine";
import { isWebAddress, MyPackage, packagePrefix, readPackages } from "./lib/mine-packages";

type Docs = { description: string; links: { title: string; url: string }[] };
const docs: Record<string, Docs> = docsData;
const allLanguages = Object.keys(languageNames) as PackageLanguage[];

type Store = ReturnType<typeof useCustom>;

function markdown(name: string, purpose: string, install: string, load: string, language: string, about: Docs) {
  const code = language === "stata" ? "stata" : language;
  return [
    `### ${name}`,
    purpose,
    about.description && `**About**\n\n${about.description}`,
    `**Install**\n\n${fence(install, code)}`,
    load && `**${language === "stata" ? "Help" : "Load"}**\n\n${fence(load, code)}`,
    about.links.length > 0 &&
      `**Documentation**\n\n${about.links.map((link) => `- [${link.title}](${link.url})`).join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function LinkActions({ links }: { links: Docs["links"] }) {
  return (
    <ActionPanel.Section>
      {links.map((link, index) => (
        <Action.OpenInBrowser
          key={link.url}
          title={`Open ${link.title}`}
          url={link.url}
          shortcut={index === 0 ? Keyboard.Shortcut.Common.Open : undefined}
        />
      ))}
    </ActionPanel.Section>
  );
}

function PackageForm({ entry, name, onSaved }: { entry?: MyPackage; name?: string; onSaved: () => Promise<void> }) {
  const { pop } = useNavigation();
  const preferred = getPreferenceValues<{ language?: PackageLanguage }>().language ?? "stata";
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  async function save(values: Record<string, string>) {
    const language = values.language as PackageLanguage;
    const title = values.name.trim();
    const url = values.url.trim();
    // A plain package name gets the usual commands; anything else needs them typed in.
    const install = values.install.trim() || (isPackageName(title) ? installCommand(title, language) : "");
    const load = values.load.trim() || (isPackageName(title) ? loadCommand(title, language) : "");
    const problems = {
      name: title ? undefined : "Enter a name",
      install: install ? undefined : "Enter the install command",
      url: !url || isWebAddress(url) ? undefined : "Start with http:// or https://",
    };
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) return;

    const saved: MyPackage = {
      id: entry?.id ?? randomUUID(),
      name: title,
      language,
      purpose: values.purpose.trim(),
      install,
      load,
      url,
    };
    await LocalStorage.setItem(packagePrefix + saved.id, JSON.stringify(saved));
    await onSaved();
    await showToast({ style: Toast.Style.Success, title: "Package saved" });
    pop();
  }

  const clear = (field: string) => () => setErrors((current) => ({ ...current, [field]: undefined }));

  return (
    <Form
      navigationTitle={entry ? "Edit Package" : "Add Package"}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Package" onSubmit={save} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="name"
        title="Name"
        defaultValue={entry?.name ?? name}
        error={errors.name}
        onChange={clear("name")}
      />
      <Form.Dropdown id="language" title="Language" defaultValue={entry?.language ?? preferred}>
        {allLanguages.map((language) => (
          <Form.Dropdown.Item key={language} value={language} title={languageNames[language]} />
        ))}
      </Form.Dropdown>
      <Form.TextField id="purpose" title="What It Does" defaultValue={entry?.purpose} />
      <Form.TextArea
        id="install"
        title="Install Command"
        placeholder="Leave empty for the usual command"
        defaultValue={entry?.install}
        error={errors.install}
        onChange={clear("install")}
      />
      <Form.TextField
        id="load"
        title="Load Command"
        placeholder="Leave empty for the usual command"
        defaultValue={entry?.load}
      />
      <Form.TextField
        id="url"
        title="Documentation Link"
        placeholder="https://"
        defaultValue={entry?.url}
        error={errors.url}
        onChange={clear("url")}
      />
    </Form>
  );
}

function AddAction({ name, onSaved }: { name?: string; onSaved: () => Promise<void> }) {
  return (
    <Action.Push
      title="Add to My Packages"
      icon={Icon.Plus}
      shortcut={Keyboard.Shortcut.Common.New}
      target={<PackageForm name={name} onSaved={onSaved} />}
    />
  );
}

function Row(props: {
  name: string;
  language: PackageLanguage;
  purpose: string;
  store: Store;
  onSaved: () => Promise<void>;
  addName?: string;
}) {
  const { name, language, purpose, store } = props;
  const about = docs[`${language}:${name}`] ?? {
    description: "",
    links: [{ title: "Package Page", url: pageUrl(name, language) }],
  };
  const installBlock: Block = {
    id: `pkg:install:${language}:${name}`,
    name: "Install Command",
    original: installCommand(name, language),
  };
  const loadBlock: Block = {
    id: `pkg:load:${language}:${name}`,
    name: "Load Command",
    original: loadCommand(name, language),
  };
  const install = store.text(installBlock);
  const load = store.text(loadBlock);

  return (
    <List.Item
      title={name}
      detail={<List.Item.Detail markdown={markdown(name, purpose, install, load, language, about)} />}
      actions={
        store.ready && (
          <ActionPanel>
            <Action.CopyToClipboard title="Copy Install Command" content={install} />
            <Action.Paste title="Paste Install Command" content={install} />
            <Action.CopyToClipboard title="Copy Load Command" content={load} />
            <LinkActions links={about.links} />
            <CustomActions blocks={[installBlock, loadBlock]} store={store} />
            <ActionPanel.Section>
              <AddAction name={props.addName} onSaved={props.onSaved} />
            </ActionPanel.Section>
          </ActionPanel>
        )
      }
    />
  );
}

export default function Command() {
  const preferred = getPreferenceValues<{ language?: PackageLanguage }>().language ?? "stata";
  const [language, setLanguage] = useState<PackageLanguage | "all">("all");
  const [search, setSearch] = useState("");
  const [mine, setMine] = useState<MyPackage[]>([]);
  const store = useCustom();

  async function reload() {
    setMine(readPackages(await LocalStorage.allItems()));
  }

  useEffect(() => {
    reload();
  }, []);

  async function remove(entry: MyPackage) {
    const confirmed = await confirmAlert({
      title: `Delete "${entry.name}" from My Packages?`,
      message: "This cannot be undone.",
      primaryAction: { title: "Delete", style: Alert.ActionStyle.Destructive },
    });
    if (!confirmed) return;
    await LocalStorage.removeItem(packagePrefix + entry.id);
    await reload();
  }

  const query = search.trim();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const order = [preferred, ...allLanguages.filter((name) => name !== preferred)];
  const shown = order.filter((name) => language === "all" || language === name);
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));

  return (
    <List
      isShowingDetail
      filtering={false}
      onSearchTextChange={setSearch}
      searchBarPlaceholder="Name or task, e.g. fixed effects"
      searchBarAccessory={
        <List.Dropdown tooltip="Language" onChange={(value) => setLanguage(value as PackageLanguage | "all")}>
          <List.Dropdown.Item title="All Languages" value="all" />
          {order.map((name) => (
            <List.Dropdown.Item key={name} title={languageNames[name]} value={name} />
          ))}
        </List.Dropdown>
      }
    >
      <List.EmptyView
        title="No matching package"
        description="Press Enter to add it to My Packages"
        actions={
          <ActionPanel>
            <AddAction name={query} onSaved={reload} />
          </ActionPanel>
        }
      />
      <List.Section title="My Packages">
        {mine
          .filter((entry) => shown.includes(entry.language) && matches(`${entry.name} ${entry.purpose}`))
          .map((entry) => (
            <List.Item
              key={entry.id}
              title={`${entry.name} (${languageNames[entry.language]})`}
              detail={
                <List.Item.Detail
                  markdown={markdown(entry.name, entry.purpose, entry.install, entry.load, entry.language, {
                    description: "",
                    links: entry.url ? [{ title: "Documentation", url: entry.url }] : [],
                  })}
                />
              }
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard title="Copy Install Command" content={entry.install} />
                  <Action.Paste title="Paste Install Command" content={entry.install} />
                  {entry.load && <Action.CopyToClipboard title="Copy Load Command" content={entry.load} />}
                  {entry.url && <LinkActions links={[{ title: "Documentation", url: entry.url }]} />}
                  <ActionPanel.Section>
                    <Action.Push
                      title="Edit Package"
                      icon={Icon.Pencil}
                      shortcut={Keyboard.Shortcut.Common.Edit}
                      target={<PackageForm entry={entry} onSaved={reload} />}
                    />
                    <AddAction onSaved={reload} />
                    <Action
                      title="Delete Package"
                      icon={Icon.Trash}
                      style={Action.Style.Destructive}
                      shortcut={{ modifiers: ["ctrl"], key: "x" }}
                      onAction={() => remove(entry)}
                    />
                  </ActionPanel.Section>
                </ActionPanel>
              }
            />
          ))}
      </List.Section>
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
              <Row
                key={entry.name}
                name={entry.name}
                language={name}
                purpose={entry.purpose}
                store={store}
                onSaved={reload}
              />
            ))}
        </List.Section>
      ))}
      {isPackageName(query) && (
        <List.Section title="Any Other Package">
          {shown.map((name) => (
            <Row
              key={name}
              name={query}
              language={name}
              purpose={`${languageNames[name]} install command for this name. Not checked.`}
              store={store}
              onSaved={reload}
              addName={query}
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}
