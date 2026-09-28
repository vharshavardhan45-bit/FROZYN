/**
 * Exercise Database & Form Rules
 * Each exercise has form rules with angle thresholds for posture analysis
 */

// MediaPipe Pose Landmark indices
export const LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
};

/**
 * Calculate the angle at point B given three points A, B, C
 */
export function calculateAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * (180 / Math.PI));
  if (angle > 180) angle = 360 - angle;
  return angle;
}

/**
 * Calculate midpoint between two landmarks
 */
export function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Exercise definitions with form analysis rules
 */
export const EXERCISES = {
  squat: {
    id: 'squat',
    name: 'Squat',
    emoji: '🏋️',
    category: 'strength',
    muscleGroups: ['Quads', 'Glutes', 'Hamstrings', 'Core'],
    difficulty: 'beginner',
    description: 'Stand with feet shoulder-width apart, lower your body by bending knees and hips.',
    tips: [
      'Keep your chest up and back straight',
      'Push knees out over toes',
      'Go as low as comfortable',
      'Drive through your heels',
    ],
    commonMistakes: [
      'Knees caving inward',
      'Rounding the back',
      'Not going deep enough',
      'Lifting heels off the ground',
    ],
    formRules: {
      // Angle checks for the LEFT side (can mirror for right)
      joints: [
        {
          name: 'Knee Angle',
          points: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
          downRange: [60, 110],    // target knee angle in "down" position
          upRange: [155, 180],     // target knee angle in "up" position
          feedback: {
            tooHigh: 'Go deeper! Bend your knees more.',
            tooLow: 'Watch it — don\'t go too deep.',
            good: 'Great depth!'
          }
        },
        {
          name: 'Hip Angle',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
          downRange: [40, 100],
          upRange: [150, 180],
          feedback: {
            tooHigh: 'Hinge at the hips more.',
            tooLow: 'Don\'t lean too far forward.',
            good: 'Good hip position!'
          }
        }
      ],
      repThreshold: {
        joint: 'Knee Angle',
        downAngle: 110,
        upAngle: 150,
      },
      backAlignment: {
        points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP],
        maxLean: 45, // degrees from vertical
        feedback: 'Keep your back more upright!'
      }
    }
  },

  pushup: {
    id: 'pushup',
    name: 'Push-Up',
    emoji: '💪',
    category: 'strength',
    muscleGroups: ['Chest', 'Shoulders', 'Triceps', 'Core'],
    difficulty: 'beginner',
    description: 'Start in plank position, lower your body by bending elbows, then push back up.',
    tips: [
      'Keep your body in a straight line',
      'Lower chest to near the ground',
      'Keep core tight throughout',
      'Elbows at 45° from body',
    ],
    commonMistakes: [
      'Sagging hips',
      'Flaring elbows too wide',
      'Not going low enough',
      'Piking the hips up',
    ],
    formRules: {
      joints: [
        {
          name: 'Elbow Angle',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
          downRange: [60, 110],
          upRange: [155, 180],
          feedback: {
            tooHigh: 'Go lower! Bend your elbows more.',
            tooLow: 'You\'re going too low — careful!',
            good: 'Perfect depth!'
          }
        },
        {
          name: 'Body Line',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_ANKLE],
          downRange: [150, 180],
          upRange: [150, 180],
          feedback: {
            tooHigh: 'Don\'t pike your hips up.',
            tooLow: 'Keep your hips up — don\'t sag.',
            good: 'Great body alignment!'
          }
        }
      ],
      repThreshold: {
        joint: 'Elbow Angle',
        downAngle: 110,
        upAngle: 150,
      }
    }
  },

  lunge: {
    id: 'lunge',
    name: 'Lunge',
    emoji: '🦵',
    category: 'strength',
    muscleGroups: ['Quads', 'Glutes', 'Hamstrings'],
    difficulty: 'beginner',
    description: 'Step forward and lower your body until both knees are at 90 degrees.',
    tips: [
      'Keep your torso upright',
      'Front knee over ankle, not past toes',
      'Back knee should nearly touch the ground',
      'Push through front heel to return',
    ],
    commonMistakes: [
      'Knee going past toes',
      'Leaning forward too much',
      'Not going deep enough',
    ],
    formRules: {
      joints: [
        {
          name: 'Front Knee',
          points: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
          downRange: [70, 110],
          upRange: [155, 180],
          feedback: {
            tooHigh: 'Bend your front knee more.',
            tooLow: 'Don\'t go too deep on the front knee.',
            good: 'Good front knee angle!'
          }
        }
      ],
      repThreshold: {
        joint: 'Front Knee',
        downAngle: 110,
        upAngle: 150,
      }
    }
  },

  plank: {
    id: 'plank',
    name: 'Plank',
    emoji: '🧘',
    category: 'core',
    muscleGroups: ['Core', 'Shoulders', 'Back'],
    difficulty: 'beginner',
    description: 'Hold a push-up position with your body in a straight line from head to heels.',
    tips: [
      'Engage your core muscles',
      'Keep your back flat',
      'Look at the floor slightly ahead',
      'Breathe steadily',
    ],
    commonMistakes: [
      'Sagging hips down',
      'Piking hips up too high',
      'Holding breath',
    ],
    formRules: {
      joints: [
        {
          name: 'Body Line',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_ANKLE],
          downRange: [155, 180],
          upRange: [155, 180],
          feedback: {
            tooHigh: 'Lower your hips — don\'t pike.',
            tooLow: 'Raise your hips — don\'t sag.',
            good: 'Perfect plank form!'
          }
        }
      ],
      isHold: true,  // Not rep-based, time-based
    }
  },

  bicepCurl: {
    id: 'bicepCurl',
    name: 'Bicep Curl',
    emoji: '💪',
    category: 'strength',
    muscleGroups: ['Biceps', 'Forearms'],
    difficulty: 'beginner',
    description: 'Stand with arms at sides, curl weights up by bending elbows, keeping upper arms stationary.',
    tips: [
      'Keep elbows close to your body',
      'Don\'t swing the weights',
      'Full range of motion',
      'Control the weight on the way down',
    ],
    commonMistakes: [
      'Swinging the body for momentum',
      'Moving elbows forward',
      'Partial range of motion',
    ],
    formRules: {
      joints: [
        {
          name: 'Elbow Angle',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
          downRange: [150, 180],
          upRange: [30, 60],
          feedback: {
            tooHigh: 'Curl higher — squeeze the bicep!',
            tooLow: 'Don\'t over-curl.',
            good: 'Great curl!'
          }
        }
      ],
      repThreshold: {
        joint: 'Elbow Angle',
        downAngle: 150,
        upAngle: 80,
        direction: 'down', // angle goes DOWN on curl up
      }
    }
  },

  shoulderPress: {
    id: 'shoulderPress',
    name: 'Shoulder Press',
    emoji: '🙆',
    category: 'strength',
    muscleGroups: ['Shoulders', 'Triceps', 'Upper Back'],
    difficulty: 'intermediate',
    description: 'Press weights overhead from shoulder height, fully extending arms.',
    tips: [
      'Start with weights at shoulder height',
      'Press straight up overhead',
      'Don\'t arch your back',
      'Fully extend arms at the top',
    ],
    commonMistakes: [
      'Arching the lower back',
      'Not fully extending arms',
      'Pressing in front rather than overhead',
    ],
    formRules: {
      joints: [
        {
          name: 'Elbow Angle',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
          downRange: [70, 110],
          upRange: [155, 180],
          feedback: {
            tooHigh: 'Extend your arms fully!',
            tooLow: 'Control the movement.',
            good: 'Full extension — great!'
          }
        }
      ],
      repThreshold: {
        joint: 'Elbow Angle',
        downAngle: 100,
        upAngle: 155,
      }
    }
  },

  jumpingJack: {
    id: 'jumpingJack',
    name: 'Jumping Jack',
    emoji: '⭐',
    category: 'cardio',
    muscleGroups: ['Full Body', 'Cardio'],
    difficulty: 'beginner',
    description: 'Jump while spreading legs and raising arms overhead, then return.',
    tips: [
      'Land softly on the balls of your feet',
      'Full arm extension overhead',
      'Maintain a rhythm',
    ],
    commonMistakes: [
      'Landing on heels',
      'Partial arm movement',
    ],
    formRules: {
      joints: [
        {
          name: 'Arm Angle',
          points: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW],
          downRange: [10, 40],
          upRange: [150, 180],
          feedback: {
            tooHigh: 'Raise arms higher!',
            tooLow: 'Good height!',
            good: 'Perfect form!'
          }
        }
      ],
      repThreshold: {
        joint: 'Arm Angle',
        downAngle: 50,
        upAngle: 140,
      }
    }
  },

  benchPress: {
    id: 'benchPress',
    name: 'Barbell Bench Press',
    emoji: '🏋️‍♂️',
    category: 'strength',
    muscleGroups: ['Chest', 'Shoulders', 'Triceps'],
    difficulty: 'intermediate',
    description: 'Lie on bench, unrack barbell, lower to mid-chest and press upward.',
    tips: [
      'Keep feet flat on the floor for drive',
      'Maintain a natural arch in your lower back',
      'Grip bar slightly wider than shoulder-width',
      'Lower bar with control to mid-chest level',
      'Exhale and press straight up to full extension',
    ],
    commonMistakes: [
      'Bouncing the bar off your chest',
      'Flaring elbows out to 90 degrees',
      'Lifting hips/glutes off the bench',
      'Uneven bar path',
    ],
    formRules: {
      joints: [
        {
          name: 'Elbow Angle',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
          downRange: [70, 110],
          upRange: [155, 180],
          feedback: {
            tooHigh: 'Press higher to full lockout.',
            tooLow: 'Control the descent.',
            good: 'Great press!'
          }
        }
      ],
      repThreshold: {
        joint: 'Elbow Angle',
        downAngle: 100,
        upAngle: 150,
      }
    }
  },

  highKnee: {
    id: 'highKnee',
    name: 'High Knees',
    emoji: '🏃',
    category: 'cardio',
    muscleGroups: ['Core', 'Hip Flexors', 'Quads', 'Cardio'],
    difficulty: 'beginner',
    description: 'Run in place while driving knees as high as possible.',
    tips: [
      'Drive knees to hip height',
      'Pump your arms',
      'Stay on the balls of your feet',
      'Keep core engaged',
    ],
    commonMistakes: [
      'Knees not high enough',
      'Leaning back',
    ],
    formRules: {
      joints: [
        {
          name: 'Knee Height',
          points: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
          downRange: [140, 180],
          upRange: [50, 100],
          feedback: {
            tooHigh: 'Drive your knee higher!',
            tooLow: 'Great height!',
            good: 'Knees up!'
          }
        }
      ],
      repThreshold: {
        joint: 'Knee Height',
        downAngle: 140,
        upAngle: 100,
        direction: 'down',
      }
    }
  },
};

