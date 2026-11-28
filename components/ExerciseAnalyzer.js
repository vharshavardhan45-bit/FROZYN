'use client';

/**
 * ExerciseAnalyzer — Calculates joint angles & provides real-time form feedback
 * Uses landmark positions from MediaPipe to evaluate exercise form
 */

import { calculateAngle, EXERCISES, LANDMARKS } from '@/lib/exercises';

/**
 * Analyze the current pose for a given exercise
 * @param {Array} landmarks - Array of 33 pose landmarks from MediaPipe
 * @param {string} exerciseId - ID of the current exercise
 * @returns {Object} Analysis result with angles, feedback, and form score
 */
export function analyzePose(landmarks, exercise) {
  if (!exercise || !landmarks || landmarks.length < 33) {
    return { score: 0, feedback: [], angles: {}, phase: 'unknown' };
  }

  const formRules = exercise.formRules;
  if (!formRules) {
    return { score: 100, feedback: [{ type: 'info', message: 'No form rules for this exercise.' }], angles: {}, phase: 'unknown' };
  }

  const feedbackList = [];
  const angles = {};
  let totalScore = 0;
  let scoreCount = 0;

  const getOppositeJointIdx = (idx) => {
    // MediaPipe body joints: left are odd (11..31), right are even (12..32)
    if (idx >= 11 && idx <= 31 && idx % 2 === 1) return idx + 1;
    if (idx >= 12 && idx <= 32 && idx % 2 === 0) return idx - 1;
    return idx;
  };

  // Analyze each joint rule (with automatic left/right side mirroring)
  formRules.joints.forEach((rule) => {
    const [aIdx, bIdx, cIdx] = rule.points;
    const a = landmarks[aIdx];
    const b = landmarks[bIdx];
    const c = landmarks[cIdx];

    const altAIdx = getOppositeJointIdx(aIdx);
    const altBIdx = getOppositeJointIdx(bIdx);
    const altCIdx = getOppositeJointIdx(cIdx);
    const altA = landmarks[altAIdx];
    const altB = landmarks[altBIdx];
    const altC = landmarks[altCIdx];

    const leftVis = ((a?.visibility ?? 0) + (b?.visibility ?? 0) + (c?.visibility ?? 0)) / 3;
    const rightVis = ((altA?.visibility ?? 0) + (altB?.visibility ?? 0) + (altC?.visibility ?? 0)) / 3;

    // Use whichever side has higher visibility
    const useAlt = rightVis > leftVis;
    const ptA = useAlt ? altA : a;
    const ptB = useAlt ? altB : b;
    const ptC = useAlt ? altC : c;

    // Check confidence
    if (!ptA || !ptB || !ptC) return;
    if ((ptA.visibility ?? 1) < 0.4 || (ptB.visibility ?? 1) < 0.4 || (ptC.visibility ?? 1) < 0.4) return;

    const angle = calculateAngle(ptA, ptB, ptC);
    angles[rule.name] = angle;

    // Check against both up and down ranges to determine phase and quality
    const inDownRange = angle >= rule.downRange[0] && angle <= rule.downRange[1];
    const inUpRange = angle >= rule.upRange[0] && angle <= rule.upRange[1];

    // Score this joint (how close to ideal range)
    let jointScore = 0;
    if (inDownRange || inUpRange) {
      jointScore = 100;
      feedbackList.push({ type: 'good', message: rule.feedback.good, joint: rule.name });
    } else {
      // Calculate how far off they are
      const downMid = (rule.downRange[0] + rule.downRange[1]) / 2;
      const upMid = (rule.upRange[0] + rule.upRange[1]) / 2;
      const distToDown = Math.abs(angle - downMid);
      const distToUp = Math.abs(angle - upMid);
      const closestDist = Math.min(distToDown, distToUp);
      const maxRange = Math.max(rule.downRange[1] - rule.downRange[0], rule.upRange[1] - rule.upRange[0]);

      jointScore = Math.max(0, Math.round(100 - (closestDist / maxRange) * 100));

      const isAngleTooHigh = distToDown <= distToUp
        ? angle > rule.downRange[1]
        : angle > rule.upRange[1];

      const feedbackMsg = isAngleTooHigh
        ? (rule.feedback.tooHigh || 'Adjust your form.')
        : (rule.feedback.tooLow || rule.feedback.tooHigh || 'Adjust your form.');

      feedbackList.push({
        type: jointScore >= 60 ? 'warning' : 'bad',
        message: feedbackMsg,
        joint: rule.name,
      });
    }

    totalScore += jointScore;
    scoreCount++;
  });

  // Check back alignment if defined
  if (formRules.backAlignment) {
    const [shoulderIdx, hipIdx] = formRules.backAlignment.points;
    let shoulder = landmarks[shoulderIdx];
    let hip = landmarks[hipIdx];
    const altShoulder = landmarks[getOppositeJointIdx(shoulderIdx)];
    const altHip = landmarks[getOppositeJointIdx(hipIdx)];

    if (((altShoulder?.visibility ?? 0) + (altHip?.visibility ?? 0)) > ((shoulder?.visibility ?? 0) + (hip?.visibility ?? 0))) {
      shoulder = altShoulder;
      hip = altHip;
    }

    if (shoulder && hip && (shoulder.visibility ?? 1) > 0.4 && (hip.visibility ?? 1) > 0.4) {
      const dx = shoulder.x - hip.x;
      const dy = shoulder.y - hip.y;
      const leanAngle = Math.abs(Math.atan2(dx, -dy) * (180 / Math.PI));

      if (leanAngle > formRules.backAlignment.maxLean) {
        feedbackList.push({ type: 'warning', message: formRules.backAlignment.feedback, joint: 'Back' });
        totalScore += 50;
      } else {
        totalScore += 100;
      }
      scoreCount++;
    }
  }

  const score = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;

  return {
    score,
    feedback: feedbackList,
    angles,
    isHold: formRules.isHold || false,
  };
}

