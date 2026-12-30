// Creates or updates one page per publication: _papers/<page>.md, shown at /publications/<page>/.
// Source is _data/all_publications.yml; abstracts and full author names come from arXiv.
// A new entry also gets its permanent address (page: "…") written into the list.
// Text below the second "---" of a page (the summary) is never touched. Its formulas, written as $$…$$, are
// converted to MathML and stored in the header (math:), from where the layout inserts them.
//
//   node make_paper_pages.mjs            new abstracts only
//   node make_paper_pages.mjs --refresh  fetch all abstracts again (slow: arXiv asks for 15 s between requests)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import katex from "katex";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const LIST = path.join(ROOT, "_data/all_publications.yml");
const OUT = path.join(ROOT, "_papers");
const CACHE = process.env.ARXIV_CACHE; // optional folder with saved arXiv pages
const REFRESH = process.argv.includes("--refresh");
const NOTE = "# Generated from _data/all_publications.yml – do not edit this block. A summary can be written below it.";

const fold = s => s.replace(/ß/g, "ss").replace(/[øØ]/g, "o").normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unesc = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, "&");

function slugify(title) {
  let s = fold(title).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (s.length > 100) s = s.slice(0, 101).replace(/-[^-]*$/, "");
  return s;
}

let last = 0;
async function fetchArxiv(id) {
  const cached = CACHE && path.join(CACHE, id.replace("/", "_") + ".html");
  let html;
  if (cached && fs.existsSync(cached)) html = fs.readFileSync(cached, "utf8");
  else {
    const wait = last + 15000 - Date.now();
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    last = Date.now();
    const res = await fetch(`https://arxiv.org/abs/${id}`);
    if (!res.ok) throw new Error(`arXiv answered ${res.status}`);
    html = await res.text();
  }
  const all = n => [...html.matchAll(new RegExp(`<meta name="citation_${n}" content="([^"]*)"`, "g"))].map(m => unesc(m[1]).trim());
  const abstract = all("abstract")[0]?.replace(/\s+/g, " ");
  if (!abstract) throw new Error("no abstract found");
  return { abstract, names: all("author"), date: all("date")[0]?.replace(/\//g, "-"), arxivTitle: all("title")[0] };
}

// ---- TeX in abstracts ----
// Some abstracts use the authors' own macros, or formulas without $ signs.
const MACROS = { epsi: "\\epsilon", veps: "\\varepsilon", Hi: "\\mathcal{H}", I: "\\mathrm{i}" };
const tidy = s => s.replace(/\\(epsi|veps|Hi|I)(?![A-Za-z])/g, (_, m) => MACROS[m])
  .replace("(v/c)\\sqrt{\\ln (v/c)^{-1}}", "$(v/c)\\sqrt{\\ln (v/c)^{-1}}$").replace("p_c <= \\infty", "p_c ≤ ∞");
const scripts = html => html.replace(/([A-Za-z)])([_^])(?:\{([^{}]*)\}|([A-Za-z0-9]+))/g, (_, b, o, x, y) => { const t = o === "_" ? "sub" : "sup"; return `${b}<${t}>${x ?? y}</${t}>`; });
const ACC = { '"': "\u0308", "'": "\u0301", "`": "\u0300", "^": "\u0302", "~": "\u0303" };
const text = s => s
  .replace(/\{?\\(["'`^~])\s*\{?([A-Za-z])\}?\}?/g, (_, a, c) => (c + ACC[a]).normalize("NFC"))
  .replace(/\\(?:emph|textit|textbf|textrm|text)\{([^}]*)\}/g, "$1").replace(/\{\\(?:em|it|bf)\s+([^}]*)\}/g, "$1")
  .replace(/\\cite\{([^}]*)\}/g, "[$1]").replace(/\\ /g, " ").replace(/\\([%&_#])/g, "$1").replace(/``|''/g, '"').replace(/---/g, "—").replace(/--/g, "–").replace(/~/g, " ").replace(/\\\\/g, " ");
const parts = s => s.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\\\(.+?\\\)|\\\[.+?\\\])/);
const isMath = p => /^(\$[^$]|\$\$|\\\(|\\\[)/.test(p) && p.length > 2;
const bare = p => p.replace(/^(\$\$|\$|\\\(|\\\[)|(\$\$|\$|\\\)|\\\])$/g, "");
// Browsers ignore most mathvariant values, so use the Unicode letters (ℤ, 𝒱, …) instead.
const HOLES = { "double-struck": { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }, script: { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }, fraktur: { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }, bold: {} };
const START = { "double-struck": 0x1d538, script: 0x1d49c, fraktur: 0x1d504, bold: 0x1d400 };
const letters = html => html.replace(/<(mi|mn|mtext) mathvariant="(double-struck|script|fraktur|bold)">([^<]+)</g, (_, tag, v, s) =>
  `<${tag}${tag === "mi" ? ' mathvariant="normal"' : ""}>` + [...s].map(c => HOLES[v][c] || (/[A-Z]/.test(c) ? String.fromCodePoint(START[v] + c.charCodeAt(0) - 65) : /[a-z]/.test(c) ? String.fromCodePoint(START[v] + 26 + c.charCodeAt(0) - 97) : c)).join("") + "<");
const toHtml = (s, where) => parts(s).map(p => {
  if (!isMath(p)) return scripts(esc(text(p)));
  try { return letters(katex.renderToString(bare(p), { output: "mathml", throwOnError: true, strict: false }).replace(/^<span class="katex">|<\/span>$/g, "")); }
  catch (e) { console.warn(`  formula not converted in ${where}: ${p}`); return `<code>${esc(p)}</code>`; }
}).join("").replace(/(<math(?:(?!<\/math>).)*<\/math>)([.,;:)]+|-\w+)/g, '<span class="nb">$1$2</span>'); // keep punctuation with its formula
const toText = s => parts(s).map(p => isMath(p) ? p : text(p)).join("");

// Formulas in a summary. Jekyll turns $$…$$ into \\(…\\) within a line and \\[…\\] in a paragraph of its own.
function summaryMath(body, where) {
  const out = new Map();
  for (const m of body.matchAll(/\$\$([\s\S]+?)\$\$/g)) for (const [a, b, displayMode] of [["\\(", "\\)", false], ["\\[", "\\]", true]]) {
    const src = m[1].trim(), alone = /(^|\n)[ \t]*$/.test(body.slice(0, m.index)) && /^[ \t]*(\n|$)/.test(body.slice(m.index + m[0].length));
    if (displayMode !== alone) continue;
    try { out.set(a + esc(src) + b, (s => displayMode ? `<span class="formula">${s}</span>` : s)(letters(katex.renderToString(src, { output: "mathml", displayMode, throwOnError: true, strict: false }).replace(/^<span class="katex">|<\/span>$/g, "")))); }
    catch (e) { console.warn(`  formula not converted in ${where}: ${src}`); }
  }
  return out.size ? [...out].map(([tex, html]) => ({ tex, html })) : undefined;
}

// ---- Bibliographic details ----
function venue(p) {
  const v = p.venue || "", year = Number(v.match(/\((\d{4})\)\s*$/)?.[1]) || p.year;
  if (p.type !== "article") return { pub_year: year };
  const m = v.match(/^(.*?) (\d+), (.+?) \(\d{4}\)$/);
  if (m) return { pub_year: year, journal: m[1], volume: m[2], pages: m[3] };
  return { pub_year: year, journal: v.replace(/,? ?(online first)? ?\(\d{4}\)$/, "") };
}
const TEX = { "\u0308": '\\"', "\u0301": "\\'", "\u0300": "\\`", "\u0302": "\\^", "\u030c": "\\v " };
const tex = s => s.normalize("NFD").replace(/([A-Za-z])([\u0300-\u036f])/g, (_, c, a) => TEX[a] ? `{${TEX[a]}${c}}` : c + a).normalize("NFC").replace(/ß/g, "{\\ss}").replace(/–/g, "--").replace(/&/g, "\\&").replace(/ℤ₂/g, "$\\mathbb{Z}_2$");
function bibtex(p, d) {
  const word = fold(p.title).toLowerCase().split(/[^a-z0-9]+/).find(w => w.length > 3 && !["from", "with", "note"].includes(w)) || "paper";
  const key = fold(d.authors[0].family).toLowerCase().replace(/[^a-z]/g, "") + d.pub_year + word;
  const kind = { article: "article", preprint: "misc", chapter: "incollection", book: "book", thesis: "phdthesis" }[p.type];
  const f = [[d.editors ? "editor" : "author", d.authors.map(a => tex(`${a.family}, ${a.given}`)).join(" and ")], ["title", `{${tex(p.title)}}`]];
  if (d.journal) f.push(["journal", tex(d.journal)]);
  if (d.volume) f.push(["volume", d.volume]);
  if (d.pages) f.push(["pages", tex(d.pages)]);
  if (p.type !== "article" && p.venue) f.push([p.type === "chapter" ? "booktitle" : "note", tex(p.venue.replace(/^In: /, ""))]);
  f.push(["year", String(d.pub_year)]);
  if (p.doi) f.push(["doi", p.doi]);
  if (p.arxiv) f.push(["eprint", p.arxiv], ["archivePrefix", "arXiv"]);
  return `@${kind}{${key},\n${f.map(([k, v]) => `  ${k} = {${v}}`).join(",\n")}\n}`;
}

// ---- Related papers: word overlap of titles and abstracts, rare words count more ----
const STOP = new Set("the of and for in to a an is are with on by that we our this which from as at it be can also under not or its their these all any between such has have show shows prove proves paper result results where when both one two using used new more into than then case general consider given only but if they system systems quantum global existence proof simple note method methods".split(" "));
function related(items) {
  const bags = items.map(({ p, d }) => {
    const bag = new Map(), add = (s, w) => fold(s).toLowerCase().replace(/\$[^$]*\$/g, " ").split(/[^a-z]+/).forEach(x => {
      if (x.length > 2 && !STOP.has(x)) { x = x.replace(/s$/, ""); bag.set(x, (bag.get(x) || 0) + w); } });
    add(p.title, 3); add(d.abstract || "", 1);
    return bag;
  });
  const df = new Map(); bags.forEach(b => b.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
  const vecs = bags.map(b => {
    const v = new Map([...b].map(([w, n]) => [w, (1 + Math.log(n)) * Math.log(bags.length / df.get(w))]));
    const len = Math.hypot(...v.values()) || 1; v.forEach((x, w) => v.set(w, x / len)); return v;
  });
  return vecs.map((v, i) => vecs.map((u, j) => [j, i === j ? 0 : [...v].reduce((s, [w, x]) => s + x * (u.get(w) || 0), 0)])
    .filter(([, s]) => s > 0.10).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([j]) => items[j].p.page));
}

// ---- Main ----
const src = fs.readFileSync(LIST, "utf8");
const list = yaml.load(src);
const lines = src.split("\n");
const at = lines.flatMap((l, i) => /^- /.test(l) ? [i] : []);
fs.mkdirSync(OUT, { recursive: true });

const taken = new Set(list.map(p => p.page).filter(Boolean));
list.forEach((p, i) => {
  if (p.page) return;
  let s = slugify(p.title), n = 2; const base = s;
  while (taken.has(s)) s = `${base}-${n++}`;
  const l = lines[at[i]];
  if (at.length !== list.length || !/\}\s*$/.test(l)) { console.warn(`Please add  page: "${s}"  to "${p.title}" by hand (entry is not on one line).`); return; }
  taken.add(s); p.page = s;
  lines[at[i]] = l.replace(/\}\s*$/, `, page: "${s}"}`);
});

const items = [];
for (const p of list.filter(p => p.page)) {
  const file = path.join(OUT, p.page + ".md");
  let old = {}, body = "";
  if (fs.existsSync(file)) {
    const m = fs.readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`${file} has no valid header`);
    old = yaml.load(m[1]) || {}; body = m[2];
  }
  let d = { abstract: old.abstract, names: old.arxiv_authors, date: old.arxiv_date };
  if (p.arxiv && (REFRESH || !d.abstract || old.arxiv !== p.arxiv)) {
    try {
      d = await fetchArxiv(p.arxiv);
      if (slugify(d.arxivTitle).slice(0, 25) !== slugify(p.title).slice(0, 25)) console.warn(`  check title/arXiv number: "${p.title}" / arXiv ${p.arxiv}: "${d.arxivTitle}"`);
    } catch (e) { console.warn(`  no abstract for ${p.arxiv}: ${e.message} (will be tried again next time)`); }
  }
  items.push({ p, d, file, body });
}

// Full first names, learned from all arXiv entries ("D. Dürr" → "Detlef Dürr")
const full = new Map(), nameKey = (family, given) => fold(family).toLowerCase() + "|" + fold(given)[0].toLowerCase();
for (const { d } of items) for (const n of d.names || []) {
  const [family, given] = n.split(/,\s*/); if (!given) continue;
  const k = nameKey(text(family), text(given)), g = text(given).replace(/\.(?=[A-Z])/g, ". ");
  if (g.replace(/[^\p{L}]/gu, "").length > (full.get(k) || "").replace(/[^\p{L}]/gu, "").length) full.set(k, g);
}
for (const { p, d } of items) {
  d.editors = /\(eds?\.\)/.test(p.authors);
  d.authors = p.authors.replace(/\s*\(eds?\.\)/, "").split(/,\s*/).map(a => {
    const m = a.match(/^((?:\S+\.[ -]?)+)\s*(.+)$/), given = m ? m[1].trim() : "", family = m ? m[2] : a;
    return { given: given && full.get(nameKey(family, given)) || given, family };
  });
  Object.assign(d, venue(p));
}

const rel = related(items);
const keys = new Set(), bib = new Map();
for (const { p, d } of [...items].reverse()) { // oldest first, so that existing keys stay the same
  let b = bibtex(p, d); const key = b.match(/\{(.*?),/)[1];
  let k = key, n = 98; while (keys.has(k)) k = key + String.fromCharCode(n++);
  keys.add(k); bib.set(p.page, b.replace(key, k));
}
items.forEach(({ p, d, file, body }, i) => {
  const plain = d.abstract && toText(tidy(d.abstract));
  const names = d.authors.map(a => `${a.given} ${a.family}`.trim());
  let desc = plain ? plain.replace(/\$/g, "") : `${p.title}. ${names.join(", ")}. ${p.venue}`;
  if (/[\\^_{]/.test(desc.slice(0, 160))) desc = `Abstract, links and BibTeX for "${p.title}" by ${names.join(", ")}.`;
  if (desc.length > 160) desc = desc.slice(0, 158).replace(/\s+\S*$/, "") + " …";
  const head = {
    title: p.title, type: p.type, authors: d.authors, editors: d.editors || undefined, year: p.year, pub_year: d.pub_year,
    venue: p.venue || undefined, journal: d.journal, volume: d.volume, pages: d.pages, doi: p.doi, arxiv: p.arxiv,
    arxiv_date: d.date, arxiv_authors: d.names, links: p.links, description: desc,
    abstract: d.abstract, abstract_text: plain, abstract_html: d.abstract && toHtml(tidy(d.abstract), p.page),
    related: rel[i], bibtex: bib.get(p.page), math: summaryMath(body, p.page),
  };
  Object.keys(head).forEach(k => head[k] === undefined && delete head[k]);
  const out = `---\n${NOTE}\n${yaml.dump(head, { lineWidth: -1 })}---\n${body}`;
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== out) { fs.writeFileSync(file, out); console.log("wrote", p.page); }
});
fs.writeFileSync(LIST, lines.join("\n"));

for (const f of fs.readdirSync(OUT).filter(f => f.endsWith(".md") && !taken.has(f.slice(0, -3)))) {
  const body = fs.readFileSync(path.join(OUT, f), "utf8").split(/\n---\n/).slice(1).join("").trim();
  if (body) console.warn(`${f} is no longer in the list but contains a summary, so it was kept.`);
  else { fs.unlinkSync(path.join(OUT, f)); console.log("removed", f); }
}
console.log(`${items.length} papers, ${items.filter(x => x.d.abstract).length} with abstract`);
