import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// クラスの日：1回のクラス（講義）＝1ファイル。ファイル名は日付（2020-12-01.md）
// この日のお話（talks）は、talks の class にこの日付を書けば自動でまとまる
const classes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/classes' }),
  schema: z.object({
    title: z.string(),                  // その日の題（例：瞑想は「今にくつろぐ」こと）
    date: z.string(),                   // 2020-12-01
    kind: z.string().default('心のヨガクラス'),
    posted: z.string().optional(),      // 載せた日
    cover: z.string().optional(),       // この日の代表の挿絵（/images/〜）。なければ、いちばん前のお話の絵
  }),
});

// お話：1つの話 ＝ 1ファイル。本文はめぐみの言葉のまま
const talks = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/talks' }),
  schema: z.object({
    title: z.string(),
    class: z.string().optional(),       // どのクラスの日のお話か（classes のファイル名＝日付）。なければ単独のお話
    part: z.number().optional(),        // その日の何話目か
    date: z.string().optional(),        // 単独のお話の日付
    kind: z.string().optional(),        // 単独のときの種類（エッセイなど）。なければ「お話」
    hitokoto: z.array(z.string()).default([]),   // 一言（本文からそのまま）
    posted: z.string().optional(),      // 載せた日
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]), // つながりのあるページ（博物館など）
  }),
});

// 実況・心のヨガ：心のヨガを今の暮らしで実践している記録。1話＝1ファイル（ファイル名は始まりの日付）
const jikkyo = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/jikkyo' }),
  schema: z.object({
    title: z.string(),
    date: z.string(),                   // 始まりの日（2026-12-10）
    hitokoto: z.array(z.string()).default([]),   // めぐみさんのひとこと
    posted: z.string().optional(),      // 載せた日
    museum: z.array(z.object({ label: z.string(), href: z.string() })).default([]), // 博物館で見る（博物館の中のパス）
  }),
});

export const collections = { classes, talks, jikkyo };
