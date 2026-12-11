import { useState } from "react";
import { FileText, Image as ImageIcon, Upload, X } from "lucide-react";

const API = "/__local_cms_api";

export function attachmentKind(
  path: string,
): "image" | "pdf" | "docx" | "unknown" {
  const clean = path.split(/[?#]/)[0].toLowerCase();
  if (/\.(jpe?g|png|webp|gif)$/.test(clean)) return "image";
  if (clean.endsWith(".pdf")) return "pdf";
  if (clean.endsWith(".docx")) return "docx";
  return "unknown";
}

export function AttachmentPreview({
  path,
  compact = false,
}: {
  path: string;
  compact?: boolean;
}) {
  if (!path)
    return <span className="text-xs text-slate-400">No attachment</span>;
  const kind = attachmentKind(path);
  if (kind === "image")
    return (
      <a href={path} target="_blank" rel="noreferrer" title="Open image">
        <img
          src={path}
          alt="Uploaded attachment"
          className={
            compact
              ? "h-12 w-16 rounded border border-slate-200 object-cover"
              : "h-24 w-32 rounded-lg border border-slate-200 object-cover"
          }
        />
      </a>
    );
  const label = kind === "pdf" ? "PDF" : kind === "docx" ? "DOCX" : "FILE";
  return (
    <a
      href={path}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-md bg-slate-100 font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800 ${compact ? "px-2 py-1 text-[10px]" : "px-3 py-2 text-xs"}`}
    >
      <FileText size={compact ? 13 : 16} />
      {label} · open
    </a>
  );
}

export default function AttachmentUploadField({
  value,
  onChange,
  label = "Attachment",
}: {
  value: string;
  onChange: (path: string) => void;
  label?: string;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const upload = async (file?: File) => {
    if (!file) return;
    setError("");
    const ext = file.name.toLowerCase().split(".").pop();
    if (
      !["jpg", "jpeg", "png", "webp", "gif", "pdf", "docx"].includes(ext || "")
    ) {
      setError("Choose an image (JPG, PNG, WebP, GIF), PDF or DOCX file.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Attachments must be 12 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch(`${API}/upload-attachment`, {
        method: "POST",
        body: data,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not upload attachment.");
      onChange(result.path);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not upload attachment.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <AttachmentPreview path={value} />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-slate-400">
            <ImageIcon size={21} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">
            {value
              ? "Attachment selected"
              : `No ${label.toLowerCase()} selected`}
          </p>
          {value && (
            <p className="mt-1 break-all text-xs text-slate-500">{value}</p>
          )}
          <p className="mt-1 text-xs text-slate-600">
            Image, PDF or DOCX · up to 12 MB · saved in this local project.
          </p>
        </div>
        <label
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white ${busy ? "bg-slate-400" : "bg-blue-700 hover:bg-blue-800"}`}
        >
          <Upload size={15} />
          {busy ? "Uploading…" : value ? "Replace" : "Choose file"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.jpg,.jpeg,.png,.webp,.gif,.pdf,.docx"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.currentTarget.value = "";
            }}
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
          >
            <X size={14} />
            Remove
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800"
        >
          {error}
        </p>
      )}
    </div>
  );
}
