'use client';

import { useState, useRef, useCallback, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiPlay, FiPause, FiSquare, FiRotateCcw, FiSave, FiVolume2, FiVolumeX, FiArrowLeft, FiRepeat, FiCheckCircle } from 'react-icons/fi';
import PoseDetector from '@/components/PoseDetector';
import FeedbackOverlay from '@/components/FeedbackOverlay';
import { analyzePose, RepCounter } from '@/components/ExerciseAnalyzer';
import { EXERCISES, EXERCISE_LIST, getExerciseData } from '@/lib/exercises';
import { saveSession } from '@/lib/progressStore';

function WorkoutContent({ urlExerciseId, urlExerciseName, urlMuscleGroup }) {
  const router = useRouter();

  const hasCustomExercise = !!urlExerciseName;

  const [selectedExercise, setSelectedExercise] = useState(() => {
    if (urlExerciseId) return urlExerciseId;
    return 'squat';
  });

  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [feedback, setFeedback] = useState([]);
  const [score, setScore] = useState(0);
  const [reps, setReps] = useState(0);
  const [duration, setDuration] = useState(0);
  const [phase, setPhase] = useState('up');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionSummary, setSummary] = useState(null);
  const [manualReps, setManualReps] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const repCounterRef = useRef(null);
  const scoresRef = useRef([]);
  const timerRef = useRef(null);
  const poseDetectorRef = useRef(null);
  const lastFeedbackTimeRef = useRef(0);

  // If the user changed the exercise, we shouldn't use the URL name anymore
  const isSelectedExerciseFromUrl = selectedExercise === urlExerciseId;

  // Compute exact exercise details with memoization
  const exercise = useMemo(() => {
    return getExerciseData(
      selectedExercise,
      isSelectedExerciseFromUrl ? urlExerciseName : null,
      isSelectedExerciseFromUrl ? urlMuscleGroup : null
    );
  }, [selectedExercise, isSelectedExerciseFromUrl, urlExerciseName, urlMuscleGroup]);

  // Check if the current exercise has AI pose analysis
  const hasPoseAnalysis = !!exercise?.formRules;
  const displayName = exercise.name;
  const displayMuscle = Array.isArray(exercise.muscleGroups)
    ? exercise.muscleGroups.join(', ')
    : (exercise.muscleGroups || 'General');

  // Start workout
  const startWorkout = () => {
    if (hasPoseAnalysis) {
      repCounterRef.current = new RepCounter(exercise);
    }
    scoresRef.current = [];
    setIsWorkoutActive(true);
    setIsPaused(false);
    setFeedback([]);
    setScore(0);
    setReps(0);
    setDuration(0);
    setPhase('up');
    setSessionComplete(false);
    setSummary(null);
    setManualReps(0);
    setSaveSuccess(false);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
  };

  // Toggle pause/resume
  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      setIsPaused(true);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  // Stop workout
  const stopWorkout = () => {
    setIsWorkoutActive(false);
    setIsPaused(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Generate summary
    const avgScore = scoresRef.current.length > 0
      ? Math.round(scoresRef.current.reduce((a, b) => a + b, 0) / scoresRef.current.length)
      : 0;

    const finalReps = hasPoseAnalysis
      ? (repCounterRef.current?.reps ?? reps)
      : manualReps;

    const summary = {
      exerciseId: exercise.id || selectedExercise,
      exerciseName: displayName,
      totalReps: finalReps,
      avgFormScore: hasPoseAnalysis ? avgScore : null,
      duration,
      isHold: exercise?.formRules?.isHold || false,
      muscleGroup: displayMuscle,
    };

    setSummary(summary);
    setSessionComplete(true);
  };

  // Save session
  const saveCurrentSession = () => {
    if (!sessionSummary) return;

    saveSession({
      totalReps: sessionSummary.totalReps,
      duration: sessionSummary.duration,
      avgFormScore: sessionSummary.avgFormScore || 0,
      exercises: [{
        exerciseId: sessionSummary.exerciseId,
        exerciseName: sessionSummary.exerciseName,
        reps: sessionSummary.totalReps,
        formScore: sessionSummary.avgFormScore || 0,
        duration: sessionSummary.duration,
      }],
    });

    setSessionComplete(false);
    setSummary(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  // Reset
  const resetWorkout = () => {
    setIsWorkoutActive(false);
    setIsPaused(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (repCounterRef.current) {
      repCounterRef.current.reset();
    }
    scoresRef.current = [];
    setSessionComplete(false);
    setSummary(null);
    setDuration(0);
    setReps(0);
    setScore(0);
    setPhase('up');
    setFeedback([]);
    setManualReps(0);
    setSaveSuccess(false);
  };

  // Handle pose detection
  const onPoseDetected = useCallback((landmarks) => {
    if (!isWorkoutActive || isPaused || !hasPoseAnalysis) return;

    const analysis = analyzePose(landmarks, exercise);

    setScore(analysis.score);
    setFeedback(analysis.feedback);
    scoresRef.current.push(analysis.score);

    // Update rep counter
    if (repCounterRef.current && !analysis.isHold) {
      repCounterRef.current.addScore(analysis.score);
      const repResult = repCounterRef.current.update(analysis.angles);
      setReps(repResult.reps);
      setPhase(repResult.phase);
    }

    // Audio feedback (throttled)
    if (audioEnabled && analysis.feedback.length > 0) {
      const now = Date.now();
      if (now - lastFeedbackTimeRef.current > 3000) {
        const badFeedback = analysis.feedback.find(f => f.type === 'bad' || f.type === 'warning');
        if (badFeedback) {
          speak(badFeedback.message);
          lastFeedbackTimeRef.current = now;
        }
      }
    }
  }, [isWorkoutActive, isPaused, audioEnabled, hasPoseAnalysis, exercise]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // If no exercise is selected (no URL params and user didn't pick from sidebar), show redirect
  const showExercisePicker = !hasCustomExercise;

  return (
    <div>
      {/* Header with back button */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => router.push('/workout/select')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FiArrowLeft size={16} />
            Change Exercise
          </button>
          {displayMuscle && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(0, 180, 216, 0.1)',
              border: '1px solid rgba(0, 180, 216, 0.2)',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--accent-blue)',
            }}>
              {displayMuscle}
            </div>
          )}
        </div>
        <h1 className="page-title">
          {displayName}
        </h1>
        <p className="page-subtitle">
          {hasPoseAnalysis
            ? 'AI-guided session with real-time form analysis'
            : 'Track your reps, sets, and duration'
          }
        </p>
      </div>

      <div className="workout-container">
        {/* Video Feed */}
        <div style={{ position: 'relative' }}>
          {hasPoseAnalysis ? (
            <>
              <PoseDetector
                ref={poseDetectorRef}
                onPoseDetected={onPoseDetected}
                isActive={isWorkoutActive}
                isPaused={isPaused}
                onStartExercise={startWorkout}
                exerciseName={displayName}
                exerciseEmoji={exercise.emoji}
              />

              {/* Feedback Overlay */}
              {isWorkoutActive && (
                <FeedbackOverlay
                  feedback={feedback}
                  score={score}
                  reps={reps}
                  duration={duration}
                  isHold={exercise?.formRules?.isHold}
                  phase={phase}
                  exerciseName={displayName}
                />
              )}
            </>
          ) : (
            /* Manual tracking mode — no camera needed */
            <div style={{
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-color)',
              aspectRatio: '16/9',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '20px',
              padding: '40px',
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Background animation */}
              <div style={{
                position: 'absolute',
                top: '-50%',
                right: '-30%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(0, 180, 216, 0.06), transparent 70%)',
                animation: 'pulse 4s ease-in-out infinite',
                pointerEvents: 'none',
              }} />

              {isWorkoutActive ? (
                <>
                  {/* Active workout stats */}
                  <div style={{
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '4rem',
                      fontWeight: 800,
                      color: 'var(--accent-blue)',
                      lineHeight: 1,
                      marginBottom: '8px',
                    }}>
                      {formatTime(duration)}
                    </div>
                    <div style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}>
                      Duration
                    </div>
                  </div>

                  {/* Manual rep counter */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setManualReps(Math.max(0, manualReps - 1))}
                      style={{ width: '48px', height: '48px', padding: 0, fontSize: '1.4rem' }}
                    >
                      −
                    </button>
                    <div style={{ textAlign: 'center', minWidth: '80px' }}>
                      <div style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '2.4rem',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        lineHeight: 1,
                      }}>
                        {manualReps}
                      </div>
                      <div style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginTop: '4px',
                      }}>
                        Reps
                      </div>
                    </div>
                    <button
                      className="btn btn-primary"
                      onClick={() => setManualReps(manualReps + 1)}
                      style={{ width: '48px', height: '48px', padding: 0, fontSize: '1.4rem' }}
                    >
                      +
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>{exercise.emoji || '🏋️'}</div>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    marginBottom: '8px',
                    color: 'var(--text-primary)',
                  }}>
                    {displayName}
                  </h3>
                  <p style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    maxWidth: '360px',
                    lineHeight: 1.5,
                    marginBottom: '16px',
                  }}>
                    This exercise does not have AI pose tracking. Click below to start your workout and manually count reps.
                  </p>
                  <button className="btn btn-primary btn-lg" onClick={startWorkout}>
                    <FiPlay size={18} /> Start Manual Tracking
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Controls below video wrapper */}
          {isWorkoutActive && (
            <div style={{
              display: 'flex',
              gap: '8px',
              marginTop: '16px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}>
              <button
                className={`btn ${isPaused ? 'btn-success' : 'btn-ghost'}`}
                onClick={togglePause}
              >
                {isPaused ? <FiPlay size={16} /> : <FiPause size={16} />}
                {isPaused ? ' Resume' : ' Pause'}
              </button>
              <button className="btn btn-danger" onClick={stopWorkout}>
                <FiSquare size={16} /> Stop
              </button>
              <button className="btn btn-ghost" onClick={resetWorkout}>
                <FiRotateCcw size={16} /> Reset
              </button>
              {hasPoseAnalysis && (
                <button
                  className={`btn ${audioEnabled ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  title={audioEnabled ? 'Mute voice' : 'Enable voice feedback'}
                >
                  {audioEnabled ? <FiVolume2 size={16} /> : <FiVolumeX size={16} />}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="workout-sidebar">
          {/* Save Success Alert */}
          {saveSuccess && (
            <div className="card-static animate-fade-in" style={{
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              color: 'var(--accent-green)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}>
              <FiCheckCircle size={18} />
              Session saved to your progress history!
            </div>
          )}
          {/* Session Complete Summary */}
          {sessionComplete && sessionSummary && (
            <div className="card-static" style={{
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(0, 180, 216, 0.05))',
              border: '1px solid rgba(34, 197, 94, 0.2)',
            }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '12px', color: 'var(--accent-green)' }}>
                🎉 Session Complete!
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Exercise</span>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{sessionSummary.exerciseName}</span>
                </div>
                {sessionSummary.muscleGroup && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Muscle Group</span>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{sessionSummary.muscleGroup}</span>
                  </div>
                )}
                {!sessionSummary.isHold && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Reps</span>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-blue)' }}>{sessionSummary.totalReps}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Duration</span>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{formatTime(sessionSummary.duration)}</span>
                </div>
                {sessionSummary.avgFormScore !== null && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Avg Score</span>
                    <span style={{
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      color: sessionSummary.avgFormScore >= 80 ? 'var(--accent-green)' :
                        sessionSummary.avgFormScore >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)',
                    }}>{sessionSummary.avgFormScore}%</span>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={saveCurrentSession}>
                  <FiSave size={16} /> Save Session
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => router.push('/workout/select')}
                  title="Choose another exercise"
                >
                  <FiRepeat size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Current Exercise Info */}
          <div className="card-static">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '12px' }}>
              Current Exercise
            </h3>
            <div style={{
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(0, 180, 216, 0.08)',
              border: '1px solid rgba(0, 180, 216, 0.15)',
              marginBottom: '12px',
            }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                {displayName}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {displayMuscle}
              </div>
              {!hasPoseAnalysis && (
                <div style={{
                  fontSize: '0.72rem',
                  color: 'var(--accent-orange)',
                  marginTop: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  ⚡ Manual tracking mode
                </div>
              )}
              {hasPoseAnalysis && (
                <div style={{
                  fontSize: '0.72rem',
                  color: 'var(--accent-green)',
                  marginTop: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  🤖 AI form analysis active
                </div>
              )}
            </div>

            <button
              className="btn btn-ghost btn-sm"
              style={{ width: '100%' }}
              onClick={() => router.push('/workout/select')}
            >
              <FiRepeat size={14} /> Change Exercise
            </button>
          </div>

          {/* AI-Analyzed Exercise Selector (only show exercises that have pose analysis) */}
          {showExercisePicker && (
            <div className="card-static">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '4px' }}>
                AI-Analyzed Exercises
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                These exercises have real-time form analysis
              </p>
              <div className="exercise-selector">
                {EXERCISE_LIST.map(ex => (
                  <button
                    key={ex.id}
                    className={`exercise-option ${selectedExercise === ex.id ? 'active' : ''}`}
                    onClick={() => {
                      if (!isWorkoutActive) {
                        setSelectedExercise(ex.id);
                      }
                    }}
                    disabled={isWorkoutActive}
                    style={{ opacity: isWorkoutActive && selectedExercise !== ex.id ? 0.4 : 1 }}
                  >
                    <span className="exercise-emoji">{ex.emoji}</span>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div className="exercise-name">{ex.name}</div>
                      <div className="exercise-muscles">{ex.muscleGroups.slice(0, 2).join(', ')}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form Tips */}
          {exercise && (
            <div className="card-static">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '12px' }}>
                💡 Form Tips — {exercise.name}
              </h3>
              <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: 1.5 }}>
                {exercise.tips?.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>

              {exercise.commonMistakes && (
                <>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-red)', marginTop: '12px', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Common Mistakes
                  </div>
                  <ul style={{ fontSize: '0.78rem', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {exercise.commonMistakes.map((mistake, i) => (
                      <li key={i}>{mistake}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WorkoutParamsWrapper() {
  const searchParams = useSearchParams();
  const urlExerciseId = searchParams.get('exercise');
  const urlExerciseName = searchParams.get('name');
  const urlMuscleGroup = searchParams.get('muscle');

  return (
    <WorkoutContent
      key={urlExerciseId || 'default'}
      urlExerciseId={urlExerciseId}
      urlExerciseName={urlExerciseName}
      urlMuscleGroup={urlMuscleGroup}
    />
  );
}

export default function WorkoutPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>🏋️</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading workout...</div>
        </div>
      </div>
    }>
      <WorkoutParamsWrapper />
    </Suspense>
  );
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.1;
  utterance.pitch = 1;
  utterance.volume = 0.8;
  window.speechSynthesis.speak(utterance);
}
