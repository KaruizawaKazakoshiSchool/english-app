import type React from 'react';
// ごほうびショップのカタログ。学習の注意を奪わない低刺激なごほうび。
export interface ShopItem { id: string; emoji: string; name: string; desc: string; price: number; }

export const TITLES: ShopItem[] = [
  { id: 't-phonics', emoji: '🔤', name: 'フォニックスの旅人', desc: '音のぼうけんに出た証', price: 100 },
  { id: 't-talk', emoji: '🗣️', name: 'トーキング・スター', desc: '会話をがんばる人', price: 150 },
  { id: 't-bento', emoji: '🍱', name: 'ベントーマスター', desc: '世界の料理博士', price: 150 },
  { id: 't-word', emoji: '📚', name: 'たんごハンター', desc: '単語を集める人', price: 200 },
  { id: 't-mic', emoji: '🎤', name: '発音キング', desc: '発音チェックの達人', price: 300 },
  { id: 't-trophy', emoji: '🏆', name: 'レジェンド', desc: 'つよい。', price: 500 },
  { id: 't-star', emoji: '🌟', name: 'スーパースター', desc: 'かがやいている', price: 800 },
  { id: 't-dragon', emoji: '🐉', name: 'ドラゴンマスター', desc: '最高位のあかし', price: 1500 },
  // かわいい系（子どもの声 2026-09-16）。英語の称号にして、説明に意味を書く＝買うついでに1語覚える
  { id: 't-rainbow', emoji: '🌈', name: 'Rainbow Friend', desc: 'rainbow＝にじ。にじ色のなかま', price: 100 },
  { id: 't-clover', emoji: '🍀', name: 'Lucky Clover', desc: 'lucky＝運がいい。しあわせのクローバー', price: 100 },
  { id: 't-cloud', emoji: '☁️', name: 'Fluffy Cloud', desc: 'fluffy＝ふわふわ。ふわふわの雲', price: 150 },
  { id: 't-bunny', emoji: '🐰', name: 'Happy Bunny', desc: 'bunny＝うさちゃん。ごきげんうさぎ', price: 150 },
  { id: 't-moon', emoji: '🌙', name: 'Moon Dreamer', desc: 'dreamer＝夢を見る人。月の夢みる人', price: 200 },
  { id: 't-twinkle', emoji: '⭐', name: 'Twinkle Star', desc: 'twinkle＝きらきら光る。きらきら星', price: 200 },
  { id: 't-cookie', emoji: '🍪', name: 'Sweet Cookie', desc: 'sweet＝あまい。あまいクッキー', price: 200 },
  { id: 't-panda', emoji: '🐼', name: 'Sleepy Panda', desc: 'sleepy＝ねむい。ねむねむパンダ', price: 250 },
  { id: 't-heart', emoji: '🎀', name: 'Sweet Heart', desc: 'sweetheart＝大切な人', price: 250 },
  { id: 't-cat', emoji: '🐱', name: 'Little Kitty', desc: 'kitty＝子ねこ。ちいさな子ねこ', price: 300 },
  { id: 't-dog', emoji: '🐶', name: 'Lovely Puppy', desc: 'puppy＝子犬。かわいい子犬', price: 300 }, // 子どもの声 2026-10-07
  // 動物の称号（子どもの声 2026-10-16「称号に動物系の称号がほしい」）
  { id: 't-fox', emoji: '🦊', name: 'Clever Fox', desc: 'clever＝かしこい。かしこいキツネ', price: 300 },
  { id: 't-penguin', emoji: '🐧', name: 'Cool Penguin', desc: 'cool＝かっこいい。かっこいいペンギン', price: 300 },
  { id: 't-koala', emoji: '🐨', name: 'Cozy Koala', desc: 'cozy＝ぬくぬく。ぬくぬくコアラ', price: 300 },
  { id: 't-hamster', emoji: '🐹', name: 'Tiny Hamster', desc: 'tiny＝とても小さい。ちびハムスター', price: 300 },
  { id: 't-owl', emoji: '🦉', name: 'Wise Owl', desc: 'wise＝ものしり。ものしりフクロウ', price: 300 },
  { id: 't-lion', emoji: '🦁', name: 'Brave Lion', desc: 'brave＝ゆうかん。ゆうかんなライオン', price: 300 },
  { id: 't-redpanda', emoji: '🦝', name: 'Red Panda', desc: 'red panda＝レッサーパンダ（レッサーパンダの絵文字はまだ世界にないので、にている🦝で）', price: 300 }, // 子どもの声 2026-12-08
  { id: 't-bubble', emoji: '🫧', name: 'Soda Bubble', desc: 'bubble＝あわ。ラムネのしゅわしゅわ', price: 100 }, // 子どもの声 2026-10-23「ラムネの🫧を100Pくらいで」
];

