import { useEffect, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Color from "@tiptap/extension-color";
import Link from "@tiptap/extension-link";
import TextStyle from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  RemoveFormatting,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { convertMarkdownToHtml, sanitizeHtml } from "@/lib/markdown";

const extensions = [
  StarterKit,
  TextStyle,
  Color.configure({ types: [TextStyle.name] }),
  Underline,
  Link.configure({
    openOnClick: false,
    HTMLAttributes: { rel: "noopener noreferrer" },
  }),
];

const colorOptions = [
  { label: "Default", value: "" },
  { label: "Charcoal", value: "#1f2937" },
  { label: "Blue", value: "#2563eb" },
  { label: "Teal", value: "#0f766e" },
  { label: "Green", value: "#15803d" },
  { label: "Red", value: "#b91c1c" },
  { label: "Purple", value: "#7e22ce" },
  { label: "Orange", value: "#c2410c" },
];

function isEditorHtml(value: string): boolean {
  return /^\s*<(?:p|h[1-6]|ul|ol|blockquote|pre|div|table|hr|figure)\b/i.test(
    value,
  );
}

export function contentToSafeHtml(value: string): string {
  if (!value) return "";
  return isEditorHtml(value)
    ? sanitizeHtml(value)
    : convertMarkdownToHtml(value);
}

function ToolbarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rich-editor-tool ${active ? "is-active" : ""}`}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  value,
  onChange,
  label = "Formatted text editor",
  minHeight = 220,
}: {
  value: string;
  onChange: (nextValue: string) => void;
  label?: string;
  minHeight?: number;
}) {
  const [selectionVersion, setSelectionVersion] = useState(0);
  const editor = useEditor({
    extensions,
    content: contentToSafeHtml(value),
    editorProps: {
      attributes: {
        class: "rich-editor-body",
        "aria-label": label,
        "data-placeholder": "Write your content here…",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(sanitizeHtml(currentEditor.getHTML()));
    },
  });

  useEffect(() => {
    if (!editor) return;
    const refresh = () => setSelectionVersion((current) => current + 1);
    editor.on("selectionUpdate", refresh);
    return () => {
      editor.off("selectionUpdate", refresh);
    };
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const nextContent = contentToSafeHtml(value);
    if (editor.getHTML() !== nextContent) {
      editor.commands.setContent(nextContent, false);
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
        Loading editor…
      </div>
    );
  }

  void selectionVersion;
  const activeColor = editor.getAttributes("textStyle").color || "";
  const colorValue = colorOptions.some((option) => option.value === activeColor)
    ? activeColor
    : "";

  const addLink = () => {
    const current = editor.getAttributes("link").href || "";
    const href = window.prompt("Enter a web address (https://…)", current);
    if (href === null) return;
    const trimmed = href.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      window.alert(
        "Use a full web address beginning with http:// or https://.",
      );
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: trimmed })
      .run();
  };

  return (
    <div className="rich-editor-shell" style={{ minHeight }}>
      <div
        className="rich-editor-toolbar"
        role="toolbar"
        aria-label="Text formatting"
      >
        <ToolbarButton
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon size={16} />
        </ToolbarButton>
        <span className="rich-editor-divider" aria-hidden="true" />
        <label className="rich-editor-color-label">
          <span>Text color</span>
          <select
            aria-label="Text color"
            value={colorValue}
            onChange={(event) => {
              const nextColor = event.target.value;
              if (nextColor) editor.chain().focus().setColor(nextColor).run();
              else editor.chain().focus().unsetColor().run();
            }}
          >
            {colorOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <span className="rich-editor-divider" aria-hidden="true" />
        <ToolbarButton
          label="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Bulleted list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Code block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 size={16} />
        </ToolbarButton>
        <ToolbarButton label="Add or edit link" onClick={addLink}>
          <Link2 size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Clear formatting"
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
        >
          <RemoveFormatting size={16} />
        </ToolbarButton>
        <span className="rich-editor-divider" aria-hidden="true" />
        <ToolbarButton
          label="Undo"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Redo"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 size={16} />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
      <p className="rich-editor-help">
        Use the toolbar to format text. Code blocks are displayed with a copy
        button on the website.
      </p>
    </div>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

export function RichTextContent({
  content,
  className = "",
  copyCodeLabel = "Copy code",
  copiedCodeLabel = "Copied",
}: {
  content: string;
  className?: string;
  copyCodeLabel?: string;
  copiedCodeLabel?: string;
}) {
  const [html, setHtml] = useState(() => contentToSafeHtml(content));
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHtml(contentToSafeHtml(content));
  }, [content]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const wrappers: {
      wrapper: HTMLDivElement;
      pre: HTMLElement;
      button: HTMLButtonElement;
      click: () => void;
    }[] = [];

    root.querySelectorAll<HTMLElement>("pre").forEach((pre) => {
      if (pre.parentElement?.classList.contains("rich-code-block")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "rich-code-block";
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "rich-copy-code";
      button.textContent = copyCodeLabel;
      button.setAttribute("aria-label", `${copyCodeLabel} block to clipboard`);
      const click = () => {
        const code =
          pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        void copyText(code).then((copied) => {
          button.textContent = copied ? copiedCodeLabel : "Copy failed";
          window.setTimeout(() => {
            if (button.isConnected) button.textContent = copyCodeLabel;
          }, 1800);
        });
      };
      button.addEventListener("click", click);
      wrapper.appendChild(button);
      wrappers.push({ wrapper, pre, button, click });
    });

    return () => {
      wrappers.forEach(({ wrapper, pre, button, click }) => {
        button.removeEventListener("click", click);
        wrapper.parentNode?.insertBefore(pre, wrapper);
        wrapper.remove();
      });
    };
  }, [html, className, copyCodeLabel, copiedCodeLabel]);

  return (
    <div
      ref={rootRef}
      className={`rich-text-content ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
