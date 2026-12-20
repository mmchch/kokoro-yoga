// ふだんは dist のページをそのまま返す。/api/marks だけここで受ける
// /api/marks：ストーリーズ用ページの「出した印」を、どの端末からも同じに見られるよう Cloudflare KV に置く
const KEY = 'story-marks';
const OK = /^[a-z0-9-]{1,80}:(story|reel)$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/marks') return env.ASSETS.fetch(req);
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    const marks = (await env.MARKS.get(KEY, 'json')) || {};
    if (req.method === 'GET') return json(marks);
    if (req.method === 'POST') {
      let body;
      try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
      // { set: { "カードid:story": "12/21", "カードid:reel": null, ... } }  null は印を消す
      const set = body && typeof body.set === 'object' ? body.set : {};
      let n = 0;
      for (const [k, v] of Object.entries(set)) {
        if (!OK.test(k) || ++n > 200) continue;
        if (v === null) delete marks[k];
        else if (typeof v === 'string' && v.length <= 10) marks[k] = v;
      }
      await env.MARKS.put(KEY, JSON.stringify(marks));
      return json(marks);
    }
    return json({ error: 'method' }, 405);
  },
};
