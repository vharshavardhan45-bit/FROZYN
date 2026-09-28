/**
 * Workout Generator — Rule-based recommendation engine
 * Generates personalized workout plans based on user profile
 */

import { EXERCISES, EXERCISE_LIST, CATEGORIES } from './exercises';

const WORKOUT_TEMPLATES = {
  // Pre-built workout templates
  fullBody: {
    name: 'Full Body Blast',
    description: 'A balanced workout hitting all major muscle groups',
    duration: 30,
    exercises: ['squat', 'pushup', 'lunge', 'plank', 'shoulderPress', 'jumpingJack'],
  },
  upperBody: {
    name: 'Upper Body Power',
    description: 'Focus on chest, shoulders, and arms',
    duration: 25,
    exercises: ['pushup', 'shoulderPress', 'bicepCurl', 'plank'],
  },
  lowerBody: {
    name: 'Leg Day',
    description: 'Build strong legs and glutes',
    duration: 25,
    exercises: ['squat', 'lunge', 'highKnee', 'jumpingJack'],
  },
  core: {
    name: 'Core Crusher',
    description: 'Strengthen your core and improve stability',
    duration: 20,
    exercises: ['plank', 'highKnee', 'squat', 'jumpingJack'],
  },
  cardio: {
    name: 'Cardio Burn',
    description: 'Get your heart rate up and burn calories',
    duration: 20,
    exercises: ['jumpingJack', 'highKnee', 'squat', 'lunge'],
  },
  quickWorkout: {
    name: 'Quick & Effective',
    description: 'A fast but effective 15-minute session',
    duration: 15,
    exercises: ['squat', 'pushup', 'jumpingJack'],
  },
};

const DIFFICULTY_MULTIPLIERS = {
  beginner: { sets: 2, reps: 8, restSec: 60, holdSec: 20 },
  intermediate: { sets: 3, reps: 12, restSec: 45, holdSec: 40 },
  advanced: { sets: 4, reps: 15, restSec: 30, holdSec: 60 },
};

const GOAL_ADJUSTMENTS = {
  general: { repMod: 1, setMod: 1 },
  strength: { repMod: 0.8, setMod: 1.25 },
  endurance: { repMod: 1.5, setMod: 1 },
  weightLoss: { repMod: 1.2, setMod: 1, addCardio: true },
  flexibility: { repMod: 0.8, setMod: 1, addHold: true },
};

const HEALTH_MODIFICATIONS = {
  // Joint Issues
  'knee-issues': {
    avoid: ['lunge'],
    modify: { squat: 'Perform half-squats only — don\'t go below 90°' },
  },
  'back-issues': {
    avoid: [],
    modify: {
      squat: 'Use a wall for support. Focus on keeping back straight.',
      pushup: 'Perform incline push-ups against a wall or elevated surface.',
      plank: 'Start with forearm plank. Stop if you feel lower back pain.',
    },
  },
  'shoulder-issues': {
    avoid: ['shoulderPress'],
    modify: {
      pushup: 'Keep elbows closer to body. Stop at first sign of pain.',
    },
  },
  'wrist-issues': {
    avoid: [],
    modify: {
      pushup: 'Use push-up handles or perform on fists to keep wrists neutral.',
      plank: 'Perform forearm plank instead of high plank.',
    },
  },
  'ankle-issues': {
    avoid: ['jumpingJack', 'highKnee'],
    modify: {
      squat: 'Elevate heels on a small plate for reduced ankle mobility demand.',
      lunge: 'Use stationary lunges only — avoid walking lunges.',
    },
  },
  'hip-issues': {
    avoid: [],
    modify: {
      squat: 'Widen stance slightly. Stop before hip discomfort.',
      lunge: 'Reduce range of motion. Keep torso upright.',
    },
  },

  // Chronic Diseases
  'diabetes-type1': {
    avoid: [],
    modify: {
      _global: 'Monitor blood sugar before & after. Keep fast-acting glucose nearby. Reduce intensity if blood sugar is low.',
    },
  },
  'diabetes-type2': {
    avoid: [],
    modify: {
      _global: 'Include more moderate cardio. Monitor blood sugar. Stay hydrated. Avoid exercising on empty stomach.',
    },
  },
  'hypertension': {
    avoid: [],
    modify: {
      _global: 'Avoid heavy isometric holds. Focus on rhythmic, moderate-intensity exercises. Breathe steadily — never hold breath.',
      plank: 'Limit holds to 20 seconds. Avoid straining.',
    },
  },
  'heart-disease': {
    avoid: [],
    modify: {
      _global: 'Keep intensity moderate (50-70% max HR). Stop if dizzy or chest pain. Get physician clearance.',
      jumpingJack: 'Perform low-impact version — step side to side instead of jumping.',
      highKnee: 'March in place instead of high knees.',
    },
  },
  'asthma': {
    avoid: [],
    modify: {
      _global: 'Keep inhaler accessible. Warm up thoroughly. Avoid cold/dry environments. Stop if wheezing.',
    },
  },
  'thyroid': {
    avoid: [],
    modify: {
      _global: 'Pace yourself — fatigue may come sooner. Focus on consistent moderate exercise over intensity.',
    },
  },
  'pcos': {
    avoid: [],
    modify: {
      _global: 'Combine strength training with moderate cardio. Focus on insulin-sensitizing exercises.',
    },
  },
  'arthritis': {
    avoid: [],
    modify: {
      _global: 'Warm up thoroughly. Use full ROM gently. Stop if sharp pain. Low-impact preferred.',
      squat: 'Reduce depth. Use a chair for support if needed.',
      lunge: 'Use wall support. Reduce range of motion.',
    },
  },
};

