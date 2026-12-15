import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../../hooks/useShop';
import { Button } from '../ui/Button';
import { ArrowLeft, Star } from 'lucide-react';
import { applyBodyBackground, DEFAULT_FIT, type BgFit } from '../../lib/bgStyle';
import { SEASONAL_THEMES, seasonalThemesThisMonth, findTheme, findTitle, FRAMES, SEASONAL_FRAMES, seasonalFramesThisMonth, frameBorder, findFrame, NAME_COLORS, findNameColor, nameColorStyle, TITLES, THEMES, SEASONAL_TITLES, seasonalThisMonth, currentMonth, BG_PRICE, BG_REPLACE_PRICE, BG_UNLOCK_ID, BG_MAX_INPUT_MB, BG_MAX_STORED_KB, type ShopItem } from '../../data/shopItems';
import { supabase } from '../../lib/supabase';
import { ensureSpendAllowed } from '../../lib/spendPin';
import { SpendLockedNotice } from '../ui/SpendGate';
import { useAppSettings } from '../../hooks/useAppSettings';

type Tab = 'title' | 'theme' | 'frame' | 'bg';

// 読み込んだ写真を、指定の大きさ・品質でJPEGにする
const toJpeg = (img: HTMLImageElement, max: number, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    let { width, height } = img;
    if (width > max || height > max) {
      const r = Math.min(max / width, max / height);
      width = Math.round(width * r); height = Math.round(height * r);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('no ctx'));
    ctx.drawImage(img, 0, 0, width, height);
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/jpeg', quality);
  });

const loadImage = (file: File): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img load failed')); };
  img.src = url;
});

// 保存サイズが上限（BG_MAX_STORED_KB）に収まるまで、段階的に小さく・粗くする。
// 大きな写真をそのまま貯めないための歯止め。1人1枚しか持てないので、
// これで保存容量は「人数 × 1MB弱」で頭打ちになる。
const compressImage = async (file: File): Promise<Blob> => {
  const img = await loadImage(file);
  const steps: [number, number][] = [[1600, 0.8], [1280, 0.7], [1024, 0.6], [800, 0.5]];
  let last: Blob | null = null;
  for (const [max, q] of steps) {
    last = await toJpeg(img, max, q);
    if (last.size <= BG_MAX_STORED_KB * 1024) return last;
  }
  return last!; // ここまで縮めれば十分小さい
};

