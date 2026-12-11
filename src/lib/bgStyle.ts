// 背景写真を画面全体（body）に敷く。Layout（ふだん）とショップ（おためし・大きさ調整）の両方で使う。
//
// 大きさ・位置は子どもが自分で決められる（子どもの声 2026-12-11「大きさの問題でつけられない。伸び縮みできるように」）。
//   size：null＝画面いっぱい（cover）。数字＝画面の横はばに対する%（30〜300）
//   x, y：写真のどこを見せるか（0〜100。50＝まんなか）

export interface BgFit { size: number | null; x: number; y: number; }
export const DEFAULT_FIT: BgFit = { size: null, x: 50, y: 50 };

export const applyBodyBackground = (url: string | null, fit?: BgFit | null) => {
  const b = document.body.style;
  if (!url) {
    b.backgroundImage = ''; b.backgroundSize = ''; b.backgroundPosition = ''; b.backgroundRepeat = ''; b.backgroundAttachment = '';
    return;
  }
  const f = fit || DEFAULT_FIT;
  // 白の半透明を重ねて、文字を読みやすくする
  b.backgroundImage = `linear-gradient(rgba(255,255,255,0.82), rgba(255,255,255,0.82)), url("${url}")`;
  b.backgroundSize = f.size ? `auto, ${f.size}% auto` : 'auto, cover';
  b.backgroundPosition = `center, ${f.x}% ${f.y}%`;
  b.backgroundRepeat = 'repeat, no-repeat';
  b.backgroundAttachment = 'fixed';
};