// 今月限定の称号。その月のあいだだけ買える。買ったら月が変わっても持ったまま・つけられる。
// month は 1〜12。毎年くり返す（来年の同じ月にまた出る）。
export interface SeasonalTitle extends ShopItem { month: number; }
export const SEASONAL_TITLES: SeasonalTitle[] = [
  { month: 1, id: 's-01', emoji: '🎍', name: 'New Year Hero', desc: 'new year＝新年。お正月のヒーロー', price: 250 },
  { month: 2, id: 's-02', emoji: '⛄', name: 'Snow Buddy', desc: 'buddy＝なかま。雪だるまのなかま', price: 250 },
  { month: 3, id: 's-03', emoji: '🌸', name: 'Cherry Blossom', desc: 'cherry blossom＝さくらの花', price: 250 },
  { month: 4, id: 's-04', emoji: '🌷', name: 'Spring Sprout', desc: 'sprout＝芽。春の新しい芽', price: 250 },
  { month: 5, id: 's-05', emoji: '🎏', name: 'Carp Streamer', desc: 'carp streamer＝こいのぼり', price: 250 },
  { month: 6, id: 's-06', emoji: '☔', name: 'Rainy Frog', desc: 'rainy＝雨の。雨がすきなカエル', price: 250 },
  { month: 7, id: 's-07', emoji: '🎋', name: 'Wish Star', desc: 'wish＝ねがい。七夕のねがい星', price: 250 },
  { month: 8, id: 's-08', emoji: '🍉', name: 'Summer Splash', desc: 'splash＝パシャッ。夏の水しぶき', price: 250 },
  { month: 9, id: 's-09', emoji: '🎑', name: 'Moon Bunny', desc: 'moon＝月。お月見うさぎ', price: 250 },
  { month: 10, id: 's-10', emoji: '🎃', name: 'Pumpkin Ghost', desc: 'pumpkin＝かぼちゃ。ハロウィンのおばけ', price: 250 },
  { month: 11, id: 's-11', emoji: '🍁', name: 'Maple Leaf', desc: 'maple leaf＝もみじの葉', price: 250 },
  { month: 12, id: 's-12', emoji: '🎄', name: 'Snowy Santa', desc: 'snowy＝雪の。雪の日のサンタ', price: 250 },
];

// 名前のわく色（子どもの声 2026-09-22「共有のホーム画面の自分の名前の枠の色を変えたい」）。
// ログイン画面（名前をえらぶ画面）で、自分のタイルのふちの色が変わる。
export interface FrameItem extends ShopItem { color: string; }
export const FRAMES: FrameItem[] = [
  { id: 'fr-pink', emoji: '🩷', name: 'ピンクのわく', desc: '名前のふちが ピンクに', price: 200, color: '#ec4899' },
  { id: 'fr-gold', emoji: '💛', name: 'ゴールドのわく', desc: '名前のふちが 金色に', price: 300, color: '#f59e0b' },
  { id: 'fr-mint', emoji: '💚', name: 'ミントのわく', desc: '名前のふちが 黄緑に', price: 200, color: '#10b981' },
  { id: 'fr-sky', emoji: '💙', name: 'そらのわく', desc: '名前のふちが 水色に', price: 200, color: '#38bdf8' },
  { id: 'fr-purple', emoji: '💜', name: 'むらさきのわく', desc: '名前のふちが むらさきに', price: 200, color: '#8b5cf6' },
  { id: 'fr-rainbow', emoji: '🌈', name: 'にじのわく', desc: '名前のふちが にじ色に', price: 600, color: 'rainbow' },
  // 2026-12-11 追加（子どもの声「名前の枠、全然更新がない」）。色の帯（グラデ）も使える
  { id: 'fr-red', emoji: '❤️', name: 'あかのわく', desc: '名前のふちが 赤に', price: 200, color: '#ef4444' },
  { id: 'fr-black', emoji: '🖤', name: 'くろのわく', desc: '名前のふちが 黒に（かっこいい）', price: 200, color: '#1e293b' },
  { id: 'fr-yuyake', emoji: '🌇', name: 'ゆうやけのわく', desc: 'オレンジ→ピンクの グラデ', price: 400, color: 'linear-gradient(90deg,#fb923c,#f472b6)' },
  { id: 'fr-umi', emoji: '🌊', name: 'うみのわく', desc: '水色→青の グラデ', price: 400, color: 'linear-gradient(90deg,#67e8f9,#2563eb)' },
  { id: 'fr-yume', emoji: '🦄', name: 'ゆめいろのわく', desc: 'むらさき→ピンク→水色の グラデ', price: 500, color: 'linear-gradient(90deg,#a78bfa,#f472b6,#7dd3fc)' },
  { id: 'fr-kin', emoji: '👑', name: 'きんぴかのわく', desc: '金→白→金の ぴかぴか', price: 800, color: 'linear-gradient(90deg,#b45309,#fde68a,#f59e0b,#fef3c7,#b45309)' },
];

