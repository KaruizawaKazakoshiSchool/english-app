// 📒 冊子ポイント：スタッフがダッシュボードからまとめて足したポイントの記録と、子ども側のお知らせ。
// 記録は clear_counts の "booklet:項目名|ポイント"（値＝ceil(P/60)。DBの見張りを通すためのクリア回数）。
import { showToast } from '../components/ui/Toast';

export const BOOKLET_PREFIX = 'booklet:';

export const bookletKey = (label: string, amount: number) => `${BOOKLET_PREFIX}${label}|${amount}`;

export const parseBookletKey = (key: string): { label: string; amount: number } | null => {
  if (!key.startsWith(BOOKLET_PREFIX)) return null;
  const body = key.slice(BOOKLET_PREFIX.length);
  const i = body.lastIndexOf('|');
  if (i < 0) return null;
  return { label: body.slice(0, i), amount: parseInt(body.slice(i + 1), 10) || 0 };
};

// DBから取りこんだ clear_counts に、この端末でまだ見せていない冊子ポイントがあればお知らせする
export const notifyBookletPoints = (studentId: string, clearCounts: Record<string, number> | null | undefined) => {
  if (!clearCounts) return;
  const seenKey = `bookletSeen_${studentId}`;
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(seenKey) || '[]'); } catch { seen = []; }
  const fresh = Object.keys(clearCounts).filter(k => k.startsWith(BOOKLET_PREFIX) && !seen.includes(k));
  if (fresh.length === 0) return;
  localStorage.setItem(seenKey, JSON.stringify([...seen, ...fresh]));
  // ログイン直後は通知の受け口がまだ無いことがあるので、少し待ってから出す
  fresh.forEach((k, n) => {
    const p = parseBookletKey(k);
    if (p) setTimeout(() => showToast(`📒 冊子「${p.label}」 ＋${p.amount}ポイント！`, 'points'), 1500 + n * 2500);
  });
};
