/**
 * Progress Store — localStorage persistence layer
 * Manages workout sessions, user profiles, personal records, and achievements
 */

const STORAGE_KEYS = {
  PROFILE: 'frozyn_profile',
  SESSIONS: 'frozyn_sessions',
  RECORDS: 'frozyn_records',
  ACHIEVEMENTS: 'frozyn_achievements',
};

// ---- Helpers ----
function getItem(key, fallback = null) {
  if (typeof window === 'undefined') return fallback;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setItem(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

// ---- User Profile ----
const DEFAULT_PROFILE = {
  // Basic Info
  name: '',
  age: '',
  gender: '',
  dateOfBirth: '',

  // Body Metrics
  height: '',       // cm
  weight: '',       // kg
  targetWeight: '', // kg
  bodyFatPercent: '',
  waist: '',        // cm
  hip: '',          // cm
  neck: '',         // cm
  wristCircumference: '', // cm

  // Health & Medical
  bloodType: '',
  chronicDiseases: [],     // e.g. ['diabetes-type2', 'hypertension']
  jointIssues: [],         // e.g. ['knee-issues', 'back-issues']
  injuries: '',            // free text
  medications: '',         // free text
  medicalAllergies: '',    // free text

  // Nutrition & Diet
  dietaryPreference: '',   // veg, nonveg, vegan, eggetarian, keto, paleo, custom
  favouriteFoods: [],      // tags
  allergicFoods: [],       // tags
  dailyWaterIntake: '',    // liters
  mealsPerDay: '',
  supplements: [],         // tags

  // Lifestyle
  activityLevel: '',       // sedentary, lightlyActive, moderatelyActive, veryActive, athlete
  sleepHours: '',
  occupationType: '',      // desk, standing, physical
  stressLevel: '',         // low, medium, high
  smoking: '',             // yes, no
  alcohol: '',             // never, occasionally, regularly

  // Fitness Preferences
  fitnessLevel: 'beginner',
  goals: 'general',
  workoutFrequency: '',    // days per week
  preferredDuration: '',   // minutes
  availableEquipment: [],  // none, dumbbells, resistanceBands, fullGym

  // Custom Notes
  customNotes: '',

  // Legacy (kept for backward compat)
  healthConditions: [],

  // Timestamps
  createdAt: null,
  updatedAt: null,
};

/**
 * Calculate health metrics from profile data
 * Returns BMI, BMR, TDEE, WHR, ideal weight range, calorie & protein targets
 */
export function calculateHealthMetrics(profile) {
  const metrics = {
    bmi: null,
    bmiCategory: '',
    bmr: null,
    tdee: null,
    whr: null,
    whrRisk: '',
    idealWeightMin: null,
    idealWeightMax: null,
    dailyCalorieTarget: null,
    dailyProteinTarget: null,
  };

  const weight = parseFloat(profile.weight);
  const height = parseFloat(profile.height);
  const age = parseFloat(profile.age);
  const gender = profile.gender || 'male';

  if (!weight || !height) return metrics;

  // BMI
  const heightM = height / 100;
  metrics.bmi = parseFloat((weight / (heightM * heightM)).toFixed(1));
  if (metrics.bmi < 18.5) metrics.bmiCategory = 'Underweight';
  else if (metrics.bmi < 25) metrics.bmiCategory = 'Normal';
  else if (metrics.bmi < 30) metrics.bmiCategory = 'Overweight';
  else metrics.bmiCategory = 'Obese';

  // Ideal weight range (BMI 18.5–24.9)
  metrics.idealWeightMin = parseFloat((18.5 * heightM * heightM).toFixed(1));
  metrics.idealWeightMax = parseFloat((24.9 * heightM * heightM).toFixed(1));

  if (!age) return metrics;

  // BMR — Mifflin-St Jeor
  if (gender === 'female') {
    metrics.bmr = Math.round(10 * weight + 6.25 * height - 5 * age - 161);
  } else {
    metrics.bmr = Math.round(10 * weight + 6.25 * height - 5 * age + 5);
  }

  // TDEE — activity multiplier
  const activityMultipliers = {
    sedentary: 1.2,
    lightlyActive: 1.375,
    moderatelyActive: 1.55,
    veryActive: 1.725,
    athlete: 1.9,
  };
  const multiplier = activityMultipliers[profile.activityLevel] || 1.4;
  metrics.tdee = Math.round(metrics.bmr * multiplier);

  // Calorie target based on goal
  const goalCalorieAdj = {
    general: 0,
    strength: 200,
    endurance: 100,
    weightLoss: -500,
    muscleGain: 300,
    flexibility: 0,
  };
  const adj = goalCalorieAdj[profile.goals] || 0;
  metrics.dailyCalorieTarget = metrics.tdee + adj;

  // Protein target (g) — varies by goal
  const proteinMultipliers = {
    general: 1.2,
    strength: 1.8,
    endurance: 1.4,
    weightLoss: 1.6,
    muscleGain: 2.0,
    flexibility: 1.0,
  };
  const protMult = proteinMultipliers[profile.goals] || 1.2;
  metrics.dailyProteinTarget = Math.round(weight * protMult);

  // Waist-to-Hip Ratio
  const waist = parseFloat(profile.waist);
  const hip = parseFloat(profile.hip);
  if (waist && hip && hip > 0) {
    metrics.whr = parseFloat((waist / hip).toFixed(2));
    if (gender === 'male') {
      metrics.whrRisk = metrics.whr > 0.9 ? 'High Risk' : 'Normal';
    } else {
      metrics.whrRisk = metrics.whr > 0.85 ? 'High Risk' : 'Normal';
    }
  }

  return metrics;
}

export function getProfile() {
  return { ...DEFAULT_PROFILE, ...getItem(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE) };
}

export function saveProfile(profile) {
  const existing = getProfile();
  const updated = {
    ...existing,
    ...profile,
    // Sync legacy healthConditions with jointIssues
    healthConditions: [...new Set([
      ...(profile.jointIssues || existing.jointIssues || []),
      ...(profile.healthConditions || existing.healthConditions || []),
    ])],
    updatedAt: new Date().toISOString(),
    createdAt: existing.createdAt || new Date().toISOString(),
  };
  setItem(STORAGE_KEYS.PROFILE, updated);
  checkAchievements();
  return updated;
}

export function hasProfile() {
  const profile = getProfile();
  return !!(profile.name && profile.age);
}

// ---- Workout Sessions ----
export function getSessions() {
  return getItem(STORAGE_KEYS.SESSIONS, []);
}

export function saveSession(session) {
  const sessions = getSessions();
  const newSession = {
    ...session,
    id: `session_${Date.now()}`,
    date: new Date().toISOString(),
  };
  sessions.unshift(newSession);
  setItem(STORAGE_KEYS.SESSIONS, sessions);
  updateRecords(newSession);
  checkAchievements();
  return newSession;
}

export function getRecentSessions(count = 5) {
  return getSessions().slice(0, count);
}

export function getSessionsByDate(dateStr) {
  return getSessions().filter(s => s.date.startsWith(dateStr));
}

export function getTodaySessions() {
  const today = new Date().toISOString().split('T')[0];
  return getSessionsByDate(today);
}

export function getWeekSessions() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return getSessions().filter(s => new Date(s.date) >= weekAgo);
}

export function getMonthSessions() {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return getSessions().filter(s => new Date(s.date) >= monthAgo);
}

// ---- Stats ----
export function getStats() {
  const sessions = getSessions();
  const today = getTodaySessions();
  const week = getWeekSessions();

  const totalWorkouts = sessions.length;
  const todayWorkouts = today.length;
  const weekWorkouts = week.length;

  const totalReps = sessions.reduce((sum, s) => sum + (s.totalReps || 0), 0);
  const todayReps = today.reduce((sum, s) => sum + (s.totalReps || 0), 0);

  const totalDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const todayDuration = today.reduce((sum, s) => sum + (s.duration || 0), 0);

  // Approximate calories: ~5 cal per rep (rough estimate)
  const todayCalories = todayReps * 5 + Math.round(todayDuration / 60) * 3;
  const totalCalories = totalReps * 5 + Math.round(totalDuration / 60) * 3;

  // Streak calculation
  const streak = calculateStreak(sessions);

  // Average form score
  const avgFormScore = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + (s.avgFormScore || 0), 0) / sessions.length)
    : 0;

  // Form score trend (last 7 sessions)
  const recentScores = sessions.slice(0, 7).map(s => ({
    score: s.avgFormScore || 0,
    date: s.date,
  })).reverse();

  return {
    totalWorkouts,
    todayWorkouts,
    weekWorkouts,
    totalReps,
    todayReps,
    totalDuration,
    todayDuration,
    todayCalories,
    totalCalories,
    streak,
    avgFormScore,
    recentScores,
  };
}

