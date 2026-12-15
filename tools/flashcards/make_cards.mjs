// Picture Dictionary の単語 → 1単語A4横1枚のフラッシュカードPDF（単元ごと1ファイル）
// 使い方: node tools/flashcards/make_cards.mjs [単元名...]   （省略で全単元）
// 出力: tools/flashcards/out/<単元名>.pdf
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const src = fs.readFileSync(path.join(root, 'src/data/vocabulary.ts'), 'utf8');
const body = src.slice(src.indexOf('export const vocabulary'))
  .replace(/export const vocabulary\s*:\s*Vocabulary\[\]\s*=/, 'result =')
  .replace(/\$\{import\.meta\.env\.BASE_URL\}/g, 'PUBLIC/');
const ctx = { result: null };
vm.runInNewContext(body, ctx);
const vocab = ctx.result;

const units = [...new Set(vocab.map(v => v.category))];
const want = process.argv.slice(2);
const targets = want.length ? units.filter(u => want.includes(u)) : units;
if (!targets.length) { console.error('単元が見つからない:', want.join(', ')); process.exit(1); }

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outDir = path.join(here, 'out');
fs.mkdirSync(outDir, { recursive: true });

const css = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
.card { width: 297mm; height: 210mm; position: relative; page-break-after: always; overflow: hidden; }
.card:last-child { page-break-after: auto; }
.frame { position: absolute; inset: 7mm; border: 2.6mm solid #111114; }
.pic { position: absolute; left: 0; right: 0; top: 22mm; height: 112mm; padding-top: 14mm;
  display: flex; align-items: center; justify-content: center;
  font-family: "Apple Color Emoji", "Noto Color Emoji", sans-serif; font-size: 88mm; line-height: 1.15; }
.pic img { height: 88mm; width: auto; }
.word { position: absolute; left: 0; right: 0; top: 140mm; height: 52mm; }
.word svg { display: block; margin: 0 auto; overflow: visible; }
`;

// 4線：上線・x線・基線（青）・下線。フォントの寸法に合わせて引く
const script = `
const MAXW = 250; // mm
document.querySelectorAll('.word').forEach(w => {
  const text = w.dataset.text;
  let F = 34; // mm（文字の大きさ）
  const svg = w.querySelector('svg');
  const t = svg.querySelector('text');
  const mm = 3.7795;
  const fit = () => { t.setAttribute('font-size', F * mm); return t.getComputedTextLength() / mm; };
  let tw = fit();
  while (tw > MAXW - 20 && F > 12) { F -= 1; tw = fit(); }
  const lineW = Math.min(MAXW, Math.max(150, tw + 40));
  const base = 0.80 * F + 6, H = base + 0.30 * F;
  svg.setAttribute('width', lineW + 'mm'); svg.setAttribute('height', H + 'mm');
  svg.setAttribute('viewBox', '0 0 ' + lineW + ' ' + H);
  t.setAttribute('font-size', F); t.setAttribute('x', lineW / 2); t.setAttribute('y', base);
  const ys = [base - 0.76 * F, base - 0.523 * F, base, base + 0.24 * F];
  ys.forEach((y, i) => {
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 0); l.setAttribute('x2', lineW); l.setAttribute('y1', y); l.setAttribute('y2', y);
    l.setAttribute('stroke', i === 2 ? '#29A3DC' : '#B4B4B4'); l.setAttribute('stroke-width', 0.6);
    svg.insertBefore(l, t);
  });
});
`;

for (const unit of targets) {
  const words = vocab.filter(v => v.category === unit);
  const cards = words.map(v => `
<section class="card"><div class="frame"></div>
  <div class="pic">${v.imageUrl ? `<img src="file://${path.join(root, 'public', v.imageUrl.replace(/^PUBLIC\//, ''))}">` : v.emoji}</div>
  <div class="word" data-text="${esc(v.english)}"><svg xmlns="http://www.w3.org/2000/svg"><text text-anchor="middle" fill="#111114">${esc(v.english)}</text></svg></div>
</section>`).join('');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(unit)}</title><style>${css}</style></head><body>${cards}<script>${script}</script></body></html>`;
  const safe = unit.replace(/[\/\\:*?"<>|]/g, '_');
  const htmlPath = path.join(outDir, `${safe}.html`);
  const pdfPath = path.join(outDir, `${safe}.pdf`);
  fs.writeFileSync(htmlPath, html);
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=3000',
    `--print-to-pdf=${pdfPath}`, 'file://' + htmlPath], { stdio: 'ignore' });
  fs.unlinkSync(htmlPath);
  console.log(`✓ ${unit}（${words.length}枚） → ${pdfPath}`);
}
