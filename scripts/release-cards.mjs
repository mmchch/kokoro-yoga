// ことばのお守りカード：毎朝、出番待ち（cards-queue.json）から
// 「人の言葉（quote）」1枚と「めぐみの言葉（own）」1枚を、cards.json に移す。
// 出番待ちに入れるのは、メグさんが確認ずみのカードだけ。
import { readFileSync, writeFileSync } from 'node:fs';
const Q = 'src/data/cards-queue.json', C = 'src/data/cards.json';
const queue = JSON.parse(readFileSync(Q, 'utf8'));
const cards = JSON.parse(readFileSync(C, 'utf8'));
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 日本の日付
const per = { quote: 1, own: 1 };
const out = [];
for (const kind of Object.keys(per)) {
  for (let n = 0; n < per[kind]; n++) {
    const i = queue.queue.findIndex((c) => (c.kind ?? 'quote') === kind);
    if (i < 0) break;
    const [c] = queue.queue.splice(i, 1);
    if (cards.cards.some((x) => x.id === c.id)) continue;
    out.push({ ...c, posted: today });
  }
}
if (!out.length) { console.log('出番待ちが空です'); process.exit(0); }
cards.cards.push(...out);
writeFileSync(C, JSON.stringify(cards, null, 2) + '\n');
writeFileSync(Q, JSON.stringify(queue, null, 2) + '\n');
console.log(`公開：${out.map((c) => c.id).join('、')}（のこり ${queue.queue.length} 枚）`);
