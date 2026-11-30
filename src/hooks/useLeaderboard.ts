import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { findTitle } from '../data/shopItems';

export interface LeaderboardRecord {
  name: string;
  time: number;
  titleEmoji?: string;   // つけている称号（子どもの声 2026-11-30）
}

export const useLeaderboard = (category: string, mode: string) => {
  const [classBest, setClassBest] = useState<LeaderboardRecord | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchLeaderboard = async () => {
      if (!supabase) return;
      const { data, error } = await supabase.from('students').select('name, dictionary_progress, shop');
      if (error || !data) return;

      let bestTime = Infinity;
      let bestName = '';
      let bestEmoji = '';

      for (const student of data) {
        if (student.dictionary_progress && student.dictionary_progress[category]) {
          const t = student.dictionary_progress[category][`${mode}_best_time`];
          if (t && typeof t === 'number' && t < bestTime) {
            bestTime = t;
            bestName = student.name;
            bestEmoji = findTitle((student as any).shop?.equippedTitle)?.emoji || '';
          }
        }
      }

      if (isMounted && bestTime !== Infinity) {
        setClassBest({ name: bestName, time: bestTime, titleEmoji: bestEmoji });
      }
    };

    fetchLeaderboard();
    
    // Subscribe to realtime updates to keep the leaderboard fresh!
    const channel = supabase.channel(`leaderboard_${category}_${mode}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'students' }, fetchLeaderboard)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'students' }, fetchLeaderboard)
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [category, mode]);

  return { classBest };
};
