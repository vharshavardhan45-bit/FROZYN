/**
 * Comprehensive Exercise Database
 * All exercises organized by muscle group and subcategory
 */

export const MUSCLE_GROUPS = [
  {
    id: 'chest',
    name: 'Chest',
    emoji: '🫁',
    image: '/muscles/chest.png',
    color: '#00b4d8',
    description: 'Pectorals major & minor',
    subcategories: [
      {
        name: 'Barbell Exercises',
        icon: '🏋️',
        exercises: [
          'Barbell Bench Press',
          'Incline Barbell Bench Press',
          'Decline Barbell Bench Press',
          'Close-Grip Bench Press',
          'Wide-Grip Bench Press',
          'Reverse-Grip Bench Press',
          'Spoto Press',
          'Paused Bench Press',
          'Floor Press',
          'Guillotine Press',
        ],
      },
      {
        name: 'Dumbbell Exercises',
        icon: '💪',
        exercises: [
          'Dumbbell Bench Press',
          'Incline Dumbbell Press',
          'Decline Dumbbell Press',
          'Neutral-Grip Dumbbell Press',
          'Dumbbell Floor Press',
          'Single-Arm Dumbbell Press',
          'Dumbbell Squeeze Press',
          'Dumbbell Fly',
          'Incline Dumbbell Fly',
          'Decline Dumbbell Fly',
        ],
      },
      {
        name: 'Cable Exercises',
        icon: '🔗',
        exercises: [
          'Cable Chest Press',
          'Standing Cable Chest Press',
          'Single-Arm Cable Press',
          'Cable Fly',
          'Low-to-High Cable Fly',
          'High-to-Low Cable Fly',
          'Mid Cable Fly',
          'Single-Arm Cable Fly',
          'Cable Crossover',
        ],
      },
      {
        name: 'Machine Exercises',
        icon: '⚙️',
        exercises: [
          'Chest Press Machine',
          'Incline Chest Press Machine',
          'Decline Chest Press Machine',
          'Pec Deck',
          'Machine Fly',
        ],
      },
      {
        name: 'Bodyweight',
        icon: '🤸',
        exercises: [
          'Push-Up',
          'Wide Push-Up',
          'Close-Grip Push-Up',
          'Diamond Push-Up',
          'Incline Push-Up',
          'Decline Push-Up',
          'Knee Push-Up',
          'Archer Push-Up',
          'Explosive Push-Up',
          'Plyometric Push-Up',
          'Pseudo-Planche Push-Up',
          'Hindu Push-Up',
          'Chest Dip',
          'Weighted Dip',
        ],
      },
    ],
  },
  {
    id: 'back',
    name: 'Back',
    emoji: '🔙',
    image: '/muscles/back.png',
    color: '#3b82f6',
    description: 'Lats, traps, rhomboids, erectors & more',
    subcategories: [
      {
        name: 'Vertical Pulling',
        icon: '⬆️',
        exercises: [
          'Pull-Up',
          'Wide-Grip Pull-Up',
          'Close-Grip Pull-Up',
          'Neutral-Grip Pull-Up',
          'Chin-Up',
          'Wide-Grip Chin-Up',
          'Weighted Pull-Up',
          'Weighted Chin-Up',
          'Assisted Pull-Up',
          'Lat Pulldown',
          'Wide-Grip Lat Pulldown',
          'Close-Grip Lat Pulldown',
          'Neutral-Grip Lat Pulldown',
          'Reverse-Grip Lat Pulldown',
          'Single-Arm Lat Pulldown',
          'Kneeling Lat Pulldown',
          'Straight-Arm Pulldown',
          'Cable Pullover',
          'Dumbbell Pullover',
          'Machine Pullover',
        ],
      },
      {
        name: 'Barbell Rows',
        icon: '🏋️',
        exercises: [
          'Barbell Bent-Over Row',
          'Pendlay Row',
          'Underhand Barbell Row',
          'Overhand Barbell Row',
          'Yates Row',
          'Seal Row',
          'T-Bar Row',
          'Landmine Row',
        ],
      },
      {
        name: 'Dumbbell Rows',
        icon: '💪',
        exercises: [
          'One-Arm Dumbbell Row',
          'Two-Arm Dumbbell Row',
          'Chest-Supported Dumbbell Row',
          'Incline Bench Dumbbell Row',
          'Renegade Row',
        ],
      },
      {
        name: 'Cable Rows',
        icon: '🔗',
        exercises: [
          'Seated Cable Row',
          'Close-Grip Cable Row',
          'Wide-Grip Cable Row',
          'Single-Arm Cable Row',
          'Chest-Supported Cable Row',
          'Standing Cable Row',
          'Low Cable Row',
          'Cable High Row',
        ],
      },
      {
        name: 'Machine Rows',
        icon: '⚙️',
        exercises: [
          'Machine Row',
          'Plate-Loaded Row',
          'Hammer Strength Row',
          'Chest-Supported Row',
        ],
      },
      {
        name: 'Upper Back / Traps',
        icon: '🔺',
        exercises: [
          'Barbell Shrug',
          'Dumbbell Shrug',
          'Smith Machine Shrug',
          'Cable Shrug',
          'Behind-the-Back Shrug',
          "Farmer's Carry",
          'Trap-Bar Carry',
          'Face Pull',
          'Cable Face Pull',
          'Rear Delt Row',
          'High Row',
          'Scapular Pull-Up',
        ],
      },
      {
        name: 'Lower Back / Spinal Erectors',
        icon: '🦴',
        exercises: [
          'Conventional Deadlift',
          'Romanian Deadlift',
          'Stiff-Leg Deadlift',
          'Sumo Deadlift',
          'Trap-Bar Deadlift',
          'Rack Pull',
          'Deficit Deadlift',
          'Good Morning',
          'Back Extension',
          '45-Degree Back Extension',
          'Reverse Hyperextension',
          'Superman',
          'Bird Dog',
        ],
      },
    ],
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    emoji: '🙆',
    image: '/muscles/shoulders.png',
    color: '#f59e0b',
    description: 'Front, lateral & rear deltoids',
    subcategories: [
      {
        name: 'Front Delts',
        icon: '⬅️',
        exercises: [
          'Barbell Overhead Press',
          'Seated Barbell Shoulder Press',
          'Standing Dumbbell Shoulder Press',
          'Seated Dumbbell Shoulder Press',
          'Arnold Press',
          'Machine Shoulder Press',
          'Smith Machine Shoulder Press',
          'Landmine Press',
          'Single-Arm Landmine Press',
          'Dumbbell Front Raise',
          'Barbell Front Raise',
          'Plate Front Raise',
          'Cable Front Raise',
        ],
      },
      {
        name: 'Lateral Delts',
        icon: '↔️',
        exercises: [
          'Dumbbell Lateral Raise',
          'Seated Dumbbell Lateral Raise',
          'Cable Lateral Raise',
          'Single-Arm Cable Lateral Raise',
          'Machine Lateral Raise',
          'Leaning Cable Lateral Raise',
          'Lean-Away Dumbbell Lateral Raise',
          'Partial Lateral Raise',
        ],
      },
      {
        name: 'Rear Delts',
        icon: '➡️',
        exercises: [
          'Reverse Dumbbell Fly',
          'Bent-Over Dumbbell Reverse Fly',
          'Seated Reverse Fly',
          'Cable Reverse Fly',
          'Machine Reverse Fly',
          'Rear Delt Machine',
          'Face Pull',
          'Cable Rear Delt Fly',
          'Rear Delt Row',
        ],
      },
      {
        name: 'Compound Shoulder Movements',
        icon: '🔄',
        exercises: [
          'Push Press',
          'Dumbbell Push Press',
          'Barbell Push Press',
          'Handstand Push-Up',
          'Pike Push-Up',
          'Seated Press',
          'Bradford Press',
        ],
      },
    ],
  },
  {
    id: 'biceps',
    name: 'Biceps',
    emoji: '💪',
    image: '/muscles/biceps.png',
    color: '#8b5cf6',
    description: 'Elbow flexion & forearm supination',
    subcategories: [
      {
        name: 'Barbell',
        icon: '🏋️',
        exercises: [
          'Barbell Curl',
          'EZ-Bar Curl',
          'Wide-Grip Barbell Curl',
          'Close-Grip Barbell Curl',
          'Reverse Barbell Curl',
          'Drag Curl',
          'Spider Curl',
          'Preacher Curl',
          'Barbell Preacher Curl',
          'Cheat Curl',
        ],
      },
      {
        name: 'Dumbbell',
        icon: '💪',
        exercises: [
          'Dumbbell Curl',
          'Alternating Dumbbell Curl',
          'Seated Dumbbell Curl',
          'Standing Dumbbell Curl',
          'Incline Dumbbell Curl',
          'Concentration Curl',
          'Hammer Curl',
          'Cross-Body Hammer Curl',
          'Zottman Curl',
          'Spider Dumbbell Curl',
          'Bayesian Curl',
        ],
      },
      {
        name: 'Cable',
        icon: '🔗',
        exercises: [
          'Cable Curl',
          'Single-Arm Cable Curl',
          'Rope Cable Curl',
          'Cable Hammer Curl',
          'Bayesian Cable Curl',
          'High Cable Curl',
          'Low Cable Curl',
          'Cable Preacher Curl',
          'Behind-the-Body Cable Curl',
        ],
      },
      {
        name: 'Machines',
        icon: '⚙️',
        exercises: [
          'Biceps Curl Machine',
          'Preacher Curl Machine',
          'Hammer Curl Machine',
        ],
      },
    ],
  },
  {
    id: 'triceps',
    name: 'Triceps',
    emoji: '🦾',
    image: '/muscles/triceps.png',
    color: '#ec4899',
    description: 'Long, lateral & medial heads',
    subcategories: [
      {
        name: 'Cable',
        icon: '🔗',
        exercises: [
          'Triceps Pushdown',
          'Rope Pushdown',
          'Straight-Bar Pushdown',
          'V-Bar Pushdown',
          'Reverse-Grip Pushdown',
          'Single-Arm Pushdown',
          'Cross-Body Cable Extension',
          'Overhead Cable Extension',
          'Rope Overhead Extension',
          'Single-Arm Overhead Extension',
        ],
      },
      {
        name: 'Barbell / EZ-Bar',
        icon: '🏋️',
        exercises: [
          'Skull Crusher',
          'EZ-Bar Skull Crusher',
          'Barbell Skull Crusher',
          'Close-Grip Bench Press',
          'JM Press',
          'Rolling Triceps Extension',
          'Floor Skull Crusher',
        ],
      },
      {
        name: 'Dumbbell',
        icon: '💪',
        exercises: [
          'Dumbbell Skull Crusher',
          'Single-Arm Dumbbell Extension',
          'Seated Dumbbell Overhead Extension',
          'Standing Dumbbell Overhead Extension',
          'Dumbbell Kickback',
          'Cross-Body Triceps Extension',
        ],
      },
      {
        name: 'Bodyweight',
        icon: '🤸',
        exercises: [
          'Bench Dip',
          'Parallel Bar Dip',
          'Weighted Dip',
          'Close-Grip Push-Up',
          'Diamond Push-Up',
          'Bodyweight Triceps Extension',
        ],
      },
      {
        name: 'Machines',
        icon: '⚙️',
        exercises: [
          'Triceps Extension Machine',
          'Dip Machine',
          'Assisted Dip Machine',
        ],
      },
    ],
  },
  {
    id: 'quadriceps',
    name: 'Quadriceps',
    emoji: '🦵',
    image: '/muscles/quadriceps.png',
    color: '#22c55e',
    description: 'Front of thighs',
    subcategories: [
      {
        name: 'Squat Variations',
        icon: '🏋️',
        exercises: [
          'Back Squat',
          'High-Bar Back Squat',
          'Low-Bar Back Squat',
          'Front Squat',
          'Zercher Squat',
          'Box Squat',
          'Pause Squat',
          'Tempo Squat',
          'Goblet Squat',
          'Hack Squat',
          'Smith Machine Squat',
          'Safety Bar Squat',
          'Split Squat',
          'Bulgarian Split Squat',
          'Front-Foot Elevated Split Squat',
          'Bodyweight Squat',
          'Sissy Squat',
        ],
      },
      {
        name: 'Leg Press',
        icon: '🦿',
        exercises: [
          'Leg Press',
          '45-Degree Leg Press',
          'Horizontal Leg Press',
          'Vertical Leg Press',
          'Single-Leg Leg Press',
        ],
      },
      {
        name: 'Lunges',
        icon: '🚶',
        exercises: [
          'Walking Lunge',
          'Forward Lunge',
          'Reverse Lunge',
          'Stationary Lunge',
          'Weighted Lunge',
          'Dumbbell Lunge',
          'Barbell Lunge',
          'Bulgarian Split Squat',
          'Lateral Lunge',
          'Curtsy Lunge',
        ],
      },
      {
        name: 'Isolation',
        icon: '🎯',
        exercises: [
          'Leg Extension',
          'Single-Leg Extension',
          'Reverse Nordic Curl',
        ],
      },
    ],
  },
  {
    id: 'hamstrings',
    name: 'Hamstrings',
    emoji: '🦿',
    image: '/muscles/hamstrings.png',
    color: '#14b8a6',
    description: 'Back of thighs',
    subcategories: [
      {
        name: 'Hip Hinge / Deadlifts',
        icon: '🏋️',
        exercises: [
          'Romanian Deadlift',
          'Stiff-Leg Deadlift',
          'Good Morning',
          'Conventional Deadlift',
          'Sumo Deadlift',
          'Single-Leg Romanian Deadlift',
          'Dumbbell Romanian Deadlift',
          'Barbell Romanian Deadlift',
        ],
      },
      {
        name: 'Curls & Raises',
        icon: '🔄',
        exercises: [
          'Lying Leg Curl',
          'Seated Leg Curl',
          'Standing Leg Curl',
          'Single-Leg Curl',
          'Nordic Hamstring Curl',
          'Glute-Ham Raise',
          'Stability Ball Hamstring Curl',
          'Slider Hamstring Curl',
          'Cable Leg Curl',
        ],
      },
    ],
  },
  {
    id: 'glutes',
    name: 'Glutes',
    emoji: '🍑',
    image: '/muscles/glutes.png',
    color: '#f43f5e',
    description: 'Gluteus maximus, medius & minimus',
    subcategories: [
      {
        name: 'Hip Thrusts & Bridges',
        icon: '🔺',
        exercises: [
          'Barbell Hip Thrust',
          'Dumbbell Hip Thrust',
          'Smith Machine Hip Thrust',
          'Glute Bridge',
          'Single-Leg Glute Bridge',
          'Barbell Glute Bridge',
          'Single-Leg Hip Thrust',
          'Frog Pump',
        ],
      },
      {
        name: 'Compound Glute Movements',
        icon: '🏋️',
        exercises: [
          'Bulgarian Split Squat',
          'Reverse Lunge',
          'Walking Lunge',
          'Step-Up',
          'High Step-Up',
          'Romanian Deadlift',
          'Sumo Deadlift',
          'Curtsy Lunge',
        ],
      },
      {
        name: 'Isolation & Cables',
        icon: '🔗',
        exercises: [
          'Cable Pull-Through',
          'Cable Kickback',
          'Glute Kickback Machine',
          'Hip Abduction Machine',
          'Banded Hip Abduction',
        ],
      },
    ],
  },
  {
    id: 'calves',
    name: 'Calves',
    emoji: '🦶',
    image: '/muscles/calves.png',
    color: '#06b6d4',
    description: 'Gastrocnemius & soleus',
    subcategories: [
      {
        name: 'Gastrocnemius Emphasis',
        icon: '⬆️',
        exercises: [
          'Standing Calf Raise',
          'Barbell Calf Raise',
          'Dumbbell Calf Raise',
          'Smith Machine Calf Raise',
          'Leg Press Calf Raise',
          'Single-Leg Calf Raise',
          'Donkey Calf Raise',
        ],
      },
      {
        name: 'Soleus Emphasis',
        icon: '⬇️',
        exercises: [
          'Seated Calf Raise',
          'Dumbbell Seated Calf Raise',
          'Machine Seated Calf Raise',
        ],
      },
      {
        name: 'Other',
        icon: '🔄',
        exercises: [
          'Calf Press',
          'Tibialis Raise',
          'Reverse Calf Raise',
        ],
      },
    ],
  },
  {
    id: 'abs',
    name: 'Abs / Core',
    emoji: '🧱',
    image: '/muscles/abs.png',
    color: '#a855f7',
    description: 'Rectus abdominis, obliques & deep core',
    subcategories: [
      {
        name: 'Rectus Abdominis',
        icon: '🔲',
        exercises: [
          'Crunch',
          'Weighted Crunch',
          'Cable Crunch',
          'Machine Crunch',
          'Sit-Up',
          'Weighted Sit-Up',
          'Decline Sit-Up',
          'Decline Crunch',
          'Reverse Crunch',
          'V-Up',
          'Jackknife',
          'Toe Touch',
          'Hanging Knee Raise',
          'Hanging Leg Raise',
          'Lying Leg Raise',
          "Captain's Chair Leg Raise",
        ],
      },
      {
        name: 'Obliques',
        icon: '↗️',
        exercises: [
          'Russian Twist',
          'Weighted Russian Twist',
          'Side Crunch',
          'Cable Woodchop',
          'High-to-Low Woodchop',
          'Low-to-High Woodchop',
          'Dumbbell Side Bend',
          'Landmine Rotation',
          'Side Plank',
          'Copenhagen Plank',
        ],
      },
      {
        name: 'Core Stability',
        icon: '🧘',
        exercises: [
          'Plank',
          'Weighted Plank',
          'Side Plank',
          'RKC Plank',
          'Dead Bug',
          'Bird Dog',
          'Hollow Body Hold',
          'Hollow Body Rock',
          'Bear Crawl',
          "Farmer's Carry",
          'Suitcase Carry',
          'Pallof Press',
          'Cable Anti-Rotation Hold',
          'Ab Wheel Rollout',
          'Barbell Rollout',
          'Stability Ball Rollout',
        ],
      },
    ],
  },
  {
    id: 'fullbody',
    name: 'Full-Body Compound',
    emoji: '⚡',
    image: '/muscles/fullbody.png',
    color: '#ef4444',
    description: 'Multi-joint, total-body movements',
    subcategories: [
      {
        name: 'Olympic & Power Lifts',
        icon: '🏋️',
        exercises: [
          'Deadlift',
          'Trap-Bar Deadlift',
          'Clean',
          'Power Clean',
          'Hang Clean',
          'Clean & Press',
          'Snatch',
          'Power Snatch',
          'Clean & Jerk',
          'Push Press',
          'Thruster',
        ],
      },
      {
        name: 'Functional & Carry',
        icon: '🔥',
        exercises: [
          'Kettlebell Swing',
          'Turkish Get-Up',
          "Farmer's Carry",
          'Suitcase Carry',
          'Bear Crawl',
          'Burpee',
          'Man Maker',
          'Renegade Row',
          'Sled Push',
          'Sled Pull',
        ],
      },
    ],
  },
];

/**
 * Generate a slug id from exercise name
 */
export function getExerciseId(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Get flat list of all exercises with metadata
 */
export function getAllExercises() {
  const exercises = [];
  MUSCLE_GROUPS.forEach((group) => {
    group.subcategories.forEach((sub) => {
      sub.exercises.forEach((name) => {
        exercises.push({
          id: getExerciseId(name),
          name,
          muscleGroup: group.name,
          muscleGroupId: group.id,
          muscleGroupEmoji: group.emoji,
          muscleGroupImage: group.image,
          muscleGroupColor: group.color,
          subcategory: sub.name,
          subcategoryIcon: sub.icon,
        });
      });
    });
  });
  return exercises;
}

/**
 * Search exercises by query
 */
export function searchExercises(query) {
  if (!query || query.trim() === '') return getAllExercises();
  const q = query.toLowerCase().trim();
  return getAllExercises().filter(
    (ex) =>
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q) ||
      ex.subcategory.toLowerCase().includes(q)
  );
}

/**
 * Get total exercise count
 */
export function getTotalExerciseCount() {
  let count = 0;
  MUSCLE_GROUPS.forEach((group) => {
    group.subcategories.forEach((sub) => {
      count += sub.exercises.length;
    });
  });
  return count;
}
