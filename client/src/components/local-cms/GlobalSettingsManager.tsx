import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

type Value =
  | string
  | number
  | boolean
  | null
  | Value[]
  | { [key: string]: Value };
type RecordValue = Record<string, Value>;

function object(value: Value | undefined): RecordValue {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as RecordValue)
    : {};
}
function list(value: Value | undefined): RecordValue[] {
  return Array.isArray(value)
    ? value.filter(
        (v): v is RecordValue =>
          !!v && typeof v === "object" && !Array.isArray(v),
      )
    : [];
}
function str(value: Value | undefined): string {
  return typeof value === "string" ? value : "";
}

function CrudTable({
  title,
  description,
  items,
  columns,
  empty,
  onSave,
}: {
  title: string;
  description: string;
  items: RecordValue[];
  columns: { key: string; label: string; type?: string }[];
  empty: RecordValue;
  onSave: (next: RecordValue[]) => void;
}) {
  const [mode, setMode] = useState<"create" | "edit" | "view" | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<RecordValue>({});
  const [error, setError] = useState("");
  const open = (kind: "create" | "edit" | "view", i?: number) => {
    setIndex(i ?? null);
    setDraft(kind === "create" ? { ...empty } : { ...items[i ?? 0] });
    setError("");
    setMode(kind);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const missing = columns.find(
      (c) => c.type !== "checkbox" && !str(draft[c.key]).trim(),
    );
    if (missing) {
      setError(`Enter ${missing.label.toLowerCase()}.`);
      return;
    }
    const next = [...items];
    if (mode === "edit" && index !== null) next[index] = draft;
    else next.push(draft);
    onSave(next);
    setMode(null);
  };
  const remove = (i: number) => {
    const name = str(items[i][columns[0]?.key]);
    if (
      window.confirm(
        `Delete “${name}” from this local setting? Save the section to persist.`,
      )
    )
      onSave(items.filter((_, j) => j !== i));
  };
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Reusable list · full CRUD
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => open("create")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white"
        >
          <Plus size={16} />
          Add {title.replace(/s$/i, "")}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-600">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3">
                  {c.label}
                </th>
              ))}
              <th className="w-44 px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, i) => (
              <tr
                key={`${str(item[columns[0]?.key])}-${i}`}
                className="hover:bg-slate-50"
              >
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-slate-700">
                    {c.type === "checkbox"
                      ? item[c.key] === true
                        ? "Enabled"
                        : "Disabled"
                      : str(item[c.key]) || "—"}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => open("view", i)}
                      className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-900"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => open("edit", i)}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="p-8 text-center text-slate-500"
                >
                  No items. Use Add to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {mode && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={save}
            className="w-full max-w-xl space-y-4 rounded-2xl bg-white p-5 shadow-2xl"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-blue-700">
                  {mode} item
                </p>
                <h3 className="text-xl font-bold">{title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setMode(null)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>
            {columns.map((c) =>
              c.type === "checkbox" ? (
                <label key={c.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft[c.key] === true}
                    disabled={mode === "view"}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, [c.key]: e.target.checked }))
                    }
                  />
                  {c.label}
                </label>
              ) : (
                <label key={c.key} className="block space-y-1">
                  <span className="text-sm font-semibold">{c.label}</span>
                  <input
                    required
                    value={str(draft[c.key])}
                    type={c.type || "text"}
                    readOnly={mode === "view"}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, [c.key]: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </label>
              ),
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
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>
              {mode !== "view" && (
                <button className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white">
                  Save item
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export default function GlobalSettingsManager({
  value,
  setValue,
}: {
  value: Value;
  setValue: (path: (string | number)[], value: Value) => void;
}) {
  const root = object(value),
    contact = object(root.contact_info),
    profile = object(root.profile),
    metadata = object(root.metadata),
    branding = object(root.branding),
    header = object(root.header);
  const notFound = object(root.notFoundPage);
  const interfaceLabels = object(header.interfaceLabels);
  const set = (path: (string | number)[], next: Value) => setValue(path, next);
  const textField = (
    label: string,
    path: (string | number)[],
    val: string,
    type = "text",
    help?: string,
  ) => (
    <label key={path.join(".")} className="block space-y-1.5">
      <span className="block text-sm font-semibold text-slate-800">
        {label}
      </span>
      <input
        type={type}
        value={val}
        onChange={(e) => set(path, e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
      {help && (
        <span className="block text-xs leading-5 text-slate-500">{help}</span>
      )}
    </label>
  );
  const socials = list(root.socialLinks),
    navigation = list(header.navigationLinks);
  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
          Start here · public Contact page details
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          Change your public contact details
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700">
          Change a value below, click <b>Save to project</b> at the top, then
          use <b>Preview website</b> to confirm it on <code>/contact</code>. You
          do not need to use a list editor for these four details.
        </p>
      </section>
      <section className="order-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Profile card
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Name, role and location
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {textField(
            "Full name",
            ["profile", "fullName"],
            str(profile.fullName),
          )}
          {textField(
            "Professional title",
            ["profile", "title"],
            str(profile.title),
          )}
          {textField(
            "Location",
            ["profile", "location"],
            str(profile.location),
          )}
          {textField(
            "Profile image path",
            ["profile", "profileImage"],
            str(profile.profileImage),
            "text",
            "Change the existing /images/... or /uploads/... path. Use the Home/About image controls to upload and crop a replacement photo.",
          )}
          {textField(
            "Header logo path",
            ["header", "appLogo"],
            str(header.appLogo),
            "text",
            "This image appears in the site header.",
          )}
          {textField(
            "Site icon path (favicon)",
            ["metadata", "faviconPath"],
            str(metadata.faviconPath),
          )}
          {textField(
            "Apple touch icon path",
            ["metadata", "appleTouchIconPath"],
            str(metadata.appleTouchIconPath),
          )}
        </div>
      </section>
      <section className="order-1 rounded-2xl border border-blue-200 bg-white p-5 shadow-md">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Edit these four fields
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">
          Public email, phone, LinkedIn and GitHub
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {textField(
            "Public email address",
            ["contact_info", "primaryEmail"],
            str(contact.primaryEmail),
            "email",
            "Shown on the public Contact page and footer.",
          )}
          {textField(
            "Phone number",
            ["contact_info", "phone"],
            str(contact.phone),
            "tel",
            "Visitors can click this to call you.",
          )}
          {textField(
            "LinkedIn profile URL",
            ["contact_info", "linkedinUrl"],
            str(contact.linkedinUrl),
            "url",
            "Use the complete https:// URL.",
          )}
          {textField(
            "GitHub profile URL",
            ["contact_info", "githubUrl"],
            str(contact.githubUrl),
            "url",
            "Use the complete https:// URL.",
          )}
        </div>
      </section>
      <details className="order-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <summary className="cursor-pointer text-lg font-bold text-slate-900">
          Optional advanced lists · footer social links and header navigation
        </summary>
        <p className="mt-2 text-sm text-slate-600">
          You do not need these tables to update your own email, phone, LinkedIn
          or GitHub details. Use them only to add or remove footer icons or menu
          entries.
        </p>
        <div className="mt-5 space-y-6">
          <CrudTable
            title="Social links"
            description="These icon links appear in the footer. Keep href and icon aligned with the platform."
            items={socials}
            empty={{ icon: "github", href: "https://", label: "GitHub" }}
            columns={[
              { key: "label", label: "Name" },
              { key: "icon", label: "Icon key" },
              { key: "href", label: "Link URL", type: "url" },
            ]}
            onSave={(next) => set(["socialLinks"], next)}
          />
          <CrudTable
            title="Navigation links"
            description="Add, edit or remove header links. Use site paths such as /about or external https URLs."
            items={navigation}
            empty={{ label: "New page", href: "/new-page" }}
            columns={[
              { key: "label", label: "Menu text" },
              { key: "href", label: "Destination (URL or path)" },
            ]}
            onSave={(next) => set(["header", "navigationLinks"], next)}
          />
        </div>
      </details>
      <details className="order-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <summary className="cursor-pointer text-lg font-bold text-slate-900">
          More site-wide settings · SEO, colours, header and 404 page
        </summary>
        <p className="mt-2 text-sm text-slate-600">
          These settings affect multiple pages. They remain editable below; the
          paths are shown as a map to each JSON setting.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {textField(
            "Site / browser title",
            ["metadata", "siteTitle"],
            str(metadata.siteTitle),
          )}
          {textField(
            "Site description",
            ["metadata", "siteDescription"],
            str(metadata.siteDescription),
          )}
          {textField(
            "Canonical site URL",
            ["metadata", "siteUrl"],
            str(metadata.siteUrl),
            "url",
          )}
          {textField("Header name", ["header", "appName"], str(header.appName))}
          {textField(
            "Primary brand colour",
            ["branding", "primaryColor"],
            str(branding.primaryColor),
            "color",
          )}
          {textField(
            "Accent colour",
            ["branding", "accentColor"],
            str(branding.accentColor),
            "color",
          )}
          {textField(
            "Secondary colour",
            ["branding", "secondaryColor"],
            str(branding.secondaryColor),
            "color",
          )}
          {textField(
            "Background colour",
            ["branding", "backgroundColor"],
            str(branding.backgroundColor),
            "color",
          )}
          {textField(
            "Text colour",
            ["branding", "textColor"],
            str(branding.textColor),
            "color",
          )}
          {textField(
            "Muted text colour",
            ["branding", "mutedTextColor"],
            str(branding.mutedTextColor),
            "color",
          )}
          {textField(
            "Border colour",
            ["branding", "borderColor"],
            str(branding.borderColor),
            "color",
          )}
          {textField(
            "Body font family",
            ["branding", "fontFamily"],
            str(branding.fontFamily),
          )}
          {textField(
            "Heading font family",
            ["branding", "headingFontFamily"],
            str(branding.headingFontFamily),
          )}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["Enable light/dark theme toggle", header.enableThemeToggle],
            ["Enable mobile menu", header.enableMobileMenu],
          ].map(([label, checked]) => (
            <label
              key={String(label)}
              className="flex items-center gap-3 rounded-lg border p-4 text-sm font-semibold"
            >
              <input
                type="checkbox"
                checked={checked !== false}
                onChange={(e) =>
                  set(
                    [
                      "header",
                      label === "Enable light/dark theme toggle"
                        ? "enableThemeToggle"
                        : "enableMobileMenu",
                    ],
                    e.target.checked,
                  )
                }
                className="h-4 w-4 accent-blue-700"
              />
              {String(label)}
            </label>
          ))}
        </div>
        <h3 className="mt-6 text-base font-bold text-slate-900">
          Accessible control labels
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["Switch to dark mode", "switchToDark"],
              ["Switch to light mode", "switchToLight"],
              ["Open navigation menu", "openMenu"],
              ["Close navigation menu", "closeMenu"],
            ] as const
          ).map(([label, key]) =>
            textField(
              label,
              ["header", "interfaceLabels", key],
              str(interfaceLabels[key]),
            ),
          )}
        </div>
        <h3 className="mt-6 text-base font-bold text-slate-900">
          Not-found page (404)
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {textField(
            "Status code",
            ["notFoundPage", "statusCode"],
            str(notFound.statusCode),
          )}
          {textField(
            "Page heading",
            ["notFoundPage", "title"],
            str(notFound.title),
          )}
          {textField(
            "Explanation shown to visitors",
            ["notFoundPage", "message"],
            str(notFound.message),
          )}
          {textField(
            "Home button text",
            ["notFoundPage", "homeButtonLabel"],
            str(notFound.homeButtonLabel),
          )}
        </div>
      </details>
    </div>
  );
}