function calculateStreak(sessions) {
  if (sessions.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get unique dates
  const dates = [...new Set(sessions.map(s => s.date.split('T')[0]))].sort().reverse();

  let streak = 0;
  let checkDate = new Date(today);

  for (const dateStr of dates) {
    const sessionDate = new Date(dateStr);
    sessionDate.setHours(0, 0, 0, 0);

    const diff = Math.round((checkDate - sessionDate) / (24 * 60 * 60 * 1000));

    if (diff <= 1) {
      streak++;
      checkDate = sessionDate;
    } else {
      break;
    }
  }

  return streak;
}

// ---- Weekly chart data ----
export function getWeeklyChartData() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const data = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const daySessions = getSessionsByDate(dateStr);
    const reps = daySessions.reduce((sum, s) => sum + (s.totalReps || 0), 0);
    const score = daySessions.length > 0
      ? Math.round(daySessions.reduce((sum, s) => sum + (s.avgFormScore || 0), 0) / daySessions.length)
      : 0;

    data.push({
      day: days[d.getDay()],
      date: dateStr,
      reps,
      score,
      sessions: daySessions.length,
    });
  }

  return data;
}

// ---- Monthly calendar data ----
export function getMonthCalendarData() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDate = now.getDate();

  const sessions = getSessions();
  const sessionDates = new Set(sessions.map(s => s.date.split('T')[0]));

  const days = [];

  // Empty cells for alignment
  for (let i = 0; i < firstDay; i++) {
    days.push({ day: '', empty: true });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    days.push({
      day: d,
      date: dateStr,
      hasWorkout: sessionDates.has(dateStr),
      isToday: d === todayDate,
    });
  }

  return {
    monthName: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    days,
  };
}

