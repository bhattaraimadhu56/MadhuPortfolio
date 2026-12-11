import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  ExternalLink,
  GitBranch,
  FileJson2,
  ImagePlus,
  Upload,
  X,
  ZoomIn,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Eye,
  Pencil,
  Search,
  FileText,
} from "lucide-react";
import AboutManager from "@/components/local-cms/AboutManager";
import ContactManager from "@/components/local-cms/ContactManager";
import GlobalSettingsManager from "@/components/local-cms/GlobalSettingsManager";
import AttachmentUploadField, {
  AttachmentPreview,
} from "@/components/local-cms/AttachmentUploadField";
import { RichTextContent, RichTextEditor } from "@/components/RichText";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };
type FileId =
  | "dashboard"
  | "resume"
  | "global"
  | "home"
  | "about"
  | "portfolio"
  | "blog"
  | "contact"
  | "footer";

const API = "/__local_cms_api";

const FILES: {
  id: FileId;
  fileName: string;
  title: string;
  where: string;
  description: string;
}[] = [
  {
    id: "dashboard",
    fileName: "Workspace overview",
    title: "Overview",
    where: "Your editing, preview and publishing workspace",
    description: "A simple path from local edits to the live website.",
  },
  {
    id: "global",
    fileName: "global_settings.json",
    title: "Contact details",
    where: "Edit public email, phone, LinkedIn and GitHub",
    description:
      "This is where you change the phone number, email address, LinkedIn URL or GitHub URL shown on the website. Choose this menu item, edit a field, then click Save to project.",
  },
  {
    id: "resume",
    fileName: "CV / resume PDF",
    title: "CV manager",
    where: "Upload or replace the PDF downloaded from your public About page",
    description:
      "Choose the PDF from any folder on your computer (such as Downloads, Documents, Desktop or OneDrive). Save it to the project, preview the local About page, and publish only after review. Image uploads are available beside their image fields in each page section.",
  },
  {
    id: "home",
    fileName: "home_content.json",
    title: "Home page",
    where: "Banner, hero text, skill list and achievement cards",
    description:
      "Edit the home-page words, reorder or add banners, and maintain the visible skills and achievements.",
  },
  {
    id: "about",
    fileName: "about_content.json",
    title: "About page",
    where:
      "Page heading, personal story, work history, education and certifications",
    description:
      "Edit page headings and your story, then manage work history, education and certifications in separate Create/View/Edit/Delete tables. Certificate images, PDFs or DOCX files are optional.",
  },
  {
    id: "portfolio",
    fileName: "portfolio_content.json",
    title: "Portfolio page",
    where: "Page heading, filter wording and project cards",
    description:
      "Manage each project in a table. Create, view, edit or delete records; draft projects stay hidden until published.",
  },
  {
    id: "blog",
    fileName: "blog_content.json",
    title: "Blog and articles",
    where: "Blog heading, article list, article text, tags and images",
    description:
      "Manage posts in a table. Slugs control article URLs; format article text with the rich-text editor, attach images/PDFs, and keep work hidden as a draft until ready.",
  },
  {
    id: "contact",
    fileName: "contact_content.json",
    title: "Contact page & form",
    where: "Page heading, contact card labels, message form and form fields",
    description:
      "Use this for Contact-page wording and form fields only. To change your public email, phone, LinkedIn or GitHub, choose Contact details.",
  },
  {
    id: "footer",
    fileName: "footer_content.json",
    title: "Footer",
    where: "Footer description, quick links, copyright and credits",
    description: "Edit the content and links shown in the page footer.",
  },
];

const FIELD_HELP: Record<string, string> = {
  "metadata.siteTitle": "Browser-tab title and search/social title.",
  "metadata.siteDescription": "Search and social preview summary.",
  "metadata.siteUrl": "Canonical website address used in metadata.",
  "notFoundPage.statusCode":
    "Short code shown at the top of the page for an unknown or missing URL.",
  "notFoundPage.title": "Heading shown on the public 404 page.",
  "notFoundPage.message":
    "Explanation shown to visitors who open a URL that does not exist.",
  "notFoundPage.homeButtonLabel":
    "Text on the button that returns visitors to the home page.",
  "header.appName": "Site name used in the shared header where supported.",
  "header.appLogo": "Logo image path used in the header.",
  "header.navigationLinks":
    "Menu items shown in the desktop and mobile navigation.",
  "header.enableThemeToggle": "Whether the light/dark theme toggle is enabled.",
  "header.enableMobileMenu":
    "Whether the mobile navigation button and menu are shown.",
  "header.interfaceLabels.switchToDark":
    "Accessible name and tooltip for switching to dark mode.",
  "header.interfaceLabels.switchToLight":
    "Accessible name and tooltip for switching to light mode.",
  "header.interfaceLabels.openMenu":
    "Accessible name and tooltip for opening the mobile menu.",
  "header.interfaceLabels.closeMenu":
    "Accessible name and tooltip for closing the mobile menu.",
  "profile.fullName": "Your display name; also used as some image alt text.",
  "profile.title": "Professional title shown with your profile.",
  "profile.location": "Location shown in profile/footer areas.",
  "profile.profileImage": "Profile photo path.",
  "contact_info.primaryEmail": "Main email used on the Contact page.",
  "contact_info.phone": "Phone number shown on the Contact page.",
  "contact_info.linkedinUrl": "LinkedIn link shown on the Contact page.",
  "contact_info.githubUrl": "GitHub link shown on the Contact page.",
  "contact_info.resumeFileName":
    "Choose your existing PDF from any folder on this computer (Downloads, Documents, Desktop or OneDrive). Saving updates the local project; after you review and publish, the public About-page CV download uses this file.",
  copyCodeLabel: "Text on each code-block copy button in blog articles.",
  copiedCodeLabel:
    "Text shown briefly after a visitor copies a blog code block successfully.",
  "banner.banners":
    "Slides displayed in the home-page banner. Each item has an image and a title.",
  "banner.profilePosition":
    "Horizontal placement of the profile card on the banner: left, center or right.",
  "banner.controlLabels":
    "Accessible names for the banner navigation arrows and slide indicators.",
  skills: "These entries appear as skill chips on the Home page.",
  achievements:
    "These entries appear as cards in the Home page achievements section.",
  "workExperience.items":
    "Each item appears as a work-history card on the About page.",
  "education.items":
    "Each item appears as an education card on the About page.",
  "education.items.details":
    "Additional education text. It appears only when the item's Show Details switch is on.",
  "education.items.showDetails":
    "Show or hide the optional details text in this education card.",
  "certifications.items":
    "Each item appears as a certification card on the About page.",
  projects: "Each item appears as a project card on the Portfolio page.",
  posts: "Each item is an article in the Blog. Slugs form the article URL.",
  showAuthor:
    "Show the article author in the article header when this is enabled.",
  showReadTime:
    "Show the estimated reading time in the article header when this is enabled.",
  articleMetaLabels:
    "Wording used before author and reading-time details in an article header.",
  "contactForm.fields":
    "These are the form-field definitions saved in content. The current site form layout also has code-controlled behavior.",
  "contactForm.submissionEndpoint":
    "Form provider URL that receives submitted messages. Changing this changes where contact enquiries are delivered.",
  "contactForm.showDescription":
    "Turn on to display the contact-form description below its heading.",
  "contactForm.showPlaceholders":
    "Turn on to show the editable placeholder text inside form fields. Off by default to preserve the current page appearance.",
  "contactForm.fields.showOnWebsite":
    "Turn this off to keep this configured field out of the public form without deleting its definition.",
  "contactMethodLabels.email": "Heading above the email contact card.",
  "contactMethodLabels.phone": "Heading above the phone contact card.",
  "contactMethodLabels.linkedinAction":
    "Link wording in the LinkedIn contact card.",
  "contactMethodLabels.githubAction":
    "Link wording in the GitHub contact card.",
  allFilterLabel: "Text on the portfolio button that clears the active filter.",
  liveButtonLabel: "Text on each project's live-site link button.",
  codeButtonLabel: "Text on each project's source-code link button.",
  searchPlaceholder: "Placeholder shown in the Blog search field.",
  resumeButtonLabel: "Text on the About page resume-download button.",
  sections: "Footer groups and links.",
  socialLinks: "Social icons/links shown in the footer.",
};

