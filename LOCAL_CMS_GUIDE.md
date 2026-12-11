# Madhu Portfolio Local CMS — user guide

## What this CMS does

The editor runs on your computer and edits the website project you cloned. It does not use a paid CMS, Netlify, a database or a GitHub token in the browser. Your edits remain local until you explicitly review and publish them.

The publish workflow is: **Edit → Save → Preview → Review changes → Publish to GitHub → GitHub Actions deploys the website.**

## One-time setup on Windows

1. Install Node.js (20 or newer), pnpm, Git for Windows and GitHub Desktop.
2. Clone `bhattaraimadhu56/MadhuPortfolio` in GitHub Desktop, or open your existing local clone. The downloadable ZIP is a source archive and deliberately does not contain the hidden `.git` folder. If you are installing this updated ZIP into your clone, back up any work first, copy/extract its project files into that clone, and keep the clone's `.git` folder in place. The CMS Publish button needs that Git metadata and the clone's `origin` remote.
3. In GitHub Desktop, sign in to the GitHub account that can push to this repository. Set your commit name and email in **File → Options → Git** if they are not already configured.
4. Open PowerShell in the cloned `MadhuPortfolio` folder and install dependencies once:

   ```powershell
   pnpm install
   ```

5. Start the CMS:

   ```powershell
   pnpm cms
   ```

   Keep that PowerShell window open. The editor should open at `http://127.0.0.1:3000/__cms`. If it does not, paste that address into your browser. Preview the local website at `http://127.0.0.1:3000/`.

## Upload or replace your CV PDF

1. In the CMS left menu, select **CV manager**. The dashboard also has an **Upload / replace CV** shortcut.
2. Click **Choose PDF**. This opens the normal Windows file picker: browse to wherever your CV is saved (for example **Downloads**, **Documents**, Desktop or OneDrive), select the `.pdf`, then choose **Open**.
3. The CMS copies the PDF into this project’s `client/public/uploads/` folder. It accepts PDF files up to 12 MB and checks the file signature. Your original file is not moved or changed.
4. Check the selected path and click **Save to project**. The editor stores the new path in `global_settings.json` under `contact_info.resumeFileName`.
5. Click **Preview website** and test the CV download link on the About page. The CV is not public until you publish.

## Update an image or attach a document

Open the page/section and image field, then choose **Choose & crop** or **Replace / crop**. Select an image from your computer. Drag it to reposition, zoom if needed, and confirm the crop. The editor shows the recommended dimensions for that field, crops to the right aspect ratio, resizes and compresses it to WebP in your browser, then saves the optimized copy to `client/public/uploads/`. It does not modify the source photo.

The CMS uses square crops for profile/brand/icon fields and landscape crops for banner and card artwork. For certificate and supporting attachments, use the attachment picker instead: JPG, PNG, WebP, GIF, PDF and DOCX are accepted up to 12 MB. Files are checked and stored under unique names in `client/public/uploads/`. Review the result in the local website preview before publishing.

## Manage Blog posts and Portfolio projects

Open **Blog and articles** or **Portfolio page** from the left menu. Each section has a searchable, filterable table with a separate row for every post/project and **View**, **Edit**, and **Delete** actions. Use **Create New Post** or **Create New Project** to open the full form. View shows the saved record fields; Edit opens those values in the form. Delete asks for confirmation and removes the record from the local editing state; click **Save to project** to persist that deletion to JSON.

Blog forms include the title, unique URL slug, excerpt, date, author, reading time, category, tags, featured image, full article, author/read-time display switches, status, and an optional image, PDF or DOCX attachment. The article editor supports headings, bold, italic, underline, text colors, lists, links and code blocks. Existing Markdown articles continue to display; newly formatted text is safely sanitized before it appears on the public site. Code blocks have a public **Copy code** button. The slug controls the public `/blog/<slug>` address; changing a published slug changes that URL. Project forms include title, rich-text description, category, tags, project image, live and GitHub URLs, status, and an optional image, PDF or DOCX attachment. Image fields use the existing crop/resize/compress studio. Attachments are limited to 12 MB, shown in the CMS table and rendered as images or file links on the public page.

New records start as **Draft** and stay hidden from the public site until changed to **Published**. Existing records with no status continue to be treated as published. A published record only reaches the live website after you save the section and complete the reviewed GitHub publish workflow. The table's **View** button lets you check every stored field before editing or publishing.

## Edit text, lists and settings

Open **About page** for editable page headings, personal story and dedicated searchable CRUD tables for work experience, education and certifications. Each table has **Create**, **View**, **Edit** and confirmed **Delete** actions. The story and descriptive fields use the same rich-text toolbar. Certificate images, PDFs or DOCX files are optional; choose a file in a certification form, then save the About section. A compact image/file preview appears in the CMS table. Certificate images display on the public About page, while PDFs and DOCX files have open links.

