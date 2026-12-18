import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from "node:fs";

const repos = JSON.parse(readFileSync("data/repos.json", "utf8"));
const curated = JSON.parse(readFileSync("data/curated.json", "utf8"));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const hidden = new Set(JSON.parse(readFileSync("data/hidden.json", "utf8")));
const byName = new Map(repos.map((r) => [r.name, r]));
const year = (r) => r.pushedAt.slice(0, 4);

const featured = curated.map((c) => ({ ...byName.get(c.name), ...c }));
const featuredNames = new Set(curated.map((c) => c.name));
const rest = repos.filter((r) => !featuredNames.has(r.name) && !hidden.has(r.name));
const others = rest.filter((r) => !r.isFork);
const forks = rest.filter((r) => r.isFork);

const links = (r) =>
  [{ label: "GitHub", url: r.url }, ...(r.extra ?? [])]
    .map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`)
    .join("");

const media = (m) =>
  !m
    ? ""
    : /\.(mp4|webm)$/.test(m.src)
      ? `
        <video class="demo" src="${esc(m.src)}" poster="${esc(m.poster)}" aria-label="${esc(m.alt)}" width="444" height="304" autoplay loop muted playsinline preload="metadata"></video>`
      : `
        <img class="demo" src="${esc(m.src)}" alt="${esc(m.alt)}" width="444" height="304" loading="lazy">`;

const card = (r) => `
      <article class="card">${media(r.media)}
        <h3><a href="${esc(r.url)}">${esc(r.title ?? r.name)}</a></h3>
        <p>${esc(r.blurb)}</p>
        <footer><span class="lang">${esc(r.primaryLanguage?.name ?? "")}</span><span class="links">${links(r)}</span></footer>
      </article>`;

const row = (r) => `
        <li><a href="${esc(r.url)}">${esc(r.name)}</a>
          <span class="desc">${esc(r.description ?? "")}</span>
          <span class="meta">${esc(r.primaryLanguage?.name ?? "")} · ${year(r)}</span></li>`;

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Dinh Anh Tu · ninosh.us</title>
  <meta name="description" content="Open-source projects by Dinh Anh Tu: dotmatrix, em-pi, a Min browser fork, and more.">
  <meta name="theme-color" content="#000000">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <canvas id="dots" aria-hidden="true"></canvas>
  <main>
    <header class="hero">
      <p class="eyebrow">ninosh.us</p>
      <h1>Dinh Anh Tu</h1>
      <p class="lead">Software engineer. Small tools for the terminal, the desktop and the web, all open source.</p>
      <a class="cta" href="https://github.com/dinhanhtu">github.com/dinhanhtu</a>
    </header>

    <section>
      <h2>Projects</h2>
      <div class="grid">${featured.map(card).join("")}
      </div>
    </section>
${others.length ? `
    <section>
      <h2>Older and smaller</h2>
      <ul class="list">${others.map(row).join("")}
      </ul>
    </section>
` : ""}${forks.length ? `
    <section>
      <h2>Forks</h2>
      <ul class="list">${forks.map(row).join("")}
      </ul>
    </section>
` : ""}
    <footer class="site">
      <a href="https://github.com/dinhanhtu?tab=repositories">All repositories</a>
    </footer>
  </main>
  <script src="/dots.js" defer></script>
</body>
</html>
`;

mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
for (const f of ["style.css", "dots.js", "favicon.svg"]) copyFileSync(`src/${f}`, `dist/${f}`);
cpSync("src/media", "dist/media", { recursive: true });
