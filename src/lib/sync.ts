import { supabase } from './supabase';
import { isGuestId } from './trial';
import { IS_DEMO } from './demo';
import { notifyBookletPoints } from './bookletPoints';

let syncTimeout: ReturnType<typeof setTimeout> | null = null;

// ショップ状態のマージ。消費額/寄付額はmax（単調・消失に強い）、所持は和集合、
// 装備/背景はローカルに設定があればローカル優先（無ければDB値）。
const mergeShop = (local: any, db: any): any => {
  const l = local || {};
  const d = db || {};
  const hasLocal = !!local; // localStorageにshopがある＝この端末は設定を知っている
  return {
    spent: Math.max(l.spent || 0, d.spent || 0),
    donated: Math.max(l.donated || 0, d.donated || 0),
    owned: Array.from(new Set([...(d.owned || []), ...(l.owned || [])])),
    equippedTitle: hasLocal ? (l.equippedTitle ?? null) : (d.equippedTitle ?? null),
    equippedTheme: hasLocal ? (l.equippedTheme ?? null) : (d.equippedTheme ?? null),
    equippedFrame: hasLocal ? (l.equippedFrame ?? null) : (d.equippedFrame ?? null),
    nameEmoji: hasLocal ? (l.nameEmoji ?? null) : (d.nameEmoji ?? null),
    nameColor: hasLocal ? (l.nameColor ?? null) : (d.nameColor ?? null),
    hidden: hasLocal ? (l.hidden ?? []) : (d.hidden ?? []),
    bgFit: hasLocal ? (l.bgFit ?? null) : (d.bgFit ?? null),
    // 背景の写真：「持っている側」を採用する。
    //   以前は「端末にshopがあれば端末優先」だったため、写真を登録していない別のタブレットで
    //   ログインすると、その端末の空っぽ（bgImage=null）でDBの写真を上書きして消していた
    //   （2026-09-13「頑張って貯めてつけた背景が消えた」の原因）。
    //   写真は1人1枚・子どもは消せない仕様なので、「ある」が「ない」に負けることは無い。
    //   唯一の例外は先生のリセット（bgClearedAt より前に登録した写真は消す）。
    ...(() => {
      const clearedAt = Math.max(l.bgClearedAt || 0, d.bgClearedAt || 0);
      const lHas = !!l.bgImage, dHas = !!d.bgImage;
      // 両方にあるなら新しく登録したほう、片方ならあるほう
      const useLocal = lHas && (!dHas || (l.bgSetAt || 0) >= (d.bgSetAt || 0));
      const src = useLocal ? l : dHas ? d : (hasLocal ? l : d);
      const img = src.bgImage ?? null;
      const setAt = src.bgSetAt ?? 0;
      const wiped = !!img && clearedAt > 0 && setAt <= clearedAt;
      return {
        bgImage: wiped ? null : img,
        bgOn: wiped || !img ? false : (src.bgOn ?? true),
        bgSetAt: wiped ? 0 : setAt,
        bgClearedAt: clearedAt,
      };
    })(),
  };
};

