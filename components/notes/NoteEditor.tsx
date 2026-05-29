"use client";

import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import {
  EditorContent,
  useEditor,
  type Editor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, type ReactNode } from "react";
import { I } from "@/components/icons";
import { useDialogs } from "@/components/ui/DialogProvider";

interface NoteEditorProps {
  // Tiptap JSON serialised as a string. `null` / `""` means start blank.
  content: string | null;
  // Fires after every change; debounce in the parent.
  onChange: (json: string) => void;
  placeholder?: string;
  // Lets the parent open a "Link to card" picker. The toolbar shows the
  // button when this is set; once the user picks something the parent
  // hands the result back via `pendingLink`.
  onPickCardLink?: () => void;
  pendingLink?: { href: string; label: string } | null;
  onConsumedLink?: () => void;
}

export function NoteEditor({
  content,
  onChange,
  placeholder = "Start writing…",
  onPickCardLink,
  pendingLink,
  onConsumedLink,
}: NoteEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "text-indigo-600 underline hover:text-indigo-700",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: parseInitial(content),
    onUpdate({ editor }) {
      onChange(JSON.stringify(editor.getJSON()));
    },
    editorProps: {
      attributes: {
        class:
          "prose-tiptap focus:outline-none min-h-[300px] px-1 py-2 text-[14.5px] leading-relaxed text-ink-800",
      },
    },
    // SSR safe — Tiptap 2.x needs this to not warn under React 18+.
    immediatelyRender: false,
  });

  // When the outer content prop changes identity (e.g. user switches to a
  // different note), reset the editor's document.
  useEffect(() => {
    if (!editor) return;
    const next = parseInitial(content);
    const current = JSON.stringify(editor.getJSON());
    const desired = JSON.stringify(next);
    if (current !== desired) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [content, editor]);

  // Insert a pending card link when the parent supplies one.
  useEffect(() => {
    if (!editor || !pendingLink) return;
    editor
      .chain()
      .focus()
      .insertContent({
        type: "text",
        text: pendingLink.label,
        marks: [{ type: "link", attrs: { href: pendingLink.href } }],
      })
      .insertContent(" ")
      .run();
    onConsumedLink?.();
  }, [pendingLink, editor, onConsumedLink]);

  if (!editor) {
    return (
      <div className="min-h-[300px] text-[14.5px] text-ink-400">Loading…</div>
    );
  }

  return (
    <div className="flex flex-col">
      <Toolbar editor={editor} onPickCardLink={onPickCardLink} />
      <EditorContent editor={editor} />
    </div>
  );
}

function parseInitial(raw: string | null): object {
  if (!raw) return { type: "doc", content: [] };
  try {
    return JSON.parse(raw) as object;
  } catch {
    // Legacy plain-text fallback — wrap into a single paragraph.
    return {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: raw }] }],
    };
  }
}

function Toolbar({
  editor,
  onPickCardLink,
}: {
  editor: Editor;
  onPickCardLink?: () => void;
}) {
  const { prompt } = useDialogs();
  const promptLink = async () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = await prompt({
      title: "Add link",
      label: "Link URL",
      initialValue: previous ?? "https://",
      placeholder: "https://example.com",
      confirmLabel: "Apply",
    });
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  return (
    <div className="flex items-center gap-0.5 flex-wrap border border-ink-200 rounded-lg px-1.5 py-1 mb-3 bg-surface shadow-card sticky top-0 z-10">
      <TBtn
        active={editor.isActive("heading", { level: 1 })}
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 1 }).run()
        }
        label="H1"
        title="Heading 1"
      />
      <TBtn
        active={editor.isActive("heading", { level: 2 })}
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
        label="H2"
        title="Heading 2"
      />
      <TBtn
        active={editor.isActive("heading", { level: 3 })}
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 3 }).run()
        }
        label="H3"
        title="Heading 3"
      />
      <Divider />
      <TBtn
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold (⌘B)"
      >
        <I.Bold size={13} />
      </TBtn>
      <TBtn
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic (⌘I)"
      >
        <I.Italic size={13} />
      </TBtn>
      <TBtn
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strikethrough"
        label="S̶"
      />
      <TBtn
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
        title="Inline code"
      >
        <I.Code size={13} />
      </TBtn>
      <Divider />
      <TBtn
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Bullet list"
      >
        <I.List size={13} />
      </TBtn>
      <TBtn
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Numbered list"
      >
        <I.ListOl size={13} />
      </TBtn>
      <TBtn
        active={editor.isActive("taskList")}
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        title="Task list"
      >
        <I.Check size={13} />
      </TBtn>
      <Divider />
      <TBtn
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        title="Blockquote"
        label="❝"
      />
      <TBtn
        active={editor.isActive("codeBlock")}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        title="Code block"
        label="{ }"
      />
      <Divider />
      <TBtn
        active={editor.isActive("link")}
        onClick={promptLink}
        title="Add / edit link"
      >
        <I.Link size={13} />
      </TBtn>
      {onPickCardLink && (
        <TBtn
          onClick={onPickCardLink}
          title="Link to a card"
          label="↪ Card"
        />
      )}
      <Divider />
      <TBtn
        onClick={() => editor.chain().focus().undo().run()}
        title="Undo (⌘Z)"
        label="↶"
      />
      <TBtn
        onClick={() => editor.chain().focus().redo().run()}
        title="Redo (⇧⌘Z)"
        label="↷"
      />
    </div>
  );
}

function TBtn({
  onClick,
  active,
  title,
  label,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title?: string;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      className={`px-2 py-1 rounded-md text-[11.5px] font-semibold transition ${
        active
          ? "bg-indigo-600 text-white"
          : "text-ink-700 hover:bg-ink-100"
      }`}
    >
      {children ?? label}
    </button>
  );
}

function Divider() {
  return <span className="w-px h-5 bg-ink-200 mx-0.5" />;
}
