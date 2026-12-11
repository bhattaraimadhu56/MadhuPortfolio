import { useMemo, useState, type FormEvent } from "react";
import { Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { RichTextEditor } from "@/components/RichText";

type Value =
  | string
  | number
  | boolean
  | null
  | Value[]
  | { [key: string]: Value };
type RecordValue = Record<string, Value>;

export default function ContactManager({
  value,
  setValue,
}: {
  value: Value;
  setValue: (path: (string | number)[], value: Value) => void;
}) {
  const root = (
    value && typeof value === "object" && !Array.isArray(value) ? value : {}
  ) as RecordValue;
  const form = (
    root.contactForm &&
    typeof root.contactForm === "object" &&
    !Array.isArray(root.contactForm)
      ? root.contactForm
      : {}
  ) as RecordValue;
  const labels = (
    root.contactMethodLabels &&
    typeof root.contactMethodLabels === "object" &&
    !Array.isArray(root.contactMethodLabels)
      ? root.contactMethodLabels
      : {}
  ) as RecordValue;
  const fields = Array.isArray(form.fields)
    ? form.fields.filter(
        (x): x is RecordValue =>
          !!x && typeof x === "object" && !Array.isArray(x),
      )
    : [];
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"create" | "edit" | "view" | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<RecordValue>({});
  const [error, setError] = useState("");
  const text = (item: RecordValue, key: string) =>
    typeof item[key] === "string" ? (item[key] as string) : "";
  const visible = useMemo(
    () =>
      fields
        .map((field, i) => ({ field, i }))
        .filter(
          ({ field }) =>
            !query ||
            Object.values(field)
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
        ),
    [fields, query],
  );
  const setRoot = (key: string, next: Value) => setValue([key], next);
  const setForm = (key: string, next: Value) =>
    setValue(["contactForm", key], next);
  const setLabel = (key: string, next: string) =>
    setValue(["contactMethodLabels", key], next);
  const open = (kind: "create" | "edit" | "view", i?: number) => {
    setIndex(i ?? null);
    setError("");
    setDraft(
      kind === "create"
        ? {
            name: "",
            label: "",
            type: "text",
            placeholder: "",
            required: false,
            showOnWebsite: true,
            rows: 4,
          }
        : { ...fields[i ?? 0] },
    );
    setMode(kind);
  };
  const saveField = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const name = text(draft, "name")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "");
    if (!name)
      return setError("Enter a field name (letters and numbers only).");
    if (
      fields.some(
        (f, i) =>
          i !== index && text(f, "name").toLowerCase() === name.toLowerCase(),
      )
    )
      return setError("That field name already exists.");
    const next = [...(Array.isArray(form.fields) ? form.fields : [])];
    const record = { ...draft, name };
    if (mode === "edit" && index !== null) next[index] = record;
    else next.push(record);
    setForm("fields", next);
    setMode(null);
  };
  const removeField = (i: number) => {
    const name = text(fields[i], "label") || text(fields[i], "name");
    if (
      window.confirm(
        `Remove “${name}” from the Contact form? Save this section to keep the change.`,
      )
    )
      setForm(
        "fields",
        (Array.isArray(form.fields) ? form.fields : []).filter(
          (_, j) => i !== j,
        ),
      );
  };
  const input = (
    label: string,
    key: string,
    value: string,
    change: (v: string) => void,
    type = "text",
  ) => (
    <label className="block space-y-1.5">
      <span className="block text-sm font-semibold text-slate-800">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => change(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Contact page · content
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Page heading and contact cards
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Change the Contact page title, introduction and the labels visitors
          see on each contact card. Phone, email and profile URLs are in the
          separate <b>Contact & profile</b> section in the left menu.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {input("Page title", "pageTitle", text(root, "pageTitle"), (v) =>
            setRoot("pageTitle", v),
          )}
          {input(
            "Page subtitle",
            "pageSubtitle",
            text(root, "pageSubtitle"),
            (v) => setRoot("pageSubtitle", v),
          )}
          {...[
            "email",
            "phone",
            "linkedin",
            "linkedinAction",
            "github",
            "githubAction",
          ].map((k) =>
            input(
              (
                {
                  email: "Email card title",
                  phone: "Phone card title",
                  linkedin: "LinkedIn card title",
                  linkedinAction: "LinkedIn button text",
                  github: "GitHub card title",
                  githubAction: "GitHub button text",
                } as Record<string, string>
              )[k],
              k,
              text(labels, k),
              (v) => setLabel(k, v),
            ),
          )}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Message form
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Form text and delivery
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Edit the form wording and its existing provider URL. Form
            submissions are sent to that endpoint; keep it unchanged unless you
            have configured a replacement.
          </p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {input("Form heading", "title", text(form, "title"), (v) =>
            setForm("title", v),
          )}
          {input(
            "Submit button",
            "submitButton",
            text(form, "submitButton"),
            (v) => setForm("submitButton", v),
          )}
          {input(
            "Success message",
            "successMessage",
            text(form, "successMessage"),
            (v) => setForm("successMessage", v),
          )}
          {input(
            "Error message",
            "errorMessage",
            text(form, "errorMessage"),
            (v) => setForm("errorMessage", v),
          )}
          <div className="sm:col-span-2">
            {input(
              "Submission endpoint (Form provider URL)",
              "submissionEndpoint",
              text(form, "submissionEndpoint"),
              (v) => setForm("submissionEndpoint", v),
              "url",
            )}
          </div>
        </div>
        <div className="mt-4">
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            Form description
          </span>
          <RichTextEditor
            label="Contact form description"
            value={text(form, "description")}
            onChange={(v) => setForm("description", v)}
            minHeight={140}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-5">
          {(
            [
              ["showDescription", "Show description on the website"],
              ["showPlaceholders", "Show input placeholder hints"],
            ] as const
          ).map(([k, label]) => (
            <label
              key={k}
              className="flex items-center gap-2 text-sm text-slate-700"
            >
              <input
                type="checkbox"
                checked={form[k] === true}
                onChange={(e) => setForm(k, e.target.checked)}
                className="h-4 w-4 accent-blue-700"
              />
              {label}
            </label>
          ))}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Form builder
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Manage form fields
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Add, inspect, edit, reorder by delete/re-add, or remove fields.
              Hide a field without deleting it using the visibility toggle.
            </p>
          </div>
          <button
            type="button"
            onClick={() => open("create")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
          >
            <Plus size={17} /> Add form field
          </button>
        </div>
        <div className="border-b border-slate-200 p-4">
          <label className="relative block">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <span className="sr-only">Search fields</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search form fields…"
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Field label</th>
                <th className="px-4 py-3">Name / key</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Required</th>
                <th className="px-4 py-3">Website</th>
                <th className="w-64 px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map(({ field, i }) => (
                <tr
                  key={`${text(field, "name")}-${i}`}
                  className="hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {text(field, "label") || "Untitled field"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {text(field, "name")}
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {text(field, "type") || "text"}
                  </td>
                  <td className="px-4 py-3">{field.required ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    {field.showOnWebsite === false ? "Hidden" : "Visible"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => open("view", i)}
                        className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800"
                      >
                        <Eye size={14} />
                        View
                      </button>
                      <button
                        onClick={() => open("edit", i)}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => removeField(i)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-500">
                    No fields found. Add a form field to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
          {fields.length} configured field(s). Save the Contact section to write
          these changes to the local project.
        </div>
      </section>
      {mode && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                  {mode === "create"
                    ? "New field"
                    : mode === "edit"
                      ? "Edit field"
                      : "Field details"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  {text(draft, "label") || "Contact form field"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMode(null)}
                aria-label="Close"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            {mode === "view" ? (
              <div className="space-y-3 overflow-y-auto p-5">
                {Object.entries(draft).map(([k, v]) => (
                  <p key={k} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <b>{k}:</b> {String(v)}
                  </p>
                ))}
              </div>
            ) : (
              <form
                onSubmit={saveField}
                className="space-y-4 overflow-y-auto p-5"
              >
                {input("Field name / key", "name", text(draft, "name"), (v) =>
                  setDraft((d) => ({ ...d, name: v })),
                )}
                {input(
                  "Label shown to visitors",
                  "label",
                  text(draft, "label"),
                  (v) => setDraft((d) => ({ ...d, label: v })),
                )}
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold">Input type</span>
                  <select
                    value={text(draft, "type") || "text"}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, type: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    {["text", "email", "tel", "url", "number", "textarea"].map(
                      (t) => (
                        <option key={t}>{t}</option>
                      ),
                    )}
                  </select>
                </label>
                {input(
                  "Placeholder hint",
                  "placeholder",
                  text(draft, "placeholder"),
                  (v) => setDraft((d) => ({ ...d, placeholder: v })),
                )}
                <div className="flex flex-wrap gap-5">
                  {(
                    [
                      ["required", "Required field"],
                      ["showOnWebsite", "Show this field on the website"],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={draft[k] === true}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, [k]: e.target.checked }))
                        }
                        className="accent-blue-700"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {text(draft, "type") === "textarea" && (
                  <label className="block space-y-1">
                    <span className="text-sm font-semibold">
                      Text area rows
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={typeof draft.rows === "number" ? draft.rows : 4}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          rows: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded border px-3 py-2"
                    />
                  </label>
                )}
                {error && (
                  <p
                    role="alert"
                    className="rounded bg-rose-50 p-3 text-sm text-rose-800"
                  >
                    {error}
                  </p>
                )}
                <div className="flex justify-end gap-2 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => setMode(null)}
                    className="rounded-lg border px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white">
                    {mode === "create" ? "Add field" : "Save field"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
