'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiZap, FiActivity, FiTarget, FiTrendingUp, FiClock, FiAward } from 'react-icons/fi';
import { getStats, getRecentSessions, hasProfile } from '@/lib/progressStore';
import { EXERCISES } from '@/lib/exercises';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setStats(getStats());
    setRecent(getRecentSessions(5));
  }, []);

  if (!mounted) return null;

  const profileExists = hasProfile();

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section animate-fade-in">
        <div className="hero-content">
          <h1 className="hero-title">Your AI Personal Trainer</h1>
          <p className="hero-subtitle">
            Real-time posture detection, personalized workouts, and progress tracking — all powered by AI. Train smarter, not harder.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link href="/workout/select" className="btn btn-primary btn-lg">
              <FiZap size={18} />
              Start Workout
            </Link>
            {!profileExists && (
              <Link href="/plans" className="btn btn-ghost btn-lg">
                Set Up Profile
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom: '32px' }}>
        <div className="card stat-card animate-fade-in-up stagger-1">
          <div className="stat-icon" style={{ background: 'rgba(0, 180, 216, 0.15)', color: 'var(--accent-blue)' }}>
            <FiActivity size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>
            {stats?.todayWorkouts || 0}
          </div>
          <div className="stat-label">Today&apos;s Workouts</div>
        </div>

        <div className="card stat-card animate-fade-in-up stagger-2">
          <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: 'var(--accent-green)' }}>
            <FiTarget size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--accent-green)' }}>
            {stats?.todayReps || 0}
          </div>
          <div className="stat-label">Reps Today</div>
        </div>

        <div className="card stat-card animate-fade-in-up stagger-3">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-orange)' }}>
            <FiClock size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>
            {stats?.todayCalories || 0}
          </div>
          <div className="stat-label">Calories Burned</div>
        </div>

        <div className="card stat-card animate-fade-in-up stagger-4">
          <div className="stat-icon" style={{ background: 'rgba(255, 77, 106, 0.15)', color: 'var(--accent-red)' }}>
            <FiAward size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--accent-red)' }}>
            {stats?.streak || 0}
          </div>
          <div className="stat-label">Day Streak 🔥</div>
        </div>
      </div>

      {/* Feature Cards */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '16px', color: 'var(--text-primary)' }}>
        Features
      </h2>
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        <Link href="/workout/select" style={{ textDecoration: 'none' }}>
          <div className="card animate-fade-in-up stagger-2" style={{ height: '100%' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📷</div>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
              Posture Detection
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Real-time AI-powered form analysis with webcam. Get instant feedback on your exercise technique with joint angle tracking.
            </p>
            <div style={{ marginTop: '16px' }}>
              <span className="badge badge-blue">Real-time AI</span>
            </div>
          </div>
        </Link>

        <Link href="/plans" style={{ textDecoration: 'none' }}>
          <div className="card animate-fade-in-up stagger-3" style={{ height: '100%' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🎯</div>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
              Smart Workout Plans
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Personalized workout recommendations based on your fitness level, goals, and health conditions. Progressive overload built in.
            </p>
            <div style={{ marginTop: '16px' }}>
              <span className="badge badge-green">Personalized</span>
            </div>
          </div>
        </Link>

        <Link href="/progress" style={{ textDecoration: 'none' }}>
          <div className="card animate-fade-in-up stagger-4" style={{ height: '100%' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📊</div>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
              Progress Tracking
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Track your workout history, form scores, personal records, and earn achievement badges. Visualize your fitness journey.
            </p>
            <div style={{ marginTop: '16px' }}>
              <span className="badge badge-purple">Analytics</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '16px', color: 'var(--text-primary)' }}>
        Recent Activity
      </h2>
      <div className="card-static animate-fade-in-up stagger-5">
        {recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏋️</div>
            <div className="empty-title">No workouts yet</div>
            <div className="empty-description">
              Start your first workout to see your activity here. Your AI trainer is ready!
            </div>
            <Link href="/workout/select" className="btn btn-primary" style={{ marginTop: '16px' }}>
              <FiZap size={16} /> Start First Workout
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {recent.map((session, i) => {
              const date = new Date(session.date);
              const timeAgo = getTimeAgo(date);
              const exerciseNames = session.exercises?.map(e => EXERCISES[e.exerciseId]?.emoji || '💪').join(' ') || '💪';

              return (
                <div key={session.id || i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: i < recent.length - 1 ? '1px solid var(--border-color)' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '1.2rem' }}>{exerciseNames}</div>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {session.exercises?.map(e => e.exerciseName || EXERCISES[e.exerciseId]?.name || e.exerciseId).filter(Boolean).join(', ') || 'Workout'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{timeAgo}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                        {session.totalReps || 0} reps
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        Score: {session.avgFormScore || 0}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Overall Stats Banner */}
      {stats && stats.totalWorkouts > 0 && (
        <div className="card-static animate-fade-in" style={{ marginTop: '24px', background: 'linear-gradient(135deg, rgba(0, 180, 216, 0.1), rgba(0, 119, 182, 0.06))' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px', fontSize: '1rem' }}>
            📈 All-Time Stats
          </h3>
          <div className="grid-4">
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>{stats.totalWorkouts}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Workouts</div>
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>{stats.totalReps}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Reps</div>
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>{stats.totalCalories}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Calories</div>
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>{stats.avgFormScore}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Avg Form</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
