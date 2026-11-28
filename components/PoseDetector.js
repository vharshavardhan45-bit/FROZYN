'use client';

/**
 * PoseDetector — MediaPipe Pose Landmarker integration
 * Handles webcam stream, pose detection, and skeleton rendering
 */

import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { FiPlay } from 'react-icons/fi';

const WASM_CDN_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

const PoseDetector = forwardRef(function PoseDetector({
  onPoseDetected,
  isActive = true,
  isPaused = false,
  onStartExercise,
  exerciseName,
  exerciseEmoji
}, ref) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);
  const lastTimestampRef = useRef(0);

  const mountedRef = useRef(true);
  const isActiveRef = useRef(isActive);
  const isPausedRef = useRef(isPaused);
  const isStartingCameraRef = useRef(false);
  const modelInitPromiseRef = useRef(null);
  const delegateRef = useRef('GPU');
  const consecutiveErrorsRef = useRef(0);
  const onPoseDetectedRef = useRef(onPoseDetected);

  const [cameraReady, setCameraReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [modelError, setModelError] = useState(null);

  useEffect(() => {
    onPoseDetectedRef.current = onPoseDetected;
  }, [onPoseDetected]);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const createLandmarker = useCallback(async (preferredDelegate = 'GPU') => {
    const vision = await import('@mediapipe/tasks-vision');
    const { PoseLandmarker, FilesetResolver } = vision;
    const filesetResolver = await FilesetResolver.forVisionTasks(WASM_CDN_URL);

    try {
      delegateRef.current = preferredDelegate;
      return await PoseLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: preferredDelegate,
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    } catch (err) {
      if (preferredDelegate === 'GPU') {
        console.warn('GPU delegate failed or unsupported, falling back to CPU:', err);
        delegateRef.current = 'CPU';
        return await PoseLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }
      throw err;
    }
  }, []);

  // Initialize MediaPipe Pose Landmarker (safe against Strict Mode double-mount)
  const initPoseLandmarker = useCallback(async (preferredDelegate = 'GPU') => {
    if (poseLandmarkerRef.current) {
      setModelLoading(false);
      setModelError(null);
      return poseLandmarkerRef.current;
    }

    if (modelInitPromiseRef.current) {
      return modelInitPromiseRef.current;
    }

    setModelLoading(true);
    setModelError(null);

    const promise = (async () => {
      try {
        const landmarker = await createLandmarker(preferredDelegate);
        if (!mountedRef.current) {
          landmarker.close();
          return null;
        }
        poseLandmarkerRef.current = landmarker;
        setModelLoading(false);
        return landmarker;
      } catch (err) {
        console.error('Failed to init pose landmarker:', err);
        if (mountedRef.current) {
          setModelError('Failed to load AI posture model. Check your internet connection and try again.');
          setModelLoading(false);
        }
        return null;
      } finally {
        modelInitPromiseRef.current = null;
      }
    })();

    modelInitPromiseRef.current = promise;
    return promise;
  }, [createLandmarker]);

  // Stop webcam and clear canvas
  const stopCamera = useCallback(() => {
    isStartingCameraRef.current = false;
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.onloadedmetadata = null;
      videoRef.current.onloadeddata = null;
      videoRef.current.oncanplay = null;
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    if (mountedRef.current) {
      setCameraReady(false);
    }
  }, []);

  // Start webcam immediately (never blocked on AI model download)
  const startCamera = useCallback(async () => {
    if (streamRef.current || isStartingCameraRef.current) return;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API is unavailable in this browser context. Open the app at http://localhost:3000 (or over HTTPS) to enable webcam access.'
      );
      return;
    }

    isStartingCameraRef.current = true;
    setCameraError(null);

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: { ideal: 'user' },
          },
          audio: false,
        });
      } catch (constraintErr) {
        if (
          constraintErr?.name === 'OverconstrainedError' ||
          constraintErr?.name === 'ConstraintNotSatisfiedError'
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw constraintErr;
        }
      }

      // If unmounted or stopped while permission prompt was open, clean up stream immediately
      if (!mountedRef.current || !isActiveRef.current) {
        stream.getTracks().forEach(track => track.stop());
        isStartingCameraRef.current = false;
        return;
      }

      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          if (mountedRef.current && isActiveRef.current) {
            setCameraReady(false);
            streamRef.current = null;
            setCameraError('Camera stream ended unexpectedly. Click Try Again to reconnect.');
          }
        };
      }

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;

        const markReady = () => {
          if (!mountedRef.current || !isActiveRef.current) return;
          video.play().catch(e => console.warn('Video play warning:', e));
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            setCameraReady(true);
            isStartingCameraRef.current = false;
          }
        };

        video.onloadedmetadata = markReady;
        video.onloadeddata = markReady;
        video.oncanplay = markReady;

        try {
          await video.play();
        } catch (playErr) {
          console.warn('Video play attempt:', playErr);
        }

        if (video.readyState >= 2 && video.videoWidth > 0) {
          markReady();
        }
      }
    } catch (err) {
      console.error('Camera access error:', err);
      if (!mountedRef.current) return;

      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCameraError(
          'Camera permission was denied. Click the camera/lock icon in your browser address bar to allow camera access, then click Try Again.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCameraError(
          'No webcam was detected on this device. Connect a camera and click Try Again.'
        );
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        setCameraError(
          'Your camera is currently in use by another application or browser tab. Close other apps using the camera and click Try Again.'
        );
      } else if (name === 'SecurityError') {
        setCameraError(
          'Camera access blocked by browser security policy. Open the app via http://localhost:3000 or HTTPS.'
        );
      } else {
        setCameraError(
          `Unable to start camera (${err?.message || name || 'unknown error'}). Click Try Again.`
        );
      }
    } finally {
      isStartingCameraRef.current = false;
    }
  }, []);

  useImperativeHandle(ref, () => ({
    stopCamera: () => stopCamera(),
    startCamera: () => startCamera(),
  }), [stopCamera, startCamera]);

  // Retry initialization from user gesture
  const retryInit = useCallback(() => {
    setCameraError(null);
    setModelError(null);
    if (!poseLandmarkerRef.current) {
      initPoseLandmarker('GPU');
    }
    if (isActiveRef.current) {
      startCamera();
    }
  }, [initPoseLandmarker, startCamera]);

  // Handle Start Exercise click directly inside user gesture
  const handleStartClick = () => {
    isActiveRef.current = true;
    if (onStartExercise) {
      onStartExercise();
    }
    startCamera();
  };

  // Draw skeleton overlay
  const drawSkeleton = useCallback((ctx, landmarks, width, height) => {
    const connections = [
      // Torso
      [11, 12], [11, 23], [12, 24], [23, 24],
      // Left arm
      [11, 13], [13, 15],
      // Right arm
      [12, 14], [14, 16],
      // Left leg
      [23, 25], [25, 27],
      // Right leg
      [24, 26], [26, 28],
      // Face
      [0, 1], [1, 2], [2, 3], [3, 7],
      [0, 4], [4, 5], [5, 6], [6, 8],
    ];

    ctx.strokeStyle = 'rgba(79, 125, 249, 0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    connections.forEach(([startIdx, endIdx]) => {
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];
      if (!start || !end) return;
      if ((start.visibility ?? 1) < 0.4 || (end.visibility ?? 1) < 0.4) return;

      ctx.beginPath();
      ctx.moveTo(start.x * width, start.y * height);
      ctx.lineTo(end.x * width, end.y * height);
      ctx.stroke();
    });

    landmarks.forEach((lm, idx) => {
      if ((lm.visibility ?? 1) < 0.4) return;

      const x = lm.x * width;
      const y = lm.y * height;
      const isKeyJoint = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].includes(idx);

      ctx.beginPath();
      ctx.arc(x, y, isKeyJoint ? 6 : 3, 0, 2 * Math.PI);
      ctx.fillStyle = isKeyJoint ? '#4f7df9' : 'rgba(79, 125, 249, 0.5)';
      ctx.fill();

      if (isKeyJoint) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(79, 125, 249, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }, []);

  // Detection loop
  const detectPose = useCallback(() => {
    if (!mountedRef.current || !isActiveRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = poseLandmarkerRef.current;

    if (!video || !canvas) {
      animationFrameRef.current = requestAnimationFrame(detectPose);
      return;
    }

    if (video.paused && video.srcObject) {
      video.play().catch(() => {});
    }

    if (isPausedRef.current || !landmarker || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      if (isPausedRef.current) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      animationFrameRef.current = requestAnimationFrame(detectPose);
      return;
    }

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
      const now = performance.now();
      const timestamp = now <= lastTimestampRef.current ? lastTimestampRef.current + 1 : now;
      lastTimestampRef.current = timestamp;

      const result = landmarker.detectForVideo(video, timestamp);
      consecutiveErrorsRef.current = 0;

      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height);
        if (onPoseDetectedRef.current) {
          onPoseDetectedRef.current(landmarks);
        }
      }
    } catch (err) {
      consecutiveErrorsRef.current += 1;
      if (consecutiveErrorsRef.current === 1) {
        console.warn('Pose detection frame error:', err);
      }
      // Runtime fallback from GPU to CPU if WebGL delegate fails on video frames
      if (consecutiveErrorsRef.current >= 10 && delegateRef.current === 'GPU') {
        consecutiveErrorsRef.current = 0;
        const oldLandmarker = poseLandmarkerRef.current;
        poseLandmarkerRef.current = null;
        if (oldLandmarker) {
          try { oldLandmarker.close(); } catch {}
        }
        initPoseLandmarker('CPU');
      }
    }

    animationFrameRef.current = requestAnimationFrame(detectPose);
  }, [drawSkeleton, initPoseLandmarker]);

  // Mount / unmount lifecycle
  useEffect(() => {
    mountedRef.current = true;
    initPoseLandmarker('GPU');

    return () => {
      mountedRef.current = false;
      stopCamera();
      if (poseLandmarkerRef.current) {
        try {
          poseLandmarkerRef.current.close();
        } catch {}
        poseLandmarkerRef.current = null;
      }
    };
  }, [initPoseLandmarker, stopCamera]);

  // Manage camera activation when isActive toggles
  useEffect(() => {
    if (isActive) {
      if (!streamRef.current && !isStartingCameraRef.current && !cameraError) {
        startCamera();
      }
    } else {
      stopCamera();
      setCameraError(null);
    }
  }, [isActive, startCamera, stopCamera, cameraError]);

  // Manage detection loop when camera is ready
  useEffect(() => {
    if (isActive && cameraReady) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(detectPose);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isActive, cameraReady, detectPose]);

  const activeError = cameraError || (isActive ? modelError : null);

  return (
    <div className="video-wrapper">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          opacity: cameraReady ? 1 : 0,
          pointerEvents: cameraReady ? 'auto' : 'none',
        }}
      />
      <canvas ref={canvasRef} />

      {/* Idle state: Start Exercise button overlay */}
      {!isActive && !activeError && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(248, 250, 252, 0.96))',
          gap: '16px',
          padding: '24px',
          textAlign: 'center',
          borderRadius: 'inherit',
          zIndex: 5,
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>
            {exerciseEmoji || '🏋️'}
          </div>
          <div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '6px'
            }}>
              {exerciseName || 'Ready to Start Exercise'}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '320px', margin: '0 auto' }}>
              Click below to start camera and activate AI posture detection
            </p>
          </div>
          {onStartExercise && (
            <button
              className="btn btn-primary btn-lg"
              onClick={handleStartClick}
              style={{
                marginTop: '8px',
                padding: '12px 28px',
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-full)',
                background: 'var(--accent-red)',
                color: '#ffffff',
                boxShadow: '0 4px 14px rgba(0, 180, 216, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <FiPlay size={18} /> Start Exercise
            </button>
          )}
        </div>
      )}

      {/* Starting camera spinner (only while waiting for webcam stream) */}
      {isActive && !cameraReady && !activeError && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(10, 10, 18, 0.95)',
          gap: '16px',
          zIndex: 5,
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '3px solid rgba(255, 255, 255, 0.1)',
            borderTopColor: '#00b4d8',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }} />
          <div style={{ color: '#e2e8f0', fontSize: '0.95rem', fontWeight: 500 }}>
            Starting camera...
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
            Please allow camera permission if prompted by your browser
          </div>
        </div>
      )}

      {/* Non-blocking pill when camera is live and AI model is still loading */}
      {isActive && cameraReady && modelLoading && !activeError && (
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '6px 16px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(10, 10, 18, 0.78)',
          border: '1px solid rgba(0, 180, 216, 0.4)',
          color: '#e2e8f0',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 12,
        }}>
          <span style={{
            width: '12px',
            height: '12px',
            border: '2px solid rgba(255,255,255,0.2)',
            borderTopColor: '#00b4d8',
            borderRadius: '50%',
            display: 'inline-block',
            animation: 'spin 1s linear infinite',
          }} />
          Loading AI posture model...
        </div>
      )}

      {/* Paused overlay */}
      {isActive && isPaused && cameraReady && !activeError && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(10, 10, 18, 0.55)',
          backdropFilter: 'blur(4px)',
          zIndex: 8,
        }}>
          <div style={{
            padding: '10px 24px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '1rem',
            letterSpacing: '0.05em',
          }}>
            PAUSED
          </div>
        </div>
      )}

      {/* Error state */}
      {activeError && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(10, 10, 18, 0.95)',
          gap: '12px',
          padding: '24px',
          textAlign: 'center',
          zIndex: 15,
        }}>
          <div style={{ fontSize: '2.5rem' }}>📷</div>
          <div style={{ color: 'var(--accent-red)', fontWeight: 600, maxWidth: '420px', lineHeight: 1.5 }}>
            {activeError}
          </div>
          <button className="btn btn-primary btn-sm" onClick={retryInit}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
});

export default PoseDetector;
