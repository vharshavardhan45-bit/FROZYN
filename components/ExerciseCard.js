'use client';

import { DIFFICULTY_MAP, CATEGORIES } from '@/lib/exercises';

export default function ExerciseCard({ exercise, onClick, compact = false }) {
  const diffInfo = DIFFICULTY_MAP[exercise.difficulty] || DIFFICULTY_MAP.beginner;
  const catInfo = CATEGORIES[exercise.category] || CATEGORIES.strength;

  if (compact) {
    return (
      <div
        className="exercise-option"
        onClick={onClick}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      >
        <span className="exercise-emoji">{exercise.emoji}</span>
        <div style={{ flex: 1 }}>
          <div className="exercise-name">{exercise.name}</div>
          <div className="exercise-muscles">{exercise.muscleGroups?.join(', ')}</div>
        </div>
        <span className={`badge ${diffInfo.badge}`} style={{ fontSize: '0.65rem' }}>
          {diffInfo.name}
        </span>
      </div>
    );
  }

  return (
    <div className="card" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div style={{ fontSize: '2rem' }}>{exercise.emoji}</div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className={`badge ${diffInfo.badge}`}>{diffInfo.name}</span>
          <span className="badge badge-blue">{catInfo.name}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.1rem', marginBottom: '4px', fontFamily: 'var(--font-display)' }}>
        {exercise.name}
      </h3>

      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
        {exercise.description}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        {exercise.muscleGroups?.map(muscle => (
          <span key={muscle} style={{
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-glass)',
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
          }}>
            {muscle}
          </span>
        ))}
      </div>

      {exercise.tips && !compact && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Form Tips
          </div>
          <ul style={{ fontSize: '0.78rem', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {exercise.tips.slice(0, 3).map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