export const Shop: React.FC = () => {
  const navigate = useNavigate();
  const { shop, balance, buy, equipTitle, setNameEmoji, setHidden, equipTheme, equipFrame, setNameColor, setBackgroundImage, setBackgroundOn, setBackgroundFit } = useShop();
  const { salePercent, saleLabel } = useAppSettings();
  const [tab, setTab] = useState<Tab>('title');
  // 「持っているものだけ」表示（子どもの声 2026-10-17「自分がもう持ってるものの枠が欲しい。いちいち探すの大変」）
  const [onlyOwned, setOnlyOwned] = useState(false);
  // 「持っていないものだけ」（子どもの声 2026-12-15）。次に何を買うか選ぶとき用。上と同時にはつけない
  const [notOwnedOnly, setNotOwnedOnly] = useState(false);
  // 着せ替えの「おためし」。このページにいる間だけ見た目を変える（買わなくても試せる）。
  const [previewTheme, setPreviewTheme] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string | null>(null);   // 称号のおためし（子どもの声 2026-09-15）
  const [previewFrame, setPreviewFrame] = useState<string | null>(null);   // 名前のわくのおためし
  const [previewNameColor, setPreviewNameColor] = useState<string | null>(null);   // 名前の文字の色のおためし
  useEffect(() => {
    const root = document.documentElement;
    // グラデーションの着せ替えは、背景の絵としても敷く（おためし中も見えるように）
    const applyGradient = () => {
      const has = getComputedStyle(root).getPropertyValue('--theme-gradient').trim() !== '';
      document.body.classList.toggle('has-theme-gradient', has && !!root.dataset.theme && !(shop.bgImage && shop.bgOn));
    };
    root.dataset.theme = previewTheme ?? (shop.equippedTheme || '');
    applyGradient();
    return () => { root.dataset.theme = shop.equippedTheme || ''; applyGradient(); }; // ページを出たら元にもどす
  }, [previewTheme, shop.equippedTheme]);
  useEffect(() => { if (tab !== 'theme') setPreviewTheme(null); }, [tab]);
  useEffect(() => { if (tab !== 'frame') { setPreviewFrame(null); setPreviewNameColor(null); } }, [tab]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const studentId = localStorage.getItem('studentId');

  const owned = (id: string) => shop.owned.includes(id);
  // しまったもの（子どもの声 2026-12-08「持っているものを手放せるように」）。ポイントはもどらない・いつでも無料で出せる
  const isHidden = (id: string) => (shop.hidden || []).includes(id);
  const shown = (id: string) => owned(id) && !isHidden(id);
  const vis = (id: string) => onlyOwned ? shown(id) : notOwnedOnly ? !owned(id) : true;
  const hiddenCount = (shop.hidden || []).filter(owned).length;
  const handleHide = (item: ShopItem) => {
    if (!window.confirm(`「${item.name}」を しまう？\n持ち物の一覧から 見えなくなるよ。ポイントは もどらないけど、「📦 そうこ」から いつでも無料で 出せるよ。`)) return;
    setHidden(item.id, true);
  };

  const handleBuy = async (item: ShopItem) => {
    const price = Math.max(1, Math.round(item.price * (100 - salePercent) / 100));
    if (!window.confirm(`「${item.name}」を ${price}P で かいますか？`)) return;
    if (!(await ensureSpendAllowed())) return;   // 合言葉（なりすまし対策）
    buy({ ...item, price });                      // セール中はその値段で買える
  };

  const bgUnlocked = shop.owned.includes(BG_UNLOCK_ID);
  // タブごとに 持っている数（「持っているものだけ」で何も出ないとき、どのタブにあるか分かるように）
  const ownedCount = {
    title: [...TITLES, ...SEASONAL_TITLES].filter(t => shown(t.id)).length,
    theme: [...THEMES, ...SEASONAL_THEMES].filter(t => shown(t.id)).length,
    frame: [...FRAMES, ...SEASONAL_FRAMES, ...NAME_COLORS].filter(f => shown(f.id)).length,
  };

  // 背景の おためし（買う前に 画面に敷いてみる）と 大きさ・位置の調整（子どもの声 2026-12-11）
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [fitDraft, setFitDraft] = useState<BgFit>(DEFAULT_FIT);
  const startPreview = (file: File) => {
    if (file.size > BG_MAX_INPUT_MB * 1024 * 1024) {
      setUploadMsg(`この写真は大きすぎるよ（${BG_MAX_INPUT_MB}MBまで）。ちがう写真を選んでね`);
      setTimeout(() => setUploadMsg(''), 6000); return;
    }
    if (pending) URL.revokeObjectURL(pending.url);
    setAdjusting(false);
    setPending({ file, url: URL.createObjectURL(file) });
    setFitDraft(DEFAULT_FIT);
  };
  const cancelPreview = () => {
    setPending(p => { if (p) URL.revokeObjectURL(p.url); return null; });
    setAdjusting(false);
  };
  useEffect(() => {
    const url = pending?.url ?? (adjusting ? shop.bgImage : null);
    if (!url) return;
    document.body.classList.remove('has-theme-gradient');
    applyBodyBackground(url, fitDraft);
    return () => {
      const root = document.documentElement;
      const on = !!(shop.bgImage && shop.bgOn);
      applyBodyBackground(on ? shop.bgImage : null, shop.bgFit);
      const grad = getComputedStyle(root).getPropertyValue('--theme-gradient').trim() !== '';
      document.body.classList.toggle('has-theme-gradient', grad && !!root.dataset.theme && !on);
    };
  }, [pending, adjusting, fitDraft, shop.bgImage, shop.bgOn, shop.bgFit]);
  useEffect(() => { if (tab !== 'bg') cancelPreview(); }, [tab]);

  const handleUpload = async (file: File, fit?: BgFit) => {
    if (!supabase || !studentId) return;
    // 大きすぎる写真はそもそも受け取らない（読み込みで固まるのを防ぐ）
    if (file.size > BG_MAX_INPUT_MB * 1024 * 1024) {
      setUploadMsg(`この写真は大きすぎるよ（${BG_MAX_INPUT_MB}MBまで）。ちがう写真を選んでね`);
      setTimeout(() => setUploadMsg(''), 6000); return;
    }
    // すでに写真を持っている＝買い直し（前の写真は消えて、新しい写真に入れ替わる）
    const replacing = !!shop.bgImage;
    const cost = replacing ? BG_REPLACE_PRICE : bgUnlocked ? 0 : BG_PRICE;
    if (balance < cost) { setUploadMsg(`ポイントが 足りないよ！（${cost}P 必要）`); setTimeout(() => setUploadMsg(''), 5000); return; }
    if (!window.confirm(
      (replacing ? `この写真に 買い直すと ${cost}P 使うよ。\n今の写真は 消えて、もとに もどせないよ。\n\n`
        : cost === 0 ? 'この写真を 背景にするよ。（ポイントは かからないよ）\n\n'
        : `この写真を 背景にすると ${cost}P 使うよ。\n\n`)
      + `★ あとで 変えたくなったら、${BG_REPLACE_PRICE}P で 買い直せるよ。\n`
      + '（つけたり 消したりは、いつでも 無料でできるよ）\n\n'
      + 'この写真で いい？')) return;
    if (cost > 0 && !(await ensureSpendAllowed())) return;   // ポイントを使うときだけ合言葉
    setUploading(true); setUploadMsg('');
    try {
      const blob = await compressImage(file);
      const path = `${studentId}.jpg`; // 1人1枚。前の写真は上書きされる
      const { error } = await supabase.storage.from('backgrounds').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
      if (error) throw error;
      const { data } = supabase.storage.from('backgrounds').getPublicUrl(path);
      const ok = setBackgroundImage(`${data.publicUrl}?t=${Date.now()}`);
      if (ok) { setBackgroundFit(fit && fit.size ? fit : fit && (fit.x !== 50 || fit.y !== 50) ? fit : null); cancelPreview(); }
      setUploadMsg(ok ? (replacing ? '新しい写真に 買い直したよ！🎉' : '背景を 変えたよ！🎉') : 'ポイントが 足りなかった…');
    } catch (e) {
      setUploadMsg('アップロードできなかった…もう一度試してね');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadMsg(''), 5000);
    }
  };

  // セールの日（先生がスタッフ画面で決める。子どもの声 2026-09-21「◯◯の日は50%オフ」）
  const priceOf = (p: number) => Math.max(1, Math.round(p * (100 - salePercent) / 100));

  const ItemCard: React.FC<{ item: ShopItem; equipped: boolean; onEquip: () => void; onUnequip: () => void; onPreview?: () => void; previewing?: boolean }> =
    ({ item, equipped, onEquip, onUnequip, onPreview, previewing }) => {
      const has = owned(item.id);
      const hid = has && isHidden(item.id);
      const price = priceOf(item.price);
      const canBuy = balance >= price;
      return (
        <div className="glass-card" style={{ padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '1rem', border: equipped ? '2px solid var(--color-success)' : previewing ? '2px dashed var(--color-primary)' : '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '2.4rem' }}>{item.emoji}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{item.name} {equipped && <span style={{ fontSize: '0.8rem', color: 'var(--color-success)' }}>（つけてる）</span>}{previewing && <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>（おためし中）</span>}</div>
            <div style={{ fontSize: '0.85rem', color: '#666' }}>{item.desc}</div>
            {/* 持っているものも 値段がわかるように（子どもの声 2026-11-30） */}
            {has && (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span>ねだん ⭐{item.price}</span>
                {!hid && (
                  <button onClick={() => handleHide(item)}
                    style={{ border: 'none', background: 'none', padding: 0, color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.8rem' }}>
                    しまう
                  </button>
                )}
                {hid && <span>（しまってあるよ）</span>}
              </div>
            )}
          </div>
          {onPreview && !equipped && !hid && (
            <Button variant="outline" onClick={onPreview} style={{ fontSize: '0.8rem', padding: '0.45rem 0.8rem' }}>
              {previewing ? 'やめる' : '👀 おためし'}
            </Button>
          )}
          {!has ? (
            <button onClick={() => handleBuy(item)} disabled={!canBuy}
              style={{ padding: '0.6rem 1rem', borderRadius: '999px', border: 'none', cursor: canBuy ? 'pointer' : 'default', fontWeight: 'bold', whiteSpace: 'nowrap',
                background: canBuy ? 'var(--color-accent)' : '#e2e8f0', color: canBuy ? '#000' : '#94a3b8' }}>
              {salePercent > 0 && <span style={{ textDecoration: 'line-through', opacity: 0.6, marginRight: '0.3rem', fontSize: '0.8rem' }}>{item.price}</span>}
              ⭐{price}
            </button>
          ) : hid ? (
            <Button variant="outline" onClick={() => setHidden(item.id, false)} style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>出す</Button>
          ) : equipped ? (
            <Button variant="outline" onClick={onUnequip} style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>はずす</Button>
          ) : (
            <Button onClick={onEquip} style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>つける</Button>
          )}
        </div>
      );
    };

  return (
    <div className="flex-col gap-lg" style={{ flex: 1, maxWidth: '680px', margin: '0 auto', width: '100%', padding: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Button variant="outline" onClick={() => navigate('/home')} icon={ArrowLeft}>もどる</Button>
        <h2 className="text-primary" style={{ margin: 0, flex: 1, textAlign: 'center', marginRight: '80px' }}>🎁 ごほうびショップ</h2>
      </div>

      <SpendLockedNotice />

      {salePercent > 0 && (
        <div style={{ background: '#fee2e2', border: '2px solid #ef4444', borderRadius: '14px', padding: '0.8rem 1rem', textAlign: 'center', fontWeight: 'bold', color: '#b91c1c' }}>
          🎉 今日は セールの日！ ぜんぶ {salePercent}%オフ{saleLabel ? `（${saleLabel}）` : ''}
        </div>
      )}

      {/* 残高 */}
      <div className="glass-card" style={{ padding: '1.2rem', textAlign: 'center', background: 'rgba(253, 203, 110, 0.15)', border: '2px solid var(--color-accent)' }}>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <Star fill="var(--color-accent)" stroke="var(--color-accent)" size={28} /> いま 使える：{balance.toLocaleString()}P
        </div>
      </div>

      {/* タブ */}
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {([['title', '🏅 称号'], ['theme', '🎨 着せ替え'], ['frame', '🖼 名前のわく・色'], ['bg', '🖼️ 背景']] as const).map(([v, label]) => (
          <button key={v} onClick={() => setTab(v)}
            style={{ padding: '0.5rem 1.2rem', borderRadius: '999px', border: '2px solid var(--color-primary)', cursor: 'pointer', fontWeight: 'bold',
              background: tab === v ? 'var(--color-primary)' : 'white', color: tab === v ? 'white' : 'var(--color-primary)' }}>
            {label}{onlyOwned && v !== 'bg' ? `（${ownedCount[v]}）` : ''}
          </button>
        ))}
      </div>
      {tab !== 'bg' && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.4rem', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 'bold', color: 'var(--color-primary)', cursor: 'pointer' }}>
          <input type="checkbox" checked={onlyOwned} onChange={e => { setOnlyOwned(e.target.checked); if (e.target.checked) setNotOwnedOnly(false); }} style={{ width: '1.2rem', height: '1.2rem' }} />
          持っているものだけ 見る
        </label>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 'bold', color: 'var(--color-primary)', cursor: 'pointer' }}>
          <input type="checkbox" checked={notOwnedOnly} onChange={e => { setNotOwnedOnly(e.target.checked); if (e.target.checked) setOnlyOwned(false); }} style={{ width: '1.2rem', height: '1.2rem' }} />
          持っていないものだけ 見る
        </label>
        </div>
      )}
      {/* 📦 倉庫：しまったものが すぐ分かる・その場で出せる（子どもの声 2026-12-11） */}
      {hiddenCount > 0 && (
        <details style={{ background: 'white', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '0.5rem 0.8rem' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#475569' }}>📦 そうこ（しまってあるもの {hiddenCount}こ）</summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem' }}>
            {(shop.hidden || []).filter(owned).map(id => {
              const it = findTitle(id) || findTheme(id) || findFrame(id) || findNameColor(id);
              if (!it) return null;
              return (
                <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>{it.emoji}</span>
                  <span style={{ flex: 1 }}>{it.name}</span>
                  <Button variant="outline" onClick={() => setHidden(id, false)} style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}>出す</Button>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.4rem' }}>しまうと、「持っているものだけ」と 名前のうしろの絵文字の候補が すっきりするよ</div>
        </details>
      )}
      {tab !== 'bg' && onlyOwned && ownedCount[tab] === 0 && (
        <div style={{ textAlign: 'center', padding: '1rem', color: '#64748b', background: 'rgba(255,255,255,0.8)', borderRadius: '12px' }}>
          この ページで 持っているものは まだないよ。
          {(['title', 'theme', 'frame'] as const).filter(k => ownedCount[k] > 0).length > 0
            ? ` ほかのページ（${(['title', 'theme', 'frame'] as const).filter(k => ownedCount[k] > 0).map(k => ({ title: '称号', theme: '着せ替え', frame: '名前のわく' }[k])).join('・')}）を 見てみてね`
            : ''}
        </div>
      )}

      {tab === 'title' && (
        <div className="flex-col gap-md">
          <p style={{ textAlign: 'center', color: '#666', margin: 0, fontSize: '0.9rem' }}>つけると、名前の上に 表示されるよ！ みんなの町と 言葉さがしのクラス記録で、ほかの人にも 見えるよ</p>
          {/* おためし中の見え方（ホームの見出しと同じ形） */}
          <div style={{ textAlign: 'center', padding: '0.6rem', borderRadius: '12px', background: 'rgba(253, 203, 110, 0.18)', fontWeight: 'bold' }}>
            {findTitle(previewTitle || shop.equippedTitle) && (
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{findTitle(previewTitle || shop.equippedTitle)!.emoji} {findTitle(previewTitle || shop.equippedTitle)!.name}</div>
            )}
            こんにちは、{localStorage.getItem('studentName') || 'ゲスト'}{shop.nameEmoji && owned(shop.nameEmoji) ? findTitle(shop.nameEmoji)?.emoji || '' : ''}さん！
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 'normal' }}>
              {previewTitle ? `${findTitle(previewTitle)?.name} を おためし中` : 'いまの 見え方'}
            </div>
          </div>
          {/* 名前のうしろの絵文字：持っている称号から1つ選ぶ（無料。2026-12-01） */}
          {(() => {
            const mine = [...SEASONAL_TITLES, ...TITLES].filter(t => shown(t.id));
            if (mine.length === 0) return null;
            const btn = (active: boolean): React.CSSProperties => ({
              padding: '0.35rem 0.7rem', borderRadius: '999px', cursor: 'pointer', fontSize: '1.3rem', lineHeight: 1.2,
              border: active ? '2px solid var(--color-success)' : '1px solid #cbd5e1', background: active ? 'rgba(16,185,129,0.12)' : 'white',
            });
            return (
              <div className="glass-card" style={{ padding: '0.8rem', textAlign: 'center' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>✨ 名前のうしろに つける 絵文字（持っている称号から 1つ）</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center' }}>
                  <button onClick={() => setNameEmoji(null)} style={{ ...btn(!shop.nameEmoji), fontSize: '0.9rem' }}>なし</button>
                  {mine.map(t => (
                    <button key={t.id} title={t.name} onClick={() => setNameEmoji(t.id)} style={btn(shop.nameEmoji === t.id)}>{t.emoji}</button>
                  ))}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.4rem' }}>上の称号とは 別に選べるよ（何回でも 変えられる・無料）</div>
              </div>
            );
          })()}
          {/* 今月限定：その月だけ買える。買ったものは月が変わっても持ったまま */}
          {seasonalThisMonth().some(t => vis(t.id)) && (
          <div style={{ border: '2px dashed var(--color-accent)', borderRadius: '14px', padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ fontWeight: 'bold', textAlign: 'center' }}>🗓️ {currentMonth()}月だけの 限定称号</div>
            {seasonalThisMonth().filter(t => vis(t.id)).map(t => (
              <ItemCard key={t.id} item={t} equipped={shop.equippedTitle === t.id}
                previewing={previewTitle === t.id}
                onPreview={() => setPreviewTitle(prev => prev === t.id ? null : t.id)}
                onEquip={() => { setPreviewTitle(null); equipTitle(t.id); }} onUnequip={() => equipTitle(null)} />
            ))}
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>来月は ちがう称号が 出るよ。手に入れたものは ずっと使えるよ</div>
          </div>
          )}
          {SEASONAL_TITLES.filter(t => t.month !== currentMonth() && owned(t.id) && !notOwnedOnly && (!onlyOwned || !isHidden(t.id))).map(t => (
            <ItemCard key={t.id} item={{ ...t, desc: `${t.month}月の限定称号（持っているよ）` }} equipped={shop.equippedTitle === t.id}
              previewing={previewTitle === t.id}
              onPreview={() => setPreviewTitle(prev => prev === t.id ? null : t.id)}
              onEquip={() => { setPreviewTitle(null); equipTitle(t.id); }} onUnequip={() => equipTitle(null)} />
          ))}
          {TITLES.filter(t => vis(t.id)).map(t => (
            <ItemCard key={t.id} item={t} equipped={shop.equippedTitle === t.id}
              previewing={previewTitle === t.id}
              onPreview={() => setPreviewTitle(prev => prev === t.id ? null : t.id)}
              onEquip={() => { setPreviewTitle(null); equipTitle(t.id); }} onUnequip={() => equipTitle(null)} />
          ))}
        </div>
      )}

      {tab === 'theme' && (
        <div className="flex-col gap-md">
          <p style={{ textAlign: 'center', color: '#666', margin: 0, fontSize: '0.9rem' }}>
            つけると、画面のいろが かわるよ！ 「👀 おためし」で、買う前に このページの中だけ ためせるよ。
          </p>
          {previewTheme && (
            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>
              👀 おためし中：{findTheme(previewTheme)?.name}（このページを出ると もとにもどるよ）
            </div>
          )}
          {/* 今月だけの着せ替え（買ったものは月が変わっても使える） */}
          {seasonalThemesThisMonth().filter(t => vis(t.id)).length > 0 && (
            <div style={{ border: '2px dashed var(--color-accent)', borderRadius: '14px', padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ fontWeight: 'bold', textAlign: 'center' }}>🗓️ {currentMonth()}月だけの 限定着せ替え</div>
              {seasonalThemesThisMonth().filter(t => vis(t.id)).map(t => (
                <ItemCard key={t.id} item={t} equipped={shop.equippedTheme === t.id}
                  previewing={previewTheme === t.id}
                  onPreview={() => setPreviewTheme(prev => prev === t.id ? null : t.id)}
                  onEquip={() => { setPreviewTheme(null); equipTheme(t.id); }} onUnequip={() => equipTheme(null)} />
              ))}
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>手に入れたものは ずっと使えるよ</div>
            </div>
          )}
          {SEASONAL_THEMES.filter(t => t.month !== currentMonth() && owned(t.id) && !notOwnedOnly && (!onlyOwned || !isHidden(t.id))).map(t => (
            <ItemCard key={t.id} item={{ ...t, desc: `${t.month}月の限定着せ替え（持っているよ）` }} equipped={shop.equippedTheme === t.id}
              previewing={previewTheme === t.id}
              onPreview={() => setPreviewTheme(prev => prev === t.id ? null : t.id)}
              onEquip={() => { setPreviewTheme(null); equipTheme(t.id); }} onUnequip={() => equipTheme(null)} />
          ))}
          {THEMES.filter(t => vis(t.id)).map(t => (
            <ItemCard key={t.id} item={t} equipped={shop.equippedTheme === t.id}
              previewing={previewTheme === t.id}
              onPreview={() => setPreviewTheme(prev => prev === t.id ? null : t.id)}
              onEquip={() => { setPreviewTheme(null); equipTheme(t.id); }} onUnequip={() => equipTheme(null)} />
          ))}
        </div>
      )}

      {tab === 'frame' && (
        <div className="flex-col gap-md">
          <p style={{ textAlign: 'center', color: '#666', margin: 0, fontSize: '0.9rem' }}>
            名前をえらぶ画面（みんなで使う画面）で、自分のタイルの ふちの色が 変わるよ
          </p>
          <div style={{ textAlign: 'center' }}>
            <span style={{
              display: 'inline-block', padding: '0.6rem 1.4rem', borderRadius: '10px', fontWeight: 'bold', color: 'white',
              background: 'var(--color-primary)',
              border: '4px solid transparent',
              ...frameBorder(findFrame(previewFrame || shop.equippedFrame)?.color),
            }}>
              {localStorage.getItem('studentName') || 'ゲスト'}
            </span>
            {(previewNameColor || shop.nameColor) && (
              <div style={{ marginTop: '0.5rem', fontWeight: 'bold', fontSize: '1.3rem', color: 'var(--color-primary)' }}>
                こんにちは、<span style={nameColorStyle(findNameColor(previewNameColor || shop.nameColor)?.color)}>{localStorage.getItem('studentName') || 'ゲスト'}</span>さん！
              </div>
            )}
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.3rem' }}>
              {previewFrame ? `${findFrame(previewFrame)?.name} を おためし中` : previewNameColor ? `${findNameColor(previewNameColor)?.name} を おためし中` : 'いまの 見え方'}
            </div>
          </div>
          {/* 今月だけの わく（買ったものは月が変わっても使える） */}
          {seasonalFramesThisMonth().filter(f => vis(f.id)).length > 0 && (
            <div style={{ border: '2px dashed var(--color-accent)', borderRadius: '14px', padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ fontWeight: 'bold', textAlign: 'center' }}>🗓️ {currentMonth()}月だけの 限定わく</div>
              {seasonalFramesThisMonth().filter(f => vis(f.id)).map(f => (
                <ItemCard key={f.id} item={f} equipped={shop.equippedFrame === f.id}
                  previewing={previewFrame === f.id}
                  onPreview={() => setPreviewFrame(prev => prev === f.id ? null : f.id)}
                  onEquip={() => { setPreviewFrame(null); equipFrame(f.id); }} onUnequip={() => equipFrame(null)} />
              ))}
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center' }}>来月は ちがう わくが 出るよ。手に入れたものは ずっと使えるよ</div>
            </div>
          )}
          {SEASONAL_FRAMES.filter(f => f.month !== currentMonth() && owned(f.id) && !notOwnedOnly && (!onlyOwned || !isHidden(f.id))).map(f => (
            <ItemCard key={f.id} item={{ ...f, desc: `${f.month}月の限定わく（持っているよ）` }} equipped={shop.equippedFrame === f.id}
              previewing={previewFrame === f.id}
              onPreview={() => setPreviewFrame(prev => prev === f.id ? null : f.id)}
              onEquip={() => { setPreviewFrame(null); equipFrame(f.id); }} onUnequip={() => equipFrame(null)} />
          ))}
          {FRAMES.filter(f => vis(f.id)).map(f => (
            <ItemCard key={f.id} item={f} equipped={shop.equippedFrame === f.id}
              previewing={previewFrame === f.id}
              onPreview={() => setPreviewFrame(prev => prev === f.id ? null : f.id)}
              onEquip={() => { setPreviewFrame(null); equipFrame(f.id); }} onUnequip={() => equipFrame(null)} />
          ))}
          {/* 名前の文字の色（子どもの声 2026-12-15）。上の「こんにちは、◯◯さん！」の名前に出る */}
          {NAME_COLORS.some(c => vis(c.id)) && (
            <div style={{ fontWeight: 'bold', textAlign: 'center', marginTop: '0.8rem' }}>✏️ 名前の 文字の色（上の「こんにちは、◯◯さん！」の名前が この色に）</div>
          )}
          {NAME_COLORS.filter(c => vis(c.id)).map(c => (
            <ItemCard key={c.id} item={c} equipped={shop.nameColor === c.id}
              previewing={previewNameColor === c.id}
              onPreview={() => setPreviewNameColor(prev => prev === c.id ? null : c.id)}
              onEquip={() => { setPreviewNameColor(null); setNameColor(c.id); }} onUnequip={() => setNameColor(null)} />
          ))}
        </div>
      )}

      {tab === 'bg' && (
        <div className="glass-card flex-col gap-md" style={{ padding: '1.5rem', textAlign: 'center' }}>
          {!bgUnlocked ? (
            <>
              <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--color-accent)' }}>⭐ {BG_PRICE}P で 背景を 手に入れる</div>
              <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>
                すきな写真を 1枚 えらぶと、アプリの背景に なるよ。<br />
                買ったあとは、<b>つけたり 消したり いつでも 無料</b>。<br />
                <b style={{ color: '#c0392b' }}>★ 持てる写真は 1枚。変えたくなったら {BG_REPLACE_PRICE}P で 買い直せるよ。</b><br />
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>※ 自分だけに見えるよ。学校にふさわしい写真を選ぼう！</span>
              </p>
            </>
          ) : (
            <>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-success)' }}>✅ 背景（持っているよ）</div>
              <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
                つけたり 消したりは <b>いつでも 無料</b>。写真を変えたいときは {BG_REPLACE_PRICE}P で 買い直せるよ。
              </p>
            </>
          )}

          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) startPreview(f); e.currentTarget.value = ''; }} />

          {/* もっている人：まず「つける／けす」を大きく出す（ここが要望の中心） */}
          {bgUnlocked && shop.bgImage && (
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                onClick={() => setBackgroundOn(true)}
                variant={shop.bgOn ? 'primary' : 'outline'}
                style={{ minWidth: '130px' }}
              >
                {shop.bgOn ? '✅ ついている' : '🖼️ つける'}
              </Button>
              <Button
                onClick={() => setBackgroundOn(false)}
                variant={!shop.bgOn ? 'primary' : 'outline'}
                style={{ minWidth: '130px' }}
              >
                {!shop.bgOn ? '✅ 消している' : '🚫 けす'}
              </Button>
            </div>
          )}

          {!shop.bgImage && (
            !pending && (
            <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? 'アップロード中…' : '📷 写真を選んで おためし（まだ ポイントは 使わないよ）'}
            </Button>
            )
          )}

          {!shop.bgImage && !bgUnlocked && balance < BG_PRICE && (
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>あと {BG_PRICE - balance}P たまったら 手に入れられるよ</div>
          )}

          {(pending || adjusting) && (
            <div style={{ border: '2px dashed var(--color-primary)', borderRadius: '14px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.7rem', background: 'rgba(255,255,255,0.9)' }}>
              <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                {pending ? '👀 おためし中：画面の 背景が こうなるよ' : '📐 大きさ・位置を 調整中'}
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.9rem' }}>
                <span>大きさ：{fitDraft.size ? `${fitDraft.size}%` : '画面いっぱい'}</span>
                <input type="range" min={30} max={300} step={5} value={fitDraft.size ?? 100}
                  onChange={e => setFitDraft(f => ({ ...f, size: Number(e.target.value) }))} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.9rem' }}>
                <span>横の位置（左 ↔ 右）</span>
                <input type="range" min={0} max={100} value={fitDraft.x}
                  onChange={e => setFitDraft(f => ({ ...f, x: Number(e.target.value) }))} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.9rem' }}>
                <span>たての位置（上 ↔ 下）</span>
                <input type="range" min={0} max={100} value={fitDraft.y}
                  onChange={e => setFitDraft(f => ({ ...f, y: Number(e.target.value) }))} />
              </label>
              <Button variant="outline" onClick={() => setFitDraft(DEFAULT_FIT)} style={{ fontSize: '0.85rem' }}>↩️ 画面いっぱいに もどす</Button>
              <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {pending ? (() => {
                  const cost = shop.bgImage ? BG_REPLACE_PRICE : bgUnlocked ? 0 : BG_PRICE;
                  return (
                    <Button onClick={() => handleUpload(pending.file, fitDraft)} disabled={uploading || balance < cost}>
                      {uploading ? 'アップロード中…' : cost > 0 ? `✅ この写真に する（${cost}P）` : '✅ この写真に する（無料）'}
                    </Button>
                  );
                })() : (
                  <Button onClick={() => { setBackgroundFit(fitDraft.size || fitDraft.x !== 50 || fitDraft.y !== 50 ? fitDraft : null); setAdjusting(false); if (!shop.bgOn) setBackgroundOn(true); }}>
                    ✅ この大きさに する
                  </Button>
                )}
                <Button variant="outline" onClick={cancelPreview}>やめる</Button>
              </div>
              {pending && balance < (shop.bgImage ? BG_REPLACE_PRICE : bgUnlocked ? 0 : BG_PRICE) && (
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  あと {(shop.bgImage ? BG_REPLACE_PRICE : bgUnlocked ? 0 : BG_PRICE) - balance}P たまったら この写真に できるよ
                </div>
              )}
            </div>
          )}

          {uploadMsg && <div style={{ fontWeight: 'bold', color: 'var(--color-success)' }}>{uploadMsg}</div>}

          {shop.bgImage && (
            <>
              <div style={{ position: 'relative' }}>
                <img src={shop.bgImage} alt="背景"
                  style={{ width: '100%', maxHeight: '160px', objectFit: 'cover', borderRadius: '12px', opacity: shop.bgOn ? 1 : 0.4 }} />
                {!shop.bgOn && (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#475569' }}>
                    いま 消しているよ
                  </div>
                )}
              </div>
              {!pending && !adjusting && (
                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Button variant="outline" onClick={() => { setFitDraft(shop.bgFit || DEFAULT_FIT); setAdjusting(true); }}>
                    📐 大きさ・位置を 変える（無料）
                  </Button>
                  <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? 'アップロード中…' : '📷 新しい写真で おためし'}
                  </Button>
                </div>
              )}
              {balance < BG_REPLACE_PRICE && (
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>あと {BG_REPLACE_PRICE - balance}P たまったら 買い直せるよ</div>
              )}
            </>
          )}

          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
            写真は {BG_MAX_INPUT_MB}MBまで。小さくして 保存するよ（1人1枚。買い直すと 前の写真と 入れ替わるよ）
          </div>
        </div>
      )}

    </div>
  );
};
