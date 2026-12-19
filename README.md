# Study Vault

Host unlimited single-file `.html` study materials across **Physics**, **Chemistry**, **Biology**, and **English** using **Next.js (static export)** + **GitHub** + **Cloudflare Pages**.

Every `.html` file you drop into a subject folder is automatically listed on the site, gets a clean WhatsApp-safe direct link, and opens **completely standalone** (zero overlays, zero iframes, zero wrappers).

---

## Folder Structure

```text
materials/
  physics/      ← Drop Physics .html files here
  chemistry/    ← Drop Chemistry .html files here
  biology/      ← Drop Biology .html files here
  english/      ← Drop English .html files here
```

> One sample `.html` file is included in each folder so you can preview the site right away. Delete or replace them anytime.

---

## How to Add a New Material (via GitHub)

1. Open your repository on GitHub.
2. Go to `materials/physics/`, `materials/chemistry/`, `materials/biology/`, or `materials/english/`.
3. Click **Add file → Upload files** (or **Create new file**).
4. Upload your single-file `.html` (e.g., `Wave Optics Part 2.html`).
5. Commit the change.
6. Cloudflare Pages automatically rebuilds and publishes in ~30 seconds.
7. Open the subject page — your file appears automatically with its formatted name and a **Copy link** button!

**Bonus:**
- Subfolders work too (e.g., `materials/physics/Chapter 1/Notes.html` shows a `Chapter 1` badge).
- Filenames with spaces, `&`, or parentheses are automatically turned into clean, WhatsApp-safe URLs like `/physics/wave-optics-part-2`.
- `<title>` and `<meta name="description">` inside your `.html` file are preserved natively for browser tabs and link previews.
- Deleting or renaming a file in GitHub removes the old entry on the next deploy automatically.
- Keep each single `.html` file under **25 MiB** (Cloudflare Pages' per-file limit).

---

## Deploy to Cloudflare Pages (Free & Unlimited Bandwidth)

1. Push this project to a new GitHub repository.
2. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and use these build settings:
   - **Framework preset:** `None` (or `Next.js (Static HTML Export)`)
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
4. Click **Save and Deploy**.

Every future push or file upload on GitHub redeploys automatically.

---

## Local Development

```bash
npm install
npm run dev
```

To test the exact static production output that Cloudflare Pages serves:

```bash
npm run build
npm start
```