export const pushToSupabase = async (studentId: string): Promise<void> => {
  if (!supabase) return;
  if (IS_DEMO) return;               // デモ版はサーバに送らない
  if (isGuestId(studentId)) return; // おためし（99）はサーバに記録を残さない

  // Capture current state synchronously before debounce
  const name = localStorage.getItem('studentName') || 'ゲスト';
  const points = parseInt(localStorage.getItem(`points_${studentId}`) || '0', 10);
  
  const countsStr = localStorage.getItem(`clearCounts_${studentId}`);
  const clear_counts = countsStr ? JSON.parse(countsStr) : {};
  
  const refStr = localStorage.getItem(`reflections_${studentId}`);
  const reflections = refStr ? JSON.parse(refStr) : [];

  const studentDataStr = localStorage.getItem(`student_${studentId}`);
  const parsedStudentData = studentDataStr ? JSON.parse(studentDataStr) : {};
  const badges = parsedStudentData.badges || [];
  // Dictionary progress is stored inside the student_<id> object (see useDictionaryProgress)
  const dictionary_progress = parsedStudentData.dictProgress || {};

  // 発音スコアの履歴（メタ認知・推移グラフ用）
  const pronStr = localStorage.getItem(`pronHistory_${studentId}`);
  const pronunciation_history = pronStr ? JSON.parse(pronStr) : [];

  // 申告した英検レベル（AI英会話の難易度。端末をまたいでも残るように同期する）
  const eiken_level = localStorage.getItem(`eiken_${studentId}`) || null;

  // ショップ状態（称号・着せ替え・消費額・寄付額・背景）
  const shopStr = localStorage.getItem(`shop_${studentId}`);
  const shop = shopStr ? JSON.parse(shopStr) : null; // 無い＝この端末は未設定

  // Debounce the actual push logic
  return new Promise((resolve) => {
    if (syncTimeout) {
      clearTimeout(syncTimeout);
    }

    syncTimeout = setTimeout(async () => {
      try {
        // ★保存は「上書き」ではなく「マージ」。まずDBの現在値を読み、ローカルと統合してから書く。
        //   こうしないと、ローカルが空/古い状態でpushが走ったときにDBのふりかえり等を
        //   まるごと消してしまう（実際に複数の児童のふりかえりが消えた原因）。
        const { data: dbRow, error: readErr } = await supabase!
          .from('students')
          .select('*')
          .eq('id', studentId)
          .single();

        if (readErr && readErr.code !== 'PGRST116') {
          // ★DBを読めなかったときは、何も書かない。
          //   以前はここで端末の値をそのまま upsert していたので、その端末に無い記録
          //   （他の端末で取ったクリア）が消えていた（2026-09-23「全部クリアなのに88%」の原因）。
          //   書かなくても、端末には記録が残っていて次の同期で送られる。
          console.warn('sync: DBを読めなかったので今回は書き込まない', readErr);
          localStorage.setItem(`syncPending_${studentId}`, '1');
          resolve();
          return;
        }
        localStorage.removeItem(`syncPending_${studentId}`);

        const db: any = dbRow || {};

        // ポイント：多いほうを採用（減らさない）
        const mergedPoints = Math.max(points, db.points || 0);

        // バッジ：和集合
        const mergedBadges = Array.from(new Set([...(db.badges || []), ...badges]));

        // クリア回数：キーごとに大きいほう
        const mergedClearCounts: Record<string, number> = { ...(db.clear_counts || {}) };
        for (const [k, v] of Object.entries(clear_counts)) {
          mergedClearCounts[k] = Math.max(Number(v) || 0, mergedClearCounts[k] || 0);
        }

        // 辞書進捗：カテゴリ×フラグのOR（バッジは一度ついたら消えない）＋ベストタイムは速いほう
        const FLAG_KEYS = ['learn', 'practice', 'spelling', 'voice', 'wordsearch'] as const;
        const dbDict = db.dictionary_progress || {};
        const mergedDict: Record<string, any> = { ...dbDict };
        for (const cat of new Set([...Object.keys(dictionary_progress), ...Object.keys(dbDict)])) {
          const l = dictionary_progress[cat] || {};
          const d = dbDict[cat] || {};
          const m: Record<string, any> = { ...d, ...l };
          for (const fk of FLAG_KEYS) m[fk] = !!(l[fk] || d[fk]);
          const times = [l.wordsearch_best_time, d.wordsearch_best_time].filter((t: any) => typeof t === 'number');
          if (times.length) m.wordsearch_best_time = Math.min(...times);
          mergedDict[cat] = m;
        }

        // ふりかえり：id（＝作成時刻）で和集合。先生コメント/スタンプは持っているほうを優先して残す
        //   （子ども側のpushが先生の記入を消す、逆向きの消失も防ぐ）。
        const reflMap = new Map<string, any>();
        for (const r of (db.reflections || [])) if (r && r.id) reflMap.set(r.id, r);
        for (const r of reflections) {
          if (!r || !r.id) continue;
          const prev = reflMap.get(r.id) || {};
          reflMap.set(r.id, {
            ...prev, ...r,
            // 先生の記入はDB（先生の画面が書く側）を優先する。
            //   以前は端末側を優先していたので、端末に古い自動👍が残っていると、
            //   先生が押し直したスタンプを子どもの端末が上書きで戻してしまう（2026-09-28）。
            teacherComment: prev.teacherComment || r.teacherComment || '',
            teacherStamp: prev.teacherStamp || r.teacherStamp || '',
            autoStamp: prev.teacherStamp ? !!prev.autoStamp : !!r.autoStamp,
            teacherAt: prev.teacherStamp || prev.teacherComment ? prev.teacherAt : r.teacherAt,
          });
        }
        const mergedReflections = Array.from(reflMap.values())
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // 発音履歴：tsで和集合、古い順、直近300件
        const pronMap = new Map<number, any>();
        for (const p of [...(db.pronunciation_history || []), ...pronunciation_history]) {
          if (p && typeof p.ts === 'number') pronMap.set(p.ts, p);
        }
        const mergedPron = Array.from(pronMap.values()).sort((a, b) => a.ts - b.ts).slice(-300);

        // ショップ：消費額/寄付額はmax（単調）、所持は和集合、装備/背景はローカルがあれば優先
        const mergedShop = mergeShop(shop, db.shop);

        const { error } = await supabase!
          .from('students')
          .upsert({
            id: studentId,
            // 名前は名簿（Supabase）が正。端末に残った古い名前で上書きしない
            //   （改名したのに、その子のタブレットが次の同期で元に戻す事故を防ぐ）
            name: db.name || name,
            points: mergedPoints,
            badges: mergedBadges,
            clear_counts: mergedClearCounts,
            dictionary_progress: mergedDict,
            reflections: mergedReflections,
            pronunciation_history: mergedPron,
            shop: mergedShop,
            // 英検レベル：この端末で申告があればそれ、無ければDBの値を維持
            eiken_level: eiken_level || db.eiken_level || null,
            last_access: new Date().toISOString()
          }, { onConflict: 'id' });

        if (error) {
          console.error('Failed to sync to Supabase', error);
        }
      } catch (err) {
        console.error('Network error during sync', err);
      }
      resolve();
    }, 500); // 500ms debounce
  });
};

