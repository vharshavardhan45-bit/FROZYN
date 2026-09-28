'use client';

import { useState, useEffect } from 'react';
import { FiUser, FiEdit3, FiClock } from 'react-icons/fi';
import UserProfileForm from '@/components/UserProfileForm';
import { getProfile, hasProfile, calculateHealthMetrics } from '@/lib/progressStore';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadProfile();
  }, []);

  const loadProfile = () => {
    const p = getProfile();
    setProfile(p);
    setMetrics(calculateHealthMetrics(p));
  };

  const handleSave = (saved) => {
    setProfile(saved);
    setMetrics(calculateHealthMetrics(saved));
  };

  if (!mounted) return null;

  const profileExists = hasProfile();
  const genderLabel = { male: '♂️ Male', female: '♀️ Female', other: '⚧️ Other' }[profile?.gender] || '';
  const activityLabel = {
    sedentary: 'Sedentary', lightlyActive: 'Lightly Active', moderatelyActive: 'Moderately Active',
    veryActive: 'Very Active', athlete: 'Athlete',
  }[profile?.activityLevel] || '';
  const goalLabel = {
    general: 'General Fitness', strength: 'Build Strength', endurance: 'Endurance',
    weightLoss: 'Weight Loss', muscleGain: 'Muscle Gain', flexibility: 'Flexibility',
  }[profile?.goals] || '';

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">
          Your personal health & fitness profile — update anytime to get better recommendations
        </p>
      </div>

      {/* Profile Dashboard */}
      {profileExists && (
        <div className="card-static" style={{ marginBottom: '24px' }}>
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {/* Avatar */}
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'var(--gradient-hero)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', fontWeight: 800, color: 'white',
              flexShrink: 0,
            }}>
              {profile?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>
                {profile?.name}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {profile?.age && <span>{profile.age} years old</span>}
                {genderLabel && <span>{genderLabel}</span>}
                {profile?.height && profile?.weight && <span>{profile.height} cm • {profile.weight} kg</span>}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
                {activityLabel && <span>📊 {activityLabel}</span>}
                {goalLabel && <span>🎯 {goalLabel}</span>}
              </div>
            </div>
            {profile?.updatedAt && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiClock size={12} />
                Updated {new Date(profile.updatedAt).toLocaleDateString()}
              </div>
            )}
          </div>

          {/* Metrics Cards */}
          {metrics && metrics.bmi && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
              <MetricCard label="BMI" value={metrics.bmi} sub={metrics.bmiCategory} color={metrics.bmiCategory === 'Normal' ? 'var(--accent-green)' : 'var(--accent-orange)'} />
              {metrics.bmr && <MetricCard label="BMR" value={metrics.bmr} sub="kcal/day" color="var(--accent-purple)" />}
              {metrics.tdee && <MetricCard label="TDEE" value={metrics.tdee} sub="kcal/day" color="var(--accent-blue)" />}
              {metrics.dailyCalorieTarget && <MetricCard label="Cal Target" value={metrics.dailyCalorieTarget} sub="kcal/day" color="var(--accent-orange)" />}
              {metrics.dailyProteinTarget && <MetricCard label="Protein" value={`${metrics.dailyProteinTarget}g`} sub="per day" color="var(--accent-green)" />}
              {metrics.whr && <MetricCard label="WHR" value={metrics.whr} sub={metrics.whrRisk} color={metrics.whrRisk === 'Normal' ? 'var(--accent-green)' : 'var(--accent-red)'} />}
              <MetricCard label="Ideal Weight" value={`${metrics.idealWeightMin}–${metrics.idealWeightMax}`} sub="kg" color="var(--accent-cyan)" />
            </div>
          )}

          {/* Quick profile details */}
          {(profile?.dietaryPreference || profile?.favouriteFoods?.length > 0 || profile?.allergicFoods?.length > 0 || profile?.chronicDiseases?.length > 0) && (
            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                {profile?.dietaryPreference && (
                  <QuickDetail label="Diet" value={DIET_LABELS[profile.dietaryPreference] || profile.dietaryPreference} />
                )}
                {profile?.chronicDiseases?.length > 0 && (
                  <QuickDetail label="Conditions" value={profile.chronicDiseases.map(d => DISEASE_LABELS[d] || d).join(', ')} />
                )}
                {profile?.favouriteFoods?.length > 0 && (
                  <QuickDetail label="Favourites" value={profile.favouriteFoods.slice(0, 5).join(', ') + (profile.favouriteFoods.length > 5 ? ` +${profile.favouriteFoods.length - 5}` : '')} />
                )}
                {profile?.allergicFoods?.length > 0 && (
                  <QuickDetail label="Allergies" value={profile.allergicFoods.join(', ')} valueColor="var(--accent-red)" />
                )}
                {profile?.bloodType && (
                  <QuickDetail label="Blood" value={profile.bloodType} />
                )}
                {profile?.sleepHours && (
                  <QuickDetail label="Sleep" value={`${profile.sleepHours} hrs`} />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Profile Form */}
      <div className="card-static">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, #0077b6, #00b4d8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {profileExists ? <FiEdit3 size={20} color="white" /> : <FiUser size={20} color="white" />}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
              {profileExists ? 'Edit Your Profile' : 'Set Up Your Profile'}
            </h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {profileExists ? 'Update any section below — your data is saved locally on this device' : 'Tell us about yourself to get personalized workout plans & nutrition guidance'}
            </p>
          </div>
        </div>
        <UserProfileForm onSave={handleSave} initialData={profile} />
      </div>
    </div>
  );
}

// ---- Helper Components ----

function MetricCard({ label, value, sub, color }) {
  return (
    <div style={{
      background: 'var(--bg-glass)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      padding: '14px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '6px' }}>
        {label}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 800, color, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>
        {sub}
      </div>
    </div>
  );
}

function QuickDetail({ label, value, valueColor }) {
  return (
    <div>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '2px' }}>
        {label}
      </div>
      <div style={{ fontSize: '0.82rem', color: valueColor || 'var(--text-secondary)', fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

// ---- Label maps ----

const DIET_LABELS = {
  nonveg: '🍗 Non-Vegetarian',
  veg: '🥗 Vegetarian',
  vegan: '🌱 Vegan',
  eggetarian: '🥚 Eggetarian',
  keto: '🥑 Keto',
  paleo: '🥩 Paleo',
  custom: '🍽️ Custom',
};

const DISEASE_LABELS = {
  'diabetes-type1': 'Diabetes T1',
  'diabetes-type2': 'Diabetes T2',
  'hypertension': 'Hypertension',
  'heart-disease': 'Heart Disease',
  'asthma': 'Asthma',
  'thyroid': 'Thyroid',
  'pcos': 'PCOS',
  'arthritis': 'Arthritis',
};
