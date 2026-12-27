// AI英会話・お話づくり（どちらも Gemini）を止めているか（2026-12-27 さんだー決定）。
// Gemini API の規約「Age Requirements」で、18歳未満が使うアプリには組みこめないため。
// サーバー側（supabase/functions/gemini）も同時に止めてある。ここだけ false にしても動かない。
// 別のAIに切りかえるときは、そのAIの年齢の決まりを確かめてから戻す。
export const AI_PAUSED: boolean = true;

/** お休み中の画面（/ai・/story）への行き先か */
export const isPausedRoute = (route: string | undefined): boolean =>
  AI_PAUSED && !!route && /^#?\/(ai|story)(?=[/?]|$)/.test(route);