/**
 * Rep counter state machine
 * Tracks exercise phases (up/down) to count reps
 */
export class RepCounter {
  constructor(exercise) {
    this.exerciseId = exercise.id;
    this.exercise = exercise;
    this.phase = 'up'; // 'up' or 'down'
    this.reps = 0;
    this.scores = [];
    this.lastAngle = null;
    this.stableFrames = 0;
    this.STABILITY_THRESHOLD = 3; // frames needed to confirm phase change
  }

  /**
   * Update with current angles and return rep info
   */
  update(angles) {
    if (!this.exercise?.formRules?.repThreshold) return { reps: this.reps, phase: this.phase };

    const threshold = this.exercise.formRules.repThreshold;
    const currentAngle = angles[threshold.joint];

    if (currentAngle === undefined) return { reps: this.reps, phase: this.phase };

    const isReversed = threshold.direction === 'down';

    if (this.phase === 'up') {
      // Waiting to detect "down" phase
      const goingDown = isReversed
        ? currentAngle < threshold.upAngle
        : currentAngle < threshold.downAngle;

      if (goingDown) {
        this.stableFrames++;
        if (this.stableFrames >= this.STABILITY_THRESHOLD) {
          this.phase = 'down';
          this.stableFrames = 0;
        }
      } else {
        this.stableFrames = 0;
      }
    } else {
      // In "down" phase, waiting to come back up
      const goingUp = isReversed
        ? currentAngle > threshold.downAngle
        : currentAngle > threshold.upAngle;

      if (goingUp) {
        this.stableFrames++;
        if (this.stableFrames >= this.STABILITY_THRESHOLD) {
          this.reps++;
          this.phase = 'up';
          this.stableFrames = 0;
        }
      } else {
        this.stableFrames = 0;
      }
    }

    this.lastAngle = currentAngle;
    return { reps: this.reps, phase: this.phase };
  }

  addScore(score) {
    this.scores.push(score);
  }

  getAverageScore() {
    if (this.scores.length === 0) return 0;
    return Math.round(this.scores.reduce((a, b) => a + b, 0) / this.scores.length);
  }

  reset() {
    this.phase = 'up';
    this.reps = 0;
    this.scores = [];
    this.lastAngle = null;
    this.stableFrames = 0;
  }
}
