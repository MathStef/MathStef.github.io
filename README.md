# Stefan Teufel – personal website

A simple static site, built automatically by GitHub Pages (Jekyll). No installation needed.

## How to update

Edit the files directly on github.com (click the file, then the pencil icon, then "Commit changes").
The site rebuilds within about a minute.

| What | File |
|---|---|
| Intro sentence, research text, editorial roles, all labels (English) | `_data/en.yml` |
| The same in German | `_data/de.yml` |
| Phone, office | `_config.yml` |
| Email addresses (shown as images, see below) | `_tools/make_email_images.py` |
| News (newest at the top; the home page shows the newest four (`news_count` in `_config.yml`), older ones move to "Past news" automatically; images in `assets/img/news/`) | `_data/news.yml` |
| All papers (one list for both languages; titles are not translated). The home page shows the last `recent_years` years (set in `_config.yml`, currently 5); the "All publications" page (`/publications/`) shows everything | `_data/all_publications.yml` |
| Courses (`title_de`, `text_de` = German) | `_data/teaching.yml` |
| Text of the "Background animations" window (red bar) | `bg_about…` in `_data/en.yml` and `_data/de.yml` |
| Explanations of the background animations (shown when the page content is hidden with the eye button), `text_de` = German | `_data/animations.yml` |
| Projects and logos | `_data/research.yml` |
| Books | `_data/books.yml` |
| Portrait | replace `assets/portrait.jpg` |
| Colours and layout | `assets/style.css` |
| Page structure (shared by both languages) | `_layouts/home.html`, `_layouts/publications.html`, `_includes/` |

The English page is at `/`, the German page at `/de/`.

### Adding a paper

Copy an existing line at the top of `_data/all_publications.yml` and change it:

```yaml
- {year: 2026, type: preprint, authors: "A. Author, S. Teufel", title: "Title of the paper", venue: "", arxiv: "2612.01234"}
```

`type` is one of `article`, `preprint`, `chapter`, `book`. Once published, set `type: article`, fill in `venue`
(e.g. `"Commun. Math. Phys. 407, 12 (2027)"`) and add `doi: "10.…"`.
Further links after arXiv/DOI can be added with
`links: [{label: "Lean certificate (Google DeepMind)", url: "https://…"}]`.

### Paper pages

Every publication has its own page, `/publications/<name>/`, linked from its title. You only edit the list:
after each change to `_data/all_publications.yml` on `main`, the "Paper pages" workflow (Actions tab) fetches the abstract
and full author names from arXiv, writes the page to `_papers/<name>.md`, and adds its permanent address (`page: "…"`) to the entry.
This takes a minute or two; until then the new title is simply not a link. Do not change `page` afterwards, or links to it break.

- **Summary:** write it in `_papers/<name>.md` below the second `---` (Markdown). It appears under the abstract and is
  never overwritten. Use the headings `## In context` (nontechnical) and `## Assumptions and main results` (technical list).
  Do not edit the part above it.
- **Formulas in a summary:** write LaTeX between `$$` and `$$`, also within a line. A formula in a paragraph of its own is
  centred. For absolute values within a line write `\vert x \vert`, because Markdown reads `|` as a table. The workflow converts new or changed formulas; until then the page shows their LaTeX code for a minute or two.
- **Entries without an arXiv number** get a page without an abstract.
- **Changed abstract on arXiv:** run `npm ci --prefix _tools/papers` once, then
  `node _tools/papers/make_paper_pages.mjs --refresh` (about 20 minutes, because arXiv asks for pauses between requests).

### Changing an email address

To protect against spam, email addresses are shown as images (`assets/img/email-*.svg`), not as text or links.
`email-uni-*` is the university address (contact card on the home page), `email-site-*` is the teufels.eu address
(footer, legal notice, privacy notice). To change one:

1. Edit `ADDRESSES` at the top of `_tools/make_email_images.py`.
2. Run `pip install fonttools brotli` (once) and then `python3 _tools/make_email_images.py` in the repository root.
3. If the length of an address changed, copy the printed "aspect" number into `_includes/email.html`.
4. Commit and push the regenerated SVG files.

## Publishing

In the repository: Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
For your own domain, enter it under Settings → Pages → Custom domain.
