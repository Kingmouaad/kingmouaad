// Draws every picture in the README. Text becomes outlines, because GitHub blocks web fonts in images.
// npm i --no-save sharp fontkit @fontsource-variable/newsreader @fontsource/hanken-grotesk
// node build.mjs <path to a clone of Kingmouaad/portfolio>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const fontkit = require("fontkit");
const sharp = require("sharp");

const pub = `${process.argv[2] ?? "../portfolio"}/public`;
const font = (p) => fontkit.openSync(require.resolve(p));
const serif = font("@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2").getVariation({ opsz: 72, wght: 400 });
const sans = font("@fontsource/hanken-grotesk/files/hanken-grotesk-latin-500-normal.woff2");

const r = (n) => +n.toFixed(1);
/** Text as an outline. `x` is the left, middle or right edge, by `anchor`. */
function T(text, x, y, size, fill, { f = sans, anchor = "start", attr = "" } = {}) {
  const run = f.layout(text), s = size / f.unitsPerEm, track = f === serif ? -0.025 * size : 0;
  const width = run.positions.reduce((w, p) => w + p.xAdvance * s + track, -track);
  let pen = x - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0), d = "";
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    d += g.path.scale(s, -s).translate(pen + p.xOffset * s, y - p.yOffset * s).toSVG().replace(/-?\d+\.\d+/g, (n) => r(+n));
    pen += p.xAdvance * s + track;
  });
  return `<path ${attr} fill="${fill}" d="${d}"/>`;
}
const S = (t, x, y, size, fill, o) => T(t, x, y, size, fill, { f: serif, ...o });
/** A headline, as large as fits between the margins. */
const H = (text, fill) => S(text, 60, 122, Math.min(84, 1080 / (serif.layout(text).advanceWidth / serif.unitsPerEm - 0.025 * text.length)), fill);
/** Keyframes from [percent, css] pairs. */
const K = (name, ...steps) => `@keyframes ${name}{${steps.map(([p, css]) => `${p}%{${css}}`).join("")}}`;
const move = (x, y) => `transform:translate(${r(x)}px,${r(y)}px)`;