export const pullFromSupabase = async (studentId: string) => {
  if (!supabase) return false;
  if (IS_DEMO) return false;
  if (isGuestId(studentId)) return false; // おためし（99）はサーバに無い（端末内の記録だけで動く）

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();
    
  if (error) {
    if (error.code !== 'PGRST116') { // PGRST116 means zero rows returned (not found)
      console.error('Failed to pull from Supabase', error);
    }
    return false;
  }
  
  if (data) {
    // Restore to local storage
    // 名前は名簿（DB）が正。改名したらこの端末の表示もその場で直る
    const currentName = data.name || localStorage.getItem('studentName') || 'ゲスト';
    if (data.name) localStorage.setItem('studentName', data.name);
    
    // Merge points (take the max)
    const localPoints = parseInt(localStorage.getItem(`points_${studentId}`) || '0', 10);
    const dbPoints = data.points || 0;
    const maxPoints = Math.max(localPoints, dbPoints);
    localStorage.setItem(`points_${studentId}`, maxPoints.toString());
    
    // Read existing local student object once
    const localStudentDataStr = localStorage.getItem(`student_${studentId}`);
    const localStudentData = localStudentDataStr ? JSON.parse(localStudentDataStr) : {};

    // Merge badges (union)
    const localBadges = localStudentData.badges || [];
    const dbBadges = data.badges || [];
    const mergedBadges = Array.from(new Set([...localBadges, ...dbBadges]));

    // Merge dictionary progress (stored inside the student_<id> object as dictProgress).
    // ★クリア印（モードごとのバッジ）は「一度ついたら消えない」が正しい意味なので、
    //   カテゴリ単位の上書きではなく、フラグ単位のOR（どちらかがtrueならtrue）でマージする。
    //   こうしないと、push(500msデバウンス)が反映される前にaddPointsのpullが走ったとき、
    //   DBの古いカテゴリ値がローカルの新しいバッジを丸ごと消してしまう（バッジ消失バグ）。
    const localDictProgress = localStudentData.dictProgress || {};
    const dbDictProgress = data.dictionary_progress || {};
    const FLAG_KEYS = ['learn', 'practice', 'spelling', 'voice', 'wordsearch'] as const;
    const mergedDictProgress: Record<string, any> = { ...localDictProgress };
    for (const cat of new Set([...Object.keys(localDictProgress), ...Object.keys(dbDictProgress)])) {
      const localVal = localDictProgress[cat] || {};
      const dbVal = dbDictProgress[cat] || {};
      const merged: Record<string, any> = { ...localVal, ...dbVal };
      // クリアフラグはOR（trueが勝つ）＝片方が古くてもバッジを落とさない
      for (const k of FLAG_KEYS) merged[k] = !!(localVal[k] || dbVal[k]);
      // ワードサーチのベストタイムは速いほう（小さいほう）を残す
      const times = [localVal.wordsearch_best_time, dbVal.wordsearch_best_time].filter((t: any) => typeof t === 'number');
      if (times.length) merged.wordsearch_best_time = Math.min(...times);
      mergedDictProgress[cat] = merged;
    }

    const studentData = {
      id: studentId,
      name: currentName,
      badges: mergedBadges,
      dictProgress: mergedDictProgress,
      lastAccess: data.last_access,
    };
    localStorage.setItem(`student_${studentId}`, JSON.stringify(studentData));

    // For clear_counts and reflections we keep DB data if present.
    if (data.clear_counts && Object.keys(data.clear_counts).length > 0) localStorage.setItem(`clearCounts_${studentId}`, JSON.stringify(data.clear_counts));
    notifyBookletPoints(studentId, data.clear_counts);   // 📒 スタッフが足した冊子ポイントのお知らせ
    
    // Merge reflections
    const localReflectionsStr = localStorage.getItem(`reflections_${studentId}`);
    const localReflections = localReflectionsStr ? JSON.parse(localReflectionsStr) : [];
    const dbReflections = data.reflections || [];
    const mergedReflectionsMap = new Map();
    [...localReflections, ...dbReflections].forEach(r => mergedReflectionsMap.set(r.id, r));
    const mergedReflections = Array.from(mergedReflectionsMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    localStorage.setItem(`reflections_${studentId}`, JSON.stringify(mergedReflections));

    // Merge pronunciation history (dedupe by ts, sort oldest→newest, cap to last 300)
    const localPronStr = localStorage.getItem(`pronHistory_${studentId}`);
    const localPron = localPronStr ? JSON.parse(localPronStr) : [];
    const dbPron = data.pronunciation_history || [];
    const pronMap = new Map<number, any>();
    [...localPron, ...dbPron].forEach((r: any) => { if (r && typeof r.ts === 'number') pronMap.set(r.ts, r); });
    const mergedPron = Array.from(pronMap.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-300);
    localStorage.setItem(`pronHistory_${studentId}`, JSON.stringify(mergedPron));

    // Merge shop（消費/寄付=max・所持=和集合・装備/背景=ローカル優先）
    const localShopStr = localStorage.getItem(`shop_${studentId}`);
    const localShop = localShopStr ? JSON.parse(localShopStr) : null;
    const mergedShop = mergeShop(localShop, data.shop);
    localStorage.setItem(`shop_${studentId}`, JSON.stringify(mergedShop));
    window.dispatchEvent(new Event('shopUpdated'));

    // 英検レベル：この端末に無ければDBの申告を取り込む（別の端末で申告した分を引き継ぐ）
    if (!localStorage.getItem(`eiken_${studentId}`) && data.eiken_level) {
      localStorage.setItem(`eiken_${studentId}`, data.eiken_level);
    }

    return true;
  }
  return false;
};
