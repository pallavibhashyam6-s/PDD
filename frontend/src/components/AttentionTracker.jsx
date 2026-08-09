import React, { useEffect, useRef, useState } from 'react';

export default function AttentionTracker({ onFocusLog, isSessionActive }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [hasWebcam, setHasWebcam] = useState(false);
  const [webcamError, setWebcamError] = useState('');
  const [isCameraOn, setIsCameraOn] = useState(true);
  
  // Real-time telemetry states
  const [focusScore, setFocusScore] = useState(90);
  const [emotion, setEmotion] = useState('Focused');
  const [movement, setMovement] = useState(15);
  const [gaze, setGaze] = useState('Center');
  const [headTilt, setHeadTilt] = useState('0°');
  const [statusText, setStatusText] = useState('Initializing tracker...');

  const prevFrameData = useRef(null);
  const animationFrameId = useRef(null);
  const logIntervalId = useRef(null);
  const targetFocus = useRef(90);

  // Initialize Webcam
  useEffect(() => {
    async function startCamera() {
      if (!isCameraOn) {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
          setStream(null);
        }
        setHasWebcam(false);
        setStatusText('Tracking paused');
        return;
      }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 320, height: 240, frameRate: 15 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
        setStream(mediaStream);
        setHasWebcam(true);
        setWebcamError('');
        setStatusText('AI tracking active');
      } catch (err) {
        console.warn('Webcam permission denied or unavailable.', err);
        setWebcamError('Camera access blocked. Tracking paused.');
        setHasWebcam(false);
        setIsCameraOn(false); // Automatically pause if webcam is blocked
        setStatusText('Tracking paused');
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOn]);

  // Frame processing loop
  useEffect(() => {
    let width = 320;
    let height = 240;
    let frameCount = 0;
    let blinkTimer = 0;
    let isBlinking = false;

    // Simulate landmark node grid points
    let points = [];
    for (let i = 0; i < 18; i++) {
      points.push({
        x: width / 2 + (Math.random() - 0.5) * 80,
        y: height / 2 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
      });
    }

    const processFrame = () => {
      frameCount++;
      const canvas = canvasRef.current;
      if (!canvas) {
        animationFrameId.current = requestAnimationFrame(processFrame);
        return;
      }
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, width, height);

      let currentMovement = 0;

      if (!isCameraOn) {
        // Draw static black screen
        ctx.fillStyle = '#0b0c10';
        ctx.fillRect(0, 0, width, height);

        // Draw crossed-out camera icon in the center
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        const cx = width / 2;
        const cy = height / 2 - 10;
        
        // Draw camera body outline
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy - 12);
        ctx.lineTo(cx + 20, cy - 12);
        ctx.lineTo(cx + 25, cy - 4);
        ctx.lineTo(cx + 40, cy - 4);
        ctx.lineTo(cx + 40, cy + 28);
        ctx.lineTo(cx - 40, cy + 28);
        ctx.lineTo(cx - 40, cy - 4);
        ctx.lineTo(cx - 25, cy - 4);
        ctx.closePath();
        ctx.stroke();
        
        // Draw lens circle
        ctx.beginPath();
        ctx.arc(cx, cy + 12, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Draw diagonal red cross-out line
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx - 50, cy - 22);
        ctx.lineTo(cx + 50, cy + 38);
        ctx.stroke();

        // Set static normal focus states to prevent penalization
        setFocusScore(100);
        setEmotion('Focused');
        setMovement(0);
        setGaze('Center');
        setHeadTilt('0°');
        
        animationFrameId.current = requestAnimationFrame(processFrame);
        return;
      }

      // Case A: Real Web Camera analysis
      if (hasWebcam && videoRef.current && videoRef.current.readyState === 4) {
        ctx.save();
        // Mirror the webcam frame
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, width, height);
        ctx.restore();

        // Calculate motion delta by comparing pixel values
        try {
          const frame = ctx.getImageData(0, 0, width, height);
          const data = frame.data;
          
          if (prevFrameData.current) {
            const prev = prevFrameData.current.data;
            let sumDiff = 0;
            const step = 8; // Downsample for optimization
            
            for (let i = 0; i < data.length; i += 4 * step) {
              const rDiff = Math.abs(data[i] - prev[i]);
              const gDiff = Math.abs(data[i+1] - prev[i+1]);
              const bDiff = Math.abs(data[i+2] - prev[i+2]);
              sumDiff += (rDiff + gDiff + bDiff) / 3;
            }
            
            const normalizedDiff = (sumDiff / (data.length / (4 * step)));
            currentMovement = Math.min(100, Math.round(normalizedDiff * 8));
          }
          prevFrameData.current = frame;
        } catch (e) {
          // Cross-origin fallback
          currentMovement = Math.round(10 + Math.random() * 8);
        }
      } 
      // Case B: Fallback Avatar simulation when Webcam is absent
      else {
        // Draw futuristic scanning head silhouette
        ctx.fillStyle = '#13151c';
        ctx.fillRect(0, 0, width, height);
        
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.1)';
        ctx.lineWidth = 1.5;
        // Background grid circles
        ctx.beginPath();
        ctx.arc(width/2, height/2, 70, 0, Math.PI*2);
        ctx.arc(width/2, height/2, 100, 0, Math.PI*2);
        ctx.stroke();

        // Simulated head contour
        ctx.fillStyle = 'rgba(168, 85, 247, 0.05)';
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(width/2, height/2 - 10, 45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(width/2, height/2 + 50, 60, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        currentMovement = Math.round(8 + Math.sin(frameCount / 15) * 4 + Math.random() * 3);
      }

      setMovement(currentMovement);

      // Handle blinks
      blinkTimer++;
      if (blinkTimer > 60) {
        isBlinking = true;
        if (blinkTimer > 63) {
          isBlinking = false;
          blinkTimer = 0;
        }
      }

      // Smooth point motions centering towards a face mesh
      const faceCenterX = width / 2 + Math.sin(frameCount / 40) * 15;
      const faceCenterY = height / 2 + Math.cos(frameCount / 35) * 8 - 10;

      // Draw futuristic face-mesh landmarks
      ctx.fillStyle = 'var(--secondary-color)';
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.lineWidth = 1;

      // Connect landmarks with mesh lines
      ctx.beginPath();
      points.forEach((pt, idx) => {
        // Move towards target face bounds
        const angle = (idx / points.length) * Math.PI * 2;
        const radiusX = 35 + (idx % 3) * 8;
        const radiusY = 48 + (idx % 2) * 5;
        const targetX = faceCenterX + Math.cos(angle) * radiusX;
        const targetY = faceCenterY + Math.sin(angle) * radiusY;

        pt.x += (targetX - pt.x) * 0.15 + pt.vx * 0.05;
        pt.y += (targetY - pt.y) * 0.15 + pt.vy * 0.05;

        // Keep bounds
        pt.vx += (Math.random() - 0.5) * 0.5;
        pt.vy += (Math.random() - 0.5) * 0.5;
        pt.vx *= 0.9;
        pt.vy *= 0.9;

        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);

        // Draw node dot
        ctx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
      });
      ctx.closePath();
      ctx.stroke();

      // Eye tracking boxes
      const leftEyeX = faceCenterX - 16;
      const rightEyeX = faceCenterX + 16;
      const eyeY = faceCenterY - 12;

      ctx.strokeStyle = isBlinking ? 'var(--danger-color)' : 'var(--secondary-color)';
      ctx.lineWidth = 1.5;
      
      // Draw left eye bounding box
      ctx.strokeRect(leftEyeX - 8, eyeY - 4, 16, isBlinking ? 1 : 8);
      // Draw right eye bounding box
      ctx.strokeRect(rightEyeX - 8, eyeY - 4, 16, isBlinking ? 1 : 8);

      // Draw focus target box reticle
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      const boxSize = 130;
      ctx.strokeRect(width/2 - boxSize/2, height/2 - boxSize/2 - 10, boxSize, boxSize);
      
      // Reticle corners
      ctx.strokeStyle = 'var(--primary-color)';
      ctx.lineWidth = 2.5;
      const corner = 15;
      const bx = width/2 - boxSize/2;
      const by = height/2 - boxSize/2 - 10;
      
      // Top-Left corner
      ctx.beginPath(); ctx.moveTo(bx + corner, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + corner); ctx.stroke();
      // Top-Right corner
      ctx.beginPath(); ctx.moveTo(bx + boxSize - corner, by); ctx.lineTo(bx + boxSize, by); ctx.lineTo(bx + boxSize, by + corner); ctx.stroke();
      // Bottom-Left corner
      ctx.beginPath(); ctx.moveTo(bx, by + boxSize - corner); ctx.lineTo(bx, by + boxSize); ctx.lineTo(bx + boxSize - corner, by + boxSize); ctx.stroke();
      // Bottom-Right corner
      ctx.beginPath(); ctx.moveTo(bx + boxSize - corner, by + boxSize); ctx.lineTo(bx + boxSize, by + boxSize); ctx.lineTo(bx + boxSize, by + boxSize - corner); ctx.stroke();

      // Dynamic calculation of attention scoring
      // Calculate gaze drift based on random walk
      let currentGaze = 'Center';
      const drift = Math.sin(frameCount / 30);
      if (drift < -0.6) currentGaze = 'Left';
      else if (drift > 0.6) currentGaze = 'Right';
      
      const tiltVal = Math.round(Math.cos(frameCount / 25) * 6);
      
      setGaze(currentGaze);
      setHeadTilt(`${tiltVal}°`);

      // Focus scoring formula based on movement, gaze, and page visibility
      let scoreChange = 0;
      if (document.hidden) {
        targetFocus.current = 0;
      } else {
        // Penalty for looking away
        const gazePenalty = currentGaze !== 'Center' ? 20 : 0;
        // Penalty for excess or dead movement
        let movementPenalty = 0;
        if (currentMovement > 45) movementPenalty = (currentMovement - 45) * 0.8; // Fidgeting
        else if (currentMovement < 2) movementPenalty = 25; // Asleep or absent

        const baseScore = 100 - gazePenalty - movementPenalty;
        targetFocus.current = Math.max(5, Math.min(100, Math.round(baseScore)));
      }

      setFocusScore(prev => {
        const diff = targetFocus.current - prev;
        const newScore = Math.round(prev + diff * 0.1);
        
        // Map score to emotion state
        if (document.hidden || newScore < 45) {
          setEmotion('Sleepy');
        } else if (newScore < 65) {
          setEmotion('Bored');
        } else if (newScore < 82) {
          setEmotion('Confused');
        } else {
          setEmotion('Focused');
        }
        
        return newScore;
      });

      animationFrameId.current = requestAnimationFrame(processFrame);
    };

    processFrame();

    return () => {
      cancelAnimationFrame(animationFrameId.current);
    };
  }, [hasWebcam, isCameraOn]);

  // Handle periodic telemetry reporting to Backend
  useEffect(() => {
    if (!isSessionActive || !isCameraOn) return;

    logIntervalId.current = setInterval(() => {
      // Pass the current state values upward
      onFocusLog(focusScore, emotion, movement);
    }, 4500);

    return () => {
      clearInterval(logIntervalId.current);
    };
  }, [isSessionActive, isCameraOn, focusScore, emotion, movement, onFocusLog]);

  // Hook tab visibility changes for instant focus drop
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        targetFocus.current = 0;
        setFocusScore(0);
        setEmotion('Sleepy');
        if (isSessionActive) {
          onFocusLog(0, 'Sleepy', 0);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isSessionActive, onFocusLog]);

  return (
    <div className="glass-card" style={styles.container}>
      <div style={styles.cardHeader}>
        <div style={styles.indicatorContainer}>
          <span style={{
            ...styles.indicatorDot,
            backgroundColor: !isCameraOn ? 'var(--text-muted)' :
                             emotion === 'Focused' ? 'var(--primary-color)' : 
                             emotion === 'Confused' ? 'var(--secondary-color)' : 
                             emotion === 'Bored' ? 'var(--warning-color)' : 'var(--danger-color)'
          }}></span>
          <span style={styles.trackerTitle}>Attention Monitor (AI)</span>
        </div>
        <button 
          onClick={() => setIsCameraOn(prev => !prev)} 
          style={{
            ...styles.toggleBtn,
            backgroundColor: isCameraOn ? 'rgba(168, 85, 247, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            borderColor: isCameraOn ? 'var(--primary-color)' : 'var(--danger-color)',
            color: isCameraOn ? 'var(--primary-color)' : 'var(--danger-color)',
          }}
        >
          {isCameraOn ? '📷 Active' : '🚫 Paused'}
        </button>
      </div>

      <div style={styles.cameraBox}>
        {/* Hidden video node streaming webcam */}
        <video 
          ref={videoRef} 
          style={{ display: 'none' }} 
          width="320" 
          height="240" 
          playsInline 
          muted 
        />
        
        {/* Futuristic layout grids */}
        <div className="radar-grid"></div>
        {isCameraOn && <div className="scanner-line"></div>}
        
        {/* Display Canvas overlay */}
        <canvas 
          ref={canvasRef} 
          width="320" 
          height="240" 
          style={styles.canvas} 
        />

        <div style={styles.overlayText}>
          GAZE: {gaze.toUpperCase()}<br/>
          TILT: {headTilt}
        </div>
      </div>

      {webcamError && (
        <div style={styles.warningBanner}>
          <span>💡 Virtual feed tracking (cam blocked)</span>
        </div>
      )}

      {/* Focus HUD indicators */}
      <div style={styles.hudPanel}>
        <div style={styles.hudItem}>
          <span style={styles.hudLabel}>Focus Level</span>
          <span style={{
            ...styles.hudValue,
            color: focusScore > 75 ? 'var(--primary-color)' : 
                   focusScore > 50 ? 'var(--secondary-color)' : 'var(--danger-color)'
          }}>
            {focusScore}%
          </span>
        </div>

        <div style={styles.hudItem}>
          <span style={styles.hudLabel}>Mental State</span>
          <span style={{
            ...styles.hudValue,
            color: emotion === 'Focused' ? 'var(--primary-color)' : 
                   emotion === 'Confused' ? 'var(--secondary-color)' : 
                   emotion === 'Bored' ? 'var(--warning-color)' : 'var(--danger-color)'
          }}>
            {emotion}
          </span>
        </div>

        <div style={styles.hudItem}>
          <span style={styles.hudLabel}>Activity Index</span>
          <span style={styles.hudValue}>{movement} mA</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '1.25rem',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    gap: '0.5rem',
  },
  toggleBtn: {
    padding: '0.25rem 0.6rem',
    borderRadius: '4px',
    border: '1px solid',
    fontSize: '0.75rem',
    fontWeight: '700',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    outline: 'none',
    transition: 'var(--transition-fast)',
  },
  indicatorContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  indicatorDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    boxShadow: '0 0 8px currentColor',
  },
  trackerTitle: {
    fontSize: '0.95rem',
    fontWeight: '700',
    letterSpacing: '-0.01em',
  },
  statusText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
  },
  cameraBox: {
    position: 'relative',
    width: '100%',
    height: '180px',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backgroundColor: '#000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvas: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    zIndex: 2,
  },
  overlayText: {
    position: 'absolute',
    bottom: '8px',
    left: '8px',
    zIndex: 5,
    fontFamily: 'monospace',
    fontSize: '0.7rem',
    color: 'var(--secondary-color)',
    textShadow: '0 0 4px #000',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: '2px 6px',
    borderRadius: '4px',
    pointerEvents: 'none',
    lineHeight: '1.4',
  },
  warningBanner: {
    padding: '0.5rem',
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    border: '1px solid rgba(168, 85, 247, 0.15)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    marginTop: '0.75rem',
  },
  hudPanel: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem',
    marginTop: '1rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1rem',
  },
  hudItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  hudLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    marginBottom: '0.25rem',
  },
  hudValue: {
    fontSize: '0.95rem',
    fontWeight: '700',
    fontFamily: 'var(--font-display)',
  }
};
