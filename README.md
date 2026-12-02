# Stefan Teufel – personal website

A simple static site, built automatically by GitHub Pages (Jekyll). No installation needed.

## How to update

Edit the files directly on github.com (click the file, then the pencil icon, then "Commit changes").
The site rebuilds within about a minute.

| What | File |
|---|---|
| Name, position, intro sentence, contact | `_config.yml` |
| New paper or published version of a preprint | `_data/publications.yml` |
| Courses | `_data/teaching.yml` |
| Research interests, projects, editorial roles | `_data/research.yml` |
| Books | `_data/books.yml` |
| Portrait | replace `assets/portrait.jpg` |
| Colours and layout | `assets/style.css` |

### Adding a paper

Copy an existing block at the top of `_data/publications.yml` and change it:

```yaml
- year: 2026
  authors: "A. Author, S. Teufel"
  title: "Title of the paper"
  journal: ""          # empty for a preprint, e.g. "Commun. Math. Phys. 407" once published
  arxiv: "2612.01234"
  link: ""             # journal URL, optional
```

Indentation matters: keep two spaces before `authors`, `title` and the others.

## Publishing

In the repository: Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
For your own domain, enter it under Settings → Pages → Custom domain.
