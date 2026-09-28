'use client';

/**
 * FeedbackOverlay — Displays real-time form feedback on the video feed
 */

export default function FeedbackOverlay({ feedback, score, reps, duration, isHold, phase, exerciseName }) {
  // Get the most important feedback message
  const primaryFeedback = feedback?.[0];

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const getScoreColor = (s) => {
    if (s >= 80) return 'var(--accent-green)';
    if (s >= 50) return 'var(--accent-orange)';
    return 'var(--accent-red)';
  };

  return (
    <div className="feedback-overlay">
      {/* Top feedback banner */}
      {primaryFeedback && (
        <div className={`feedback-banner ${primaryFeedback.type}`}>
          {primaryFeedback.type === 'good' && '✅ '}
          {primaryFeedback.type === 'warning' && '⚠️ '}
          {primaryFeedback.type === 'bad' && '❌ '}
          {primaryFeedback.message}
        </div>
      )}

      {/* Exercise name */}
      {exerciseName && (
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}>
          <div className="live-indicator">LIVE</div>
          <div style={{
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(8px)',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: 'white',
            marginTop: '4px',
          }}>
            {exerciseName}
          </div>
        </div>
      )}

      {/* Score gauge - top right */}
      <div style={{
        position: 'absolute',
        top: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <div className="score-gauge">
          <svg width="120" height="120" viewBox="0 0 120 120">
            {/* Background circle */}
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
            />
            {/* Score arc */}
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={getScoreColor(score || 0)}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(score || 0) / 100 * 327} 327`}
              style={{ transition: 'stroke-dasharray 0.3s ease, stroke 0.3s ease' }}
            />
          </svg>
          <div className="score-gauge-value" style={{ color: getScoreColor(score || 0) }}>
            {score || 0}
          </div>
        </div>
        <div style={{
          fontSize: '0.7rem',
          color: 'rgba(255,255,255,0.7)',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontWeight: 600,
          marginTop: '4px',
        }}>
          Form Score
        </div>
      </div>

      {/* Bottom stats */}
      <div className="feedback-stats-overlay">
        {!isHold && (
          <div className="feedback-stat-pill">
            <span style={{ color: 'var(--accent-blue)' }}>🔄</span>
            <span className="counter-value">{reps || 0}</span> reps
          </div>
        )}
        {isHold && (
          <div className="feedback-stat-pill">
            <span style={{ color: 'var(--accent-green)' }}>⏱️</span>
            Hold: <span className="counter-value">{formatDuration(duration || 0)}</span>
          </div>
        )}
        <div className="feedback-stat-pill">
          <span style={{ color: 'var(--accent-purple)' }}>⏲️</span>
          <span className="counter-value">{formatDuration(duration || 0)}</span>
        </div>
        {phase && !isHold && (
          <div className="feedback-stat-pill" style={{
            background: phase === 'down'
              ? 'rgba(249, 79, 106, 0.3)'
              : 'rgba(34, 217, 127, 0.3)',
          }}>
            {phase === 'down' ? '⬇️ Down' : '⬆️ Up'}
          </div>
        )}
      </div>

      {/* Multiple feedback items - bottom right */}
      {feedback && feedback.length > 1 && (
        <div style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          maxWidth: '240px',
        }}>
          {feedback.slice(1, 4).map((fb, i) => (
            <div key={i} style={{
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              background: fb.type === 'good' ? 'rgba(34,217,127,0.15)' :
                fb.type === 'warning' ? 'rgba(249,168,79,0.15)' : 'rgba(249,79,106,0.15)',
              color: fb.type === 'good' ? 'var(--accent-green)' :
                fb.type === 'warning' ? 'var(--accent-orange)' : 'var(--accent-red)',
              fontSize: '0.7rem',
              fontWeight: 600,
              backdropFilter: 'blur(8px)',
            }}>
              {fb.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