/**
 * Generate a personalized workout plan
 */
export function generateWorkoutPlan(profile, options = {}) {
  const {
    fitnessLevel = 'beginner',
    goals = 'general',
    healthConditions = [],
    jointIssues = [],
    chronicDiseases = [],
    duration: requestedDuration,
  } = profile;

  const {
    focus = 'fullBody', // fullBody, upperBody, lowerBody, core, cardio
    customExercises,
  } = options;

  // Combine all health conditions from new and legacy fields
  const allConditions = [...new Set([...healthConditions, ...jointIssues, ...chronicDiseases])];

  // Get base template
  const template = WORKOUT_TEMPLATES[focus] || WORKOUT_TEMPLATES.fullBody;

  // Get difficulty settings
  const difficulty = DIFFICULTY_MULTIPLIERS[fitnessLevel] || DIFFICULTY_MULTIPLIERS.beginner;
  const goalAdj = GOAL_ADJUSTMENTS[goals] || GOAL_ADJUSTMENTS.general;

  // Filter exercises based on health conditions
  let availableExercises = customExercises || [...template.exercises];

  allConditions.forEach(condition => {
    const mod = HEALTH_MODIFICATIONS[condition];
    if (mod) {
      availableExercises = availableExercises.filter(e => !mod.avoid.includes(e));
    }
  });

  // Build exercise plan
  const exercises = availableExercises.map(exerciseId => {
    const exercise = EXERCISES[exerciseId];
    if (!exercise) return null;

    const isHold = exercise.formRules?.isHold;
    const sets = Math.round(difficulty.sets * goalAdj.setMod);
    const reps = isHold ? null : Math.round(difficulty.reps * goalAdj.repMod);
    const holdSeconds = isHold ? difficulty.holdSec : null;
    const restSeconds = difficulty.restSec;

    // Check for modifications
    let modification = null;
    allConditions.forEach(condition => {
      const mod = HEALTH_MODIFICATIONS[condition];
      if (mod?.modify?.[exerciseId]) {
        modification = mod.modify[exerciseId];
      }
    });

    return {
      exerciseId,
      name: exercise.name,
      emoji: exercise.emoji,
      muscleGroups: exercise.muscleGroups,
      category: exercise.category,
      sets,
      reps,
      holdSeconds,
      restSeconds,
      modification,
      difficulty: exercise.difficulty,
    };
  }).filter(Boolean);

  // Estimate duration
  const estimatedDuration = exercises.reduce((total, ex) => {
    const exerciseTime = ex.holdSeconds
      ? ex.sets * ex.holdSeconds
      : ex.sets * ex.reps * 3; // ~3 seconds per rep
    const restTime = ex.sets * ex.restSeconds;
    return total + exerciseTime + restTime;
  }, 0);

  return {
    id: `plan_${Date.now()}`,
    name: template.name,
    description: template.description,
    focus,
    fitnessLevel,
    exercises,
    estimatedDuration: Math.round(estimatedDuration / 60), // minutes
    totalSets: exercises.reduce((sum, e) => sum + e.sets, 0),
    totalExercises: exercises.length,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Generate multiple plans for the user to choose from
 */
export function generateAllPlans(profile) {
  const focuses = ['fullBody', 'upperBody', 'lowerBody', 'core', 'cardio', 'quickWorkout'];
  return focuses.map(focus => generateWorkoutPlan(profile, { focus }));
}

/**
 * Get a quick recommendation based on user history
 */
export function getQuickRecommendation(profile, recentSessions = []) {
  // If no recent sessions, suggest full body
  if (recentSessions.length === 0) {
    return generateWorkoutPlan(profile, { focus: 'fullBody' });
  }

  // Check what was done recently and suggest something different
  const recentExercises = new Set();
  recentSessions.slice(0, 3).forEach(session => {
    session.exercises?.forEach(ex => recentExercises.add(ex.exerciseId));
  });

  // If they did upper body recently, suggest lower body
  const hasUpper = recentExercises.has('pushup') || recentExercises.has('shoulderPress');
  const hasLower = recentExercises.has('squat') || recentExercises.has('lunge');

  if (hasUpper && !hasLower) return generateWorkoutPlan(profile, { focus: 'lowerBody' });
  if (hasLower && !hasUpper) return generateWorkoutPlan(profile, { focus: 'upperBody' });

  return generateWorkoutPlan(profile, { focus: 'fullBody' });
}

/**
 * Get all available workout templates info (for display)
 */
export function getWorkoutTemplates() {
  return Object.entries(WORKOUT_TEMPLATES).map(([key, template]) => ({
    id: key,
    ...template,
    exerciseDetails: template.exercises.map(id => EXERCISES[id]).filter(Boolean),
  }));
}