/** What is drawn without animation is the end state, so reduced motion still shows a finished picture. */
function save(name, h, title, bg, css, body) {
  writeFileSync(new URL(`assets/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${h}" fill="none" role="img"><title>${title}</title><style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><clipPath id="page"><rect width="1200" height="${h}" rx="28"/></clipPath><g clip-path="url(#page)"><rect width="1200" height="${h}" fill="${bg}"/>${body}</g></svg>\n`);
}

const projects = [
  ["plate", "#212d42"], ["prism", "#14131c"], ["majlis", "#f0553a"], ["marfa3", "#8a2d22"], ["cafeteria-ai", "#f0b431"],
  ["pdf-vocabulary-reader", "#dde4e8"], ["fatoora", "#13774f"], ["cadence", "#bfb0ff"], ["lumina", "#ffb700"],
];
const TEAL = "#1d4a45", CREAM = "#f9e8e0", AMBER = "#f0b431";

/* ---------- Header: the owl draws itself, then watches each project lift ---------- */
{
  const loop = 13, first = 2.6, w = 1200 / 9, slot = 100 / 10, ox = 776, oy = 26, k = 1.9;
  const look = [], eye = (cx) => ox + cx * k;
  let css = "", tabs = "";
  projects.forEach(([slug, color], i) => {
    const a = i * slot, cx = w * (i + 0.5);
    const dx = cx - eye(100), dy = 560 - (oy + 126 * k), far = Math.hypot(dx, dy);
    look.push([a + 2, move((dx / far) * 8, (dy / far) * 8)], [a + slot - 1, move((dx / far) * 8, (dy / far) * 8)]);
    css += K(`t${i}`, [0, "transform:none"], [a + 0.01, "transform:none"], [a + 2.5, move(0, -34)], [a + slot - 1.5, move(0, -34)], [a + slot + 1, "transform:none"], [100, "transform:none"])
      + `.t${i}{animation:t${i} ${loop}s ${first}s cubic-bezier(.3,.8,.3,1) infinite}.i${i}{animation:up .8s ${r(0.9 + i * 0.07)}s cubic-bezier(.2,.9,.2,1) both}`;
    const logo = readFileSync(`${pub}/logos/${slug}.svg`, "utf8").replace(/<\?xml.*?\?>/, "")
      .replace(/\bid="([^"]+)"/g, `id="p${i}$1"`).replace(/url\(#([^)]+)\)/g, `url(#p${i}$1)`).replace(/href="#([^"]+)"/g, `href="#p${i}$1"`)
      .replace(/<svg([^>]*)>/, (_, at) => `<svg${at.replace(/\s(width|height|x|y)="[^"]*"/g, "")} x="${r(cx - 40)}" y="522" width="80" height="80">`);
    tabs += `<g class="i${i}"><g class="t${i}"><rect x="${r(w * i)}" y="500" width="${r(w + 0.6)}" height="240" rx="20" fill="${color}"/>${logo}</g></g>`;
  });
  look.unshift([0, "transform:none"]);
  look.push([93, "transform:none"], [100, "transform:none"]);
  css += K("up", [0, move(0, 170)]) + K("rise", [0, move(0, 190)]) + K("fade", [0, "opacity:0"]) + K("draw", [0, "stroke-dashoffset:1"], [100, "stroke-dashoffset:0"])
    + K("arc", [0, "stroke-dasharray:0 1"]) + K("pop", [0, "transform:scale(0)"]) + K("look", ...look)
    + K("blink", [0, "transform:none"], [95, "transform:none"], [96, "transform:scaleY(.06)"], [97, "transform:none"], [98, "transform:scaleY(.06)"], [99, "transform:none"], [100, "transform:none"])
    + `.a{animation:rise 1s .15s cubic-bezier(.2,.9,.2,1) both}.b{animation:rise 1s .3s cubic-bezier(.2,.9,.2,1) both}.f{animation:fade .9s .9s both}`
    + `.m{stroke-dasharray:1;animation:draw 1.3s .2s cubic-bezier(.6,0,.2,1) both}.arc{animation:arc .9s 1.2s cubic-bezier(.2,.8,.2,1) both}`
    + `.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s 1s cubic-bezier(.3,1.6,.5,1) both}.look{animation:look ${loop}s ${first}s ease-in-out infinite}`
    + `.eye{transform-box:fill-box;transform-origin:center;animation:blink ${loop / 2}s ${first}s infinite}`;
  const eyes = [[66, 0.72], [134, 0.46]].map(([cx, part]) => `<g class="eye"><g class="pop"><circle cx="${cx}" cy="126" r="22" stroke="${CREAM}" stroke-opacity=".25" stroke-width="11"/><circle class="arc" cx="${cx}" cy="126" r="22" stroke="${AMBER}" stroke-width="11" pathLength="1" stroke-dasharray="${part} 1" transform="rotate(-90 ${cx} 126)"/></g><g class="look"><circle class="pop" cx="${cx}" cy="126" r="9" fill="${CREAM}"/></g></g>`).join("");
  save("header", 620, "Mouaad Benmalti. I build whole products around data: the database, the model, the interface.", TEAL, css,
    `<clipPath id="l1"><rect x="0" y="60" width="1200" height="152"/></clipPath><clipPath id="l2"><rect x="0" y="212" width="1200" height="152"/></clipPath>`
    + `<g clip-path="url(#l1)">${S("Mouaad", 60, 188, 172, CREAM, { attr: 'class="a"' })}</g><g clip-path="url(#l2)">${S("Benmalti", 60, 338, 172, CREAM, { attr: 'class="b"' })}</g>`
    + `<g class="f">${T("I build whole products around data:", 66, 402, 36, CREAM)}${T("the database, the model, the interface.", 66, 448, 36, AMBER)}</g>`
    + `<g transform="translate(${ox} ${oy}) scale(${k})"><path class="m" pathLength="1" d="M26 172V34L100 96L174 34V172" stroke="${CREAM}" stroke-width="20" stroke-miterlimit="8"/>${eyes}<path class="pop" d="M100 136l10 13-10 18-10-18z" fill="${AMBER}"/></g>${tabs}`);
}

