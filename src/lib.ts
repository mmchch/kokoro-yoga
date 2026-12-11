// 日付の表示：2026-11-05 → 2026/11/5、2026-11 → 2026/11（それ以外の書き方はそのまま）
export function dateLabel(d?: string): string {
  if (!d) return '';
  let m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[1]}/${Number(m[2])}/${Number(m[3])}`;
  m = d.match(/^(\d{4})-(\d{2})$/);
  if (m) return `${m[1]}/${Number(m[2])}`;
  if (/^\d{4}$/.test(d)) return `${d}年`;
  return d;
}
// 並べるための数字（わからない部分は0）
export function dateKey(d?: string): number {
  if (!d) return 0;
  const m = d.match(/(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!m) return 0;
  return Number(m[1]) * 10000 + Number(m[2] ?? 0) * 100 + Number(m[3] ?? 0);
}
// よそのサイト
export const MUSEUM = 'https://kurashi-museum.eigokb.workers.dev';
export const SCHOOL = 'https://shizen-megumi.pages.dev';

// シェア用の説明文（OGP）：本文の出だしを、囲み・タグ・リンクの記号をとった文で n 文字まで
export function excerpt(md: string | undefined, n = 80): string {
  const s = (md ?? '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/<aside[\s\S]*?<\/aside>/g, '')
    .replace(/<br\s*\/?>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#+\s.*$/gm, '')
    .replace(/[*_]{1,2}/g, '')
    .replace(/\s*\n\s*/g, '')
    .trim();
  return s.length > n ? `${s.slice(0, n)}…` : s;
}
// お話の本文から最初の画像を見つける（一覧のサムネイル用）
export function firstImage(body?: string): string | undefined {
  return body?.match(/<img[^>]*src="([^"]+)"/)?.[1] ?? body?.match(/!\[[^\]]*\]\(([^)\s]+)/)?.[1];
}

// みんなの糸（読者の声）。設定は src/data/tapestry.json、声は src/data/voices.json（GitHub Actions が自動で更新）
import tapestry from './data/tapestry.json';
import voicesData from './data/voices.json';
export type Voice = { id: string; date: string; talk: string; name: string; text: string; color: string };
export const voices: Voice[] = voicesData as Voice[];
// フォームのURLが入るまでは、ボタンもページも出さない
export const TAPESTRY_ON = Boolean(tapestry.formUrl);
// フォームへのリンク。お話から来たときは「どのお話から」を最初から入れておく
export function formLink(talk?: { id: string; title: string }): string {
  if (!tapestry.formUrl) return '';
  const u = new URL(tapestry.formUrl);
  // タペストリーのページから来たときも空にならないよう「タペストリーのページから」と入れる（必須の質問にできる）
  if (tapestry.talkEntry) {
    u.searchParams.set('usp', 'pp_url');
    u.searchParams.set(tapestry.talkEntry, talk ? `${talk.title}（${talk.id}）` : 'タペストリーのページから');
  }
  return u.href;
}
