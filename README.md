# Madhu Bhattarai — Data Analyst Portfolio

A responsive React, TypeScript and Vite portfolio deployed to GitHub Pages. Website content is stored in JSON files in `client/public/data/` and edited using the local visual CMS—no Netlify CMS, paid CMS, database or browser-side GitHub token.

## Run the local CMS on Windows

Requirements: Node.js 20+, pnpm and Git for Windows. GitHub Desktop is recommended for signing in and reviewing repository status.

```powershell
pnpm install
pnpm cms
```

Keep the terminal running and open `http://127.0.0.1:3000/__cms`. The local site preview is `http://127.0.0.1:3000/`.

The workflow in the editor is **Edit → Save → Preview → Review changes → Publish to GitHub**. About experience, education and certifications, Blog posts and Portfolio projects have searchable management tables with Create, View, Edit and confirmed Delete actions. Blog and Portfolio descriptions use a rich-text editor with headings, emphasis, color, lists, links and copyable code blocks; existing Markdown blog content remains supported. Certification PDFs and Blog/Portfolio PDFs are optional. The dedicated **CV manager** opens a file picker to upload or replace your resume. Image fields include crop, recommended output size and WebP compression. The final publish dialog shows the target branch and file/text changes; the CMS runs checks and a build, commits only approved content/media paths, and pushes with the computer's existing Git credentials after you confirm.

The repository's GitHub Actions workflow deploys successful pushes to `main` or `master` to GitHub Pages. See [LOCAL_CMS_GUIDE.md](LOCAL_CMS_GUIDE.md) for detailed steps, prerequisites and troubleshooting.

## Main folders

- `client/src/` — public site pages, components and development-only CMS editor
- `client/public/data/` — editable website content and settings
- `client/public/images/` — existing site images
- `client/public/uploads/` — CV PDFs and image uploads added through the CMS
- `.github/workflows/deploy.yml` — build and deploy to GitHub Pages
- `local-cms-plugin.ts` — loopback-only development API for approved file operations and publishing

## Commands

- `pnpm cms` — run the local content editor
- `pnpm dev` — run the local website
- `pnpm check` — TypeScript check
- `pnpm build` — build for the GitHub Pages project URL
- `VITE_CUSTOM_DOMAIN=true pnpm build` — build for the custom domain

The CMS and its local API run only in Vite development mode. The public site remains a static portfolio, and changes are not live until you explicitly review and publish them.