/* ---------- PLATE: five orders at once for the last coat ---------- */
{
  const INK = "#f3e9da", OCHRE = "#d9963a", loop = 7, gate = [800, 372];
  const at = (y, t) => { // a point on the curve from (110, y) to the gate
    const u = 1 - t, [gx, gy] = gate, c = [[110, y], [430, y], [560, gy], [gx, gy]];
    return [0, 1].map((n) => u ** 3 * c[0][n] + 3 * u * u * t * c[1][n] + 3 * u * t * t * c[2][n] + t ** 3 * c[3][n]);
  };
  let css = "", lines = "", dots = "";
  [232, 302, 372, 442, 512].forEach((y, i) => {
    const won = i === 3, stop = won ? 1 : [0.68, 0.8, 0.58, 0, 0.74][i];
    lines += `<path d="M110 ${y}C430 ${y} 560 ${gate[1]} ${gate}" stroke="${INK}" stroke-opacity=".22" stroke-width="3"/>`;
    const end = won ? [905, gate[1]] : at(y, stop), steps = [[0, move(110 - end[0], y - end[1]) + ";opacity:1"], [8, move(110 - end[0], y - end[1])]];
    for (let n = 1; n <= 10; n++) { const p = at(y, (stop * n) / 10); steps.push([8 + n * (won ? 2.6 : 3), move(p[0] - end[0], p[1] - end[1]) + (won ? "" : ";opacity:1")]); }
    steps.push(won ? [41, "transform:none"] : [46, "transform:none;opacity:.35"], [94, won ? "transform:none;opacity:1" : "transform:none;opacity:.35"], [97, "opacity:0;transform:none"], [97.1, move(110 - end[0], y - end[1]) + ";opacity:0"], [100, move(110 - end[0], y - end[1]) + ";opacity:1"]);
    css += K(`d${i}`, ...steps) + `.d${i}{animation:d${i} ${loop}s linear infinite}`;
    dots += `<circle class="d${i}" cx="${r(end[0])}" cy="${r(end[1])}" r="19" fill="${won ? OCHRE : INK}"${won ? "" : ' opacity=".35"'}/>`;
  });
  css += K("one", [0, "opacity:1"], [40, "opacity:1"], [42, "opacity:0"], [97, "opacity:0"], [100, "opacity:1"]) + K("zero", [0, "opacity:0"], [40, "opacity:0"], [42, "opacity:1"], [97, "opacity:1"], [100, "opacity:0"])
    + `.one{animation:one ${loop}s infinite}.zero{animation:zero ${loop}s infinite}`;
  save("plate", 580, "PLATE. Five people order the last coat at the same moment. One gets it, and the stock goes from one to zero.", "#212d42", css,
    H("Five people order the last coat.", INK) + lines + `<path d="M${gate[0]} 292V452" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="54 52"/>` + dots
    + S("1", 1040, 452, 260, INK, { anchor: "middle", attr: 'class="one" opacity="0"' }) + S("0", 1040, 452, 260, OCHRE, { anchor: "middle", attr: 'class="zero"' }) + T("left in stock", 1040, 516, 36, INK, { anchor: "middle" }));
}

/* ---------- PRISM: one question, four lenses, one answer ---------- */
{
  const loop = 8, W = "#f3f0e8", mid = 372, lens = [["Skeptic", "#ff5c49"], ["Builder", "#ffc23d"], ["Poet", "#4fd8a4"], ["Teacher", "#5b8cff"]];
  const css = [["q", 2, 12], ["ray", 14, 28], ["back", 44, 58]].map(([n, a, b]) => K(n, [0, "stroke-dashoffset:1"], [a, "stroke-dashoffset:1"], [b, "stroke-dashoffset:0"], [94, "stroke-dashoffset:0;opacity:1"], [98, "stroke-dashoffset:0;opacity:0"], [100, "stroke-dashoffset:1;opacity:0"]) + `.${n}{stroke-dasharray:1;animation:${n} ${loop}s ease-in-out infinite}`).join("")
    + K("name", [0, "opacity:0"], [26, "opacity:0"], [32, "opacity:1"], [94, "opacity:1"], [98, "opacity:0"], [100, "opacity:0"]) + K("sum", [0, "transform:scale(0)"], [56, "transform:scale(0)"], [62, "transform:scale(1.15)"], [65, "transform:none"], [94, "transform:none"], [98, "transform:scale(0)"], [100, "transform:scale(0)"])
    + `.name{animation:name ${loop}s infinite}.sum{transform-box:fill-box;transform-origin:center;animation:sum ${loop}s infinite}`;
  const rays = lens.map(([name, c], i) => {
    const y = 237 + i * 90;
    return `<path class="ray" pathLength="1" d="M${322 + i * 6} ${mid - 9 + i * 6}L560 ${y}" stroke="${c}" stroke-width="7"/>${S(name, 584, y + 19, 64, c, { attr: 'class="name"' })}<path class="back" pathLength="1" d="M836 ${y}C930 ${y} 930 ${mid} 1050 ${mid}" stroke="${c}" stroke-width="7"/>`;
  }).join("");
  save("prism", 580, "PRISM. One question passes through a prism and becomes four: Skeptic, Builder, Poet and Teacher. Then they merge into one answer.", "#14131c", css,
    H("One question. Four minds. One answer.", W) + `<path class="q" pathLength="1" d="M0 ${mid + 34}L262 ${mid}" stroke="${W}" stroke-width="7"/>` + rays
    + `<path d="M290 262L396 458H184Z" fill="#14131c" fill-opacity=".72" stroke="${W}" stroke-width="7" stroke-linejoin="round"/><circle class="sum" cx="1080" cy="${mid}" r="46" fill="#b57bff"/>`);
}

