# Stefan Teufel – personal website

A simple static site, built automatically by GitHub Pages (Jekyll). No installation needed.

## How to update

Edit the files directly on github.com (click the file, then the pencil icon, then "Commit changes").
The site rebuilds within about a minute.

| What | File |
|---|---|
| Intro sentence, research text, editorial roles, all labels (English) | `_data/en.yml` |
| The same in German | `_data/de.yml` |
| Email, phone, office, links | `_config.yml` |
| News (newest at the top; the home page shows the newest four (`news_count` in `_config.yml`), older ones move to "Past news" automatically; images in `assets/img/news/`) | `_data/news.yml` |
| All papers (one list for both languages; titles are not translated). The home page shows the last `recent_years` years (set in `_config.yml`, currently 5); the "All publications" page (`/publications/`) shows everything | `_data/all_publications.yml` |
| Courses (`title_de`, `text_de` = German) | `_data/teaching.yml` |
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

## Publishing

In the repository: Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
For your own domain, enter it under Settings → Pages → Custom domain.