// 月ごとの限定わく（子どもの声 2026-12-09「名前の枠にも期間限定を」）。その月だけ買える・買ったらずっと使える
export interface SeasonalFrame extends FrameItem { month: number; }
export const SEASONAL_FRAMES: SeasonalFrame[] = [
  { month: 1, id: 'sf-01', emoji: '🎍', name: 'お正月のわく', desc: '赤→金の おめでたい色', price: 400, color: 'linear-gradient(90deg,#dc2626,#facc15,#dc2626)' },
  { month: 2, id: 'sf-02', emoji: '⛄', name: 'ゆきのわく', desc: '白→水色の 雪の色', price: 400, color: 'linear-gradient(90deg,#e0f2fe,#7dd3fc,#e0f2fe)' },
  { month: 3, id: 'sf-03', emoji: '🌸', name: 'さくらのわく', desc: 'さくら色→白', price: 400, color: 'linear-gradient(90deg,#f9a8d4,#fff1f2,#f9a8d4)' },
  { month: 4, id: 'sf-04', emoji: '🌷', name: 'はるのわく', desc: '黄緑→ピンクの 春', price: 400, color: 'linear-gradient(90deg,#a3e635,#f9a8d4)' },
  { month: 5, id: 'sf-05', emoji: '🎏', name: 'こいのぼりのわく', desc: '青→赤の こいのぼり', price: 400, color: 'linear-gradient(90deg,#2563eb,#ef4444)' },
  { month: 6, id: 'sf-06', emoji: '☔', name: 'あじさいのわく', desc: '青→むらさきの あじさい', price: 400, color: 'linear-gradient(90deg,#60a5fa,#a78bfa)' },
  { month: 7, id: 'sf-07', emoji: '🎋', name: 'たなばたのわく', desc: '夜の紺→星の金', price: 400, color: 'linear-gradient(90deg,#1e3a8a,#facc15,#1e3a8a)' },
  { month: 8, id: 'sf-08', emoji: '🍉', name: 'すいかのわく', desc: '緑→赤の すいか', price: 400, color: 'linear-gradient(90deg,#16a34a,#f87171)' },
  { month: 9, id: 'sf-09', emoji: '🎑', name: 'おつきみのわく', desc: '紺→月の黄色', price: 400, color: 'linear-gradient(90deg,#312e81,#fde047)' },
  { month: 10, id: 'sf-10', emoji: '🎃', name: 'ハロウィンのわく', desc: 'オレンジ→むらさき', price: 400, color: 'linear-gradient(90deg,#f97316,#7c3aed)' },
  { month: 11, id: 'sf-11', emoji: '🍁', name: 'もみじのわく', desc: '黄色→オレンジ→赤', price: 400, color: 'linear-gradient(90deg,#facc15,#f97316,#dc2626)' },
  { month: 12, id: 'sf-12', emoji: '🎄', name: 'クリスマスのわく', desc: '緑→白→赤の クリスマスグラデ', price: 400, color: 'linear-gradient(90deg,#16a34a,#ffffff,#dc2626)' },
];
export const seasonalFramesThisMonth = () => SEASONAL_FRAMES.filter(f => f.month === currentMonth());
export const findFrame = (id: string | null | undefined): FrameItem | null =>
  FRAMES.find(f => f.id === id) || SEASONAL_FRAMES.find(f => f.id === id) || null;

