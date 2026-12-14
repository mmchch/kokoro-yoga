// 教室のサイト（shizen-megumi）のトップに「心のヨガの最新のお話」を出すためのデータ
// トップと同じ単位（クラスの日のまとまり・単独のお話・実況）を、載せた日（posted）の新しい順に2つ
import { getCollection } from 'astro:content';
import { dateKey, dateLabel, firstImage } from '../lib';

const SITE = 'https://kokoro-yoga.eigokb.workers.dev';
const abs = (p?: string) => (!p ? '' : p.startsWith('http') ? p : `${SITE}${p}`);

export async function GET() {
  const classes = await getCollection('classes');
  const talks = await getCollection('talks');
  const jikkyo = await getCollection('jikkyo');
  const items = [
    ...classes.map((c) => {
      const mine = talks.filter((t) => t.data.class === c.id).sort((a, b) => (a.data.part ?? 0) - (b.data.part ?? 0));
      return {
        posted: c.data.posted, date: c.data.date, kind: c.data.kind, title: c.data.title,
        lead: `${mine.length}のお話`, href: `${SITE}/class/${c.id}/`,
        photo: abs(mine.map((t) => firstImage(t.body)).find(Boolean)),
      };
    }),
    ...talks.filter((t) => !t.data.class).map((t) => ({
      posted: t.data.posted, date: t.data.date ?? '', kind: 'お話', title: t.data.title,
      lead: t.data.hitokoto[0] ?? '', href: `${SITE}/talk/${t.id}/`, photo: abs(firstImage(t.body)),
    })),
    ...jikkyo.map((j) => ({
      posted: j.data.posted, date: j.data.date, kind: '実況・心のヨガ', title: j.data.title,
      lead: j.data.hitokoto[0] ?? '', href: `${SITE}/jikkyo/${j.id}/`, photo: abs(firstImage(j.body)),
    })),
  ]
    .sort((a, b) => dateKey(b.posted ?? b.date) - dateKey(a.posted ?? a.date) || dateKey(b.date) - dateKey(a.date))
    .slice(0, 2)
    .map(({ posted, date, ...it }) => ({ ...it, date: dateLabel(date) }));
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
