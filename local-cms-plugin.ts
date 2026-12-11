import { randomUUID } from "node:crypto";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { Plugin, ViteDevServer } from "vite";

const DOCUMENTS = {
  global: "global_settings.json",
  home: "home_content.json",
  about: "about_content.json",
  portfolio: "portfolio_content.json",
  blog: "blog_content.json",
  contact: "contact_content.json",
  footer: "footer_content.json",
} as const;

const MAX_JSON_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_PDF_BYTES = 12 * 1024 * 1024;
const MAX_ATTACHMENT_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
const CMS_DATA_PATHS = new Set(
  Object.values(DOCUMENTS).map((name) => `client/public/data/${name}`),
);
const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".css",
  ".html",
  ".json",
  ".md",
  ".svg",
]);
const MEDIA_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".pdf",
  ".docx",
]);
const PROJECT_PUBLISH_PATHS = new Set([
  ".env.example",
  ".gitignore",
  ".github/workflows/deploy.yml",
  "README.md",
  "LOCAL_CMS_GUIDE.md",
  "ADMIN_CMS_README.md",
  "CMS_ENHANCEMENTS_SUMMARY.md",
  "CMS_USER_GUIDE.md",
  "DEPLOYMENT_GUIDE.md",
  "ENVIRONMENT_VARIABLES_GUIDE.md",
  "IMPLEMENTATION_SUMMARY.md",
  "QUICK_START.md",
  "SECURE_PASSWORD_SETUP.md",
  "client/index.html",
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "vite.config.ts",
  "local-cms-plugin.ts",
]);
const execFileAsync = promisify(execFile);

function isCmsPublishPath(filePath: string): boolean {
  const normalized = filePath.replaceAll("\\", "/");
  const parts = normalized.split("/");
  if (
    normalized.startsWith("/") ||
    parts.some(
      (part) => part === ".." || part === "node_modules" || part === "dist",
    )
  )
    return false;
  return (
    CMS_DATA_PATHS.has(normalized) ||
    (normalized.startsWith("client/public/uploads/") &&
      MEDIA_EXTENSIONS.has(path.extname(normalized).toLowerCase())) ||
    (normalized.startsWith("client/src/") &&
      SOURCE_EXTENSIONS.has(path.extname(normalized).toLowerCase())) ||
    PROJECT_PUBLISH_PATHS.has(normalized)
  );
}

async function git(root: string, args: string[]) {
  const executable = process.platform === "win32" ? "git.exe" : "git";
  const result = await execFileAsync(executable, args, {
    cwd: root,
    windowsHide: true,
    maxBuffer: 8 * 1024 * 1024,
  });
  return String(result.stdout || "").trim();
}

async function runPnpmScript(root: string, script: "check" | "build") {
  const options = { cwd: root, windowsHide: true, maxBuffer: 8 * 1024 * 1024 };
  if (process.platform === "win32") {
    // Fixed script names, never user input; cmd.exe is required for Windows pnpm.cmd shims.
    await execFileAsync(
      process.env.ComSpec || "cmd.exe",
      ["/d", "/s", "/c", `pnpm run ${script}`],
      options,
    );
  } else {
    await execFileAsync("pnpm", ["run", script], options);
  }
}

async function cmsGitSnapshot(root: string) {
  const [porcelain, branch, staged, identityName, identityEmail, remoteUrl] =
    await Promise.all([
      git(root, ["status", "--porcelain=v1", "--untracked-files=all"]),
      git(root, ["branch", "--show-current"]),
      git(root, ["diff", "--cached", "--name-only"]),
      git(root, ["config", "user.name"]).catch(() => ""),
      git(root, ["config", "user.email"]).catch(() => ""),
      git(root, ["remote", "get-url", "origin"]).catch(() => ""),
    ]);
  const remote = /(?:^|@|\/)github\.com[:/]/i.test(remoteUrl);
  const entries = porcelain
    .split("\n")
    .filter(Boolean)
    .map((line) => ({
      raw: line,
      state: line.slice(0, 2),
      path: line.slice(3).replace(/^"|"$/g, ""),
    }));
  const managed = entries.filter((entry) => isCmsPublishPath(entry.path));
  const other = entries.filter((entry) => !isCmsPublishPath(entry.path));
  const stagedPaths = staged.split("\n").filter(Boolean);
  const contentHash = createHash("sha256");
  for (const entry of managed) {
    contentHash.update(`${entry.state} ${entry.path}\n`);
    try {
      contentHash.update(await readFile(path.join(root, entry.path)));
    } catch {
      contentHash.update("<deleted>");
    }
  }
  const reviewMaterial = `${branch}\n${managed.map((entry) => `${entry.state} ${entry.path}`).join("\n")}\n${stagedPaths.join("\n")}\n${contentHash.digest("hex")}`;
  return {
    branch,
    files: managed.map((entry) => ({
      path: entry.path,
      state: entry.state.trim() || "new",
    })),
    unrelatedCount: other.length,
    stagedPaths,
    hasRemote: remote,
    hasIdentity: Boolean(identityName && identityEmail),
    canPublish: Boolean(
      remote &&
      identityName &&
      identityEmail &&
      managed.length &&
      !stagedPaths.length &&
      (branch === "main" || branch === "master"),
    ),
    reason: !remote
      ? remoteUrl
        ? "The origin remote is not a GitHub repository. Configure the expected GitHub origin before publishing."
        : "No Git remote named origin is configured."
      : !identityName || !identityEmail
        ? "Git commit name/email are not configured. Set these in GitHub Desktop or Git config."
        : stagedPaths.length
          ? "There are already staged files. Unstage them in GitHub Desktop before publishing so the CMS cannot include unrelated work."
          : branch !== "main" && branch !== "master"
            ? `The current branch is ${branch || "(detached)"}. Only main/master automatically deploys this site.`
            : !managed.length
              ? "There are no approved content, media or project source changes to publish."
              : "Ready to review and publish.",
    hash: createHash("sha256").update(reviewMaterial).digest("hex"),
  };
}

