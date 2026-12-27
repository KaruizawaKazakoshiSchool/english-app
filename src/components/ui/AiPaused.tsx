import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';

// AI英会話・お話づくりの代わりに出す画面（lib/aiPause）
export const AiPaused: React.FC<{ title: string }> = ({ title }) => {
  const navigate = useNavigate();
  return (
    <div className="glass-card flex-col flex-center" style={{ padding: '2.5rem 1.5rem', gap: '1rem', maxWidth: '640px', margin: '2rem auto', textAlign: 'center' }}>
      <h1 style={{ margin: 0, fontSize: '1.7rem', color: '#000' }}>{title}は お休み中だよ</h1>
      <p style={{ margin: 0, fontSize: '1.1rem', color: '#444', lineHeight: 1.8 }}>
        使っていたAIに「18歳になってから」という決まりがあるので、止めることにしたよ。<br />
        これまでのポイントとクリアの記録は、そのまま残っているよ。
      </p>
      <p style={{ margin: 0, fontSize: '1.1rem', color: '#444' }}>会話の練習は、ダイアログでできるよ。</p>
      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button variant="primary" onClick={() => navigate('/dialogue')}>ダイアログへ</Button>
        <Button variant="outline" onClick={() => navigate('/home')}>ホームへ</Button>
      </div>
    </div>
  );
};
