// The user's own versions of built-in code blocks, kept in Raycast's storage on their computer.
import {
  Action,
  ActionPanel,
  Alert,
  confirmAlert,
  Form,
  Icon,
  Keyboard,
  LocalStorage,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { useEffect, useState } from "react";

/** `id` is the storage key, `name` appears in action titles and `original` is the built-in text. */
export type Block = { id: string; name: string; original: string };

export function useCustom() {
  const [saved, setSaved] = useState<Record<string, string>>();

  async function reload() {
    const items = await LocalStorage.allItems();
    setSaved(Object.fromEntries(Object.entries(items).map(([key, value]) => [key, String(value)])));
  }

  useEffect(() => {
    reload();
  }, []);

  return {
    // Commands show no actions until this is true, so Enter never copies the default in place of the user's version.
    ready: saved !== undefined,
    text: (block: Block) => saved?.[block.id] ?? block.original,
    isCustom: (block: Block) => saved?.[block.id] !== undefined,
    async save(block: Block, text: string) {
      // Text identical to the default is not a customization, so later improvements to the default still arrive.
      if (text.trimEnd() === block.original.trimEnd()) await LocalStorage.removeItem(block.id);
      else await LocalStorage.setItem(block.id, text);
      await reload();
    },
    async restore(block: Block) {
      const confirmed = await confirmAlert({
        title: `Restore the default ${block.name}?`,
        message: "Your customized version will be deleted. This cannot be undone.",
        primaryAction: { title: "Restore Default", style: Alert.ActionStyle.Destructive },
      });
      if (!confirmed) return;
      await LocalStorage.removeItem(block.id);
      await reload();
      await showToast({ style: Toast.Style.Success, title: "Default restored" });
    },
  };
}

function CustomForm(props: { block: Block; text: string; onSave: (text: string) => Promise<void> }) {
  const { pop } = useNavigation();
  const [error, setError] = useState<string>();

  async function submit({ text }: { text: string }) {
    if (!text.trim()) {
      setError("This cannot be empty");
      return;
    }
    await props.onSave(text);
    await showToast({ style: Toast.Style.Success, title: "Saved" });
    pop();
  }

  return (
    <Form
      navigationTitle={`Customize ${props.block.name}`}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save" onSubmit={submit} />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="text"
        title={props.block.name}
        defaultValue={props.text}
        error={error}
        onChange={() => setError(undefined)}
      />
      <Form.Description text="Saved on this computer only. You can restore the default at any time." />
    </Form>
  );
}

export function CustomActions({ blocks, store }: { blocks: Block[]; store: ReturnType<typeof useCustom> }) {
  const changed = blocks.filter((block) => store.isCustom(block));
  return (
    <ActionPanel.Section>
      {blocks.map((block, index) => (
        <Action.Push
          key={block.id}
          title={`Customize ${block.name}`}
          icon={Icon.Pencil}
          shortcut={index === 0 ? Keyboard.Shortcut.Common.Edit : undefined}
          target={<CustomForm block={block} text={store.text(block)} onSave={(text) => store.save(block, text)} />}
        />
      ))}
      {changed.map((block, index) => (
        <Action
          key={block.id}
          title={`Restore Default ${block.name}`}
          icon={Icon.ArrowCounterClockwise}
          style={Action.Style.Destructive}
          shortcut={index === 0 ? { modifiers: ["cmd", "shift"], key: "r" } : undefined}
          onAction={() => store.restore(block)}
        />
      ))}
    </ActionPanel.Section>
  );
}
