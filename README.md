# MadhuPortfolio

MadhuPortfolio is Madhu Bhattarai’s public data-analyst portfolio. It is a static React website hosted on GitHub Pages. A local visual CMS lets you edit site content on your Windows computer, preview your changes, and publish them to GitHub when you choose.

- **Live website:** [https://madhudata.com](https://madhudata.com)
- **GitHub repository:** [bhattaraimadhu56/MadhuPortfolio](https://github.com/bhattaraimadhu56/MadhuPortfolio)
- **Detailed CMS guide:** [LOCAL_CMS_GUIDE.md](LOCAL_CMS_GUIDE.md)

## What runs locally and what is online

The public website is a frontend built with React, TypeScript and Vite. Its page text, lists, contact details and settings are stored in seven JSON files under `client/public/data/`. Images and documents are stored under `client/public/uploads/` after you add them through the CMS.

The local CMS and its small Node/Vite API run only while Vite is in development mode on your computer. They save approved JSON files and media to the project folder. There is no production database, paid CMS service, or server-side application on GitHub Pages.

The contact form sends submissions to the endpoint configured for the form provider. The CMS can edit contact-page copy and form fields, but changing the public contact email does not change the provider’s recipient or delivery settings.

| Part | What it does | Where it runs |
| --- | --- | --- |
| Portfolio frontend | Displays Home, About, Portfolio, Blog, blog posts and Contact pages | Browser; built into static files in `dist/` |
| Local CMS | Edits and saves JSON content, manages uploads, and prepares reviewed Git publishing | Your computer during local development |
| Local API | Reads/writes the approved content files, accepts supported uploads, and runs the reviewed publish operation | Your computer at `127.0.0.1` only |
| GitHub Actions | Installs dependencies, checks and builds the site, then deploys the build artifact | GitHub after a push to `main` or `master` |
| GitHub Pages | Hosts the generated public website | Online |

## Use the public website

Visitors can use the site navigation to:

1. Read the Home page and its portfolio introduction.
2. Open About to read the profile, experience, education and certifications.
3. Browse portfolio projects and open any project links.
4. Browse Blog and open individual articles.
5. Open Contact to view the listed contact methods and submit the form.
6. Use the theme control in the site header when it is enabled.

## Set up the project on Windows

### Requirements

Install these tools once:

- Windows 10 or 11.
- Node.js 20.19 or newer, or 22.12 or newer. The project uses Vite 7. A newer supported Node release such as Node 26 also meets the minimum.
- pnpm 10.15.1. This exact version is pinned in `package.json` and used by the deployment workflow.
- Git for Windows.
- GitHub Desktop, recommended for cloning the repository and signing in for Git operations.

### Install pnpm

Open PowerShell and install the pinned pnpm version directly:

```powershell
npm install --global pnpm@10.15.1
```

Corepack is optional. If `pnpm` is not recognized after installation, close PowerShell, open a new window, and check the installation again.

Verify the tools:

```powershell
node --version
npm --version
pnpm --version
git --version
```

Confirm that `pnpm --version` reports `10.15.1`.

### Clone the repository

1. Open GitHub Desktop and sign in to the GitHub account that can push to this repository.
2. Select **File → Clone repository**.
3. Choose `bhattaraimadhu56/MadhuPortfolio`, select a local folder, and clone it.
4. In GitHub Desktop, choose **Repository → Show in Explorer**. In File Explorer, open the repository folder, select the address bar, type `powershell`, then press **Enter**.
5. In GitHub Desktop, open **File → Options → Git** and set your commit name and email if they are not already configured.

Run project commands from the **repository root**. This is the folder containing `package.json`, `pnpm-lock.yaml`, `vite.config.ts` and `local-cms-plugin.ts`. Do not run them from `client/`.

A downloaded ZIP is a source copy without the hidden `.git` folder. The CMS can run from a ZIP for local editing and preview, but its Publish button needs a real Git clone with the GitHub `origin` remote. If you copy ZIP contents into a clone, back up your work and keep the clone’s existing `.git` folder.

### Install project dependencies

In PowerShell at the repository root, run:

```powershell
pnpm install
```

This downloads the dependencies recorded by the lockfile. Run it after a fresh clone, or when the project dependencies change.

## Start and use the local CMS

### Start the editor

From the repository root, run:

```powershell
pnpm cms
```

Keep PowerShell open while the site is running. The CMS should open automatically. If it does not, open:

- **CMS editor:** `http://127.0.0.1:3000/__cms`
- **Public local preview:** `http://127.0.0.1:3000/`

If port `3000` is already being used, Vite may choose another port. Use the address shown in PowerShell. To stop the server, return to that window and press **Ctrl+C**.

### Make a content change

1. Start the CMS with `pnpm cms`.
2. Choose the page or content type from the CMS navigation.
3. Edit the fields or use the table actions. Blog posts, portfolio projects, experience, education and certifications have management forms with create, view, edit and delete actions where supported.
4. For images, use the CMS crop controls and check the recommended dimensions. The CMS creates an optimized copy; it does not move or alter your original file.
5. For supported document fields, select the file from the Windows file picker.
6. Click **Save to project**. This writes changes to your local project only.
7. Click **Preview website** and inspect the relevant public page. Refresh the preview if needed.

Saving does **not** publish the change. The live site remains unchanged until you complete the review and publish process below.

### Edit public contact details

1. In the CMS, choose **Contact details**.
2. Edit the public email, phone, LinkedIn URL or GitHub URL.
3. Click **Save to project**.
4. Preview the Contact page and footer.

Use **Contact page & form** to change the Contact page text, form labels, placeholders and field layout. The form’s email delivery is handled by its configured form-provider endpoint. To change where submissions are delivered, check that provider’s recipient and routing settings as well as the project’s endpoint configuration.

### Manage blog posts and projects

1. Open **Blog and articles** or **Portfolio page** in the CMS.
2. Use the table’s **View** action to inspect an entry, or **Edit** to change it.
3. Choose **Create New Post** or **Create New Project** to add an entry.
4. Set the entry to **Draft** while preparing it. Draft entries are hidden from the public site.
5. Add text, categories, links, images and supported attachments.
6. Save the section, then preview the public page. Set the entry to **Published** when you want it shown publicly.

The article and project description editors support rich text. Existing Markdown blog articles continue to display. Changing a published blog slug changes its public URL.

### Add or replace the CV and other files

- Use **CV manager** to upload or replace the CV PDF. The file is copied into `client/public/uploads/`; the original file on your computer is not moved.
- Use an image field to choose, crop and save site images.
- Use attachment fields for supported certificate, project or post documents.
- Save the related CMS section and test the resulting link in the local preview.

Current API limits and accepted types:

| Upload | Accepted types | Maximum size |
| --- | --- | ---: |
| Image field | JPG, PNG, WebP or GIF | 8 MB at the direct API limit; the CMS image workflow may resize/compress before upload |
| CV manager | PDF | 12 MB |
| Attachment field | JPG, PNG, WebP, GIF, PDF or DOCX | 12 MB |

Uploaded media is part of the project. It becomes public only after it is included in a successful publish and deployment.

## Review and publish changes

Publishing sends the reviewed changes to GitHub. A successful push to `main` or `master` starts the GitHub Pages deployment and may update the live website.

1. Save your CMS sections and preview the local website.
2. Select **Review & publish** in the CMS.
3. Read the branch, file list and text diff. Confirm that the changes are the ones you intend to publish.
4. Enter or keep the commit summary, then tick the review confirmation.
5. Select **Publish reviewed changes** only when you are ready to make those changes public.
6. The CMS runs `pnpm check` and `pnpm build`. If both pass, it commits the reviewed files and pushes them to the GitHub `origin` remote.
7. Open the repository’s **Actions** tab and wait for **Deploy to GitHub Pages** to finish successfully.
8. Open [madhudata.com](https://madhudata.com) and check the published pages.

The Publish button expects a GitHub `origin` remote, a configured Git author name and email, the `main` or `master` branch, no already-staged changes, and at least one eligible change. The CMS shows a readiness message when a requirement is missing.

If the GitHub push succeeds but the site does not update, check the Actions run. GitHub Pages deploys only after its build and deployment jobs succeed.

## Run checks and build locally

Run these commands from the repository root:

| Command | Purpose |
| --- | --- |
| `pnpm cms` | Start the local CMS and development website |
| `pnpm dev` | Start the local website without opening the CMS automatically |
| `pnpm check` | Run TypeScript checks for the app and Vite/Node configuration |
| `pnpm build` | Build static files for the GitHub Pages repository path into `dist/` |
| `pnpm preview` | Preview the last production build locally; run `pnpm build` first |

To build locally for the custom domain from PowerShell:

```powershell
$env:VITE_CUSTOM_DOMAIN = "true"
pnpm build
Remove-Item Env:VITE_CUSTOM_DOMAIN
```

The GitHub Actions workflow already sets the custom-domain build option for `madhudata.com`.

## How deployment works

The deployment workflow is `.github/workflows/deploy.yml`. It runs after a push to `main` or `master`. You can also start it manually from the repository’s Actions tab.

The workflow checks out the repository, installs Node and pnpm 10.15.1, installs the locked dependencies, runs `pnpm check`, builds the site for the custom domain, and deploys the `dist/` artifact to GitHub Pages.

For the first deployment, open **Repository → Settings → Pages** and confirm that the build and deployment source is **GitHub Actions**.

## Project structure

| Path | Purpose |
| --- | --- |
| `client/src/pages/` | Public page components and the development-only local CMS page |
| `client/src/components/` | Shared site and interface components |
| `client/public/data/` | JSON-backed site content and global settings |
| `client/public/images/` | Existing site images |
| `client/public/uploads/` | CV and media uploaded through the CMS |
| `local-cms-plugin.ts` | Development-only API and reviewed publishing workflow |
| `vite.config.ts` | Vite root, local server, CMS plugin and build configuration |
| `.github/workflows/deploy.yml` | GitHub Pages build and deploy workflow |
| `package.json` | Project scripts, dependencies and pnpm version pin |
| `LOCAL_CMS_GUIDE.md` | Detailed CMS operations and troubleshooting |

The seven JSON files are:

| File | Main content |
| --- | --- |
| `global_settings.json` | Branding, metadata and public contact details |
| `home_content.json` | Home page sections, skills and other home-page content |
| `about_content.json` | About page story, experience, education and certifications |
| `portfolio_content.json` | Portfolio projects and page labels |
| `blog_content.json` | Blog entries and page labels |
| `contact_content.json` | Contact page copy, form configuration and field layout |
| `footer_content.json` | Footer content and links |

The CMS edits known content structures. It is not a drag-and-drop page-layout builder. React code changes are still needed for new site behavior or a visual redesign.

## Security and credentials

The local CMS is only available in Vite’s development server. The server binds to `127.0.0.1`; its write and upload API checks for local requests. The CMS page and API are omitted from the production build.

The CMS does not store a GitHub password or token in the site code. Publishing uses Git configured for your local clone, such as the credential manager used by GitHub Desktop. The server only stages paths on its allowlist. It excludes private `.env` files, dependencies, build output and unrelated staged files.

No hardcoded password assignment was found in the current project files during the documentation review. The old admin-password login was removed from the current application. This statement describes the current working tree; it does not rewrite earlier Git history.

Vite exposes variables prefixed with `VITE_` to browser code. Do not place private passwords or secret tokens in `VITE_` variables. Any browser-side API key must be restricted according to its provider’s guidance.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| `pnpm` is not recognized | Install pnpm 10.15.1, reopen PowerShell, and check `pnpm --version`. |
| CMS does not open | Keep `pnpm cms` running and use the address printed in PowerShell. The usual CMS URL is `http://127.0.0.1:3000/__cms`. |
| The preview does not show an edit | Click **Save to project**, refresh the preview, and check that you edited the intended CMS section. |
| An image or CV link is missing | Confirm the upload finished, save the related CMS section, and check that the stored path begins with `/uploads/`. |
| Publish is disabled | Read the CMS readiness message. Check the branch, GitHub remote, Git identity, staged files and saved changes. |
| Push fails | Check GitHub Desktop sign-in, repository write permission, network access and the remote URL. The CMS reports if a commit was created locally but not pushed. |
| Deployment fails | Open **Actions**, inspect the failed job, fix the reported build or Pages issue, then run the workflow again. |
| Contact form does not deliver email | Check the configured form-provider endpoint and the recipient/routing settings in that provider. The public contact email is separate from form delivery. |

For detailed field-by-field CMS instructions, see [LOCAL_CMS_GUIDE.md](LOCAL_CMS_GUIDE.md).
