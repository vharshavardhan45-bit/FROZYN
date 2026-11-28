'use client';

import { useState, useEffect, useRef } from 'react';
import { saveProfile, getProfile, calculateHealthMetrics } from '@/lib/progressStore';
import { FiUser, FiHeart, FiActivity, FiCoffee, FiSun, FiTarget, FiEdit3, FiCheck, FiX, FiPlus } from 'react-icons/fi';

// ======== CONSTANTS ========

const TABS = [
  { id: 'basic', label: 'Basic Info', icon: FiUser },
  { id: 'body', label: 'Body Metrics', icon: FiActivity },
  { id: 'health', label: 'Health', icon: FiHeart },
  { id: 'nutrition', label: 'Nutrition', icon: FiCoffee },
  { id: 'lifestyle', label: 'Lifestyle', icon: FiSun },
  { id: 'fitness', label: 'Fitness', icon: FiTarget },
  { id: 'notes', label: 'Notes', icon: FiEdit3 },
];

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male', emoji: '♂️' },
  { value: 'female', label: 'Female', emoji: '♀️' },
  { value: 'other', label: 'Other', emoji: '⚧️' },
];

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const CHRONIC_DISEASES = [
  { id: 'diabetes-type1', label: 'Diabetes Type 1', emoji: '💉' },
  { id: 'diabetes-type2', label: 'Diabetes Type 2', emoji: '🩸' },
  { id: 'hypertension', label: 'Hypertension', emoji: '❤️‍🩹' },
  { id: 'heart-disease', label: 'Heart Disease', emoji: '🫀' },
  { id: 'asthma', label: 'Asthma', emoji: '🫁' },
  { id: 'thyroid', label: 'Thyroid', emoji: '🦋' },
  { id: 'pcos', label: 'PCOS', emoji: '🔄' },
  { id: 'arthritis', label: 'Arthritis', emoji: '🦴' },
];

const JOINT_ISSUES = [
  { id: 'knee-issues', label: 'Knee' },
  { id: 'back-issues', label: 'Back' },
  { id: 'shoulder-issues', label: 'Shoulder' },
  { id: 'wrist-issues', label: 'Wrist' },
  { id: 'ankle-issues', label: 'Ankle' },
  { id: 'hip-issues', label: 'Hip' },
];

const DIETARY_OPTIONS = [
  { value: 'nonveg', label: 'Non-Vegetarian', emoji: '🍗' },
  { value: 'veg', label: 'Vegetarian', emoji: '🥗' },
  { value: 'vegan', label: 'Vegan', emoji: '🌱' },
  { value: 'eggetarian', label: 'Eggetarian', emoji: '🥚' },
  { value: 'keto', label: 'Keto', emoji: '🥑' },
  { value: 'paleo', label: 'Paleo', emoji: '🥩' },
  { value: 'custom', label: 'Custom', emoji: '🍽️' },
];

const FOOD_SUGGESTIONS = [
  'Chicken', 'Rice', 'Paneer', 'Oats', 'Eggs', 'Fish', 'Dal', 'Milk',
  'Banana', 'Apple', 'Almonds', 'Spinach', 'Broccoli', 'Sweet Potato',
  'Yogurt', 'Tofu', 'Quinoa', 'Peanut Butter', 'Brown Rice', 'Salmon',
];

const ALLERGY_SUGGESTIONS = [
  'Peanuts', 'Tree Nuts', 'Shellfish', 'Gluten', 'Dairy', 'Soy',
  'Eggs', 'Wheat', 'Fish', 'Sesame', 'Mustard', 'Corn', 'Lactose',
];

const SUPPLEMENT_SUGGESTIONS = [
  'Whey Protein', 'Creatine', 'BCAA', 'Multivitamin', 'Vitamin D',
  'Fish Oil', 'Omega-3', 'Pre-Workout', 'Glutamine', 'ZMA', 'Vitamin C',
  'Iron', 'Calcium', 'Magnesium', 'Probiotics', 'Collagen',
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little to no exercise, desk job' },
  { value: 'lightlyActive', label: 'Lightly Active', desc: 'Light exercise 1-3 days/week' },
  { value: 'moderatelyActive', label: 'Moderately Active', desc: 'Moderate exercise 3-5 days/week' },
  { value: 'veryActive', label: 'Very Active', desc: 'Hard exercise 6-7 days/week' },
  { value: 'athlete', label: 'Athlete', desc: 'Professional/intensive training daily' },
];