const humanize = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());

const pretty = (value: JsonValue) => JSON.stringify(value, null, 2);

type CropPreset = {
  title: string;
  width: number;
  height: number;
  note: string;
};

function imagePreset(pathText: string): CropPreset {
  const context = pathText.toLowerCase();
  const key =
    context
      .split(".")
      .filter((part) => !/^\d+$/.test(part))
      .at(-1) || "";
  if (/favicon|appletouch/.test(key))
    return {
      title: "Site icon",
      width: 512,
      height: 512,
      note: "Square icon · 512 × 512 px WebP",
    };
  if (/profile|avatar|logo/.test(key))
    return {
      title: /logo/.test(key) ? "Brand logo" : "Profile image",
      width: 800,
      height: 800,
      note: "Square crop · 800 × 800 px WebP",
    };
  if (/banner|hero|cover/.test(context))
    return {
      title: "Wide banner",
      width: 1600,
      height: 900,
      note: "Wide crop · 1600 × 900 px WebP",
    };
  return {
    title: "Card image",
    width: 1200,
    height: 675,
    note: "Landscape crop · 1200 × 675 px WebP",
  };
}

function CropUpload({
  pathText,
  onComplete,
  onCancel,
}: {
  pathText: string;
  onComplete: (file: File) => Promise<void>;
  onCancel: () => void;
}) {
  const preset = imagePreset(pathText);
  const [source, setSource] = useState("");
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [sourceBytes, setSourceBytes] = useState(0);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source);
    },
    [source],
  );
  const select = (file?: File) => {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type,
      )
    ) {
      setError("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    const next = URL.createObjectURL(file);
    setSource((old) => {
      if (old) URL.revokeObjectURL(old);
      return next;
    });
    setSourceBytes(file.size);
    setError("");
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setArea(null);
    const img = new Image();
    img.onload = () =>
      setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = next;
  };
  const saveCrop = async () => {
    if (!source || !area) return;
    setBusy(true);
    setError("");
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = preset.width;
      canvas.height = preset.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Your browser could not process this image.");
      ctx.drawImage(
        image,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        preset.width,
        preset.height,
      );
      const makeWebp = (quality: number) =>
        new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) =>
              b
                ? resolve(b)
                : reject(new Error("Could not compress this image.")),
            "image/webp",
            quality,
          ),
        );
      let blob = await makeWebp(0.84);
      if (blob.size > 7 * 1024 * 1024) blob = await makeWebp(0.68);
      if (blob.size > 8 * 1024 * 1024) blob = await makeWebp(0.5);
      if (blob.size > 8 * 1024 * 1024)
        throw new Error(
          "This image is still larger than 8 MB after optimization. Try a tighter crop or a smaller source image.",
        );
      await onComplete(
        new File([blob], "portfolio-image.webp", { type: "image/webp" }),
      );
      onCancel();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image processing failed.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Crop and optimize image"
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
              Image studio · {preset.title}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Choose, frame & optimize
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-[1fr_230px]">
          <div className="space-y-3">
            {source ? (
              <div className="relative h-[300px] overflow-hidden rounded-xl bg-slate-950 sm:h-[380px]">
                <Cropper
                  image={source}
                  crop={crop}
                  zoom={zoom}
                  aspect={preset.width / preset.height}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, pixels) => setArea(pixels)}
                  showGrid
                />
              </div>
            ) : (
              <label className="flex h-[300px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/60 text-center sm:h-[380px]">
                <Upload className="mb-3 text-blue-700" size={32} />
                <span className="font-semibold text-slate-900">
                  Choose an image from your computer
                </span>
                <span className="mt-1 text-sm text-slate-600">
                  JPG, PNG, WebP or GIF · any size
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => select(e.target.files?.[0])}
                />
              </label>
            )}
            {source && (
              <label className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <ZoomIn size={17} />
                <span className="shrink-0">Zoom</span>
                <input
                  className="w-full accent-blue-700"
                  type="range"
                  min="1"
                  max="3"
                  step="0.01"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />
                <span className="w-10 text-right text-slate-500">
                  {zoom.toFixed(1)}×
                </span>
              </label>
            )}
          </div>
          <aside className="space-y-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                Recommended output
              </p>
              <p className="mt-2 text-lg font-bold text-slate-900">
                {preset.width} × {preset.height}
              </p>
              <p className="mt-1 text-sm leading-5 text-slate-700">
                {preset.note}. Cropped to fit, converted to WebP and compressed
                in your browser to stay under 8 MB.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">Your source image</p>
              {source ? (
                <p className="mt-2">
                  {dimensions.width} × {dimensions.height} px
                  <br />
                  Original size: {(sourceBytes / (1024 * 1024)).toFixed(2)} MB
                  <br />
                  Original file stays untouched.
                </p>
              ) : (
                <p className="mt-2">Select a photo to start cropping.</p>
              )}
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Drag the image to reposition it. Use the slider to zoom. The saved
              crop matches this field&apos;s recommended shape.
            </p>
          </aside>
        </div>
        {error && (
          <p className="mx-5 mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Cancel
          </button>
          {source && (
            <button
              type="button"
              disabled={busy || !area}
              onClick={() => void saveCrop()}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Optimizing & saving…" : "Use this crop"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function updateAtPath<T extends JsonValue>(
  root: T,
  path: (string | number)[],
  nextValue: JsonValue,
): T {
  if (path.length === 0) return nextValue as T;
  const [head, ...tail] = path;
  if (Array.isArray(root)) {
    const copy = [...root];
    const index = Number(head);
    copy[index] = updateAtPath(copy[index], tail, nextValue);
    return copy as T;
  }
  if (root && typeof root === "object") {
    const copy: Record<string, JsonValue> = { ...root };
    copy[String(head)] = updateAtPath(copy[String(head)], tail, nextValue);
    return copy as T;
  }
  return root;
}

function itemSummary(value: JsonValue, index: number): string {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, JsonValue>;
    for (const key of [
      "title",
      "name",
      "position",
      "degree",
      "label",
      "slug",
      "appName",
    ]) {
      if (typeof record[key] === "string" && record[key])
        return `${index + 1}. ${record[key]}`;
    }
  }
  if (typeof value === "string" && value)
    return `${index + 1}. ${value.slice(0, 42)}`;
  return `Item ${index + 1}`;
}

function createArrayItem(array: JsonValue[]): JsonValue {
  if (array.length === 0) return "";
  const template = array[array.length - 1];
  if (Array.isArray(template)) return [];
  if (template && typeof template === "object") {
    const item = clone(template) as Record<string, JsonValue>;
    for (const key of Object.keys(item)) {
      if (typeof item[key] === "string")
        item[key] = key === "slug" ? "new-item" : "";
      else if (typeof item[key] === "number") item[key] = 0;
      else if (typeof item[key] === "boolean") item[key] = false;
      else if (Array.isArray(item[key])) item[key] = [];
    }
    return item;
  }
  if (typeof template === "number") return 0;
  if (typeof template === "boolean") return false;
  return "";
}

function ArrayItemEditor({
  item,
  index,
  path,
  items,
  setValue,
  depth,
}: {
  item: JsonValue;
  index: number;
  path: (string | number)[];
  items: JsonValue[];
  setValue: (path: (string | number)[], value: JsonValue) => void;
  depth: number;
}) {
  const [editing, setEditing] = useState(false);
  const itemIsObject = item !== null && typeof item === "object";
  const summary = itemSummary(item, index);

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-3 py-2">
        <span className="text-sm font-medium text-slate-800">{summary}</span>
        <div className="flex items-center gap-2">
          {itemIsObject && (
            <button
              type="button"
              onClick={() => setEditing((current) => !current)}
              aria-expanded={editing}
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
            >
              {editing ? "Done" : <Pencil size={13} />}
              {editing ? null : "Edit"}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete ${summary}?`))
                setValue(
                  path,
                  items.filter((_, itemIndex) => itemIndex !== index),
                );
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            aria-label={`Delete ${summary}`}
            title="Delete this item"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>
      {itemIsObject && !editing ? (
        <p className="px-3 py-2 text-xs text-slate-500">
          Select <b>Edit</b> to change this item&apos;s fields.
        </p>
      ) : (
        <div className="space-y-3 p-3">
          <FieldEditor
            key={editing ? `${index}-editing` : `${index}-value`}
            label={`Item ${index + 1}`}
            value={item}
            path={[...path, index]}
            setValue={setValue}
            depth={depth}
            defaultExpanded={itemIsObject ? true : undefined}
          />
        </div>
      )}
    </div>
  );
}

function FieldEditor({
  label,
  value,
  path,
  setValue,
  depth = 0,
  defaultExpanded,
}: {
  label: string;
  value: JsonValue;
  path: (string | number)[];
  setValue: (path: (string | number)[], value: JsonValue) => void;
  depth?: number;
  defaultExpanded?: boolean;
}) {
  const pathText = path.map(String).join(".");
  const normalizedPath = path
    .map(String)
    .filter((part) => !/^\d+$/.test(part))
    .join(".");
  const fieldKey = String(path[path.length - 1] ?? "");
  const hint =
    FIELD_HELP[pathText] || FIELD_HELP[normalizedPath] || FIELD_HELP[fieldKey];
  const [expanded, setExpanded] = useState(
    defaultExpanded ?? (depth < 2 || Array.isArray(value)),
  );
  const [cropOpen, setCropOpen] = useState(false);
  const [mediaError, setMediaError] = useState("");

  if (Array.isArray(value)) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-2 p-4 text-left"
        >
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          <span className="font-semibold text-slate-900">{label}</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {value.length} {value.length === 1 ? "item" : "items"}
          </span>
          <span className="ml-auto font-mono text-xs text-slate-500">
            {pathText || "(root)"}
          </span>
        </button>
        {hint && <p className="px-4 pb-3 text-sm text-slate-600">{hint}</p>}
        {expanded && (
          <div className="space-y-3 border-t border-slate-100 p-4">
            {value.map((item, index) => (
              <ArrayItemEditor
                key={index}
                item={item}
                index={index}
                path={path}
                items={value}
                setValue={setValue}
                depth={depth + 1}
              />
            ))}
            <button
              type="button"
              onClick={() => setValue(path, [...value, createArrayItem(value)])}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-blue-400 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-50"
            >
              <Plus size={16} /> Add {label.replace(/s$/, " item")}
            </button>
          </div>
        )}
      </section>
    );
  }

  if (value && typeof value === "object") {
    return (
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-2 p-4 text-left"
        >
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          <span className="font-semibold text-slate-900">{label}</span>
          <span className="ml-auto font-mono text-xs text-slate-500">
            {pathText || "(root)"}
          </span>
        </button>
        {hint && <p className="px-4 pb-3 text-sm text-slate-600">{hint}</p>}
        {expanded && (
          <div className="space-y-3 border-t border-slate-100 p-4">
            {Object.entries(value).map(([key, child]) => (
              <FieldEditor
                key={key}
                label={humanize(key)}
                value={child}
                path={[...path, key]}
                setValue={setValue}
                depth={depth + 1}
              />
            ))}
            <button
              type="button"
              onClick={() => {
                const key = window.prompt(
                  "Name for the new setting (use a short, clear name):",
                );
                if (!key || !key.trim()) return;
                if (Object.prototype.hasOwnProperty.call(value, key.trim())) {
                  window.alert("That setting already exists.");
                  return;
                }
                setValue(path, { ...value, [key.trim()]: "" });
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-blue-400 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-50"
            >
              <Plus size={16} /> Add a setting
            </button>
          </div>
        )}
      </section>
    );
  }

  const labelLower = label.toLowerCase();
  const leafKey = String(path[path.length - 1] ?? "").toLowerCase();
  const likelyImage =
    /image|logo|favicon|photo|picture/.test(labelLower) ||
    /image|logo|favicon|profileimage|appletouchiconpath/.test(leafKey);
  const isResume = leafKey === "resumefilename";
  const isAttachment = leafKey === "attachmentpdf";
  const largeText =
    typeof value === "string" &&
    (value.length > 120 ||
      value.includes("\n") ||
      /content|description|subtitle|excerpt|message/i.test(label));

  const onUpload = async (file?: File) => {
    if (!file) return;
    setMediaError("");
    const form = new FormData();
    form.append("image", file);
    const response = await fetch(`${API}/upload`, {
      method: "POST",
      body: form,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not save image");
    setValue(path, result.path);
  };

  const onPdfUpload = async (file?: File) => {
    if (!file) return;
    setMediaError("");
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMediaError("Please choose a PDF file.");
      return;
    }
    const form = new FormData();
    form.append("pdf", file);
    const response = await fetch(`${API}/upload-pdf`, {
      method: "POST",
      body: form,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not save the PDF");
    setValue(path, result.path);
  };

  return (
    <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[minmax(170px,0.35fr)_1fr]">
      <div>
        <label className="block text-sm font-semibold text-slate-900">
          {label}
        </label>
        <code className="mt-1 block break-all text-[11px] text-slate-500">
          {pathText}
        </code>
        {hint && (
          <p className="mt-2 text-xs leading-5 text-slate-600">{hint}</p>
        )}
      </div>
      <div className="space-y-2">
        {likelyImage || isResume || isAttachment ? (
          <p className="break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
            {String(value || "Not selected")}
          </p>
        ) : typeof value === "boolean" ? (
          <label className="inline-flex items-center gap-2 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={value}
              onChange={(event) => setValue(path, event.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />{" "}
            Enabled
          </label>
        ) : typeof value === "number" ? (
          <input
            type="number"
            value={value}
            onChange={(event) =>
              setValue(
                path,
                event.target.value === "" ? 0 : Number(event.target.value),
              )
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        ) : largeText ? (
          <textarea
            value={value ?? ""}
            onChange={(event) => setValue(path, event.target.value)}
            rows={Math.min(
              12,
              Math.max(4, String(value ?? "").split("\n").length + 2),
            )}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm leading-6"
          />
        ) : (
          <input
            type="text"
            value={value ?? ""}
            onChange={(event) => setValue(path, event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        )}
        {likelyImage && typeof value === "string" && (
          <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/40 p-4">
            <div className="flex flex-wrap items-center gap-4">
              {value ? (
                <img
                  src={value}
                  alt="Current selected image"
                  className="h-20 w-28 rounded-lg border border-white object-cover shadow-sm"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-slate-400">
                  <ImagePlus size={25} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {value ? "Image currently in use" : "No image selected"}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {imagePreset(pathText).note} · Images are resized and
                  compressed automatically.
                </p>
                <p className="text-xs text-slate-500">
                  Saved in <code>client/public/uploads/</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMediaError("");
                  setCropOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
              >
                <ImagePlus size={16} />
                {value ? "Replace / crop" : "Choose & crop"}
              </button>
            </div>
            {mediaError && (
              <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">
                {mediaError}
              </p>
            )}
            {cropOpen && (
              <CropUpload
                pathText={pathText}
                onCancel={() => setCropOpen(false)}
                onComplete={onUpload}
              />
            )}
          </div>
        )}
        {isResume && typeof value === "string" && (
          <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/40 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-14 w-12 items-center justify-center rounded-lg bg-rose-100 text-xs font-black text-rose-700">
                PDF
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {value ? "CV / resume selected" : "No CV PDF selected"}
                </p>
                {value && (
                  <a
                    className="break-all text-xs text-blue-700 underline"
                    href={value}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {value} · Preview PDF
                  </a>
                )}
                <p className="mt-1 text-xs text-slate-600">
                  PDF only · maximum 12 MB · stored locally in your project.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
                <Upload size={16} />
                Choose PDF
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(event) => {
                    void onPdfUpload(event.target.files?.[0]).catch((error) =>
                      setMediaError(error.message),
                    );
                    event.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
            {mediaError && (
              <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">
                {mediaError}
              </p>
            )}
          </div>
        )}
        {isAttachment && typeof value === "string" && (
          <AttachmentUploadField
            value={value}
            onChange={(nextPath) => setValue(path, nextPath)}
            label="attachment"
          />
        )}
      </div>
    </div>
  );
}

type CmsRecord = Record<string, JsonValue>;
type RecordKind = "blog" | "portfolio";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function recordText(record: CmsRecord, key: string): string {
  return typeof record[key] === "string" ? (record[key] as string) : "";
}

function RecordManager({
  kind,
  value,
  setValue,
}: {
  kind: RecordKind;
  value: JsonValue;
  setValue: (path: (string | number)[], value: JsonValue) => void;
}) {
  const collectionKey = kind === "blog" ? "posts" : "projects";
  const root =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as CmsRecord)
      : {};
  const rawItems = Array.isArray(root[collectionKey])
    ? (root[collectionKey] as JsonValue[])
    : [];
  const records = rawItems.filter(
    (item): item is CmsRecord =>
      !!item && typeof item === "object" && !Array.isArray(item),
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mode, setMode] = useState<"create" | "edit" | "view" | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<CmsRecord>({});
  const [tagText, setTagText] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const isBlog = kind === "blog";
  const title = isBlog ? "Blog posts" : "Portfolio projects";

  const openCreate = () => {
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 10);
    const next: CmsRecord = isBlog
      ? {
          slug: "",
          title: "",
          excerpt: "",
          date: today,
          author: "",
          readTime: "",
          category: "",
          tags: [],
          image: "",
          attachmentPdf: "",
          content: "",
          showAuthor: true,
          showReadTime: true,
          status: "draft",
        }
      : {
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          title: "",
          description: "",
          image: "",
          attachmentPdf: "",
          tags: [],
          liveUrl: "",
          githubUrl: "",
          category: "",
          status: "draft",
        };
    setSelectedIndex(null);
    setDraft(next);
    setTagText("");
    setSlugTouched(false);
    setFormError("");
    setMode("create");
  };

  const openRecord = (index: number, nextMode: "edit" | "view") => {
    const record = records[index];
    setSelectedIndex(index);
    setDraft({
      ...record,
      status: record.status === "draft" ? "draft" : "published",
    });
    setTagText(
      Array.isArray(record.tags)
        ? record.tags
            .filter((tag): tag is string => typeof tag === "string")
            .join(", ")
        : "",
    );
    setSlugTouched(true);
    setFormError("");
    setMode(nextMode);
  };

  const updateDraft = (key: string, next: JsonValue) =>
    setDraft((current) => ({ ...current, [key]: next }));
  const updateDraftPath = (path: (string | number)[], next: JsonValue) =>
    setDraft((current) => updateAtPath(current, path, next));

  const saveRecord = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const titleText = recordText(draft, "title").trim();
    const slug = recordText(draft, "slug").trim().toLowerCase();
    const description = recordText(
      draft,
      isBlog ? "excerpt" : "description",
    ).trim();
    const image = recordText(draft, "image").trim();
    if (!titleText) return setFormError("Enter a title before saving.");
    if (isBlog) {
      if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
        return setFormError(
          "Use a URL-friendly slug with lowercase letters, numbers and hyphens.",
        );
      if (!description)
        return setFormError("Add a short excerpt for the blog list.");
      if (!recordText(draft, "content").trim())
        return setFormError("Add the article text before saving.");
      const collision = records.some(
        (record, index) =>
          index !== selectedIndex &&
          recordText(record, "slug").toLowerCase() === slug,
      );
      if (collision)
        return setFormError(
          "That slug is already used by another post. Choose a unique slug.",
        );
    } else {
      if (!description) return setFormError("Add a project description.");
      if (!image)
        return setFormError(
          "Add a project image; it is required for the public project card.",
        );
    }
    const normalized: CmsRecord = {
      ...draft,
      title: titleText,
      tags: tagText
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      status: draft.status === "published" ? "published" : "draft",
    };
    if (isBlog) normalized.slug = slug;
    const nextItems = [...rawItems];
    if (mode === "edit" && selectedIndex !== null)
      nextItems[selectedIndex] = normalized;
    else nextItems.unshift(normalized);
    setValue([collectionKey], nextItems);
    setMode(null);
  };

  const deleteRecord = (index: number) => {
    const record = records[index];
    const name =
      recordText(record, "title") ||
      `${isBlog ? "post" : "project"} ${index + 1}`;
    if (
      !window.confirm(
        `Delete “${name}” from this local content file? This change is not saved until you press Save section.`,
      )
    )
      return;
    setValue(
      [collectionKey],
      rawItems.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const filtered = records
    .map((record, index) => ({ record, index }))
    .filter(({ record }) => {
      const status = record.status === "draft" ? "draft" : "published";
      const haystack = [
        recordText(record, "title"),
        recordText(record, "slug"),
        recordText(record, "category"),
        recordText(record, isBlog ? "excerpt" : "description"),
      ]
        .join(" ")
        .toLowerCase();
      return (
        (!query.trim() || haystack.includes(query.trim().toLowerCase())) &&
        (statusFilter === "all" || status === statusFilter)
      );
    });
  const publishedCount = records.filter(
    (record) => record.status !== "draft",
  ).length;
  const draftCount = records.length - publishedCount;
  const settings = { ...root };
  delete settings[collectionKey];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Content manager
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Manage {title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Create, view, edit and remove each record. Changes stay local
              until you save this section.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800"
          >
            <Plus size={17} /> Create New {isBlog ? "Post" : "Project"}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 border-b border-slate-200 p-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total {isBlog ? "posts" : "projects"}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {records.length}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
              Published
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">
              {publishedCount}
            </p>
          </div>
          <div className="col-span-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:col-span-1">
            <p className="text-xs font-medium uppercase tracking-wide text-amber-800">
              Drafts
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-900">
              {draftCount}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
          <label className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
            />
            <span className="sr-only">Search {title}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${isBlog ? "title, slug or category" : "title or category"}…`}
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="sr-only" htmlFor={`status-filter-${kind}`}>
            Filter by status
          </label>
          <select
            id={`status-filter-${kind}`}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-16 px-4 py-3">No.</th>
                <th className="px-4 py-3">Title</th>
                <th className="w-28 px-4 py-3">Attachment</th>
                <th className="px-4 py-3">{isBlog ? "Slug" : "Category"}</th>
                <th className="w-32 px-4 py-3">Status</th>
                <th className="w-[290px] px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(({ record, index }) => {
                const status =
                  record.status === "draft" ? "draft" : "published";
                const image = recordText(record, "image");
                return (
                  <tr
                    key={
                      recordText(record, "id") ||
                      recordText(record, "slug") ||
                      `${recordText(record, "title")}-${index}`
                    }
                    className="hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {image && (
                          <img
                            src={image}
                            alt=""
                            className="h-10 w-12 rounded-md border border-slate-200 object-cover"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">
                            {recordText(record, "title") || "Untitled"}
                          </p>
                          <p className="mt-0.5 max-w-sm truncate text-xs text-slate-500">
                            {recordText(
                              record,
                              isBlog ? "excerpt" : "description",
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <AttachmentPreview
                        path={recordText(record, "attachmentPdf")}
                        compact
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-700">
                        {isBlog
                          ? recordText(record, "slug") || "—"
                          : recordText(record, "category") || "Uncategorized"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status === "draft" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}
                      >
                        {status === "draft" ? "Draft" : "Published"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openRecord(index, "view")}
                          className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openRecord(index, "edit")}
                          className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRecord(index)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <FileText className="mx-auto text-slate-300" size={32} />
                    <p className="mt-3 font-semibold text-slate-800">
                      {records.length
                        ? "No records match your search"
                        : `No ${isBlog ? "posts" : "projects"} yet`}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {records.length
                        ? "Try another title, slug, category or status."
                        : `Create your first ${isBlog ? "post" : "project"} to get started.`}
                    </p>
                    {!records.length && (
                      <button
                        type="button"
                        onClick={openCreate}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
                      >
                        <Plus size={16} /> Create New{" "}
                        {isBlog ? "Post" : "Project"}
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {records.length} records. Existing
          entries without a status are treated as published.
        </div>
      </section>

      <details className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <summary className="cursor-pointer font-semibold text-slate-900">
          Page labels & display settings
        </summary>
        <p className="mb-4 mt-2 text-sm text-slate-600">
          These are the page-level labels and options, separate from individual{" "}
          {isBlog ? "posts" : "projects"}.
        </p>
        {Object.keys(settings).length > 0 ? (
          <FieldEditor
            label={`${isBlog ? "Blog" : "Portfolio"} page settings`}
            value={settings}
            path={[]}
            setValue={setValue}
          />
        ) : (
          <p className="text-sm text-slate-500">
            No page-level settings are defined.
          </p>
        )}
      </details>

      {mode && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-dialog-title"
        >
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                  {mode === "create"
                    ? "New record"
                    : mode === "edit"
                      ? "Edit record"
                      : "Record details"}
                </p>
                <h2
                  id="record-dialog-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  {mode === "create"
                    ? `Create ${isBlog ? "post" : "project"}`
                    : recordText(draft, "title") ||
                      `${isBlog ? "Post" : "Project"} details`}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === "view"
                    ? "Review the saved field values."
                    : "Complete the fields, then save this record to the local editing state."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMode(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            {mode === "view" ? (
              <div className="min-h-0 space-y-5 overflow-y-auto p-5">
                {recordText(draft, "image") && (
                  <img
                    src={recordText(draft, "image")}
                    alt={recordText(draft, "title")}
                    className="max-h-72 w-full rounded-xl bg-slate-100 object-contain"
                  />
                )}
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                      <tr>
                        <th className="w-1/3 px-4 py-3">Field</th>
                        <th className="px-4 py-3">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(isBlog
                        ? [
                            "title",
                            "slug",
                            "status",
                            "date",
                            "category",
                            "author",
                            "readTime",
                            "excerpt",
                            "content",
                            "tags",
                            "image",
                            "attachmentPdf",
                            "showAuthor",
                            "showReadTime",
                          ]
                        : [
                            "title",
                            "status",
                            "category",
                            "description",
                            "tags",
                            "liveUrl",
                            "githubUrl",
                            "image",
                            "attachmentPdf",
                          ]
                      ).map((key) => (
                        <tr key={key} className="align-top">
                          <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">
                            {key === "liveUrl"
                              ? "Live website URL"
                              : key === "githubUrl"
                                ? "GitHub URL"
                                : key
                                    .replace(/[A-Z]/g, (letter) => ` ${letter}`)
                                    .replace(/^./, (letter) =>
                                      letter.toUpperCase(),
                                    )}
                          </th>
                          <td className="break-words px-4 py-3 text-slate-900">
                            {(key === "image" || key === "attachmentPdf") &&
                            typeof draft[key] === "string" &&
                            draft[key] ? (
                              <a
                                href={draft[key] as string}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-700 underline"
                              >
                                {String(draft[key])} · Open
                              </a>
                            ) : key === "content" ||
                              (!isBlog && key === "description") ? (
                              <RichTextContent
                                content={recordText(draft, key)}
                                className="cms-record-rich-text"
                              />
                            ) : Array.isArray(draft[key]) ? (
                              draft[key].join(", ") || "—"
                            ) : typeof draft[key] === "boolean" ? (
                              draft[key] ? (
                                "Yes"
                              ) : (
                                "No"
                              )
                            ) : (
                              String(draft[key] ?? "—")
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <form
                onSubmit={saveRecord}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="min-h-0 space-y-5 overflow-y-auto p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5">
                      <span className="block text-sm font-semibold text-slate-800">
                        {isBlog ? "Post title" : "Project title"}{" "}
                        <span className="text-rose-600">*</span>
                      </span>
                      <input
                        required
                        value={recordText(draft, "title")}
                        onChange={(event) => {
                          const nextTitle = event.target.value;
                          setDraft((current) => ({
                            ...current,
                            title: nextTitle,
                            ...(isBlog && !slugTouched
                              ? { slug: slugify(nextTitle) }
                              : {}),
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    {isBlog ? (
                      <label className="space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          URL slug <span className="text-rose-600">*</span>
                        </span>
                        <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-blue-500">
                          <span className="pl-3 text-xs text-slate-400">
                            /blog/
                          </span>
                          <input
                            required
                            value={recordText(draft, "slug")}
                            onChange={(event) => {
                              setSlugTouched(true);
                              updateDraft("slug", slugify(event.target.value));
                            }}
                            className="min-w-0 flex-1 rounded-r-lg px-2 py-2.5 text-sm focus:outline-none"
                          />
                        </div>
                        <span className="block text-xs text-slate-500">
                          Unique lowercase URL; changing a published slug
                          changes its public address.
                        </span>
                      </label>
                    ) : (
                      <label className="space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          Category
                        </span>
                        <input
                          value={recordText(draft, "category")}
                          onChange={(event) =>
                            updateDraft("category", event.target.value)
                          }
                          placeholder="e.g. Data Analytics"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </label>
                    )}
                    {isBlog && (
                      <>
                        <label className="space-y-1.5">
                          <span className="block text-sm font-semibold text-slate-800">
                            Publication date
                          </span>
                          <input
                            type="date"
                            value={recordText(draft, "date")}
                            onChange={(event) =>
                              updateDraft("date", event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                          />
                        </label>
                        <label className="space-y-1.5">
                          <span className="block text-sm font-semibold text-slate-800">
                            Category
                          </span>
                          <input
                            value={recordText(draft, "category")}
                            onChange={(event) =>
                              updateDraft("category", event.target.value)
                            }
                            placeholder="e.g. Data Analytics"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                          />
                        </label>
                        <label className="space-y-1.5">
                          <span className="block text-sm font-semibold text-slate-800">
                            Author
                          </span>
                          <input
                            value={recordText(draft, "author")}
                            onChange={(event) =>
                              updateDraft("author", event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                          />
                        </label>
                        <label className="space-y-1.5">
                          <span className="block text-sm font-semibold text-slate-800">
                            Reading time
                          </span>
                          <input
                            value={recordText(draft, "readTime")}
                            onChange={(event) =>
                              updateDraft("readTime", event.target.value)
                            }
                            placeholder="e.g. 5 min read"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                          />
                        </label>
                      </>
                    )}
                    <label className="space-y-1.5">
                      <span className="block text-sm font-semibold text-slate-800">
                        Status
                      </span>
                      <select
                        value={
                          draft.status === "published" ? "published" : "draft"
                        }
                        onChange={(event) =>
                          updateDraft("status", event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                      >
                        <option value="draft">
                          Draft — hidden from the public website
                        </option>
                        <option value="published">
                          Published — visible after publishing the site
                        </option>
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className="block text-sm font-semibold text-slate-800">
                        Tags{" "}
                        <span className="font-normal text-slate-500">
                          (comma-separated)
                        </span>
                      </span>
                      <input
                        value={tagText}
                        onChange={(event) => setTagText(event.target.value)}
                        placeholder="Python, analytics, research"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1.5">
                    <span className="block text-sm font-semibold text-slate-800">
                      {isBlog ? "Short excerpt" : "Project description"}{" "}
                      <span className="text-rose-600">*</span>
                    </span>
                    {isBlog ? (
                      <textarea
                        required
                        rows={3}
                        value={recordText(draft, "excerpt")}
                        onChange={(event) =>
                          updateDraft("excerpt", event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6 focus:border-blue-500 focus:outline-none"
                        placeholder="A concise summary shown on the blog listing page…"
                      />
                    ) : (
                      <RichTextEditor
                        label="Project description"
                        value={recordText(draft, "description")}
                        onChange={(next) => updateDraft("description", next)}
                        minHeight={200}
                      />
                    )}
                  </label>
                  {!isBlog && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          Live project URL
                        </span>
                        <input
                          type="url"
                          value={recordText(draft, "liveUrl")}
                          onChange={(event) =>
                            updateDraft("liveUrl", event.target.value)
                          }
                          placeholder="https://…"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                        />
                      </label>
                      <label className="space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          GitHub / source URL
                        </span>
                        <input
                          type="url"
                          value={recordText(draft, "githubUrl")}
                          onChange={(event) =>
                            updateDraft("githubUrl", event.target.value)
                          }
                          placeholder="https://github.com/…"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                        />
                      </label>
                    </div>
                  )}
                  <div>
                    <FieldEditor
                      label={
                        isBlog
                          ? "Featured image (optional)"
                          : "Project image (required)"
                      }
                      value={typeof draft.image === "string" ? draft.image : ""}
                      path={["image"]}
                      setValue={updateDraftPath}
                    />
                  </div>
                  <div>
                    <FieldEditor
                      label="Supporting image, PDF or DOCX attachment (optional)"
                      value={
                        typeof draft.attachmentPdf === "string"
                          ? draft.attachmentPdf
                          : ""
                      }
                      path={["attachmentPdf"]}
                      setValue={updateDraftPath}
                    />
                  </div>
                  {isBlog && (
                    <>
                      <label className="block space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          Article content{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <RichTextEditor
                          label="Blog article content"
                          value={recordText(draft, "content")}
                          onChange={(next) => updateDraft("content", next)}
                          minHeight={380}
                        />
                      </label>
                      <p className="-mt-3 text-xs text-slate-500">
                        Existing Markdown articles remain supported. Use the
                        toolbar for formatting and Code block to add copyable
                        code to the public article.
                      </p>
                      <div className="flex flex-wrap gap-5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={draft.showAuthor !== false}
                            onChange={(event) =>
                              updateDraft("showAuthor", event.target.checked)
                            }
                            className="accent-blue-700"
                          />{" "}
                          Show author
                        </label>
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={draft.showReadTime !== false}
                            onChange={(event) =>
                              updateDraft("showReadTime", event.target.checked)
                            }
                            className="accent-blue-700"
                          />{" "}
                          Show reading time
                        </label>
                      </div>
                    </>
                  )}
                  {formError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
                    >
                      {formError}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-white p-4">
                  <button
                    type="button"
                    onClick={() => setMode(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
                  >
                    {mode === "create"
                      ? `Add ${isBlog ? "post" : "project"}`
                      : "Save record"}
                  </button>
                </div>
              </form>
            )}
            {mode === "view" && (
              <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("edit");
                    setFormError("");
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white"
                >
                  <Pencil size={15} /> Edit this record
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LocalCms() {
  const [documents, setDocuments] = useState<
    Partial<Record<FileId, JsonValue>>
  >({});
  const [savedSnapshots, setSavedSnapshots] = useState<
    Partial<Record<FileId, string>>
  >({});
  const [activeId, setActiveId] = useState<FileId>("dashboard");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [gitState, setGitState] = useState<{
    branch: string;
    files: { path: string; state: string }[];
    canPublish: boolean;
    reason: string;
    unrelatedCount: number;
  } | null>(null);
  const [review, setReview] = useState<{
    branch: string;
    files: { path: string; state: string }[];
    canPublish: boolean;
    reason: string;
    unrelatedCount: number;
    hash: string;
    diff: string;
  } | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishReviewed, setPublishReviewed] = useState(false);
  const [publishMessage, setPublishMessage] = useState(
    "Publish website and CMS updates",
  );
  const [publishResult, setPublishResult] = useState("");
  const [publishBusy, setPublishBusy] = useState(false);
  const active = FILES.find((file) => file.id === activeId)!;
  const activeValue = documents[activeId];

  const refreshGitState = useCallback(async () => {
    try {
      const response = await fetch(`${API}/git/status`);
      const result = await response.json();
      if (response.ok) setGitState(result);
    } catch {
      setGitState(null);
    }
  }, []);

  const loadFromDisk = useCallback(
    async (discardUnsaved = false) => {
      const currentFile = documents[activeId];
      const currentIsDirty =
        currentFile !== undefined &&
        savedSnapshots[activeId] !== JSON.stringify(currentFile);
      if (
        !discardUnsaved &&
        currentIsDirty &&
        !window.confirm(
          "Reload from project files and discard your unsaved edits?",
        )
      )
        return;
      setBusy(true);
      setNotice("");
      try {
        const response = await fetch(`${API}/files`);
        const result = await response.json();
        if (!response.ok)
          throw new Error(
            result.error || "Could not read project content files",
          );
        const globalDoc = result.files.global as
          | Record<string, JsonValue>
          | undefined;
        const contact = globalDoc?.contact_info as
          | Record<string, JsonValue>
          | undefined;
        const resumeDoc: JsonValue = {
          resumeFileName:
            typeof contact?.resumeFileName === "string"
              ? contact.resumeFileName
              : "",
        };
        const nextFiles = { ...result.files, resume: resumeDoc };
        setDocuments(nextFiles);
        setSavedSnapshots(
          Object.fromEntries(
            Object.entries(nextFiles).map(([id, value]) => [
              id,
              JSON.stringify(value),
            ]),
          ) as Partial<Record<FileId, string>>,
        );
        setLoaded(true);
        setNotice("Loaded the current content from your project files.");
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : "Could not load content files",
        );
      } finally {
        setBusy(false);
      }
    },
    [activeId, documents, savedSnapshots],
  );

  useEffect(() => {
    void loadFromDisk(true);
  }, []);
  useEffect(() => {
    void refreshGitState();
  }, [refreshGitState]);

  const isDirty =
    activeValue !== undefined &&
    savedSnapshots[activeId] !== JSON.stringify(activeValue);

  const setValue = (path: (string | number)[], value: JsonValue) => {
    setDocuments((current) => {
      const root = current[activeId];
      if (root === undefined) return current;
      if (activeId === "resume") {
        const globalRoot = current.global;
        const updatedResume = updateAtPath(root, path, value);
        if (
          !globalRoot ||
          typeof globalRoot !== "object" ||
          Array.isArray(globalRoot)
        )
          return { ...current, resume: updatedResume };
        const updatedGlobal = updateAtPath(
          globalRoot,
          ["contact_info", "resumeFileName"],
          value,
        );
        return { ...current, resume: updatedResume, global: updatedGlobal };
      }
      let updatedRoot = updateAtPath(root, path, value);
      const contactPath = path.map(String).join(".");
      const socialTarget: Record<string, string> = {
        "contact_info.primaryEmail": "mail",
        "contact_info.linkedinUrl": "linkedin",
        "contact_info.githubUrl": "github",
      };
      const matchingIcon = socialTarget[contactPath];
      if (
        activeId === "global" &&
        matchingIcon &&
        typeof value === "string" &&
        root &&
        typeof root === "object" &&
        !Array.isArray(root) &&
        Array.isArray(root.socialLinks)
      ) {
        const href = matchingIcon === "mail" ? `mailto:${value}` : value;
        const socialLinks = root.socialLinks.map((item) => {
          if (!item || typeof item !== "object" || Array.isArray(item))
            return item;
          const link = item as Record<string, JsonValue>;
          return link.icon === matchingIcon ? { ...link, href } : item;
        });
        updatedRoot = updateAtPath(updatedRoot, ["socialLinks"], socialLinks);
      }
      if (
        activeId === "global" &&
        path.map(String).join(".") === "contact_info.resumeFileName"
      ) {
        return {
          ...current,
          global: updatedRoot,
          resume: { resumeFileName: value },
        };
      }
      return { ...current, [activeId]: updatedRoot };
    });
  };

  const save = async () => {
    if (activeValue === undefined) return;
    setBusy(true);
    setNotice("");
    try {
      const targetId = activeId === "resume" ? "global" : activeId;
      const payload = activeId === "resume" ? documents.global : activeValue;
      if (payload === undefined)
        throw new Error("The CV settings could not be loaded.");
      const response = await fetch(`${API}/files/${targetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: pretty(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save this file");
      const savedResume =
        activeId === "global" &&
        payload &&
        typeof payload === "object" &&
        !Array.isArray(payload)
          ? payload.contact_info
          : undefined;
      const resumeSnapshot =
        activeId === "resume"
          ? JSON.stringify(activeValue)
          : activeId === "global" &&
              savedResume &&
              typeof savedResume === "object" &&
              !Array.isArray(savedResume)
            ? JSON.stringify({ resumeFileName: savedResume.resumeFileName })
            : undefined;
      setSavedSnapshots((current) => ({
        ...current,
        [targetId]: JSON.stringify(payload),
        ...(resumeSnapshot ? { resume: resumeSnapshot } : {}),
      }));
      setNotice(
        `Saved ${active.title} to your local project. Next, preview the site and review the changes before publishing.`,
      );
      void refreshGitState();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not save this file",
      );
    } finally {
      setBusy(false);
    }
  };

  const selectFile = (id: FileId) => {
    if (id === activeId) return;
    if (isDirty) {
      if (
        !window.confirm(
          "You have unsaved editor changes. Reload this section from its saved file and discard those changes?",
        )
      )
        return;
      void loadFromDisk(true).then(() => setActiveId(id));
      return;
    }
    setActiveId(id);
  };

  const openPublishReview = async () => {
    if (isDirty) {
      setNotice("Save this section before opening the publish review.");
      return;
    }
    setBusy(true);
    setPublishResult("");
    setPublishReviewed(false);
    try {
      const response = await fetch(`${API}/git/review`);
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not load the Git review.");
      setReview(result);
      setPublishOpen(true);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not load the Git review.",
      );
    } finally {
      setBusy(false);
    }
  };

  const publishToGitHub = async () => {
    if (!review || !publishReviewed) return;
    setPublishBusy(true);
    setPublishResult("");
    try {
      const response = await fetch(`${API}/git/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewed: true,
          reviewHash: review.hash,
          message: publishMessage,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Publish failed.");
      setPublishResult(
        `${result.deployment} Commit ${result.commit} pushed to ${result.branch}.`,
      );
      setPublishOpen(false);
      setNotice(
        `Published commit ${result.commit}. GitHub Actions is deploying the site; allow a few minutes for the live page to update.`,
      );
      await refreshGitState();
    } catch (error) {
      setPublishResult(
        error instanceof Error ? error.message : "Publish failed.",
      );
    } finally {
      setPublishBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              PRIVATE LOCAL WORKSPACE · NOT LIVE UNTIL YOU PUBLISH
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Madhu Portfolio CMS
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Edit locally, preview your changes, then review and publish to
              GitHub.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
            >
              <ExternalLink size={16} /> Preview website
            </a>
            <button
              type="button"
              onClick={() => void loadFromDisk()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw size={16} /> Reload from files
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={busy || !loaded || !isDirty}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} /> {busy ? "Saving…" : "Save to project"}
            </button>
            <button
              type="button"
              onClick={() => void openPublishReview()}
              disabled={busy || publishBusy || !gitState?.canPublish}
              title={
                gitState?.reason ||
                "Review your saved changes before publishing"
              }
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CloudUpload size={16} />
              Review & publish
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <h2 className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
            Your workspace
          </h2>
          <nav className="space-y-1">
            {FILES.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => selectFile(file.id)}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left ${file.id === activeId ? "bg-blue-50 text-blue-900 ring-1 ring-blue-200" : "text-slate-700 hover:bg-slate-50"}`}
              >
                {file.id === "resume" ? (
                  <Upload size={17} className="mt-0.5 shrink-0" />
                ) : file.id === "dashboard" ? (
                  <GitBranch size={17} className="mt-0.5 shrink-0" />
                ) : (
                  <FileJson2 size={17} className="mt-0.5 shrink-0" />
                )}
                <span>
                  <span className="block text-sm font-semibold">
                    {file.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                    {file.fileName}
                  </span>
                </span>
              </button>
            ))}
          </nav>
          <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-950">
            <strong>Your site stays private while you edit.</strong>
            <br />
            Saving changes this computer only. Publish after reviewing the exact
            changes.
          </div>
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-blue-700">
                  {activeId === "dashboard"
                    ? "START HERE"
                    : activeId === "contact"
                      ? "CONTACT PAGE CONTENT & FORM BUILDER"
                      : activeId === "global"
                        ? "EDIT PUBLIC EMAIL, PHONE, LINKEDIN & GITHUB"
                        : activeId === "resume"
                          ? "UPLOAD YOUR PUBLIC CV HERE"
                          : "THIS SECTION CONTROLS"}
                </p>
                <h2 className="mt-1 text-xl font-bold">{active.title}</h2>
                <p className="mt-1 text-sm text-slate-700">{active.where}</p>
              </div>
              {activeId !== "dashboard" && (
                <code className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
                  {activeId === "resume"
                    ? "client/public/data/global_settings.json → contact_info.resumeFileName"
                    : `client/public/data/${active.fileName}`}
                </code>
              )}
            </div>
            <p className="mt-4 rounded-lg border-l-4 border-blue-500 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-950">
              {active.description}
            </p>
            {notice && (
              <p
                role="status"
                className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${notice.startsWith("Saved") || notice.startsWith("Loaded") ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-950"}`}
              >
                {notice.startsWith("Saved") || notice.startsWith("Loaded") ? (
                  <Check size={17} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                )}
                {notice}
              </p>
            )}
          </div>

          {activeId === "dashboard" ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white shadow-lg sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                  A clear publishing workflow
                </p>
                <h3 className="mt-2 max-w-2xl text-2xl font-bold sm:text-3xl">
                  Your content. Your computer. Your decision to publish.
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
                  Changes are not sent to the public website until you review
                  and confirm a GitHub publish. After a successful push, GitHub
                  Actions builds and deploys your site.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => selectFile("global")}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-blue-950 hover:bg-blue-50"
                  >
                    Edit email, phone, LinkedIn & GitHub
                  </button>
                  <button
                    type="button"
                    onClick={() => selectFile("resume")}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/35 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10"
                  >
                    <Upload size={17} />
                    Upload / replace CV
                  </button>
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    <ExternalLink size={16} />
                    Preview website
                  </a>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  {
                    n: "1",
                    t: "Edit",
                    d: "Choose a section and update text, lists or media.",
                  },
                  {
                    n: "2",
                    t: "Save",
                    d: "Write the edited content to this local project.",
                  },
                  {
                    n: "3",
                    t: "Preview",
                    d: "Check the local website before it goes public.",
                  },
                  {
                    n: "4",
                    t: "Review & publish",
                    d: "Inspect the files, confirm, and push to GitHub.",
                  },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                      {step.n}
                    </span>
                    <h4 className="mt-3 font-bold text-slate-900">{step.t}</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {step.d}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-rose-100 p-2 text-rose-700">
                      <FileJson2 size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        CV / resume
                      </p>
                      <p className="font-semibold text-slate-900">
                        {String(
                          (
                            (
                              documents.global as
                                | Record<string, JsonValue>
                                | undefined
                            )?.contact_info as
                              | Record<string, JsonValue>
                              | undefined
                          )?.resumeFileName || "No CV uploaded yet",
                        )}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Choose your CV PDF from your computer on the dedicated CV
                    manager page. It is copied into this project; after
                    publishing, the website&apos;s resume download points to it.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectFile("resume")}
                    className="mt-4 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50"
                  >
                    Open CV manager
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        GitHub publishing readiness
                      </p>
                      <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                        <GitBranch size={17} />
                        Branch: {gitState?.branch || "Checking…"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${gitState?.canPublish ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}
                    >
                      {gitState?.canPublish
                        ? `${gitState.files.length} change(s) ready`
                        : "Setup / changes needed"}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {gitState?.reason || "Checking your local Git setup…"}
                  </p>
                  {Boolean(gitState?.unrelatedCount) && (
                    <p className="mt-2 text-xs text-slate-500">
                      {gitState?.unrelatedCount ?? 0} file(s) outside the
                      approved site/CMS publish list are excluded.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => void openPublishReview()}
                    disabled={!gitState?.canPublish || isDirty || busy}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CloudUpload size={17} />
                    Review changes & publish
                  </button>
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <strong>What happens after publish?</strong> The CMS pushes an
                approved commit to <code>main</code> or <code>master</code>.
                Your existing GitHub Actions workflow then builds the site and
                deploys it to GitHub Pages. The live website may take a few
                minutes to update; use the Actions tab if deployment reports a
                failure.
              </div>
            </div>
          ) : !loaded || activeValue === undefined ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
              {busy
                ? "Loading project content…"
                : "Could not load content files. Confirm this page was opened from `pnpm dev` on this computer, then reload."}
            </div>
          ) : activeId === "about" &&
            activeValue &&
            typeof activeValue === "object" &&
            !Array.isArray(activeValue) ? (
            <AboutManager value={activeValue} setValue={setValue} />
          ) : activeId === "contact" &&
            activeValue &&
            typeof activeValue === "object" &&
            !Array.isArray(activeValue) ? (
            <ContactManager value={activeValue} setValue={setValue} />
          ) : activeId === "global" &&
            activeValue &&
            typeof activeValue === "object" &&
            !Array.isArray(activeValue) ? (
            <GlobalSettingsManager value={activeValue} setValue={setValue} />
          ) : (activeId === "blog" || activeId === "portfolio") &&
            activeValue &&
            typeof activeValue === "object" &&
            !Array.isArray(activeValue) ? (
            <RecordManager
              kind={activeId}
              value={activeValue}
              setValue={setValue}
            />
          ) : activeId === "resume" &&
            activeValue &&
            typeof activeValue === "object" &&
            !Array.isArray(activeValue) ? (
            <FieldEditor
              label="Choose your CV / resume PDF"
              value={activeValue.resumeFileName}
              path={["resumeFileName"]}
              setValue={setValue}
            />
          ) : (
            <FieldEditor
              label={active.title}
              value={activeValue}
              path={[]}
              setValue={setValue}
            />
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
            <strong>Safe editing:</strong> the editor changes your local project
            only. Save your edits, preview the site, then use{" "}
            <em>Review & publish</em>. The review includes approved website and
            CMS source/configuration changes, content JSON, and uploaded media.
            Files outside that allowlist are left unstaged. GitHub Actions
            deploys after a successful push to the deployment branch.
          </div>
        </section>
      </div>
      {publishOpen && review && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-title"
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Final review · local Git commit
                </p>
                <h2
                  id="publish-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  Review before publishing
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Only the listed approved website/CMS source, content and
                  uploaded media will be staged; unrelated files are excluded.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 space-y-4 overflow-y-auto p-5">
              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                  Target
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  origin · {review.branch} → GitHub Pages website
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  A successful push triggers the project&apos;s existing GitHub
                  Actions deployment.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Files to be published ({review.files.length})
                </h3>
                <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  {review.files.map((file) => (
                    <li
                      key={file.path}
                      className="flex items-start justify-between gap-3"
                    >
                      <code className="break-all text-xs text-slate-800">
                        {file.path}
                      </code>
                      <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {file.state}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Text changes</h3>
                <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-4 text-xs leading-5 text-slate-100">
                  {review.diff ||
                    "No readable text diff. The listed changes may be new image or PDF uploads; confirm their names above."}
                </pre>
              </div>
              {review.unrelatedCount > 0 && (
                <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-950">
                  {review.unrelatedCount} unrelated local change(s) were
                  detected and will not be added to this CMS commit.
                </p>
              )}
              <div className="space-y-2">
                <label
                  htmlFor="commit-message"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Commit summary
                </label>
                <input
                  id="commit-message"
                  value={publishMessage}
                  onChange={(e) => setPublishMessage(e.target.value)}
                  maxLength={120}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <p className="text-xs text-slate-500">
                  Your local Git credentials are used. No GitHub token is stored
                  in the CMS.
                </p>
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm leading-5 text-slate-800">
                <input
                  type="checkbox"
                  checked={publishReviewed}
                  onChange={(e) => setPublishReviewed(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-emerald-700"
                />
                <span>
                  I reviewed the files and changes above. I understand
                  publishing pushes this commit to GitHub and starts deployment
                  of the public website.
                </span>
              </label>
              {!review.canPublish && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
                  {review.reason}
                </p>
              )}
              {publishResult && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 p-3 text-sm text-rose-900"
                >
                  {publishResult}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void publishToGitHub()}
                disabled={
                  !publishReviewed ||
                  !review.canPublish ||
                  publishBusy ||
                  publishMessage.trim().length < 4
                }
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CloudUpload size={17} />
                {publishBusy
                  ? "Checking, committing & pushing…"
                  : "Publish reviewed changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
