import { useMemo, useState, type FormEvent } from "react";
import { Eye, FileText, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { RichTextContent, RichTextEditor } from "@/components/RichText";
import AttachmentUploadField, {
  AttachmentPreview,
} from "@/components/local-cms/AttachmentUploadField";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };
type RecordValue = Record<string, JsonValue>;
type SectionKey = "workExperience" | "education" | "certifications";
type AboutSection = { key: SectionKey; title: string; singular: string };
type FieldKind = "text" | "rich" | "boolean" | "attachment";
type FieldDefinition = {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  help?: string;
};

type AboutManagerProps = {
  value: JsonValue;
  setValue: (path: (string | number)[], value: JsonValue) => void;
};

const API = "/__local_cms_api";

const sections: AboutSection[] = [
  { key: "workExperience", title: "Work experience", singular: "role" },
  { key: "education", title: "Education", singular: "qualification" },
  { key: "certifications", title: "Certifications", singular: "certification" },
];

const fieldsBySection: Record<SectionKey, FieldDefinition[]> = {
  workExperience: [
    {
      key: "position",
      label: "Position / job title",
      kind: "text",
      required: true,
    },
    {
      key: "company",
      label: "Company / organization",
      kind: "text",
      required: true,
    },
    { key: "duration", label: "Duration", kind: "text" },
    { key: "description", label: "Description", kind: "rich" },
  ],
  education: [
    {
      key: "degree",
      label: "Degree / qualification",
      kind: "text",
      required: true,
    },
    {
      key: "school",
      label: "School / institution",
      kind: "text",
      required: true,
    },
    { key: "year", label: "Year", kind: "text" },
    { key: "details", label: "Details", kind: "rich" },
    {
      key: "showDetails",
      label: "Show details on the public About page",
      kind: "boolean",
      help: "Turn this on if you want the details text to appear in this card.",
    },
  ],
  certifications: [
    { key: "name", label: "Certificate name", kind: "text", required: true },
    { key: "issuer", label: "Issuing organization", kind: "text" },
    { key: "year", label: "Year", kind: "text" },
    { key: "description", label: "Description", kind: "rich" },
    {
      key: "attachmentPdf",
      label: "Certificate media (optional)",
      kind: "attachment",
      help: "Choose an image, PDF or DOCX (up to 12 MB). It is stored in this project and displayed on the public About page after publishing.",
    },
  ],
};

function isRecord(value: JsonValue | undefined): value is RecordValue {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function objectValue(value: JsonValue | undefined): RecordValue {
  return isRecord(value) ? value : {};
}

function stringValue(value: JsonValue | undefined): string {
  return typeof value === "string" ? value : "";
}

function listValue(value: JsonValue | undefined): JsonValue[] {
  return Array.isArray(value) ? value : [];
}

function recordText(record: RecordValue, key: string): string {
  return stringValue(record[key]);
}

function blankRecord(section: SectionKey): RecordValue {
  if (section === "workExperience") {
    return { position: "", company: "", duration: "", description: "" };
  }
  if (section === "education") {
    return {
      degree: "",
      school: "",
      year: "",
      details: "",
      showDetails: true,
    };
  }
  return {
    name: "",
    issuer: "",
    year: "",
    description: "",
    attachmentPdf: "",
  };
}

function SettingInput({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-semibold text-slate-800">
        {label}
      </span>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
        />
      )}
    </label>
  );
}

