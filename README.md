# THE THINKING ROOM

A quiet, responsive philosophy library with a built-in reading experience.

## Reading experience
- Open supported books inside the site — no redirect to another reading website.
- A clean, full-screen reader with previous/next page controls.
- Automatic reading progress saved per book in the browser.
- A horizontal Continue Reading shelf, ordered by most recently opened.
- Last-opened time and percentage completed shown on each recent book.
- Reopen a book and continue from the saved page.
- Reading history and progress are stored locally with `localStorage`.

## Included full texts
The initial in-app collection includes public-domain text editions of:
- *Meditations* — Marcus Aurelius
- *The Republic* — Plato (Benjamin Jowett translation)
- *The Problems of Philosophy* — Bertrand Russell

The text files are fetched from public Project Gutenberg/GITenberg mirrors and rendered inside the site's own reader. An internet connection is required the first time a title is opened.

## Copyrighted titles
*Sophie's World* and *The Stranger* remain in the catalogue, but their full texts are not hosted. They will only be enabled for in-app reading when an authorised edition is available.

## Run locally
Open `index.html` in a modern browser. The site uses plain HTML, CSS and JavaScript.

## Deploy with Cloudflare Pages
- Repository: `trzww/philosophy-library`
- Branch: `main`
- Framework preset: **None**
- Build command: leave blank
- Build output directory: `/`

## Project files
- `index.html` — page structure and reader interface
- `styles.css` — responsive layout and reader styling
- `app.js` — catalogue, reader, progress, recent shelf, search and saved list

**THE THINKING ROOM** — Think deeper. Live deliberately.
