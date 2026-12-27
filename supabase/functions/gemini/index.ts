// AI英会話・お話づくりは停止中（2026-12-27）。
// Gemini API の規約で、18歳未満が使うアプリには組みこめないため、Gemini を呼ばずに断るだけにしてある。
// 元の中継コードは git の 54121b8 にある。
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: HEADERS });
  return new Response(JSON.stringify({ error: 'この機能はお休み中だよ', code: 'paused' }), { status: 503, headers: HEADERS });
});