function sendJson(res: any, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readRequest(req: any, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let length = 0;
    req.on("data", (chunk: Buffer) => {
      length += chunk.length;
      if (length > maxBytes) {
        reject(new Error("Request is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function localRequest(req: any): boolean {
  const host = String(req.headers.host || "").toLowerCase();
  const origin = req.headers.origin
    ? String(req.headers.origin).toLowerCase()
    : "";
  const isLocalHost =
    host.startsWith("localhost:") || host.startsWith("127.0.0.1:");
  const isLocalOrigin =
    !origin ||
    origin.startsWith("http://localhost:") ||
    origin.startsWith("http://127.0.0.1:");
  return isLocalHost && isLocalOrigin;
}

function localCmsApi(root: string): Plugin {
  const dataDir = path.join(root, "client", "public", "data");
  const uploadsDir = path.join(root, "client", "public", "uploads");
  const backupsDir = path.join(
    tmpdir(),
    "madhudata-local-cms-backups",
    path.basename(root),
  );

  return {
    name: "madhudata-local-cms-api",
    apply: "serve",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(
        "/__local_cms_api",
        (req: any, res: any, next: (error?: unknown) => void) => {
          if (!localRequest(req)) {
            sendJson(res, 403, {
              error:
                "The local editor API only accepts requests from this computer.",
            });
            return;
          }

          const requestUrl = new URL(req.url || "/", "http://localhost");
          const parts = requestUrl.pathname.split("/").filter(Boolean);

          void (async () => {
            if (
              req.method === "GET" &&
              parts.length === 2 &&
              parts[0] === "git" &&
              parts[1] === "status"
            ) {
              const snapshot = await cmsGitSnapshot(root);
              sendJson(res, 200, snapshot);
              return;
            }

            if (
              req.method === "GET" &&
              parts.length === 2 &&
              parts[0] === "git" &&
              parts[1] === "review"
            ) {
              const snapshot = await cmsGitSnapshot(root);
              const trackedPaths = snapshot.files
                .filter((file) => file.state !== "??" && file.state !== "new")
                .map((file) => file.path);
              let diff = "";
              if (trackedPaths.length) {
                diff = await git(root, [
                  "diff",
                  "--no-ext-diff",
                  "--unified=3",
                  "HEAD",
                  "--",
                  ...trackedPaths,
                ]);
              }
              const newPaths = snapshot.files
                .filter((file) => file.state === "??" || file.state === "new")
                .map((file) => file.path);
              for (const newPath of newPaths) {
                try {
                  const result = await execFileAsync(
                    process.platform === "win32" ? "git.exe" : "git",
                    [
                      "diff",
                      "--no-index",
                      "--no-ext-diff",
                      "--unified=3",
                      "--",
                      process.platform === "win32" ? "NUL" : "/dev/null",
                      newPath,
                    ],
                    {
                      cwd: root,
                      windowsHide: true,
                      maxBuffer: 8 * 1024 * 1024,
                    },
                  );
                  diff += result.stdout;
                } catch (error) {
                  const output = error as { stdout?: string };
                  diff += String(output.stdout || "");
                }
              }
              const truncated = diff.length > 1_000_000;
              sendJson(res, 200, {
                ...snapshot,
                diff: truncated
                  ? `${diff.slice(0, 1_000_000)}\n\n[Review preview truncated at 1 MB. Check the listed files carefully before publishing.]`
                  : diff,
              });
              return;
            }

            if (
              req.method === "POST" &&
              parts.length === 2 &&
              parts[0] === "git" &&
              parts[1] === "publish"
            ) {
              const raw = await readRequest(req, 16 * 1024);
              let payload: {
                reviewHash?: unknown;
                reviewed?: unknown;
                message?: unknown;
              };
              try {
                payload = JSON.parse(raw.toString("utf8"));
              } catch {
                sendJson(res, 400, {
                  error: "The publish confirmation could not be read.",
                });
                return;
              }
              if (
                payload.reviewed !== true ||
                typeof payload.reviewHash !== "string"
              ) {
                sendJson(res, 400, {
                  error:
                    "Review the changes in the CMS and confirm before publishing.",
                });
                return;
              }
              const message =
                typeof payload.message === "string"
                  ? payload.message.trim()
                  : "Update website content from local CMS";
              if (
                message.length < 4 ||
                message.length > 120 ||
                /[\r\n]/.test(message)
              ) {
                sendJson(res, 400, {
                  error:
                    "Use a one-line commit summary between 4 and 120 characters.",
                });
                return;
              }
              const snapshot = await cmsGitSnapshot(root);
              if (snapshot.hash !== payload.reviewHash) {
                sendJson(res, 409, {
                  error:
                    "The project changed after you reviewed it. Refresh the review before publishing.",
                });
                return;
              }
              if (!snapshot.canPublish) {
                sendJson(res, 409, { error: snapshot.reason });
                return;
              }

              try {
                await runPnpmScript(root, "check");
                await runPnpmScript(root, "build");
                const freshSnapshot = await cmsGitSnapshot(root);
                if (
                  freshSnapshot.hash !== payload.reviewHash ||
                  !freshSnapshot.canPublish
                ) {
                  sendJson(res, 409, {
                    error:
                      "The project changed while checks were running. Nothing was pushed; reopen the review and confirm the latest changes.",
                  });
                  return;
                }
                const paths = freshSnapshot.files.map((file) => file.path);
                await git(root, ["add", "--", ...paths]);
                await git(root, ["commit", "-m", message]);
                const commit = await git(root, [
                  "rev-parse",
                  "--short",
                  "HEAD",
                ]);
                try {
                  await git(root, ["push", "origin", snapshot.branch]);
                } catch (error) {
                  const reason =
                    error instanceof Error
                      ? error.message.split("\n")[0]
                      : "Push failed.";
                  sendJson(res, 502, {
                    error: `Build and local commit ${commit} succeeded, but GitHub did not accept the push. Check your GitHub Desktop sign-in/network, then push this commit. Details: ${reason}`,
                    commit,
                    pushed: false,
                  });
                  return;
                }
                sendJson(res, 200, {
                  published: true,
                  commit,
                  branch: snapshot.branch,
                  website: "https://madhudata.com",
                  deployment:
                    "GitHub Actions has started the Pages build and deployment. It may take a few minutes to appear online.",
                });
              } catch (error) {
                const details =
                  error instanceof Error
                    ? error.message.split("\n").slice(0, 5).join(" ")
                    : "The pre-publish check or commit failed.";
                sendJson(res, 500, {
                  error: `Nothing was pushed. Check or commit failed: ${details}`,
                });
              }
              return;
            }

            if (
              req.method === "GET" &&
              parts.length === 1 &&
              parts[0] === "files"
            ) {
              const files: Record<string, unknown> = {};
              for (const [id, fileName] of Object.entries(DOCUMENTS)) {
                files[id] = JSON.parse(
                  await readFile(path.join(dataDir, fileName), "utf8"),
                );
              }
              sendJson(res, 200, { files });
              return;
            }

            if (
              req.method === "PUT" &&
              parts.length === 2 &&
              parts[0] === "files"
            ) {
              const id = parts[1] as keyof typeof DOCUMENTS;
              const fileName = DOCUMENTS[id];
              if (!fileName) {
                sendJson(res, 404, {
                  error:
                    "Unknown content file. The local editor only writes the approved site JSON files.",
                });
                return;
              }
              const raw = await readRequest(req, MAX_JSON_BYTES);
              let parsed: unknown;
              try {
                parsed = JSON.parse(raw.toString("utf8"));
              } catch {
                sendJson(res, 400, {
                  error: "This content is not valid JSON, so it was not saved.",
                });
                return;
              }
              if (
                !parsed ||
                Array.isArray(parsed) ||
                typeof parsed !== "object"
              ) {
                sendJson(res, 400, {
                  error:
                    "A content file must contain a JSON object at its top level.",
                });
                return;
              }

              const target = path.join(dataDir, fileName);
              const prior = await readFile(target);
              await mkdir(backupsDir, { recursive: true });
              const stamp = new Date().toISOString().replace(/[:.]/g, "-");
              await writeFile(
                path.join(backupsDir, `${fileName}.${stamp}.bak`),
                prior,
              );
              const tempPath = `${target}.${randomUUID()}.tmp`;
              await writeFile(
                tempPath,
                `${JSON.stringify(parsed, null, 2)}\n`,
                "utf8",
              );
              await rename(tempPath, target);
              sendJson(res, 200, {
                saved: fileName,
                backupDirectory: backupsDir,
              });
              return;
            }

            if (
              req.method === "POST" &&
              parts.length === 1 &&
              parts[0] === "upload-pdf"
            ) {
              const contentType = String(req.headers["content-type"] || "");
              if (
                !contentType.toLowerCase().startsWith("multipart/form-data;")
              ) {
                sendJson(res, 415, { error: "Please choose a PDF file." });
                return;
              }
              const raw = await readRequest(req, MAX_PDF_BYTES + 128 * 1024);
              const boundaryMatch = contentType.match(
                /boundary=(?:"([^"]+)"|([^;]+))/i,
              );
              const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
              if (!boundary) {
                sendJson(res, 400, {
                  error: "The PDF upload could not be read.",
                });
                return;
              }
              const bodyText = raw.toString("latin1");
              const part = bodyText
                .split(`--${boundary}`)
                .find((segment) => segment.includes('name="pdf"'));
              if (!part) {
                sendJson(res, 400, { error: "Choose a PDF before uploading." });
                return;
              }
              const headerEnd = part.indexOf("\r\n\r\n");
              const dataEnd = part.lastIndexOf("\r\n");
              if (headerEnd < 0 || dataEnd <= headerEnd) {
                sendJson(res, 400, { error: "The PDF upload is incomplete." });
                return;
              }
              const pdfBytes = Buffer.from(
                part.slice(headerEnd + 4, dataEnd),
                "latin1",
              );
              if (!pdfBytes.length || pdfBytes.length > MAX_PDF_BYTES) {
                sendJson(res, 413, {
                  error: "CV PDFs must be 12 MB or smaller.",
                });
                return;
              }
              if (pdfBytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
                sendJson(res, 415, {
                  error: "This file does not contain a valid PDF signature.",
                });
                return;
              }
              await mkdir(uploadsDir, { recursive: true });
              const name = `cv-${randomUUID()}.pdf`;
              await writeFile(path.join(uploadsDir, name), pdfBytes, {
                flag: "wx",
              });
              sendJson(res, 201, { path: `/uploads/${name}` });
              return;
            }

            if (
              req.method === "POST" &&
              parts.length === 1 &&
              parts[0] === "upload-attachment"
            ) {
              const contentType = String(req.headers["content-type"] || "");
              if (
                !contentType.toLowerCase().startsWith("multipart/form-data;")
              ) {
                sendJson(res, 415, {
                  error: "Choose an image, PDF or DOCX file.",
                });
                return;
              }
              const raw = await readRequest(
                req,
                MAX_ATTACHMENT_BYTES + 128 * 1024,
              );
              const boundaryMatch = contentType.match(
                /boundary=(?:"([^"]+)"|([^;]+))/i,
              );
              const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
              if (!boundary) {
                sendJson(res, 400, {
                  error: "The attachment upload could not be read.",
                });
                return;
              }
              const bodyText = raw.toString("latin1");
              const part = bodyText
                .split(`--${boundary}`)
                .find((segment) => segment.includes('name="file"'));
              if (!part) {
                sendJson(res, 400, {
                  error: "Choose a file before uploading.",
                });
                return;
              }
              const headerEnd = part.indexOf("\r\n\r\n");
              const dataEnd = part.lastIndexOf("\r\n");
              if (headerEnd < 0 || dataEnd <= headerEnd) {
                sendJson(res, 400, {
                  error: "The attachment upload is incomplete.",
                });
                return;
              }
              const headers = part.slice(0, headerEnd);
              const disposition =
                headers.match(
                  /content-disposition:[^\r\n]*filename="([^"]*)"/i,
                )?.[1] || "";
              const extension = path.extname(disposition).toLowerCase();
              const mime =
                headers
                  .match(/content-type:\s*([^\r\n;]+)/i)?.[1]
                  ?.trim()
                  .toLowerCase() || "";
              const bytes = Buffer.from(
                part.slice(headerEnd + 4, dataEnd),
                "latin1",
              );
              if (!bytes.length || bytes.length > MAX_ATTACHMENT_BYTES) {
                sendJson(res, 413, {
                  error: "Attachments must be 12 MB or smaller.",
                });
                return;
              }
              const imageExt = Object.entries(IMAGE_TYPES).find(
                ([type]) => type === mime,
              )?.[1];
              let safeExt = "";
              if (
                imageExt &&
                ((imageExt === ".jpg" &&
                  bytes[0] === 0xff &&
                  bytes[1] === 0xd8 &&
                  bytes[2] === 0xff) ||
                  (imageExt === ".png" &&
                    bytes
                      .subarray(0, 8)
                      .equals(
                        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
                      )) ||
                  (imageExt === ".gif" &&
                    ["GIF87a", "GIF89a"].includes(
                      bytes.subarray(0, 6).toString("ascii"),
                    )) ||
                  (imageExt === ".webp" &&
                    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
                    bytes.subarray(8, 12).toString("ascii") === "WEBP"))
              )
                safeExt = imageExt;
              else if (
                extension === ".pdf" &&
                bytes.subarray(0, 5).toString("ascii") === "%PDF-"
              )
                safeExt = ".pdf";
              else if (
                extension === ".docx" &&
                mime ===
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document" &&
                bytes.subarray(0, 2).toString("ascii") === "PK"
              )
                safeExt = ".docx";
              if (!safeExt) {
                sendJson(res, 415, {
                  error:
                    "File type could not be verified. Choose a valid image, PDF or DOCX.",
                });
                return;
              }
              await mkdir(uploadsDir, { recursive: true });
              const name = `attachment-${randomUUID()}${safeExt}`;
              await writeFile(path.join(uploadsDir, name), bytes, {
                flag: "wx",
              });
              sendJson(res, 201, {
                path: `/uploads/${name}`,
                type: safeExt.slice(1),
              });
              return;
            }

            if (
              req.method === "POST" &&
              parts.length === 1 &&
              parts[0] === "upload"
            ) {
              const contentType = String(req.headers["content-type"] || "");
              if (
                !contentType.toLowerCase().startsWith("multipart/form-data;")
              ) {
                sendJson(res, 415, {
                  error: "Please choose a supported image file.",
                });
                return;
              }
              const raw = await readRequest(req, MAX_IMAGE_BYTES + 128 * 1024);
              const boundaryMatch = contentType.match(
                /boundary=(?:"([^"]+)"|([^;]+))/i,
              );
              const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
              if (!boundary) {
                sendJson(res, 400, {
                  error: "The image upload could not be read.",
                });
                return;
              }
              const bodyText = raw.toString("latin1");
              const part = bodyText
                .split(`--${boundary}`)
                .find((segment) => segment.includes('name="image"'));
              if (!part) {
                sendJson(res, 400, {
                  error: "Choose an image before uploading.",
                });
                return;
              }
              const headerEnd = part.indexOf("\r\n\r\n");
              const dataEnd = part.lastIndexOf("\r\n");
              if (headerEnd < 0 || dataEnd <= headerEnd) {
                sendJson(res, 400, {
                  error: "The image upload is incomplete.",
                });
                return;
              }
              const headers = part.slice(0, headerEnd);
              const mime =
                headers
                  .match(/content-type:\s*([^\r\n;]+)/i)?.[1]
                  ?.trim()
                  .toLowerCase() || "";
              const extension = IMAGE_TYPES[mime];
              if (!extension) {
                sendJson(res, 415, {
                  error: "Supported image types are JPG, PNG, WEBP and GIF.",
                });
                return;
              }
              const encoded = part.slice(headerEnd + 4, dataEnd);
              const imageBytes = Buffer.from(encoded, "latin1");
              if (!imageBytes.length || imageBytes.length > MAX_IMAGE_BYTES) {
                sendJson(res, 413, {
                  error: "Images must be smaller than 8 MB.",
                });
                return;
              }
              await mkdir(uploadsDir, { recursive: true });
              const name = `cms-${randomUUID()}${extension}`;
              await writeFile(path.join(uploadsDir, name), imageBytes, {
                flag: "wx",
              });
              sendJson(res, 201, { path: `/uploads/${name}` });
              return;
            }

            next();
          })().catch((error: unknown) => {
            if (res.headersSent) return;
            const message =
              error instanceof Error
                ? error.message
                : "Local editor request failed.";
            sendJson(res, message === "Request is too large." ? 413 : 500, {
              error: message,
            });
          });
        },
      );
    },
  };
}

export { localCmsApi };
