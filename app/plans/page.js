'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiZap, FiClock, FiTarget, FiUser } from 'react-icons/fi';
import UserProfileForm from '@/components/UserProfileForm';
import ExerciseCard from '@/components/ExerciseCard';
import { generateAllPlans } from '@/lib/workoutGenerator';
import { getProfile, hasProfile, calculateHealthMetrics } from '@/lib/progressStore';
import { EXERCISES, EXERCISE_LIST, DIFFICULTY_MAP } from '@/lib/exercises';

const FOCUS_OPTIONS = [
  { id: 'all', label: 'All Plans', emoji: '🏋️' },
  { id: 'fullBody', label: 'Full Body', emoji: '💪' },
  { id: 'upperBody', label: 'Upper Body', emoji: '🙆' },
  { id: 'lowerBody', label: 'Lower Body', emoji: '🦵' },
  { id: 'core', label: 'Core', emoji: '🧘' },
  { id: 'cardio', label: 'Cardio', emoji: '❤️' },
];

export default function PlansPage() {
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(null);
  const [plans, setPlans] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const p = getProfile();
    setProfile(p);
    if (hasProfile()) {
      setPlans(generateAllPlans(p));
    } else {
      setShowProfile(true);
    }
  }, []);

  const handleProfileSave = (saved) => {
    setProfile(saved);
    setShowProfile(false);
    setPlans(generateAllPlans(saved));
  };

  const filteredPlans = activeFilter === 'all'
    ? plans
    : plans.filter(p => p.focus === activeFilter);

  if (!mounted) return null;

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 className="page-title">Workout Plans</h1>
        <p className="page-subtitle">
          Personalized workout recommendations tailored to your fitness level and goals
        </p>
      </div>

      {/* Profile Setup / Edit */}
      {showProfile ? (
        <div className="card-static animate-fade-in" style={{ maxWidth: '700px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #0077b6, #00b4d8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <FiUser size={22} color="white" />
            </div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>Set Up Your Profile</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Tell us about yourself to get personalized workout plans
              </p>
            </div>
          </div>
          <UserProfileForm onSave={handleProfileSave} initialData={profile} />
        </div>
      ) : (
        <>
          {/* Profile summary bar */}
          {profile && profile.name && (() => {
            const m = calculateHealthMetrics(profile);
            const conditionCount = (profile.jointIssues?.length || 0) + (profile.chronicDiseases?.length || 0) + (profile.healthConditions?.length || 0);
            return (
              <div className="card-static" style={{
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                background: 'linear-gradient(135deg, rgba(0, 180, 216, 0.1), rgba(0, 119, 182, 0.06))',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'var(--gradient-hero)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    color: 'white',
                  }}>
                    {profile.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{profile.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {DIFFICULTY_MAP[profile.fitnessLevel]?.name || 'Beginner'} • Goal: {profile.goals}
                      {m.bmi ? ` • BMI ${m.bmi}` : ''}
                      {m.dailyCalorieTarget ? ` • ${m.dailyCalorieTarget} kcal/day` : ''}
                      {conditionCount > 0 && ` • ${conditionCount} modification(s)`}
                    </div>
                  </div>
                </div>
                <Link href="/profile" className="btn btn-ghost btn-sm">
                  Edit Profile
                </Link>
              </div>
            );
          })()}

          {/* Filters */}
          <div className="plan-filters" style={{ marginBottom: '24px' }}>
            {FOCUS_OPTIONS.map(opt => (
              <button
                key={opt.id}
                className={`filter-chip ${activeFilter === opt.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(opt.id)}
              >
                {opt.emoji} {opt.label}
              </button>
            ))}
          </div>

          {/* Plans Grid */}
          <div className="grid-2">
            {filteredPlans.map((plan, i) => (
              <div key={plan.id || i} className="plan-card">
                <div className="plan-card-header">
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '4px' }}>
                      {plan.name}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {plan.description}
                    </p>
                  </div>
                  <span className={`badge ${DIFFICULTY_MAP[plan.fitnessLevel]?.badge || 'badge-green'}`}>
                    {DIFFICULTY_MAP[plan.fitnessLevel]?.name || 'Beginner'}
                  </span>
                </div>

                <div className="plan-card-body">
                  {plan.exercises.map((ex, j) => (
                    <div key={j} className="plan-exercise-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem' }}>{ex.emoji}</span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{ex.name}</div>
                          {ex.modification && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--accent-orange)', marginTop: '2px' }}>
                              ⚠️ {ex.modification}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                          {ex.holdSeconds ? `${ex.sets} × ${ex.holdSeconds}s` : `${ex.sets} × ${ex.reps}`}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          Rest {ex.restSeconds}s
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="plan-card-footer">
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <FiClock size={14} /> ~{plan.estimatedDuration} min
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <FiTarget size={14} /> {plan.totalExercises} exercises
                    </div>
                  </div>
                  <Link href="/workout/select" className="btn btn-primary btn-sm">
                    <FiZap size={14} /> Start
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Exercise Library */}
          <div style={{ marginTop: '48px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '16px' }}>
              Exercise Library
            </h2>
            <div className="grid-3">
              {EXERCISE_LIST.map((ex) => (
                <div key={ex.id}>
                  <ExerciseCard exercise={ex} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