// Map kebab-case IDs to EXERCISES entries
EXERCISES['back-squat'] = EXERCISES.squat;
EXERCISES['barbell-bench-press'] = EXERCISES.benchPress;
EXERCISES['bench-press'] = EXERCISES.benchPress;
EXERCISES['push-up'] = EXERCISES.pushup;
EXERCISES['bicep-curl'] = EXERCISES.bicepCurl;
EXERCISES['shoulder-press'] = EXERCISES.shoulderPress;
EXERCISES['jumping-jacks'] = EXERCISES.jumpingJack;
EXERCISES['high-knees'] = EXERCISES.highKnee;

export const EXERCISE_LIST = [
  EXERCISES.squat,
  EXERCISES.pushup,
  EXERCISES.benchPress,
  EXERCISES.lunge,
  EXERCISES.plank,
  EXERCISES.bicepCurl,
  EXERCISES.shoulderPress,
  EXERCISES.jumpingJack,
  EXERCISES.highKnee,
];

/**
 * Get comprehensive exercise info for any ID, name, or muscle group
 */
export function getExerciseData(id, name, muscleGroup) {
  if (id && EXERCISES[id]) return EXERCISES[id];

  if (id) {
    const camel = id.replace(/-([a-z])/g, g => g[1].toUpperCase());
    if (EXERCISES[camel]) return EXERCISES[camel];
  }

  if (name) {
    const lower = name.toLowerCase();
    const found = Object.values(EXERCISES).find(e => e.name.toLowerCase() === lower);
    if (found) return found;
  }

  const finalName = name || (id ? id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Exercise');
  const finalMuscle = muscleGroup || getMuscleForName(finalName);
  const customTips = getTipsForExercise(finalMuscle, finalName);
  const matchedFormRules = getFormRulesForName(finalName);

  return {
    id: id || 'custom',
    name: finalName,
    emoji: '🏋️',
    category: 'strength',
    muscleGroups: [finalMuscle],
    difficulty: 'intermediate',
    description: `Perform ${finalName} with focused form and proper muscle engagement.`,
    tips: customTips.tips,
    commonMistakes: customTips.commonMistakes,
    formRules: matchedFormRules,
  };
}

function getFormRulesForName(name = '') {
  const n = name.toLowerCase();
  if (n.includes('squat')) return EXERCISES.squat.formRules;
  if (n.includes('lunge')) return EXERCISES.lunge.formRules;
  if (n.includes('push') && n.includes('up')) return EXERCISES.pushup.formRules;
  if (n.includes('bench') || (n.includes('chest') && n.includes('press'))) return EXERCISES.benchPress.formRules;
  if (n.includes('press') || n.includes('shoulder')) return EXERCISES.shoulderPress.formRules;
  if (n.includes('curl')) return EXERCISES.bicepCurl.formRules;
  if (n.includes('plank')) return EXERCISES.plank.formRules;
  if (n.includes('jack')) return EXERCISES.jumpingJack.formRules;
  if (n.includes('knee')) return EXERCISES.highKnee.formRules;
  
  // Generic fallback: map to a basic movement to ensure camera always turns on.
  // We use shoulder press as a default generic upper body tracking.
  if (n.includes('row') || n.includes('pull') || n.includes('arm')) return EXERCISES.bicepCurl.formRules;
  return EXERCISES.squat.formRules; // Default fallback to squat for lower body / generic
}

function getMuscleForName(name = '') {
  const n = name.toLowerCase();
  if (n.includes('bench') || n.includes('chest') || n.includes('fly') || n.includes('pushup')) return 'Chest';
  if (n.includes('row') || n.includes('pull') || n.includes('lat') || n.includes('back')) return 'Back';
  if (n.includes('squat') || n.includes('leg') || n.includes('lunge') || n.includes('calf')) return 'Quads & Glutes';
  if (n.includes('press') || n.includes('delt') || n.includes('shoulder')) return 'Shoulders';
  if (n.includes('curl') || n.includes('tricep') || n.includes('dip') || n.includes('arm')) return 'Arms';
  if (n.includes('crunch') || n.includes('plank') || n.includes('ab')) return 'Core';
  return 'General';
}

function getTipsForExercise(muscleGroup = '', name = '') {
  const m = muscleGroup.toLowerCase();
  const n = name.toLowerCase();

  if (m.includes('chest') || n.includes('bench') || n.includes('fly')) {
    return {
      tips: [
        'Keep feet flat on the floor for drive',
        'Maintain a natural arch in your lower back',
        'Lower bar/weight to mid-chest with control',
        'Exhale as you press upward to full extension',
      ],
      commonMistakes: [
        'Bouncing weight off your chest',
        'Flaring elbows out to 90 degrees',
        'Lifting hips off the bench',
      ]
    };
  }

  if (m.includes('back') || n.includes('row') || n.includes('lat') || n.includes('pull')) {
    return {
      tips: [
        'Pull with your elbows, driving them down and back',
        'Keep chest up and avoid swinging your body',
        'Squeeze shoulder blades together at peak contraction',
        'Control the return movement slowly',
      ],
      commonMistakes: [
        'Using body momentum or swinging',
        'Rounding your lower back',
        'Shrugging shoulders upward',
      ]
    };
  }

  if (m.includes('leg') || m.includes('quad') || m.includes('glute') || n.includes('squat') || n.includes('press')) {
    return {
      tips: [
        'Maintain a neutral spine throughout the lift',
        'Keep knees tracking inline with your toes',
        'Drive through your mid-foot and heels',
        'Brace your core before initiating each rep',
      ],
      commonMistakes: [
        'Knees caving inward',
        'Rounding upper or lower spine',
        'Lifting heels off the ground',
      ]
    };
  }

  if (m.includes('shoulder') || n.includes('press') || n.includes('delt')) {
    return {
      tips: [
        'Brace your core and squeeze glutes for stability',
        'Press overhead in a clean vertical line',
        'Avoid arching your lower back excessively',
        'Control the weight on the descent',
      ],
      commonMistakes: [
        'Excessive backward leaning',
        'Flaring elbows out too wide',
        'Incomplete range of motion',
      ]
    };
  }

  return {
    tips: [
      'Maintain proper form and steady breathing',
      'Control the movement on both ascent and descent',
      'Keep your core braced for overall stability',
      'Focus on mind-muscle connection',
    ],
    commonMistakes: [
      'Using body momentum to cheat reps',
      'Shortening the range of motion',
      'Rushing through repetitions',
    ]
  };
}

export const CATEGORIES = {
  strength: { name: 'Strength', color: '#4f7df9', emoji: '💪' },
  core: { name: 'Core', color: '#a855f7', emoji: '🧘' },
  cardio: { name: 'Cardio', color: '#f94f6a', emoji: '❤️' },
  flexibility: { name: 'Flexibility', color: '#22d97f', emoji: '🤸' },
};

export const DIFFICULTY_MAP = {
  beginner: { name: 'Beginner', color: '#22d97f', badge: 'badge-green' },
  intermediate: { name: 'Intermediate', color: '#f9a84f', badge: 'badge-orange' },
  advanced: { name: 'Advanced', color: '#f94f6a', badge: 'badge-red' },
};