function AboutRecordSection({
  section,
  value,
  setValue,
}: {
  section: AboutSection;
  value: JsonValue;
  setValue: (path: (string | number)[], value: JsonValue) => void;
}) {
  const sectionData = objectValue(objectValue(value)[section.key]);
  const rawItems = listValue(sectionData.items);
  const records = rawItems
    .map((item, index) => ({
      record: objectValue(item),
      index,
      valid: isRecord(item),
    }))
    .filter((item) => item.valid);
  const fieldDefinitions = fieldsBySection[section.key];
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"create" | "view" | "edit" | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<RecordValue>({});
  const [formError, setFormError] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return records;
    return records.filter(({ record }) =>
      Object.values(record)
        .filter((item): item is string => typeof item === "string")
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [query, rawItems]);

  const updateDraft = (key: string, nextValue: JsonValue) => {
    setDraft((current) => ({ ...current, [key]: nextValue }));
  };

  const openCreate = () => {
    setDraft(blankRecord(section.key));
    setSelectedIndex(null);
    setFormError("");
    setMode("create");
  };

  const openRecord = (index: number, nextMode: "view" | "edit") => {
    const record = records.find((item) => item.index === index)?.record;
    if (!record) return;
    setDraft({ ...record });
    setSelectedIndex(index);
    setFormError("");
    setMode(nextMode);
  };

  const saveRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const required = fieldDefinitions.filter((field) => field.required);
    const missing = required.find(
      (field) => !recordText(draft, field.key).trim(),
    );
    if (missing) {
      setFormError(`Enter ${missing.label.toLowerCase()} before saving.`);
      return;
    }
    const nextItems = [...rawItems];
    if (mode === "edit" && selectedIndex !== null)
      nextItems[selectedIndex] = draft;
    else nextItems.unshift(draft);
    setValue([section.key, "items"], nextItems);
    setMode(null);
  };

  const deleteRecord = (index: number, name: string) => {
    if (
      !window.confirm(
        `Delete “${name}” from this local About page? Save the About section to persist this removal.`,
      )
    )
      return;
    setValue(
      [section.key, "items"],
      rawItems.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const titleFor = (record: RecordValue) =>
    recordText(record, "position") ||
    recordText(record, "degree") ||
    recordText(record, "name") ||
    `Untitled ${section.singular}`;
  const organizationFor = (record: RecordValue) =>
    recordText(record, "company") ||
    recordText(record, "school") ||
    recordText(record, "issuer") ||
    "—";
  const periodFor = (record: RecordValue) =>
    recordText(record, "duration") || recordText(record, "year") || "—";

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            About content manager
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Manage {section.title.toLowerCase()}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Create, view, edit or delete each record. Changes remain local until
            you save the About section.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800"
        >
          <Plus size={17} /> Add {section.singular}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 border-b border-slate-200 p-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total {section.title.toLowerCase()}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {records.length}
          </p>
        </div>
        <div className="col-span-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 sm:col-span-2">
          <p className="text-sm leading-6 text-blue-950">
            These records appear on the public About page after you save and
            publish.
          </p>
        </div>
      </div>
      <div className="border-b border-slate-200 p-4">
        <label className="relative block">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={17}
          />
          <span className="sr-only">Search {section.title}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${section.title.toLowerCase()}…`}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="w-16 px-4 py-3">No.</th>
              <th className="px-4 py-3">
                {section.key === "workExperience"
                  ? "Position"
                  : section.key === "education"
                    ? "Qualification"
                    : "Certificate"}
              </th>
              <th className="px-4 py-3">
                {section.key === "workExperience"
                  ? "Company"
                  : section.key === "education"
                    ? "Institution"
                    : "Issuer"}
              </th>
              <th className="w-36 px-4 py-3">
                {section.key === "workExperience" ? "Duration" : "Year"}
              </th>
              {section.key === "certifications" && (
                <th className="w-28 px-4 py-3">Media</th>
              )}
              <th className="w-[270px] px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(({ record, index }) => (
              <tr
                key={`${section.key}-${index}`}
                className="hover:bg-slate-50/80"
              >
                <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {titleFor(record)}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {organizationFor(record)}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {periodFor(record)}
                </td>
                {section.key === "certifications" && (
                  <td className="px-4 py-3">
                    <AttachmentPreview
                      path={recordText(record, "attachmentPdf")}
                      compact
                    />
                  </td>
                )}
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
                      onClick={() => deleteRecord(index, titleFor(record))}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={section.key === "certifications" ? 6 : 5}
                  className="px-6 py-14 text-center"
                >
                  <FileText className="mx-auto text-slate-300" size={32} />
                  <p className="mt-3 font-semibold text-slate-800">
                    {records.length
                      ? "No records match your search"
                      : `No ${section.title.toLowerCase()} yet`}
                  </p>
                  {!records.length && (
                    <button
                      type="button"
                      onClick={openCreate}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
                    >
                      <Plus size={16} /> Add {section.singular}
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
        Showing {filtered.length} of {records.length} records.
      </div>

      {mode && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`about-${section.key}-dialog-title`}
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
                <h3
                  id={`about-${section.key}-dialog-title`}
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  {mode === "create"
                    ? `Add ${section.singular}`
                    : titleFor(draft)}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === "view"
                    ? "Review all saved fields for this record."
                    : "Complete the fields, then save this record to the local About content."}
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
              <div className="min-h-0 space-y-4 overflow-y-auto p-5">
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                      <tr>
                        <th className="w-1/3 px-4 py-3">Field</th>
                        <th className="px-4 py-3">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {fieldDefinitions.map((field) => {
                        const fieldValue = draft[field.key];
                        return (
                          <tr key={field.key} className="align-top">
                            <th className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">
                              {field.label}
                            </th>
                            <td className="break-words px-4 py-3 text-slate-900">
                              {field.kind === "rich" ? (
                                <RichTextContent
                                  content={stringValue(fieldValue)}
                                  className="about-rich-text"
                                />
                              ) : field.kind === "attachment" &&
                                stringValue(fieldValue) ? (
                                <AttachmentPreview
                                  path={stringValue(fieldValue)}
                                />
                              ) : field.kind === "boolean" ? (
                                fieldValue ? (
                                  "Yes"
                                ) : (
                                  "No"
                                )
                              ) : (
                                stringValue(fieldValue) || "—"
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMode(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("edit")}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white"
                  >
                    <Pencil size={15} /> Edit this record
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={saveRecord}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="min-h-0 space-y-5 overflow-y-auto p-5">
                  {fieldDefinitions.map((field) => {
                    const fieldValue = draft[field.key];
                    if (field.kind === "rich") {
                      return (
                        <label key={field.key} className="block space-y-1.5">
                          <span className="block text-sm font-semibold text-slate-800">
                            {field.label}
                          </span>
                          <RichTextEditor
                            label={field.label}
                            value={stringValue(fieldValue)}
                            onChange={(next) => updateDraft(field.key, next)}
                            minHeight={190}
                          />
                        </label>
                      );
                    }
                    if (field.kind === "boolean") {
                      return (
                        <label
                          key={field.key}
                          className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-800"
                        >
                          <input
                            type="checkbox"
                            checked={fieldValue === true}
                            onChange={(event) =>
                              updateDraft(field.key, event.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                          />
                          <span>
                            {field.label}
                            {field.help && (
                              <span className="mt-1 block text-xs font-normal leading-5 text-slate-600">
                                {field.help}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    }
                    if (field.kind === "attachment") {
                      return (
                        <div key={field.key}>
                          <p className="mb-2 text-sm font-semibold text-slate-800">
                            {field.label}
                          </p>
                          <AttachmentUploadField
                            value={stringValue(fieldValue)}
                            onChange={(path) => updateDraft(field.key, path)}
                            label="certificate media"
                          />
                          {field.help && (
                            <p className="mt-2 text-xs text-slate-500">
                              {field.help}
                            </p>
                          )}
                        </div>
                      );
                    }
                    return (
                      <label key={field.key} className="block space-y-1.5">
                        <span className="block text-sm font-semibold text-slate-800">
                          {field.label}
                          {field.required && (
                            <span className="ml-1 text-rose-600">*</span>
                          )}
                        </span>
                        <input
                          required={field.required}
                          value={stringValue(fieldValue)}
                          onChange={(event) =>
                            updateDraft(field.key, event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                        />
                      </label>
                    );
                  })}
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
                      ? `Add ${section.singular}`
                      : "Save record"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default function AboutManager({ value, setValue }: AboutManagerProps) {
  const root = objectValue(value);
  const story = objectValue(root.personalStory);
  const setString = (path: (string | number)[], next: string) =>
    setValue(path, next);

  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            About page setup
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Page headings and story
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Edit the page labels here. Use the rich-text editor for story and
            record descriptions. Existing plain-text descriptions remain
            supported.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingInput
            label="Page title"
            value={stringValue(root.pageTitle)}
            onChange={(next) => setString(["pageTitle"], next)}
          />
          <SettingInput
            label="Page subtitle"
            value={stringValue(root.pageSubtitle)}
            onChange={(next) => setString(["pageSubtitle"], next)}
            multiline
          />
          <SettingInput
            label="Personal story heading"
            value={stringValue(story.title)}
            onChange={(next) => setString(["personalStory", "title"], next)}
          />
          <SettingInput
            label="Work experience section title"
            value={stringValue(objectValue(root.workExperience).title)}
            onChange={(next) => setString(["workExperience", "title"], next)}
          />
          <SettingInput
            label="Education section title"
            value={stringValue(objectValue(root.education).title)}
            onChange={(next) => setString(["education", "title"], next)}
          />
          <SettingInput
            label="Certifications section title"
            value={stringValue(objectValue(root.certifications).title)}
            onChange={(next) => setString(["certifications", "title"], next)}
          />
          <SettingInput
            label="Resume button label"
            value={stringValue(root.resumeButtonLabel)}
            onChange={(next) => setString(["resumeButtonLabel"], next)}
          />
        </div>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold text-slate-800">
            Personal story content
          </span>
          <RichTextEditor
            label="Personal story content"
            value={stringValue(story.content)}
            onChange={(next) => setString(["personalStory", "content"], next)}
            minHeight={260}
          />
        </label>
      </section>
      {sections.map((section) => (
        <AboutRecordSection
          key={section.key}
          section={section}
          value={value}
          setValue={setValue}
        />
      ))}
    </div>
  );
}