// 名前の文字の色（子どもの声 2026-12-15「枠じゃないんだけど、名前が書いてある色を変えてほしい」）。
// 上の「こんにちは、◯◯さん！」の名前の部分の色が変わる。グラデは文字に色の帯をのせる
export interface NameColorItem extends ShopItem { color: string; }
export const NAME_COLORS: NameColorItem[] = [
  { id: 'nc-pink', emoji: '🩷', name: 'ピンクの名前', desc: '名前の文字が ピンクに', price: 200, color: '#db2777' },
  { id: 'nc-red', emoji: '❤️', name: 'あかの名前', desc: '名前の文字が 赤に', price: 200, color: '#dc2626' },
  { id: 'nc-orange', emoji: '🧡', name: 'オレンジの名前', desc: '名前の文字が オレンジに', price: 200, color: '#ea580c' },
  { id: 'nc-green', emoji: '💚', name: 'みどりの名前', desc: '名前の文字が 緑に', price: 200, color: '#059669' },
  { id: 'nc-blue', emoji: '💙', name: 'あおの名前', desc: '名前の文字が 青に', price: 200, color: '#2563eb' },
  { id: 'nc-purple', emoji: '💜', name: 'むらさきの名前', desc: '名前の文字が むらさきに', price: 200, color: '#7c3aed' },
  { id: 'nc-black', emoji: '🖤', name: 'くろの名前', desc: '名前の文字が 黒に', price: 200, color: '#111827' },
  { id: 'nc-rainbow', emoji: '🌈', name: 'にじ色の名前', desc: '名前の文字が にじ色に', price: 600, color: 'linear-gradient(90deg,#ef4444,#f59e0b,#10b981,#3b82f6,#8b5cf6)' },
  { id: 'nc-gold', emoji: '👑', name: 'きんぴかの名前', desc: '名前の文字が 金色に ぴかぴか', price: 800, color: 'linear-gradient(90deg,#b45309,#f59e0b,#fde68a,#f59e0b,#b45309)' },
];
export const findNameColor = (id: string | null | undefined): NameColorItem | null => NAME_COLORS.find(c => c.id === id) || null;
export const nameColorStyle = (color: string | null | undefined): React.CSSProperties => {
  if (!color) return {};
  return color.startsWith('linear-gradient')
    ? { backgroundImage: color, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }
    : { color };
};

// わくの色 → ふちのスタイル（'#xxxxxx' は単色、'rainbow' と 'linear-gradient(...)' は色の帯）
const RAINBOW = 'linear-gradient(90deg,#f87171,#fbbf24,#34d399,#60a5fa,#a78bfa)';
export const frameBorder = (color: string | null | undefined, width = 4): Record<string, string> => {
  if (!color) return {};
  const grad = color === 'rainbow' ? RAINBOW : color.startsWith('linear-gradient') ? color : null;
  return grad ? { border: `${width}px solid transparent`, borderImage: `${grad} 1` } : { border: `${width}px solid ${color}` };
};

// 今月限定の着せ替え（2026-10〜）。称号と同じく、その月だけ買えて、買ったものはずっと使える。
export const SEASONAL_THEMES: SeasonalTitle[] = [
  { month: 10, id: 'th-halloween', emoji: '🎃', name: 'ハロウィンテーマ', desc: 'オレンジとむらさきの、ちょっとこわい夜', price: 400 },
  { month: 11, id: 'th-momiji', emoji: '🍁', name: 'もみじグラデ', desc: '黄色→オレンジ→赤の、秋の画面', price: 400 },
  { month: 12, id: 'th-xmas', emoji: '🎄', name: 'クリスマスグラデ', desc: 'もみの木の緑→雪の白→サンタの赤', price: 400 },
];
export const seasonalThemesThisMonth = () => SEASONAL_THEMES.filter(t => t.month === currentMonth());

export const currentMonth = () => new Date().getMonth() + 1;
export const seasonalThisMonth = () => SEASONAL_TITLES.filter(t => t.month === currentMonth());

