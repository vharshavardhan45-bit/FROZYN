'use client';

import { useState } from 'react';
import { FiDownload, FiTrash2 } from 'react-icons/fi';
import { BarChart, LineChart, RadialProgress } from '@/components/Charts';
import {
  getStats,
  getWeeklyChartData,
  getMonthCalendarData,
  getFormScoreHistory,
  getAllAchievementDefs,
  getRecords,
  getSessions,
  exportData,
  clearAllData,
} from '@/lib/progressStore';
import { EXERCISES } from '@/lib/exercises';
import { useIsClient } from '@/lib/useIsClient';

export default function ProgressPage() {
  const isClient = useIsClient();
  if (!isClient) return null;
  return <ProgressContent />;
}

function ProgressContent() {
  const [stats, setStats] = useState(() => getStats());
  const [weeklyData, setWeeklyData] = useState(() => getWeeklyChartData());
  const [calendar, setCalendar] = useState(() => getMonthCalendarData());
  const [formHistory, setFormHistory] = useState(() => getFormScoreHistory());
  const [achievements, setAchievements] = useState(() => getAllAchievementDefs());
  const [records, setRecords] = useState(() => getRecords());
  const [sessions, setSessions] = useState(() => getSessions());
  const [activeTab, setActiveTab] = useState('overview');

  const refreshData = () => {
    setStats(getStats());
    setWeeklyData(getWeeklyChartData());
    setCalendar(getMonthCalendarData());
    setFormHistory(getFormScoreHistory());
    setAchievements(getAllAchievementDefs());
    setRecords(getRecords());
    setSessions(getSessions());
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frozyn-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      clearAllData();
      refreshData();
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 className="page-title">Progress</h1>
          <p className="page-subtitle">Track your fitness journey, form improvements, and achievements</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-ghost btn-sm" onClick={handleExport}>
            <FiDownload size={14} /> Export
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleClear} style={{ color: 'var(--accent-red)' }}>
            <FiTrash2 size={14} /> Clear
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        {['overview', 'history', 'achievements'].map(tab => (
          <button
            key={tab}
            className={`tab-item ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="animate-fade-in">
          {/* Summary Cards */}
          <div className="grid-4" style={{ marginBottom: '24px' }}>
            <div className="card stat-card">
              <div className="stat-label">Total Workouts</div>
              <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>{stats?.totalWorkouts || 0}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Total Reps</div>
              <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{stats?.totalReps || 0}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Calories Burned</div>
              <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>{stats?.totalCalories || 0}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Current Streak</div>
              <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{stats?.streak || 0} 🔥</div>
            </div>
          </div>

          {/* Charts */}
          <div className="progress-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Weekly Reps Chart */}
              <div className="card-static chart-container">
                <div className="chart-header">
                  <div className="chart-title">Weekly Activity (Reps)</div>
                  <span className="badge badge-blue">Last 7 days</span>
                </div>
                <BarChart data={weeklyData} dataKey="reps" labelKey="day" color="var(--accent-blue)" height={200} />
              </div>

              {/* Form Score Trend */}
              <div className="card-static chart-container">
                <div className="chart-header">
                  <div className="chart-title">Form Score Trend</div>
                  <span className="badge badge-green">Last sessions</span>
                </div>
                <LineChart data={formHistory.length > 0 ? formHistory : weeklyData} dataKey="score" labelKey="day" color="var(--accent-green)" height={200} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Calendar */}
              {calendar && (
                <div className="card-static">
                  <div className="chart-header">
                    <div className="chart-title">{calendar.monthName}</div>
                  </div>
                  <div className="calendar-grid">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                      <div key={d} className="calendar-day-label">{d}</div>
                    ))}
                    {calendar.days.map((day, i) => (
                      <div key={i} className={`calendar-day ${day.hasWorkout ? 'has-workout' : ''} ${day.isToday ? 'today' : ''}`}>
                        {day.day}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Avg Score Gauge */}
              <div className="card-static" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '32px' }}>
                <RadialProgress
                  value={stats?.avgFormScore || 0}
                  max={100}
                  size={140}
                  strokeWidth={10}
                  color={stats?.avgFormScore >= 80 ? 'var(--accent-green)' : stats?.avgFormScore >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)'}
                  label="Avg Score"
                />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Average Form Score</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {stats?.avgFormScore >= 80 ? 'Excellent form!' : stats?.avgFormScore >= 50 ? 'Room for improvement' : 'Keep practicing!'}
                  </div>
                </div>
              </div>

              {/* Personal Records */}
              {Object.keys(records).length > 0 && (
                <div className="card-static">
                  <div className="chart-title" style={{ marginBottom: '12px' }}>🏆 Personal Records</div>
                  {Object.entries(records).map(([exId, rec]) => {
                    const ex = EXERCISES[exId];
                    if (!ex) return null;
                    return (
                      <div key={exId} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 0',
                        borderBottom: '1px solid var(--border-color)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{ex.emoji}</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{ex.name}</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                            {rec.maxReps} reps max
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            Best: {rec.bestScore}% • {rec.sessions} sessions
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="animate-fade-in">
          {sessions.length === 0 ? (
            <div className="card-static">
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <div className="empty-title">No workout history</div>
                <div className="empty-description">Complete and save workouts to see your history here.</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sessions.map((session, i) => {
                const date = new Date(session.date);
                return (
                  <div key={session.id || i} className="card-static" style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>
                          {session.exercises?.map(e => e.exerciseName || EXERCISES[e.exerciseId]?.name || e.exerciseId).filter(Boolean).join(', ')}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-blue)', fontFamily: 'var(--font-display)' }}>
                            {session.totalReps || 0}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Reps</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{
                            fontSize: '1.1rem',
                            fontWeight: 800,
                            fontFamily: 'var(--font-display)',
                            color: (session.avgFormScore || 0) >= 80 ? 'var(--accent-green)' :
                              (session.avgFormScore || 0) >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)',
                          }}>
                            {session.avgFormScore || 0}%
                          </div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Score</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-purple)', fontFamily: 'var(--font-display)' }}>
                            {formatDuration(session.duration || 0)}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Time</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Achievements Tab */}
      {activeTab === 'achievements' && (
        <div className="animate-fade-in">
          <div className="grid-2">
            {achievements.map((ach, i) => (
              <div
                key={ach.id}
                className={`achievement ${ach.earned ? 'earned' : ''}`}
                style={{
                  opacity: ach.earned ? 1 : 0.5,
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                <div className="achievement-icon" style={{ filter: ach.earned ? 'none' : 'grayscale(100%)' }}>
                  {ach.emoji}
                </div>
                <div className="achievement-info">
                  <div className="achievement-name">{ach.name}</div>
                  <div className="achievement-desc">{ach.desc}</div>
                  {ach.earned && ach.earnedAt && (
                    <div style={{ fontSize: '0.65rem', color: 'var(--accent-orange)', marginTop: '2px' }}>
                      Earned {new Date(ach.earnedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
                {ach.earned && (
                  <span className="badge badge-orange" style={{ fontSize: '0.6rem' }}>EARNED</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