const OCCUPATION_TYPES = [
  { value: 'desk', label: 'Desk Job', emoji: '💻' },
  { value: 'standing', label: 'Standing', emoji: '🧍' },
  { value: 'physical', label: 'Physical Labour', emoji: '🏗️' },
];

const STRESS_LEVELS = [
  { value: 'low', label: 'Low', emoji: '😌' },
  { value: 'medium', label: 'Medium', emoji: '😐' },
  { value: 'high', label: 'High', emoji: '😰' },
];

const FITNESS_LEVELS = [
  { value: 'beginner', label: 'Beginner', desc: 'New to exercise or returning after a break' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Regular exercise for 3-12 months' },
  { value: 'advanced', label: 'Advanced', desc: 'Consistent training for 1+ years' },
];

const GOALS = [
  { value: 'general', label: 'General Fitness', emoji: '🏃' },
  { value: 'strength', label: 'Build Strength', emoji: '💪' },
  { value: 'endurance', label: 'Endurance', emoji: '🔥' },
  { value: 'weightLoss', label: 'Weight Loss', emoji: '⚡' },
  { value: 'muscleGain', label: 'Muscle Gain', emoji: '🏋️' },
  { value: 'flexibility', label: 'Flexibility', emoji: '🤸' },
];

const EQUIPMENT_OPTIONS = [
  { id: 'none', label: 'No Equipment', emoji: '🙌' },
  { id: 'dumbbells', label: 'Dumbbells', emoji: '🏋️' },
  { id: 'resistanceBands', label: 'Resistance Bands', emoji: '🪢' },
  { id: 'fullGym', label: 'Full Gym', emoji: '🏢' },
];


// ======== TAG INPUT COMPONENT ========

function TagInput({ tags = [], onChange, placeholder, suggestions = [] }) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  const filteredSuggestions = suggestions.filter(
    s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  ).slice(0, 8);

  const addTag = (tag) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeTag = (tag) => {
    onChange(tags.filter(t => t !== tag));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (input.trim()) addTag(input);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="tag-input-container">
      <div className="tag-input-tags">
        {tags.map(tag => (
          <span key={tag} className="tag-chip">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="tag-remove">
              <FiX size={12} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : 'Add more...'}
          className="tag-input-field"
        />
      </div>
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="tag-suggestions">
          {filteredSuggestions.map(s => (
            <button key={s} type="button" className="tag-suggestion-item" onMouseDown={() => addTag(s)}>
              <FiPlus size={12} /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


// ======== SECTION LABEL COMPONENT ========

function SectionLabel({ text }) {
  return (
    <div style={{
      fontSize: '0.7rem',
      fontWeight: 700,
      letterSpacing: '0.15em',
      textTransform: 'uppercase',
      color: 'var(--text-muted)',
      marginBottom: '12px',
      marginTop: '4px',
    }}>
      {text}
    </div>
  );
}


// ======== MAIN FORM COMPONENT ========

export default function UserProfileForm({ onSave, initialData, defaultTab }) {
  const existing = initialData || getProfile();
  const [form, setForm] = useState({ ...existing });
  const [activeTab, setActiveTab] = useState(defaultTab || 'basic');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm(prev => ({ ...prev, ...initialData }));
    }
  }, [initialData]);

  const metrics = calculateHealthMetrics(form);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const toggleArrayItem = (field, itemId) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field]?.includes(itemId)
        ? prev[field].filter(c => c !== itemId)
        : [...(prev[field] || []), itemId],
    }));
    setSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const savedData = saveProfile(form);
    setForm(savedData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    if (onSave) onSave(savedData);
  };

  // ---- Render functions for each tab ----

  const renderBasicInfo = () => (
    <>
      <SectionLabel text="Personal Information" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Name *</label>
          <input type="text" className="form-input" placeholder="Your name" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">Age *</label>
          <input type="number" className="form-input" placeholder="25" value={form.age} onChange={(e) => handleChange('age', e.target.value)} min="10" max="100" required />
        </div>
        <div className="form-group">
          <label className="form-label">Date of Birth</label>
          <input type="date" className="form-input" value={form.dateOfBirth} onChange={(e) => handleChange('dateOfBirth', e.target.value)} style={{ colorScheme: 'dark' }} />
        </div>
      </div>

      <SectionLabel text="Gender" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {GENDER_OPTIONS.map(g => (
          <button key={g.value} type="button" className={`filter-chip ${form.gender === g.value ? 'active' : ''}`} onClick={() => handleChange('gender', g.value)}>
            {g.emoji} {g.label}
          </button>
        ))}
      </div>
    </>
  );

  const renderBodyMetrics = () => (
    <>
      <SectionLabel text="Primary Measurements" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Height (cm)</label>
          <input type="number" className="form-input" placeholder="170" value={form.height} onChange={(e) => handleChange('height', e.target.value)} min="100" max="250" />
        </div>
        <div className="form-group">
          <label className="form-label">Weight (kg)</label>
          <input type="number" className="form-input" placeholder="70" value={form.weight} onChange={(e) => handleChange('weight', e.target.value)} min="30" max="300" />
        </div>
        <div className="form-group">
          <label className="form-label">Target Weight (kg)</label>
          <input type="number" className="form-input" placeholder="65" value={form.targetWeight} onChange={(e) => handleChange('targetWeight', e.target.value)} min="30" max="300" />
        </div>
        <div className="form-group">
          <label className="form-label">Body Fat %</label>
          <input type="number" className="form-input" placeholder="20" value={form.bodyFatPercent} onChange={(e) => handleChange('bodyFatPercent', e.target.value)} min="3" max="60" step="0.1" />
        </div>
      </div>

      <SectionLabel text="Body Measurements" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Waist (cm)</label>
          <input type="number" className="form-input" placeholder="80" value={form.waist} onChange={(e) => handleChange('waist', e.target.value)} min="40" max="200" />
        </div>
        <div className="form-group">
          <label className="form-label">Hip (cm)</label>
          <input type="number" className="form-input" placeholder="95" value={form.hip} onChange={(e) => handleChange('hip', e.target.value)} min="50" max="200" />
        </div>
        <div className="form-group">
          <label className="form-label">Neck (cm)</label>
          <input type="number" className="form-input" placeholder="38" value={form.neck} onChange={(e) => handleChange('neck', e.target.value)} min="20" max="60" />
        </div>
        <div className="form-group">
          <label className="form-label">Wrist Circumference (cm)</label>
          <input type="number" className="form-input" placeholder="17" value={form.wristCircumference} onChange={(e) => handleChange('wristCircumference', e.target.value)} min="10" max="30" />
        </div>
      </div>

      {/* Live metrics preview */}
      {metrics.bmi && (
        <>
          <SectionLabel text="Calculated Metrics" />
          <div className="profile-form-grid">
            <div className="metric-preview-card">
              <div className="metric-preview-label">BMI</div>
              <div className="metric-preview-value" style={{ color: metrics.bmiCategory === 'Normal' ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                {metrics.bmi}
              </div>
              <div className="metric-preview-sub">{metrics.bmiCategory}</div>
            </div>
            <div className="metric-preview-card">
              <div className="metric-preview-label">Ideal Weight</div>
              <div className="metric-preview-value" style={{ color: 'var(--accent-blue)' }}>
                {metrics.idealWeightMin}–{metrics.idealWeightMax}
              </div>
              <div className="metric-preview-sub">kg</div>
            </div>
            {metrics.bmr && (
              <div className="metric-preview-card">
                <div className="metric-preview-label">BMR</div>
                <div className="metric-preview-value" style={{ color: 'var(--accent-purple)' }}>
                  {metrics.bmr}
                </div>
                <div className="metric-preview-sub">kcal/day</div>
              </div>
            )}
            {metrics.whr && (
              <div className="metric-preview-card">
                <div className="metric-preview-label">Waist-to-Hip</div>
                <div className="metric-preview-value" style={{ color: metrics.whrRisk === 'Normal' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {metrics.whr}
                </div>
                <div className="metric-preview-sub">{metrics.whrRisk}</div>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );

  const renderHealth = () => (
    <>
      <SectionLabel text="Blood Type" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {BLOOD_TYPES.map(bt => (
          <button key={bt} type="button" className={`filter-chip ${form.bloodType === bt ? 'active' : ''}`} onClick={() => handleChange('bloodType', bt)} style={{ minWidth: '48px' }}>
            {bt}
          </button>
        ))}
      </div>

      <SectionLabel text="Chronic Diseases" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {CHRONIC_DISEASES.map(d => (
          <button key={d.id} type="button" className={`filter-chip ${form.chronicDiseases?.includes(d.id) ? 'active' : ''}`} onClick={() => toggleArrayItem('chronicDiseases', d.id)}
            style={{ borderColor: form.chronicDiseases?.includes(d.id) ? 'var(--accent-red)' : undefined }}>
            {d.emoji} {d.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Joint / Mobility Issues" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {JOINT_ISSUES.map(j => (
          <button key={j.id} type="button" className={`filter-chip ${form.jointIssues?.includes(j.id) ? 'active' : ''}`} onClick={() => toggleArrayItem('jointIssues', j.id)}
            style={{ borderColor: form.jointIssues?.includes(j.id) ? 'var(--accent-orange)' : undefined }}>
            🦴 {j.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Additional Medical Info" />
      <div className="form-group">
        <label className="form-label">Current Injuries</label>
        <textarea className="form-input" placeholder="Describe any current injuries..." value={form.injuries} onChange={(e) => handleChange('injuries', e.target.value)} rows={2} style={{ resize: 'vertical' }} />
      </div>
      <div className="form-group">
        <label className="form-label">Medications</label>
        <textarea className="form-input" placeholder="List any medications you're currently taking..." value={form.medications} onChange={(e) => handleChange('medications', e.target.value)} rows={2} style={{ resize: 'vertical' }} />
      </div>
      <div className="form-group">
        <label className="form-label">Medical Allergies</label>
        <textarea className="form-input" placeholder="Any drug or medical allergies..." value={form.medicalAllergies} onChange={(e) => handleChange('medicalAllergies', e.target.value)} rows={2} style={{ resize: 'vertical' }} />
      </div>
    </>
  );

  const renderNutrition = () => (
    <>
      <SectionLabel text="Dietary Preference" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {DIETARY_OPTIONS.map(d => (
          <button key={d.value} type="button" className={`filter-chip ${form.dietaryPreference === d.value ? 'active' : ''}`} onClick={() => handleChange('dietaryPreference', d.value)}>
            {d.emoji} {d.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Favourite Foods" />
      <div className="form-group">
        <TagInput tags={form.favouriteFoods || []} onChange={(tags) => handleChange('favouriteFoods', tags)} placeholder="e.g. Chicken, Rice, Paneer..." suggestions={FOOD_SUGGESTIONS} />
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>Type and press Enter to add, or click suggestions</div>
      </div>

      <SectionLabel text="Allergic / Avoided Foods" />
      <div className="form-group">
        <TagInput tags={form.allergicFoods || []} onChange={(tags) => handleChange('allergicFoods', tags)} placeholder="e.g. Peanuts, Gluten, Dairy..." suggestions={ALLERGY_SUGGESTIONS} />
      </div>

      <SectionLabel text="Daily Intake" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Water Intake (liters/day)</label>
          <input type="number" className="form-input" placeholder="2.5" value={form.dailyWaterIntake} onChange={(e) => handleChange('dailyWaterIntake', e.target.value)} min="0" max="10" step="0.1" />
        </div>
        <div className="form-group">
          <label className="form-label">Meals Per Day</label>
          <input type="number" className="form-input" placeholder="3" value={form.mealsPerDay} onChange={(e) => handleChange('mealsPerDay', e.target.value)} min="1" max="8" />
        </div>
      </div>

      <SectionLabel text="Supplements" />
      <div className="form-group">
        <TagInput tags={form.supplements || []} onChange={(tags) => handleChange('supplements', tags)} placeholder="e.g. Whey Protein, Creatine..." suggestions={SUPPLEMENT_SUGGESTIONS} />
      </div>

      {/* Calorie & Protein targets */}
      {metrics.dailyCalorieTarget && (
        <>
          <SectionLabel text="Your Daily Targets (calculated)" />
          <div className="profile-form-grid">
            <div className="metric-preview-card">
              <div className="metric-preview-label">Daily Calories</div>
              <div className="metric-preview-value" style={{ color: 'var(--accent-orange)' }}>
                {metrics.dailyCalorieTarget}
              </div>
              <div className="metric-preview-sub">kcal/day</div>
            </div>
            <div className="metric-preview-card">
              <div className="metric-preview-label">Daily Protein</div>
              <div className="metric-preview-value" style={{ color: 'var(--accent-green)' }}>
                {metrics.dailyProteinTarget}g
              </div>
              <div className="metric-preview-sub">grams/day</div>
            </div>
          </div>
        </>
      )}
    </>
  );

  const renderLifestyle = () => (
    <>
      <SectionLabel text="Activity Level" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        {ACTIVITY_LEVELS.map(level => (
          <button key={level.value} type="button" className={`filter-chip ${form.activityLevel === level.value ? 'active' : ''}`} onClick={() => handleChange('activityLevel', level.value)} style={{ textAlign: 'left', padding: '12px 16px' }}>
            <div style={{ fontWeight: 600 }}>{level.label}</div>
            <div style={{ fontSize: '0.72rem', opacity: 0.7, marginTop: '2px' }}>{level.desc}</div>
          </button>
        ))}
      </div>

      <SectionLabel text="Sleep & Work" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Sleep Hours (per night)</label>
          <input type="number" className="form-input" placeholder="7" value={form.sleepHours} onChange={(e) => handleChange('sleepHours', e.target.value)} min="3" max="14" step="0.5" />
        </div>
      </div>

      <SectionLabel text="Occupation Type" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {OCCUPATION_TYPES.map(o => (
          <button key={o.value} type="button" className={`filter-chip ${form.occupationType === o.value ? 'active' : ''}`} onClick={() => handleChange('occupationType', o.value)}>
            {o.emoji} {o.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Stress Level" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {STRESS_LEVELS.map(s => (
          <button key={s.value} type="button" className={`filter-chip ${form.stressLevel === s.value ? 'active' : ''}`} onClick={() => handleChange('stressLevel', s.value)}>
            {s.emoji} {s.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Habits" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Smoking</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[{ v: 'no', l: '🚭 No' }, { v: 'yes', l: '🚬 Yes' }].map(o => (
              <button key={o.v} type="button" className={`filter-chip ${form.smoking === o.v ? 'active' : ''}`} onClick={() => handleChange('smoking', o.v)}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Alcohol</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[{ v: 'never', l: 'Never' }, { v: 'occasionally', l: 'Occasionally' }, { v: 'regularly', l: 'Regularly' }].map(o => (
              <button key={o.v} type="button" className={`filter-chip ${form.alcohol === o.v ? 'active' : ''}`} onClick={() => handleChange('alcohol', o.v)}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const renderFitness = () => (
    <>
      <SectionLabel text="Fitness Level" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {FITNESS_LEVELS.map(level => (
          <button key={level.value} type="button" className={`filter-chip ${form.fitnessLevel === level.value ? 'active' : ''}`} onClick={() => handleChange('fitnessLevel', level.value)} style={{ textAlign: 'left', padding: '10px 16px' }}>
            <div style={{ fontWeight: 600 }}>{level.label}</div>
            <div style={{ fontSize: '0.72rem', opacity: 0.7, marginTop: '2px' }}>{level.desc}</div>
          </button>
        ))}
      </div>

      <SectionLabel text="Primary Goal" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {GOALS.map(goal => (
          <button key={goal.value} type="button" className={`filter-chip ${form.goals === goal.value ? 'active' : ''}`} onClick={() => handleChange('goals', goal.value)}>
            {goal.emoji} {goal.label}
          </button>
        ))}
      </div>

      <SectionLabel text="Workout Preferences" />
      <div className="profile-form-grid">
        <div className="form-group">
          <label className="form-label">Workout Frequency (days/week)</label>
          <input type="number" className="form-input" placeholder="4" value={form.workoutFrequency} onChange={(e) => handleChange('workoutFrequency', e.target.value)} min="1" max="7" />
        </div>
        <div className="form-group">
          <label className="form-label">Preferred Duration (minutes)</label>
          <input type="number" className="form-input" placeholder="45" value={form.preferredDuration} onChange={(e) => handleChange('preferredDuration', e.target.value)} min="10" max="180" />
        </div>
      </div>

      <SectionLabel text="Available Equipment" />
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {EQUIPMENT_OPTIONS.map(e => (
          <button key={e.id} type="button" className={`filter-chip ${form.availableEquipment?.includes(e.id) ? 'active' : ''}`} onClick={() => toggleArrayItem('availableEquipment', e.id)}>
            {e.emoji} {e.label}
          </button>
        ))}
      </div>

      {/* TDEE display */}
      {metrics.tdee && (
        <>
          <SectionLabel text="Your Energy Expenditure (calculated)" />
          <div className="profile-form-grid">
            <div className="metric-preview-card">
              <div className="metric-preview-label">TDEE</div>
              <div className="metric-preview-value" style={{ color: 'var(--accent-blue)' }}>
                {metrics.tdee}
              </div>
              <div className="metric-preview-sub">kcal/day total burn</div>
            </div>
            <div className="metric-preview-card">
              <div className="metric-preview-label">Calorie Target</div>
              <div className="metric-preview-value" style={{ color: 'var(--accent-orange)' }}>
                {metrics.dailyCalorieTarget}
              </div>
              <div className="metric-preview-sub">kcal/day for your goal</div>
            </div>
          </div>
        </>
      )}
    </>
  );

  const renderNotes = () => (
    <>
      <SectionLabel text="Custom Notes for Your Trainer" />
      <div className="form-group">
        <textarea
          className="form-input"
          placeholder="Anything you'd like your AI trainer to know — e.g. 'I travel a lot', 'Recovering from ACL surgery 6 months ago', 'I prefer morning workouts', 'I have access to a swimming pool'..."
          value={form.customNotes}
          onChange={(e) => handleChange('customNotes', e.target.value)}
          rows={6}
          style={{ resize: 'vertical', lineHeight: 1.7 }}
        />
      </div>
      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
        This information helps personalize your workout plans, nutrition recommendations, and exercise modifications. You can update this anytime.
      </div>
    </>
  );

  const renderTab = () => {
    switch (activeTab) {
      case 'basic': return renderBasicInfo();
      case 'body': return renderBodyMetrics();
      case 'health': return renderHealth();
      case 'nutrition': return renderNutrition();
      case 'lifestyle': return renderLifestyle();
      case 'fitness': return renderFitness();
      case 'notes': return renderNotes();
      default: return renderBasicInfo();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Tab Navigation */}
      <div className="profile-tabs">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} type="button" className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              <Icon size={16} />
              <span className="profile-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="profile-tab-content">
        {renderTab()}
      </div>

      {/* Save Button */}
      <button type="submit" className={`btn ${saved ? 'btn-success' : 'btn-primary'} btn-lg`} style={{ width: '100%', marginTop: '16px' }}>
        {saved ? <><FiCheck size={18} /> Profile Saved!</> : 'Save Profile'}
      </button>

      <style jsx>{`
        .profile-tabs {
          display: flex;
          gap: 4px;
          padding: 4px;
          background: var(--bg-glass);
          border-radius: var(--radius-md);
          margin-bottom: 24px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .profile-tab {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
          background: none;
          border: none;
          font-family: inherit;
        }
        .profile-tab:hover { color: var(--text-primary); background: rgba(255,255,255,0.06); }
        .profile-tab.active { color: white; background: var(--accent-blue); }
        .profile-tab-content { min-height: 300px; }

        @media (max-width: 768px) {
          .profile-tab-label { display: none; }
          .profile-tab { padding: 10px 12px; }
        }

        .tag-input-container { position: relative; }
        .tag-input-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 8px 12px;
          background: var(--bg-glass);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          min-height: 44px;
          align-items: center;
          transition: border-color 0.15s ease;
        }
        .tag-input-tags:focus-within {
          border-color: var(--accent-blue);
          box-shadow: 0 0 0 3px rgba(0, 180, 216, 0.2);
        }
        .tag-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          background: rgba(0, 180, 216, 0.15);
          color: var(--accent-blue);
          font-size: 0.78rem;
          font-weight: 600;
        }
        .tag-remove {
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--accent-blue);
          cursor: pointer;
          padding: 0;
          opacity: 0.7;
          transition: opacity 0.15s;
        }
        .tag-remove:hover { opacity: 1; }
        .tag-input-field {
          flex: 1;
          min-width: 100px;
          background: none;
          border: none;
          color: var(--text-primary);
          font-size: 0.88rem;
          font-family: inherit;
          outline: none;
        }
        .tag-input-field::placeholder { color: var(--text-muted); }
        .tag-suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: rgba(18, 18, 18, 0.98);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          margin-top: 4px;
          padding: 4px;
          z-index: 10;
          max-height: 200px;
          overflow-y: auto;
          box-shadow: var(--shadow-md);
        }
        .tag-suggestion-item {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 8px 12px;
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 0.82rem;
          cursor: pointer;
          border-radius: var(--radius-sm);
          text-align: left;
          font-family: inherit;
          transition: all 0.1s ease;
        }
        .tag-suggestion-item:hover {
          background: var(--bg-glass-hover);
          color: var(--text-primary);
        }

        .metric-preview-card {
          background: var(--bg-glass);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
          text-align: center;
        }
        .metric-preview-label {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          margin-bottom: 6px;
        }
        .metric-preview-value {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 800;
          line-height: 1;
        }
        .metric-preview-sub {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 4px;
        }
      `}</style>
    </form>
  );
}