/* ---------- Cafeteria AI: each question stops at the layer that can answer it ---------- */
{
  const loop = 8, INK = "#241a04", walls = [440, 690, 940], css = [], y0 = 270;
  let body = "";
  ["Rules", "Classifier", "Vectors"].forEach((name, i) => {
    body += T(name, walls[i], 212, 38, INK, { anchor: "middle" }) + `<rect x="${walls[i] - 5}" y="236" width="10" height="304" rx="5" fill="${INK}"/>`;
  });
  [0, 1, 2, 3].forEach((i) => {
    const y = y0 + i * 78, x = i < 3 ? walls[i] : 1100, from = move(110 - x, 0), a = 4 + i * 5, b = a + (x - 110) / 32;
    body += `<path d="M110 ${y}H${x}" stroke="${INK}" stroke-opacity=".25" stroke-width="3"/><g class="g${i}"><circle cx="${x}" cy="${y}" r="29" fill="${i < 3 ? INK : "#f0b431"}" stroke="${INK}" stroke-width="5"/>`
      + `<g class="ask${i}" opacity="0">${T("?", x, y + 14, 40, i < 3 ? "#f0b431" : INK, { anchor: "middle" })}</g><path class="ok${i}" d="${i < 3 ? `M${x - 12} ${y + 1}l8 9 16-19` : `M${x - 11} ${y}h22`}" stroke="${i < 3 ? "#f0b431" : INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    css.push(K(`g${i}`, [0, from], [a, from], [b, "transform:none"], [94, "transform:none;opacity:1"], [97, "transform:none;opacity:0"], [97.1, from + ";opacity:0"], [100, from + ";opacity:1"]),
      K(`ask${i}`, [0, "opacity:1"], [b, "opacity:1"], [b + 1, "opacity:0"], [97, "opacity:0"], [97.1, "opacity:1"], [100, "opacity:1"]), K(`ok${i}`, [0, "opacity:0"], [b, "opacity:0"], [b + 1, "opacity:1"], [97, "opacity:1"], [97.1, "opacity:0"], [100, "opacity:0"]),
      `.g${i}{animation:g${i} ${loop}s ease-in-out infinite}.ask${i}{animation:ask${i} ${loop}s linear infinite}.ok${i}{animation:ok${i} ${loop}s linear infinite}`);
  });
  save("cafeteria", 580, "Cafeteria AI. Questions pass three layers: rules, a classifier and vector search. Each stops at the layer that can answer it. One gets through all three, and is told there is no answer.", "#f0b431", css.join(""),
    H("A chatbot that never makes things up.", INK) + body);
}

/* ---------- PDF Vocabulary Reader: four measurements, bars to scale ---------- */
{
  const loop = 7, INK = "#e6f0ec", rows = [["First start, PC with Avast", 48, 1, "48 s", "1 s"], ["Opening 2,000 saved words", 1518, 138, "1,518 ms", "138 ms"], ["Five quick zooms, 673 pages", 727, 290, "727 ms", "290 ms"], ["Startup JavaScript", 2401, 722, "2,401 KB", "722 KB"]];
  let css = K("now", [0, "opacity:0"], [30, "opacity:0"], [38, "opacity:1"], [95, "opacity:1"], [100, "opacity:0"]) + `.now{animation:now ${loop}s infinite}`, body = "";
  rows.forEach(([label, before, after, was, now], i) => {
    const x = i % 2 ? 630 : 60, y = i > 1 ? 412 : 204, w = 510;
    css += K(`b${i}`, [0, `transform:scaleX(${r(before / after)})`], [14, `transform:scaleX(${(before / after).toFixed(3)})`], [36, "transform:none"], [95, "transform:none"], [100, `transform:scaleX(${(before / after).toFixed(3)})`]) + `.b${i}{transform-origin:${x}px 0;animation:b${i} ${loop}s cubic-bezier(.6,0,.2,1) infinite}`;
    body += T(label, x, y, 34, INK) + S(now, x, y + 82, 76, AMBER, { attr: 'class="now"' }) + T(`was ${was}`, x + w, y + 82, 36, INK, { anchor: "end" })
      + `<rect x="${x}" y="${y + 106}" width="${w}" height="16" fill="${INK}" fill-opacity=".18"/><rect class="b${i}" x="${x}" y="${y + 106}" width="${r((w * after) / before)}" height="16" fill="${AMBER}"/>`;
  });
  save("pdf-reader", 580, "PDF Vocabulary Reader, before and after. First start on a PC with Avast: 48 seconds, now 1. Opening 2,000 saved words: 1,518 ms, now 138. Five quick zooms: 727 ms, now 290. Startup JavaScript: 2,401 KB, now 722.", TEAL, css,
    H("I measured it, then made it fast.", INK) + body);
}

/* ---------- Screenshots for the other five, twice their size on the page ---------- */
await Promise.all(["majlis", "marfa3", "fatoora", "cadence", "lumina"].map((n) =>
  sharp(`${pub}/work/${n}.webp`).resize(840).webp({ quality: 82 }).toFile(new URL(`assets/${n}.webp`, import.meta.url).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " "))));
