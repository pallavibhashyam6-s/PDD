import React, { useEffect, useRef } from 'react';

export default function LandingPage({ onEnterSpace }) {
  const canvasRef = useRef(null);

  // Background particle mesh animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = 500);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = 500;
      }
    };
    window.addEventListener('resize', handleResize);

    const particles = [];
    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        r: Math.random() * 2 + 1,
      });
    }

    let animationId;
    const animate = () => {
      ctx.fillStyle = '#0b0c10';
      ctx.fillRect(0, 0, width, height);

      // Draw subtle grid overlay
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.02)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.1)';
      ctx.lineWidth = 0.5;

      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce bounds
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        // Connect particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div style={styles.container}>
      {/* Header bar */}
      <header style={styles.header}>
        <div style={styles.logoBox}>
          <span style={styles.logoIcon}>🧠</span>
          <span style={styles.logoText}>Smart Learning</span>
        </div>
        <button className="btn btn-primary" onClick={onEnterSpace} style={styles.headerBtn}>
          Enter Platform
        </button>
      </header>

      {/* Hero Banner Section */}
      <section style={styles.heroSection}>
        <canvas ref={canvasRef} style={styles.canvas} />
        <div style={styles.heroOverlay}></div>
        
        <div style={styles.heroContent}>
          <div style={styles.badge}>Next-Gen Adaptive EdTech</div>
          <h1 style={styles.heroTitle}>
            Smart Study Spaces Driven by <span style={styles.titleGradient}>Biometric AI</span>
          </h1>
          <p style={styles.heroLead}>
            A smart learning environment that maps attention levels, recognizes emotional blocks, 
            and adapts content delivery in real-time to maximize retention.
          </p>
          <div style={styles.heroActions}>
            <button className="btn btn-primary" onClick={onEnterSpace} style={styles.heroBtnMain}>
              Get Started Now
            </button>
            <a href="#features" className="btn btn-secondary" style={styles.heroBtnSec}>
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Key features showcase */}
      <section id="features" style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Engineered for Deep Work</h2>
          <p style={styles.sectionSubtitle}>
            Designed to bridge the gap in digital education by tracking student focus and adjusting pedagogical structures.
          </p>
        </div>

        <div style={styles.featuresGrid}>
          <div className="glass-card" style={styles.featureCard}>
            <div style={styles.featureIcon}>📷</div>
            <h3 style={styles.featureName}>Biometric Attention Tracking</h3>
            <p style={styles.featureText}>
              Uses client-side computer-vision frame deltas to evaluate micro-movements, gaze vector drift, and blinks.
            </p>
          </div>

          <div className="glass-card" style={styles.featureCard}>
            <div style={styles.featureIcon}>🎭</div>
            <h3 style={styles.featureName}>Real-Time Emotion Recognition</h3>
            <p style={styles.featureText}>
              Identifies fatigue, boredom, confusion, and focus to understand when cognitive blockages occur.
            </p>
          </div>

          <div className="glass-card" style={styles.featureCard}>
            <div style={styles.featureIcon}>⚙️</div>
            <h3 style={styles.featureName}>Dynamic Content Adaptation</h3>
            <p style={styles.featureText}>
              Automatically switches layouts between standard text and simplified bullet points depending on your focus score.
            </p>
          </div>

          <div className="glass-card" style={styles.featureCard}>
            <div style={styles.featureIcon}>🧘</div>
            <h3 style={styles.featureName}>Cognitive Interventions</h3>
            <p style={styles.featureText}>
              Triggers breathing timers, smart learning hints, and quick focus trivia resets to clear mental fatigue.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison table against standard platforms */}
      <section style={styles.sectionDark}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Redefining Online Classrooms</h2>
          <p style={styles.sectionSubtitle}>
            How our Smart Learning system compares to standard e-learning models.
          </p>
        </div>

        <div className="glass-card" style={styles.tableCard}>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Features & Capabilities</th>
                  <th style={styles.th}>Coursera / Udemy</th>
                  <th style={styles.th}>Khan Academy</th>
                  <th style={{ ...styles.th, color: 'var(--primary-color)', fontWeight: '800' }}>Our AI System</th>
                </tr>
              </thead>
              <tbody>
                <tr style={styles.tbodyRow}>
                  <td style={styles.td}>Webcam Focus & Gaze Tracking</td>
                  <td style={styles.td}>❌ None</td>
                  <td style={styles.td}>❌ None</td>
                  <td style={{ ...styles.td, color: 'var(--secondary-color)', fontWeight: '700' }}>✔ Live Client-Side HUD</td>
                </tr>
                <tr style={styles.tbodyRow}>
                  <td style={styles.td}>Real-time Emotion Sensing</td>
                  <td style={styles.td}>❌ None</td>
                  <td style={styles.td}>❌ None</td>
                  <td style={{ ...styles.td, color: 'var(--secondary-color)', fontWeight: '700' }}>✔ Bored/Sleepy Detection</td>
                </tr>
                <tr style={styles.tbodyRow}>
                  <td style={styles.td}>Adaptive Content Layouts</td>
                  <td style={styles.td}>❌ Static Video Player</td>
                  <td style={styles.td}>❌ Limited Quizzes</td>
                  <td style={{ ...styles.td, color: 'var(--secondary-color)', fontWeight: '700' }}>✔ Standard vs. Simplified</td>
                </tr>
                <tr style={styles.tbodyRow}>
                  <td style={styles.td}>Cognitive Break Interventions</td>
                  <td style={styles.td}>❌ Continuous Playback</td>
                  <td style={styles.td}>❌ None</td>
                  <td style={{ ...styles.td, color: 'var(--secondary-color)', fontWeight: '700' }}>✔ Breathing & Trivia Resets</td>
                </tr>
                <tr style={styles.tbodyRow}>
                  <td style={styles.td}>Biometric Analytics Dashboard</td>
                  <td style={styles.td}>❌ Basic Progress Checks</td>
                  <td style={styles.td}>❌ Quiz Scores only</td>
                  <td style={{ ...styles.td, color: 'var(--secondary-color)', fontWeight: '700' }}>✔ Focus Timeline & State Donut</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer banner */}
      <footer style={styles.footer}>
        <p style={styles.footerLogo}>🧠 Smart Learning Environment</p>
        <p style={styles.footerText}>
          Designed for cognitive efficiency. Webcam analysis operates entirely on device. No camera recordings are transmitted or stored.
        </p>
      </footer>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    padding: '1.25rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    zIndex: 100,
    backgroundColor: 'var(--bg-primary)',
  },
  logoBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  logoIcon: {
    fontSize: '1.6rem',
  },
  logoText: {
    fontSize: '1.2rem',
    fontWeight: '800',
    fontFamily: 'var(--font-display)',
    background: 'linear-gradient(135deg, #fff, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  headerBtn: {
    fontSize: '0.85rem',
    padding: '0.5rem 1rem',
  },
  heroSection: {
    position: 'relative',
    height: '500px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to bottom, transparent 30%, var(--bg-primary) 100%)',
    zIndex: 2,
    pointerEvents: 'none',
  },
  heroContent: {
    position: 'relative',
    zIndex: 10,
    maxWidth: '800px',
    textAlign: 'center',
    padding: '0 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.25rem',
  },
  badge: {
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'var(--secondary-color)',
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    padding: '0.35rem 0.85rem',
    borderRadius: '9999px',
  },
  heroTitle: {
    fontSize: '3.2rem',
    fontWeight: '800',
    lineHeight: '1.1',
    letterSpacing: '-0.02em',
    color: '#fff',
  },
  titleGradient: {
    background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroLead: {
    fontSize: '1.15rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
    maxWidth: '650px',
  },
  heroActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  heroBtnMain: {
    fontSize: '1rem',
    padding: '0.8rem 1.6rem',
  },
  heroBtnSec: {
    fontSize: '1rem',
    padding: '0.8rem 1.6rem',
  },
  section: {
    padding: '5rem 2rem',
    maxWidth: '1100px',
    margin: '0 auto',
    width: '100%',
  },
  sectionDark: {
    padding: '5rem 2rem',
    backgroundColor: 'var(--bg-secondary)',
    borderTop: '1px solid rgba(255, 255, 255, 0.03)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    width: '100%',
  },
  sectionHeader: {
    textAlign: 'center',
    maxWidth: '700px',
    margin: '0 auto 3.5rem auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  sectionTitle: {
    fontSize: '2.2rem',
    fontWeight: '800',
    color: '#fff',
  },
  sectionSubtitle: {
    color: 'var(--text-secondary)',
    fontSize: '1rem',
    lineHeight: '1.5',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
  },
  featureCard: {
    padding: '2rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    minHeight: '220px',
  },
  featureIcon: {
    fontSize: '2rem',
  },
  featureName: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#fff',
  },
  featureText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
  },
  tableCard: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '1.5rem',
    overflow: 'hidden',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  theadRow: {
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  th: {
    padding: '1rem',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tbodyRow: {
    borderBottom: '1px solid rgba(255,255,255,0.02)',
  },
  td: {
    padding: '1.1rem 1rem',
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
  footer: {
    marginTop: 'auto',
    padding: '3rem 2rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
  },
  footerLogo: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff',
  },
  footerText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    maxWidth: '550px',
    lineHeight: '1.5',
  }
};