// ---- Personal Records ----
export function getRecords() {
  return getItem(STORAGE_KEYS.RECORDS, {});
}

function updateRecords(session) {
  const records = getRecords();

  if (session.exercises) {
    session.exercises.forEach(ex => {
      const key = ex.exerciseId;
      if (!records[key]) {
        records[key] = { maxReps: 0, bestScore: 0, totalReps: 0, sessions: 0 };
      }
      records[key].maxReps = Math.max(records[key].maxReps, ex.reps || 0);
      records[key].bestScore = Math.max(records[key].bestScore, ex.formScore || 0);
      records[key].totalReps += ex.reps || 0;
      records[key].sessions += 1;
    });
  }

  setItem(STORAGE_KEYS.RECORDS, records);
}

// ---- Achievements ----
const ACHIEVEMENT_DEFS = [
  { id: 'first_workout', name: 'First Steps', desc: 'Complete your first workout', emoji: '🎯', check: (stats) => stats.totalWorkouts >= 1 },
  { id: 'five_workouts', name: 'Getting Started', desc: 'Complete 5 workouts', emoji: '🌟', check: (stats) => stats.totalWorkouts >= 5 },
  { id: 'ten_workouts', name: 'Committed', desc: 'Complete 10 workouts', emoji: '🔥', check: (stats) => stats.totalWorkouts >= 10 },
  { id: 'streak_3', name: 'Hat Trick', desc: '3 day workout streak', emoji: '🎩', check: (stats) => stats.streak >= 3 },
  { id: 'streak_7', name: 'Week Warrior', desc: '7 day workout streak', emoji: '⚔️', check: (stats) => stats.streak >= 7 },
  { id: 'hundred_reps', name: 'Century Club', desc: 'Complete 100 total reps', emoji: '💯', check: (stats) => stats.totalReps >= 100 },
  { id: 'five_hundred_reps', name: 'Rep Machine', desc: 'Complete 500 total reps', emoji: '🏆', check: (stats) => stats.totalReps >= 500 },
  { id: 'form_master', name: 'Form Master', desc: 'Achieve 90%+ avg form score', emoji: '🎖️', check: (stats) => stats.avgFormScore >= 90 },
  { id: 'profile_set', name: 'Ready to Go', desc: 'Set up your profile', emoji: '👤', check: () => hasProfile() },
];

export function getAchievements() {
  return getItem(STORAGE_KEYS.ACHIEVEMENTS, []);
}

function checkAchievements() {
  const stats = getStats();
  const earned = getAchievements();
  const earnedIds = new Set(earned.map(a => a.id));
  let newlyEarned = false;

  ACHIEVEMENT_DEFS.forEach(def => {
    if (!earnedIds.has(def.id) && def.check(stats)) {
      earned.push({ ...def, earnedAt: new Date().toISOString() });
      newlyEarned = true;
    }
  });

  if (newlyEarned) {
    setItem(STORAGE_KEYS.ACHIEVEMENTS, earned);
  }

  return earned;
}

export function getAllAchievementDefs() {
  const earned = getAchievements();
  const earnedIds = new Set(earned.map(a => a.id));
  return ACHIEVEMENT_DEFS.map(def => ({
    ...def,
    earned: earnedIds.has(def.id),
    earnedAt: earned.find(a => a.id === def.id)?.earnedAt,
  }));
}

// ---- Form score history for charts ----
export function getFormScoreHistory() {
  const sessions = getSessions();
  return sessions
    .slice(0, 30)
    .map(s => ({
      date: s.date,
      score: s.avgFormScore || 0,
      exercise: s.exercises?.[0]?.exerciseId || 'unknown',
    }))
    .reverse();
}

// ---- Export ----
export function exportData() {
  return {
    profile: getProfile(),
    sessions: getSessions(),
    records: getRecords(),
    achievements: getAchievements(),
    exportedAt: new Date().toISOString(),
  };
}

export function clearAllData() {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}