export const THEMES: ShopItem[] = [
  { id: 'th-sakura', emoji: '🌸', name: 'さくらテーマ', desc: 'ピンクの画面', price: 250 },
  { id: 'th-umi', emoji: '🌊', name: 'うみテーマ', desc: '青い画面', price: 250 },
  { id: 'th-mori', emoji: '🌲', name: 'もりテーマ', desc: '緑の画面', price: 250 },
  { id: 'th-yozora', emoji: '🌌', name: 'よぞらテーマ', desc: '夜空のダーク画面', price: 400 },
  { id: 'th-gold', emoji: '👑', name: 'ゴールドテーマ', desc: '金ぴか。えらい。', price: 800 },
  { id: 'th-fuji', emoji: '💜', name: 'ふじいろテーマ', desc: 'やさしい紫の画面', price: 250 },
  { id: 'th-ruby', emoji: '💎', name: 'ルビーテーマ', desc: '深い赤の画面', price: 400 },
  { id: 'th-mikan', emoji: '🍊', name: 'みかんテーマ', desc: 'オレンジの画面', price: 250 },
  { id: 'th-sora', emoji: '☁️', name: 'そらいろテーマ', desc: '水色の画面', price: 250 },
  { id: 'th-sumi', emoji: '🖤', name: 'すみテーマ', desc: '黒と白のかっこいい画面', price: 400 },
  // グラデーション（子どもの声 2026-09-20）。背景の色が すこしずつ 変わる
  { id: 'th-yuyake', emoji: '🌇', name: 'ゆうやけグラデ', desc: 'オレンジ→ピンクの空', price: 500 },
  { id: 'th-umizora', emoji: '🌅', name: 'うみぞらグラデ', desc: '水色→青むらさきの空', price: 500 },
  { id: 'th-mint', emoji: '🍈', name: 'ミントグラデ', desc: '黄緑→水色のさわやか', price: 500 },
  { id: 'th-yume', emoji: '🦄', name: 'ゆめいろグラデ', desc: 'むらさき→ピンク→水色', price: 600 },
  // 青系をもっと（子どもの声 2026-10-03）
  { id: 'th-shinkai', emoji: '🌃', name: 'しんかいテーマ', desc: '深い紺色のダーク画面', price: 400 },
  { id: 'th-ramune', emoji: '🫧', name: 'ラムネテーマ', desc: '明るい水色〜青緑', price: 250 },
  { id: 'th-sapphire', emoji: '💠', name: 'サファイアグラデ', desc: '青→あい色の宝石', price: 500 },
  // 白い冬のテーマ・グラデーションをもっと（子どもの声 2026-10-07）
  { id: 'th-yuki', emoji: '❄️', name: 'ゆきテーマ', desc: '白と水色の 冬の画面', price: 300 },
  { id: 'th-aurora', emoji: '🌌', name: 'オーロラグラデ', desc: '緑→青→むらさきの夜空', price: 600 },
  { id: 'th-momo', emoji: '🍑', name: 'ももグラデ', desc: 'もも色→ピンクの やさしい色', price: 500 },
  { id: 'th-soda', emoji: '🍋', name: 'レモンソーダグラデ', desc: '黄色→水色の しゅわしゅわ', price: 500 },
];

// カタログからidで引く（表示や称号絵文字の解決に使う）
export const findTitle = (id: string | null | undefined) =>
  TITLES.find(t => t.id === id) || SEASONAL_TITLES.find(t => t.id === id) || null;
export const findTheme = (id: string | null | undefined) =>
  THEMES.find(t => t.id === id) || SEASONAL_THEMES.find(t => t.id === id) || null;

// 背景画像を使えるようにするポイント（最初の1回だけ）。
// 買ったあとは「つける／けす」は無料。写真の入れかえは BG_REPLACE_PRICE。
// ※ 以前は“つけるたび”に消費していたので、けすと再課金になり、
//   実質つけっぱなしにするしかなかった（子どもからの要望で変更）。
export const BG_PRICE = 1000;
// 写真を新しい写真に買い直すときのポイント（子どもの声 2026-10-05）。前の写真は上書きされる。
export const BG_REPLACE_PRICE = 1000;

// 背景の持ち物は「1人1枚」。保存先も {studentId}.jpg の上書きなので増えない。
export const BG_UNLOCK_ID = 'bg-unlock';       // 買ったかどうかの印（owned に入る）
export const BG_MAX_INPUT_MB = 12;             // これより大きい写真は受け取らない
export const BG_MAX_STORED_KB = 900;           // 保存する画像はこのサイズ以下まで圧縮する

// クラスの木：TREE_STEP ポイントごとに1段階成長（最大10段階）
export const TREE_STAGES = ['🌱', '🌿', '🪴', '🌳', '🌳✨', '🌸🌳', '🌸🌳✨', '🍎🌳', '🍎🌳✨', '🏆🌳'];
export const TREE_STEP = 500;
