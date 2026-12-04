// 紹介動画用のデモ版（2026-12-04）。
//
// VITE_DEMO=1 でビルドしたときだけ有効。本物のデータベースには一切つながない
// （つなぐと本物の名簿が見えてしまうため）。名前はすべて仮名。
// 公開先は個人GitHubの旧URLの下（/english-app/demo/）。子どもが使う学園のURLとは別。
// ビルドは `npm run build:demo`、公開は `npm run deploy:demo`。

export const IS_DEMO = import.meta.env.VITE_DEMO === '1';

export const DEMO_NOTICE = 'デモ版では 使えないよ（本物のアプリでは 使えます）';

// 仮名の名簿（人の名前に見えないことばにしてある）
export const DEMO_ROSTER: { id: string; name: string; grade: number; home: number; cls: 'A' | 'B' }[] = [
  ['01', 'そよかぜ', 5, 1, 'A'], ['02', 'こもれび', 5, 1, 'B'], ['03', 'あまつぶ', 5, 2, 'A'],
  ['04', 'ほしぞら', 5, 2, 'B'], ['05', 'わたぐも', 5, 3, 'A'], ['06', 'やまびこ', 5, 3, 'B'],
  ['07', 'ゆうやけ', 6, 1, 'A'], ['08', 'みずたま', 6, 1, 'B'], ['09', 'どんぐり', 6, 2, 'A'],
  ['10', 'かざぐるま', 6, 2, 'B'], ['11', 'あさがお', 6, 3, 'A'], ['12', 'まつぼっくり', 6, 3, 'B'],
].map(([id, name, grade, home, cls]) => ({ id, name, grade, home, cls } as any));

// デモで最初から持っているポイント（ショップなどを見せられるように）
export const DEMO_START_POINTS = 1500;

/** デモ版のサーバー呼び出しは、外に出さずにその場で「空っぽ」を返す */
export const demoFetch: typeof fetch = async (input) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.includes('/functions/v1/')) {
    return new Response(JSON.stringify({ error: DEMO_NOTICE, code: 'demo' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } });
};

/** 同じ場所（旧URL）に昔の本物の記録が残っていても出さないよう、デモの初回に端末の記録を消す */
export const prepareDemoStorage = () => {
  if (!IS_DEMO) return;
  try {
    if (localStorage.getItem('demo_v1') !== '1') {
      localStorage.clear();
      localStorage.setItem('demo_v1', '1');
    }
  } catch { /* 使えない環境ならそのまま */ }
};
