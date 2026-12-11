// 心の糸（読者の声）を取りこむ。
// Googleスプレッドシートの「公開用」タブ（掲載に✓が付いた行だけが並ぶ）をCSVで読み、
// src/data/voices.json に書く。GitHub Actions が数時間ごとに動かす（手で動かすときは node scripts/fetch-voices.mjs）
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const cfg = JSON.parse(readFileSync('src/data/tapestry.json', 'utf8'));
const colors = JSON.parse(readFileSync('src/data/colors.json', 'utf8'));
if (!cfg.csvUrl) { console.log('csvUrl が空なので、なにもしない'); process.exit(0); }

const res = await fetch(cfg.csvUrl, { redirect: 'follow' });
const csv = await res.text();
// 失敗したとき（公開をやめた・Googleが不調など）は、今ある声を消さずにそのまま終わる
if (!res.ok || /^\s*<(!doctype|html)/i.test(csv)) { console.error('CSVが読めなかった', res.status); process.exit(1); }

// CSVを表に（"…" の中の改行・カンマ・"" に対応）
function parse(s) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const [head = [], ...rows] = parse(csv.replace(/^﻿/, ''));
console.log('見出し:', head.join(' | '));
// 安全のため：メールアドレスや同意欄が混ざっていたら（公開用タブの式のまちがい）、何も載せずに止まる
if (head.some((h) => /メール|mail|掲載について|同意/i.test(h))) { console.error('公開してはいけない列が入っている。公開用タブの式を確認'); process.exit(1); }
const col = (test) => head.findIndex((h) => test(h.trim()));
const iTime = col((h) => /タイムスタンプ|timestamp/i.test(h));
const iTalk = col((h) => h.includes('お話'));
const iName = col((h) => h.includes('名前'));
const iColor = col((h) => h.includes('色'));
// 「あなたの糸」の列（「どのお話に糸を…」と取りちがえないように、まず「あなたの糸」で探す）
let iText = col((h) => h.includes('あなたの糸'));
if (iText < 0) iText = col((h) => h.includes('糸') && !h.includes('色') && !h.includes('お話'));
if (iText < 0) { console.error('「あなたの糸」の列が見つからない', head); process.exit(1); }

const get = (r, i) => (i >= 0 ? (r[i] ?? '').trim() : '');
const voices = rows
  .filter((r) => get(r, iText))
  .map((r) => {
    const time = get(r, iTime);
    const m = time.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
    const date = m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
    const sortKey = m ? `${date} ${time.split(' ')[1] ?? ''}` : time;
    const text = get(r, iText).replace(/\r\n?/g, '\n');
    const id = createHash('sha1').update(time + text).digest('hex').slice(0, 10);
    const talk = get(r, iTalk).match(/\d{8}-\d+/)?.[0] ?? '';
    const pick = get(r, iColor);
    const c = colors.find((x) => pick.startsWith(x.key)) ?? colors[parseInt(id.slice(0, 6), 16) % colors.length];
    return { id, sortKey, date, talk, name: get(r, iName) || '名前のない糸', text, color: c.hex };
  })
  .sort((a, b) => (a.sortKey < b.sortKey ? 1 : -1))
  .map(({ sortKey, ...v }) => v);

writeFileSync('src/data/voices.json', JSON.stringify(voices, null, 2) + '\n');
console.log(`${voices.length} 本の糸`);
