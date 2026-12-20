// お守りカードを、インスタのストーリーズ用の縦長画像（1080×1920）にする
// ビルドのときに satori（文字と箱→SVG）と resvg（SVG→PNG）で作る。フォントは fonts/ の中（OFL）
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const root = process.cwd();
const font = (f: string) => fs.readFileSync(path.join(root, 'fonts', f));
const fonts = [
  { name: 'Klee', data: font('KleeOne-SemiBold.ttf'), weight: 600 as const, style: 'normal' as const },
  { name: 'Corm', data: font('CormorantGaramond-MediumItalic.ttf'), weight: 500 as const, style: 'italic' as const },
  { name: 'Zen', data: font('ZenKakuGothicNew-Medium.ttf'), weight: 500 as const, style: 'normal' as const },
];
const img = (p: string) => {
  const ext = path.extname(p).slice(1).replace('jpg', 'jpeg');
  return `data:image/${ext};base64,` + fs.readFileSync(path.join(root, 'public', p)).toString('base64');
};

// satori の書き方（React の要素と同じ形）を短く書くための道具
const h = (type: string, style: Record<string, any>, ...children: any[]): any => ({
  type, props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) },
});
const lines = (s: string, style: Record<string, any>) => s.split('\n').filter(Boolean).map((l) => h('div', style, l));

const TONES: Record<string, string[]> = {
  kinari: ['#FBF8F2', '#EFE6D6', '#E6DAC5'],
  sora: ['#F4F1EA', '#DCE3E2', '#C9D3D1'],
  tsuchi: ['#F1E7DA', '#DFCDB8', '#CDB79C'],
  mori: ['#F2F1E8', '#DCE0CC', '#C5CCB0'],
  yuuhi: ['#F7F2EA', '#F3E9DD', '#F6DFC8'],
};
const INK = '#3A332C', SUB = '#6B6157', ACCENT = '#9A5536';

export async function storyPng(card: any): Promise<Buffer> {
  const by = card.kind === 'own' ? 'めぐみ' : (card.by || '作者不明');
  const en = card.en ?? '';
  const long = en.length > 110;
  let main: any;
  if (card.image) {
    // めぐみの写真とことば：写真（ことば入り）を大きく、下に英語
    main = h('div', { flexDirection: 'column', alignItems: 'center' },
      h('img', { width: 900, height: 900, borderRadius: 14, objectFit: 'cover' }, ) ,
      h('div', { flexDirection: 'column', alignItems: 'center', marginTop: 56, fontFamily: 'Corm', fontStyle: 'italic', fontSize: 46, lineHeight: 1.4, color: INK, textAlign: 'center' }, lines(en, { justifyContent: 'center' })),
      h('div', { marginTop: 24, fontFamily: 'Corm', fontStyle: 'italic', fontSize: 34, color: SUB }, `— ${by}`),
    );
    main.props.children[0].props.src = img(card.image);
  } else {
    const t = TONES[card.bg?.tone ?? 'kinari'] ?? TONES.kinari;
    main = h('div', { flexDirection: 'column', alignItems: 'center', width: 900 },
      h('div', { flexDirection: 'column', justifyContent: 'center', width: 900, height: 860, padding: '0 80px', borderRadius: 14,
        backgroundImage: `linear-gradient(160deg, ${t[0]} 0%, ${t[1]} 60%, ${t[2]} 100%)` },
        h('div', { flexDirection: 'column', fontFamily: 'Corm', fontStyle: 'italic', fontSize: long ? 52 : 70, lineHeight: 1.4, color: INK }, lines(en, {})),
        h('div', { marginTop: 48, fontFamily: 'Corm', fontStyle: 'italic', fontSize: 40, color: SUB, letterSpacing: 2 }, `— ${by}`),
      ),
      card.ja ? h('div', { flexDirection: 'column', alignItems: 'center', width: 900, marginTop: 56, fontFamily: 'Klee', fontSize: long ? 36 : 44, lineHeight: 1.7, color: INK, textAlign: 'center' },
        lines(card.ja, { justifyContent: 'center' })) : null,
    );
  }
  const tree = h('div', { width: 1080, height: 1920, flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '200px 90px 220px', backgroundColor: '#F7F3EC' },
    h('div', { fontFamily: 'Zen', fontSize: 34, letterSpacing: 8, color: ACCENT }, '今日のお守りカード'),
    main,
    h('div', { alignItems: 'center' },
      h('img', { width: 72, height: 72, marginRight: 20 }),
      h('div', { fontFamily: 'Klee', fontSize: 40, color: INK }, '心をほぐす・心のヨガ'),
    ),
  );
  tree.props.children[2].props.children[0].props.src = img('/lotus.png');
  const svg = await satori(tree, { width: 1080, height: 1920, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1080 } }).render().asPng();
}