Open **Home page**, **Contact details**, **Contact page & form**, and **Footer** in the left menu for other site content. On Home-page lists such as skills, banners and achievements, each object row has **Edit** beside **Delete**. Click **Edit** to reveal that item’s editable fields, then **Done** to collapse them; simple text or number entries are editable directly. Use **Delete** only to remove an entry. The Blog and Portfolio sections keep their page headings/filter labels under the expandable **Page labels & display settings** group, separate from record CRUD. Expand groups to find fields. Add list entries with the visible controls. The small field path identifies the matching setting in the content JSON file.

### Change public phone, email, LinkedIn or GitHub

1. Start the local server with `pnpm cms`, then open **`http://127.0.0.1:3000/__cms`**. This is the CMS page. Keep the PowerShell window running.
2. In the sidebar, select **Contact details** (it is directly under Overview). Or, on Overview, click **Edit email, phone, LinkedIn & GitHub**. Both open the four plain fields for your public email, phone, LinkedIn URL and GitHub URL. You do **not** need to open any CRUD table to update these.
3. Enter your new value; for example, use a complete `https://` URL for LinkedIn or GitHub. Editing email or social URLs also updates the matching footer link.
4. Click **Save to project** at the top. That saves `global_settings.json` to this local project only. Click **Preview website** and check `/contact` and the footer.

Use **Contact page & form** only for Contact-page copy, card labels, form description/placeholders and form-field definitions. Its builder changes the form layout—not the mailbox that receives submissions. These definitions are stored in `client/public/data/contact_content.json`, separately from your public details in **Contact details**. Optional footer/navigation CRUD tables are folded under **Optional advanced lists** and are not needed for routine contact-detail changes.

The upload address `/__local_cms_api/upload-attachment` is an internal file-upload API, not a page to open in your browser. Open `/__cms` for the editor; the CMS invokes the upload API itself when a file is selected.

The editor manages the content and settings stored in the seven JSON files under `client/public/data/`. It does not provide arbitrary drag-and-drop page-layout editing; changing React components, behavior or the site’s visual design still requires a code change. Home hero and banner captions remain white in both themes and use a dark backing for contrast.

The theme toggle switches the public preview between the light and dark palettes. Page text, including the 404 page, uses theme-aware colors so it remains readable in either mode.

## Save, review and publish (one button in the CMS)

1. Edit a section and click **Save to project**. This only writes to your local project; it is not live yet.
2. Click **Preview website** and check the local site, including the CV download and images.
3. When you are happy, click **Review & publish**. The CMS displays the target branch, exact approved website/CMS source and configuration files, content JSON and media files, plus the text diff. Files outside the explicit publish allowlist remain unstaged.
4. Enter or keep the commit summary, read the review, and tick the confirmation box. Click **Publish reviewed changes** only when you are ready to make the changes public.
5. The CMS runs the TypeScript check and production build before committing. If both pass, it commits the reviewed allowlisted files and pushes them to `origin` using Git configured for your local clone. No GitHub ID, password or token needs to be added to the project or stored in the CMS; GitHub Desktop or your existing Git credential manager handles sign-in.
6. This repository’s GitHub Actions workflow runs on pushes to `main` or `master`, builds the site and deploys it to GitHub Pages. Wait a few minutes, then open `https://madhudata.com`. You can check the **Actions** tab in GitHub if a deployment fails.

Saving is deliberately separate from publishing. A click on **Save to project** cannot make a change public; the final publish button requires a review and confirmation.

## Publishing checks and safety

- The development server binds to `127.0.0.1`; the local editor and its write/publish API are not part of the production site.
- The CMS stages approved site/CMS source and project configuration, site content JSON, and files inside `client/public/uploads/`. Dependencies, build output, private `.env` files, staged changes and files outside the allowlist are excluded.
- It will not publish from a branch other than `main` or `master`, or when there are already staged files, missing Git identity, no GitHub `origin` remote, or no eligible changes. Review the exact file list before confirming.
- If GitHub rejects the push, the CMS reports that the commit was made locally but not uploaded; use GitHub Desktop to review and push that commit after resolving the sign-in, network or remote issue.
- A successful push starts a separate GitHub Actions build/deploy. If that workflow fails, the files are on GitHub but the live page will not update until the deployment issue is fixed.

## Troubleshooting

- **`pnpm` is not recognized:** install pnpm and reopen PowerShell. Then run `pnpm install` in the repository folder.
- **CMS does not open:** keep `pnpm cms` running and visit `http://127.0.0.1:3000/__cms`. If Vite reports a different port, use that port instead.
- **CV/image not visible in preview:** make sure you clicked **Save to project**, refresh the local preview, and confirm the stored path begins with `/uploads/`.
- **Publish is disabled:** read the GitHub publishing readiness card on **Overview**. It explains what needs attention (for example, sign in/configure Git identity, switch to `main`/`master`, unstage unrelated files, or save edits first).
- **Push or deployment fails:** check the message in the CMS, GitHub Desktop’s sign-in/repository state, and the repository’s GitHub Actions run.
