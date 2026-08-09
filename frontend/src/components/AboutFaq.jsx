import React, { useState } from 'react';

export default function AboutFaq({ onClose }) {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      q: 'Is my webcam video stream recorded or sent to a server?',
      a: 'Absolutely not. All computer-vision analysis is performed 100% locally in your client browser using temporary memory frames. No image data is saved, recorded, or transmitted over the network. Only numerical focus percentages and state classifications (e.g. Bored, Focused) are reported to save study logs.'
    },
    {
      q: 'How does the Attention Monitor track my focus levels?',
      a: 'The monitor utilizes three indicators: (1) Gaze vector tracking checks if your eyes are centered on the learning content, (2) Blink rate monitoring detects micro-sleeps or high eye fatigue, and (3) Frame difference comparisons evaluate if you are fidgeting excessively or absent from the screen.'
    },
    {
      q: 'What happens when my Focus Level drops below the threshold?',
      a: 'The system triggers adaptive content changes. It will automatically convert complex texts into simplified, visual bullet points to reduce cognitive load. If fatigue persists, it suggests minor interventions like a 30-second breathing timer or a quick trivia logic reset to restore alertness.'
    },
    {
      q: 'How does the daily attention progress goal calculate?',
      a: 'It sums up the active duration of all study sessions logged within the last 24 hours and compares it against your daily target hours (customizable in your settings panel).'
    },
    {
      q: 'Can I study if my webcam is blocked or disabled?',
      a: 'Yes! The platform supports toggling the tracker camera off. When the camera is off, scanning is paused, focus remains at a neutral 100%, and backend logging is suspended so you can study without focus drops.'
    }
  ];

  return (
    <div style={styles.container} className="glass-card">
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>About the Platform & FAQs</h2>
          <p style={styles.subtitle}>Understand the attention mapping algorithm and platform privacy controls.</p>
        </div>
        {onClose && (
          <button style={styles.closeX} onClick={onClose}>✕</button>
        )}
      </div>

      <div style={styles.body}>
        {/* Technical overview */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>🔬 How It Works</h3>
          <p style={styles.paragraph}>
            This smart learning environment leverages client-side computer-vision analytics to detect student attention 
            and emotional states in real-time. By utilizing local canvas overlays, it models face bounds, tracks gaze 
            deviation, and filters movement dynamics to calculate an active <strong>Focus Level Score</strong>.
          </p>
          <div style={styles.metricsGrid}>
            <div style={styles.metricCard}>
              <span style={styles.metricIcon}>👁️</span>
              <h4 style={styles.metricName}>Gaze Vector</h4>
              <p style={styles.metricDesc}>Tracks face positioning to verify if the student is looking directly at the active lessons.</p>
            </div>
            <div style={styles.metricCard}>
              <span style={styles.metricIcon}>⚡</span>
              <h4 style={styles.metricName}>Motion Delta</h4>
              <p style={styles.metricDesc}>Compares frame pixel differentials to flag excessive fidgeting or absolute user absence.</p>
            </div>
            <div style={styles.metricCard}>
              <span style={styles.metricIcon}>🧘</span>
              <h4 style={styles.metricName}>Fatigue Resets</h4>
              <p style={styles.metricDesc}>Detects high blink rates to offer breathing timers and keep you alert.</p>
            </div>
          </div>
        </div>

        {/* Accordion FAQ list */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>❓ Frequently Asked Questions</h3>
          <div style={styles.faqList}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx} 
                  style={{
                    ...styles.faqItem,
                    borderBottom: idx === faqs.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)'
                  }}
                >
                  <button 
                    style={styles.faqQuestionBtn} 
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span style={styles.faqQuestionText}>{faq.q}</span>
                    <span style={{
                      ...styles.faqArrow,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                    }}>▼</span>
                  </button>
                  {isOpen && (
                    <div style={styles.faqAnswer}>
                      <p style={styles.faqAnswerText}>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '2.5rem 2rem',
    maxWidth: '800px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1rem',
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #fff, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.25rem',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  closeX: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    paddingBottom: '0.5rem',
  },
  paragraph: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  metricCard: {
    padding: '1.25rem',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  metricIcon: {
    fontSize: '1.5rem',
  },
  metricName: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: '#fff',
  },
  metricDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  faqList: {
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    overflow: 'hidden',
  },
  faqItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  faqQuestionBtn: {
    width: '100%',
    padding: '1.25rem',
    background: 'none',
    border: 'none',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
    cursor: 'pointer',
    outline: 'none',
    transition: 'var(--transition-fast)',
    ':hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.02)',
    }
  },
  faqQuestionText: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#fff',
    paddingRight: '1rem',
  },
  faqArrow: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    transition: 'transform 0.2s ease',
  },
  faqAnswer: {
    padding: '0 1.25rem 1.25rem 1.25rem',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  faqAnswerText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
  }
};
