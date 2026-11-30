import { useMemo, useState } from 'react';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { bookletKey, parseBookletKey } from '../../lib/bookletPoints';

// 📒 冊子ポイント（まとめて加算）
// 紙の冊子に書いてある内容（例：ファッションショップの売上）に応じて、チェックした子にまとめてポイントを足す。
// - 項目名は自由。同じ項目は1人1回だけ（2回目は「済」になって選べない）
// - 記録は clear_counts の "booklet:項目名|ポイント" に残す（DBの見張り＝クリア記録なしの加点は差し戻す、を通すため。1回=最大60P）
// - 子どもの端末には、次にアプリを開いたとき「📒 冊子『項目名』＋◯P」と出る
// - 上限は1項目300P（売上をそのままポイントにする、のような桁ちがいを防ぐ）
const MAX_PER_ITEM = 300;

type Props = { students: any[]; setStudents: React.Dispatch<React.SetStateAction<any[]>> };

export const BookletPointsCard = ({ students, setStudents }: Props) => {
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('100');
  const [grade, setGrade] = useState('all');
  const [cls, setCls] = useState('all');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const cleanLabel = label.trim().replace(/\|/g, '／').slice(0, 30);

  const kids = useMemo(() => students
    .filter(s => /^\d+$/.test(s.id) && s.id !== '00' && s.id !== '99')
    .sort((a, b) => a.id.localeCompare(b.id)), [students]);

  // これまでに使った項目名（再利用しやすいように）
  const pastLabels = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of kids) for (const k of Object.keys(s.clear_counts || {})) {
      const p = parseBookletKey(k);
      if (p) m.set(p.label, (m.get(p.label) || 0) + 1);
    }
    return Array.from(m.entries());
  }, [kids]);

  const hasItem = (s: any) => !!cleanLabel && Object.keys(s.clear_counts || {}).some(k => parseBookletKey(k)?.label === cleanLabel);
  const grades = Array.from(new Set(kids.map(s => s.grade).filter(Boolean))).sort();
  const classes = Array.from(new Set(kids.map(s => s.cls).filter(Boolean))).sort();
  const shown = kids.filter(s => (grade === 'all' || String(s.grade) === grade) && (cls === 'all' || s.cls === cls));
  const targets = shown.filter(s => checked[s.id] && !hasItem(s));

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 8000); };

  const run = async () => {
    const amt = parseInt(amount, 10);
    if (!supabase) return;
    if (!cleanLabel) return flash('項目名を入れてください');
    if (!amt || amt <= 0 || amt > MAX_PER_ITEM) return flash(`ポイントは 1〜${MAX_PER_ITEM} で入れてください`);
    if (targets.length === 0) return flash('加算する子をチェックしてください');
    if (!window.confirm(`「${cleanLabel}」で ${targets.length}人に ＋${amt}P 加算します。よいですか？（取り消しはできません）`)) return;
    setBusy(true);
    const key = bookletKey(cleanLabel, amt);
    let ok = 0; const failed: string[] = []; const updated: Record<string, any> = {};
    for (const s of targets) {
      const { data: row, error: e1 } = await supabase.from('students').select('points, name, clear_counts').eq('id', s.id).single();
      if (e1 || !row) { failed.push(s.id); continue; }
      const cc = { ...(row.clear_counts || {}) };
      if (Object.keys(cc).some(k => parseBookletKey(k)?.label === cleanLabel)) continue; // 別の端末で先に入っていた
      cc[key] = Math.ceil(amt / 60);
      const points = (row.points || 0) + amt;
      const { error: e2 } = await supabase.from('students').update({ points, clear_counts: cc }).eq('id', s.id);
      if (e2) { failed.push(s.id); continue; }
      ok++; updated[s.id] = { points, clear_counts: cc };
    }
    setStudents(prev => prev.map(s => updated[s.id] ? { ...s, ...updated[s.id] } : s));
    setChecked({});
    setBusy(false);
    flash(`「${cleanLabel}」${ok}人に ＋${amt}P しました` + (failed.length ? `（失敗：${failed.join(', ')}。もう一度押せば失敗した子だけ入ります）` : ''));
  };

  const ctrl = { padding: '0.6rem', borderRadius: '8px', border: '1px solid #ccc', fontSize: '1rem' } as const;
  return (
    <div className="glass-card" style={{ border: '2px solid #0F8472' }}>
      <h2 style={{ margin: '0 0 0.5rem 0' }}>📒 冊子ポイント（まとめて加算）</h2>
      <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>
        紙の冊子に書けた子に、まとめてポイントを足します。<b>同じ項目は1人1回だけ</b>。子どもの端末には次に開いたとき「📒 冊子 ＋◯P」と出ます。1項目 {MAX_PER_ITEM}P まで。
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.6rem' }}>
        <input list="booklet-labels" placeholder="項目名（例：ファッションショップ売上）" value={label}
          onChange={e => setLabel(e.target.value)} style={{ ...ctrl, flex: 1, minWidth: '220px' }} />
        <datalist id="booklet-labels">{pastLabels.map(([l]) => <option key={l} value={l} />)}</datalist>
        <input type="number" min="1" max={MAX_PER_ITEM} value={amount} onChange={e => setAmount(e.target.value)} style={{ ...ctrl, width: '90px' }} />
        <span>P</span>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.6rem' }}>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={ctrl}>
          <option value="all">全学年</option>{grades.map(g => <option key={g} value={String(g)}>{g}年</option>)}
        </select>
        {classes.length > 0 && (
          <select value={cls} onChange={e => setCls(e.target.value)} style={ctrl}>
            <option value="all">全クラス</option>{classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <button type="button" style={ctrl} onClick={() => setChecked(prev => ({ ...prev, ...Object.fromEntries(shown.filter(s => !hasItem(s)).map(s => [s.id, true])) }))}>表示中を全部チェック</button>
        <button type="button" style={ctrl} onClick={() => setChecked({})}>チェックを外す</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.3rem', maxHeight: '320px', overflowY: 'auto', marginBottom: '0.8rem' }}>
        {shown.map(s => {
          const done = hasItem(s);
          return (
            <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem', borderRadius: '6px', background: done ? '#eee' : checked[s.id] ? '#E3F2EF' : 'transparent', color: done ? '#999' : 'inherit' }}>
              <input type="checkbox" disabled={done} checked={!!checked[s.id] && !done}
                onChange={e => setChecked(prev => ({ ...prev, [s.id]: e.target.checked }))} />
              {s.id}. {s.name}{done && ' 済'}
            </label>
          );
        })}
      </div>
      <Button onClick={run} disabled={busy}>{busy ? '加算中…' : `チェックした ${targets.length}人に 加算する`}</Button>
      {msg && <span style={{ display: 'block', marginTop: '0.8rem', fontWeight: 'bold', color: 'var(--color-success)' }}>{msg}</span>}
      {pastLabels.length > 0 && (
        <p style={{ color: '#666', fontSize: '0.85rem', marginTop: '0.8rem' }}>
          これまでの項目：{pastLabels.map(([l, n]) => `${l}（${n}人）`).join('／')}
        </p>
      )}
    </div>
  );
};

