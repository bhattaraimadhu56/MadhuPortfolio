import DOMPurify from "dompurify";
import type { Config } from "dompurify";
import { marked } from "marked";

const SAFE_COLOR =
  /^(?:#[\da-f]{3,8}|rgba?\([\d\s.,%/+\-]+\)|hsla?\([\d\s.,%/+\-]+\)|[a-z]{3,20})$/i;

DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
  if (data.attrName.toLowerCase() !== "style") return;
  const match = data.attrValue
    .trim()
    .replace(/;$/, "")
    .match(/^color\s*:\s*(.+)$/i);
  const color = match?.[1]?.trim();
  if (!color || !SAFE_COLOR.test(color)) {
    data.keepAttr = false;
    return;
  }
  data.attrValue = `color: ${color}`;
});

const SANITIZE_OPTIONS: Config = {
  ALLOWED_TAGS: [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "del",
    "div",
    "em",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "i",
    "img",
    "li",
    "ol",
    "p",
    "pre",
    "s",
    "span",
    "strong",
    "sub",
    "sup",
    "table",
    "tbody",
    "td",
    "th",
    "thead",
    "tr",
    "u",
    "ul",
  ],
  ALLOWED_ATTR: [
    "alt",
    "class",
    "colspan",
    "href",
    "rel",
    "rowspan",
    "src",
    "start",
    "style",
    "target",
    "title",
  ],
  ALLOW_DATA_ATTR: false,
  RETURN_TRUSTED_TYPE: false,
  FORBID_TAGS: ["embed", "form", "iframe", "object", "script", "style"],
  FORBID_ATTR: ["contenteditable"],
};

/** Sanitize rich text/Markdown HTML before it is inserted into the public DOM. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_OPTIONS);
}

/**
 * Converts legacy Markdown to safe HTML. Raw HTML remains compatible only where
 * it uses the allowlisted tags and attributes above.
 */
export function convertMarkdownToHtml(markdown: string): string {
  const html = marked.parse(markdown, { async: false }) as string;
  return sanitizeHtml(html);
}
