'use client';

/**
 * PoseDetector — MediaPipe Pose Landmarker integration
 * Handles webcam stream, pose detection, and skeleton rendering
 */

import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { FiPlay } from 'react-icons/fi';

const PoseDetector = forwardRef(function PoseDetector({ 
  onPoseDetected, 
  isActive = true, 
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

  const [cameraReady, setCameraReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(true);
  const [error, setError] = useState(null);

  useImperativeHandle(ref, () => ({
    stopCamera: () => stopCamera(),
    startCamera: () => startCamera(),
  }));

  // Initialize MediaPipe Pose Landmarker with GPU -> CPU fallback
  const initPoseLandmarker = useCallback(async () => {
    try {
      setModelLoading(true);
      setError(null);
      const vision = await import('@mediapipe/tasks-vision');
      const { PoseLandmarker, FilesetResolver } = vision;

      const filesetResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm'
      );

      let landmarker;
      try {
        landmarker = await PoseLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      } catch (gpuErr) {
        console.warn('GPU delegate failed or unsupported, falling back to CPU:', gpuErr);
        landmarker = await PoseLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }

      poseLandmarkerRef.current = landmarker;
      setModelLoading(false);
    } catch (err) {
      console.error('Failed to init pose landmarker:', err);
      setError('Failed to load AI model. Please check connection and try again.');
      setModelLoading(false);
    }
  }, []);

  // Start webcam
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(e => console.warn('Video play error:', e));
          setCameraReady(true);
        };
        videoRef.current.onloadeddata = () => {
          setCameraReady(true);
        };
        if (videoRef.current.readyState >= 2) {
          videoRef.current.play().catch(e => console.warn('Video play error:', e));
          setCameraReady(true);
        }
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      setError('Camera access denied. Please allow camera permissions to use posture detection.');
    }
  }, []);

  // Stop webcam
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setCameraReady(false);
  }, []);

  // Retry initialization
  const retryInit = useCallback(() => {
    setError(null);
    if (!poseLandmarkerRef.current) {
      initPoseLandmarker();
    }
    if (isActive) {
      startCamera();
    }
  }, [initPoseLandmarker, isActive, startCamera]);

  // Detection loop
  const detectPose = useCallback(async () => {
    if (!poseLandmarkerRef.current || !videoRef.current || !canvasRef.current || !isActive) {
      animationFrameRef.current = requestAnimationFrame(detectPose);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(detectPose);
      return;
    }

    // Resize canvas to match video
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

      const result = poseLandmarkerRef.current.detectForVideo(video, timestamp);

      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];

        // Draw skeleton
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height);

        // Notify parent
        if (onPoseDetected) {
          onPoseDetected(landmarks);
        }
      }
    } catch (err) {
      // Silently handle transient detection frame drops
    }

    animationFrameRef.current = requestAnimationFrame(detectPose);
  }, [isActive, onPoseDetected]);

  // Draw skeleton overlay
  const drawSkeleton = (ctx, landmarks, width, height) => {
    // Connection pairs for body skeleton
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

    // Draw connections
    ctx.strokeStyle = 'rgba(79, 125, 249, 0.7)';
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

    // Draw landmarks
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
  };

  // Initialize
  useEffect(() => {
    initPoseLandmarker();
    return () => {
      stopCamera();
      if (poseLandmarkerRef.current) {
        poseLandmarkerRef.current.close();
      }
    };
  }, [initPoseLandmarker, stopCamera]);

  // Start camera when model is ready and component is active
  useEffect(() => {
    if (!modelLoading && isActive && !cameraReady) {
      startCamera();
    }
    if (!isActive) {
      stopCamera();
    }
  }, [modelLoading, isActive, startCamera, stopCamera, cameraReady]);

  // Start detection loop when camera is ready
  useEffect(() => {
    if (cameraReady && !modelLoading) {
      animationFrameRef.current = requestAnimationFrame(detectPose);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [cameraReady, modelLoading, detectPose]);

  return (
    <div className="video-wrapper">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ display: cameraReady ? 'block' : 'none' }}
      />
      <canvas ref={canvasRef} />

      {/* Idle state: Start Exercise button overlay (shown before user clicks Start) */}
      {!isActive && !error && (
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
              onClick={onStartExercise}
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

      {/* Loading state: Shown AFTER user clicks Start Exercise while camera/model connects */}
      {isActive && (modelLoading || (!cameraReady && !error)) && (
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
            {modelLoading ? 'Loading AI model...' : 'Starting camera...'}
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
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
          zIndex: 5,
        }}>
          <div style={{ fontSize: '2.5rem' }}>📷</div>
          <div style={{ color: 'var(--accent-red)', fontWeight: 600 }}>{error}</div>
          <button className="btn btn-ghost btn-sm" onClick={retryInit}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
});

export default PoseDetector;
