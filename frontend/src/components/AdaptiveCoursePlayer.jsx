import React, { useState, useEffect } from 'react';

export default function AdaptiveCoursePlayer({ 
  course, 
  focusScore, 
  emotion, 
  onSessionLog, 
  onSessionEnd,
  activeSessionId
}) {
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizSuccess, setQuizSuccess] = useState(false);
  const [hintRequested, setHintRequested] = useState(false);
  const [showIntervention, setShowIntervention] = useState(false);
  const [interventionType, setInterventionType] = useState('breathe'); // breathe, trivia, hint
  const [breatheSeconds, setBreatheSeconds] = useState(15);
  const [triviaAnswer, setTriviaAnswer] = useState('');
  const [triviaSuccess, setTriviaSuccess] = useState(null);
  const [triviaQuestion, setTriviaQuestion] = useState({ q: '', a: 0 });

  const activeSection = course.sections[activeSectionIdx];
  const isLastSection = activeSectionIdx === course.sections.length - 1;

  // Track if focus is low to trigger cognitive block break intervention
  useEffect(() => {
    if (focusScore < 45 && !showIntervention && activeSessionId) {
      // Trigger Intervention
      setShowIntervention(true);
      setHintRequested(false);
      // Select random intervention
      const types = ['breathe', 'trivia', 'hint'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      setInterventionType(chosenType);

      if (chosenType === 'breathe') {
        setBreatheSeconds(15);
      } else if (chosenType === 'trivia') {
        generateTrivia();
      }
    }
  }, [focusScore, activeSessionId]);

  // Breathing timer countdown
  useEffect(() => {
    if (showIntervention && interventionType === 'breathe' && breatheSeconds > 0) {
      const timer = setTimeout(() => {
        setBreatheSeconds(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showIntervention, interventionType, breatheSeconds]);

  const generateTrivia = () => {
    const num1 = Math.floor(Math.random() * 8) + 2;
    const num2 = Math.floor(Math.random() * 7) + 2;
    setTriviaQuestion({
      q: `Solve to unlock: What is ${num1} x ${num2}?`,
      a: num1 * num2
    });
    setTriviaAnswer('');
    setTriviaSuccess(null);
  };

  const handleTriviaSubmit = (e) => {
    e.preventDefault();
    if (parseInt(triviaAnswer) === triviaQuestion.a) {
      setTriviaSuccess(true);
      setTimeout(() => {
        setShowIntervention(false);
      }, 1200);
    } else {
      setTriviaSuccess(false);
    }
  };

  const handleQuizSubmit = (e) => {
    e.preventDefault();
    if (selectedOption === null) return;

    setQuizSubmitted(true);
    if (selectedOption === activeSection.interactiveQuiz.answerIndex) {
      setQuizSuccess(true);
    } else {
      setQuizSuccess(false);
    }
  };

  const handleNextSection = () => {
    if (isLastSection) {
      onSessionEnd();
    } else {
      setActiveSectionIdx(prev => prev + 1);
      setSelectedOption(null);
      setQuizSubmitted(false);
      setQuizSuccess(false);
      setHintRequested(false);
    }
  };

  // Content adaptation status
  const isContentSimplified = focusScore < 80;

  return (
    <div style={styles.container}>
      {/* Session Header */}
      <div className="glass-card" style={styles.header}>
        <div>
          <h2 style={styles.courseTitle}>{course.title}</h2>
          <p style={styles.courseDesc}>{course.description}</p>
        </div>
        <button className="btn btn-secondary" onClick={onSessionEnd} style={styles.exitBtn}>
          Exit Class
        </button>
      </div>

      <div style={styles.layoutGrid}>
        {/* Core Lesson Screen */}
        <div className="glass-card" style={styles.lessonCard}>
          <div style={styles.progressBar}>
            <div style={{
              ...styles.progressFill,
              width: `${((activeSectionIdx + (quizSuccess ? 1 : 0.5)) / course.sections.length) * 100}%`
            }}></div>
          </div>

          <div style={styles.lessonMeta}>
            <span style={styles.sectionIndex}>Section {activeSectionIdx + 1} of {course.sections.length}</span>
            <span style={styles.sectionTitle}>{activeSection.title}</span>
          </div>

          {/* Adaptive Content Card */}
          <div style={styles.contentBox}>
            {isContentSimplified ? (
              <div style={styles.adaptiveWrapper}>
                <div style={styles.adaptationAlert}>
                  <span style={styles.adaptationPulse}></span>
                  <span style={styles.adaptationAlertText}>
                    💡 Attention assist active: Simplified key concepts for faster absorption.
                  </span>
                </div>
                
                <div style={styles.simplifiedText} dangerouslySetInnerHTML={{
                  __html: activeSection.content.simplified
                    .replace(/(neural network|attention|emotions|words|RNNs|weights)/gi, '<strong>$1</strong>')
                }}>
                </div>

                {activeSection.content.visualUrl && (
                  <div style={styles.imageWrapper}>
                    <img 
                      src={activeSection.content.visualUrl} 
                      alt="Adaptive Helper Visual" 
                      style={styles.visualImage} 
                    />
                    <div style={styles.imageOverlay}>Visual Aid Layer</div>
                  </div>
                )}
              </div>
            ) : (
              <div style={styles.standardWrapper}>
                <p style={styles.standardText}>{activeSection.content.standard}</p>
              </div>
            )}
          </div>

          {/* Interactive Quiz Area */}
          <div style={styles.quizSection}>
            <h3 style={styles.quizHeader}>Interactive Verification</h3>
            <p style={styles.quizQuestion}>{activeSection.interactiveQuiz.question}</p>

            <form onSubmit={handleQuizSubmit} style={styles.optionsList}>
              {activeSection.interactiveQuiz.options.map((opt, idx) => (
                <label 
                  key={idx} 
                  style={{
                    ...styles.optionLabel,
                    borderColor: selectedOption === idx ? 'var(--primary-color)' : 'rgba(255, 255, 255, 0.05)',
                    backgroundColor: selectedOption === idx ? 'rgba(168, 85, 247, 0.06)' : 'transparent',
                    cursor: quizSubmitted ? 'not-allowed' : 'pointer'
                  }}
                >
                  <input 
                    type="radio" 
                    name="quiz-option" 
                    checked={selectedOption === idx}
                    onChange={() => !quizSubmitted && setSelectedOption(idx)}
                    style={styles.radioInput}
                    disabled={quizSubmitted}
                  />
                  <span style={styles.optionText}>{opt}</span>
                </label>
              ))}

              {/* Quiz Feedback */}
              {quizSubmitted && (
                <div style={{
                  ...styles.feedbackAlert,
                  backgroundColor: quizSuccess ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  borderColor: quizSuccess ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                  color: quizSuccess ? 'var(--success-color)' : 'var(--danger-color)',
                }}>
                  {quizSuccess ? (
                    <span>🎉 Correct Answer! Good job. Ready for the next segment.</span>
                  ) : (
                    <div>
                      <span>❌ Incorrect. Review the hint below to reconsider your response:</span>
                      <p style={styles.quizHintText}>{activeSection.interactiveQuiz.hint}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div style={styles.quizActions}>
                {!quizSubmitted ? (
                  <>
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={selectedOption === null}
                      style={{ flex: 1 }}
                    >
                      Submit Response
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setHintRequested(prev => !prev)}
                    >
                      {hintRequested ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                  </>
                ) : (
                  <button 
                    type="button" 
                    className="btn btn-accent"
                    onClick={handleNextSection}
                    style={{ width: '100%' }}
                  >
                    {isLastSection ? 'Complete & Analyze Session' : 'Proceed to Next Section'}
                  </button>
                )}
              </div>

              {hintRequested && !quizSubmitted && (
                <div style={styles.hintBox}>
                  <span>💡 <strong>Study Hint:</strong> {activeSection.interactiveQuiz.hint}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Focus Lapse Cognitive Intervention Popup */}
      {showIntervention && (
        <div style={styles.overlay}>
          <div className="glass-card" style={styles.interventionCard}>
            <div style={styles.warningHeader}>
              <span style={styles.warningIcon}>⚠️</span>
              <h2 style={styles.warningTitle}>Focus Lapse Detected</h2>
              <p style={styles.warningSub}>We noticed your attention score dropped below 45%. Let's reset your cognitive load!</p>
            </div>

            {/* Breathing Exercise */}
            {interventionType === 'breathe' && (
              <div style={styles.interventionBody}>
                <h3 style={styles.interventionTitle}>15-Second Breathing Break</h3>
                <p style={styles.interventionText}>Follow the rhythm of the expanding circle to reset focus.</p>
                <div style={styles.circleContainer}>
                  <div style={{
                    ...styles.breathingCircle,
                    animation: 'breathe-expand 4s ease-in-out infinite'
                  }}>
                    <span style={styles.breatheText}>
                      {breatheSeconds > 0 ? `${breatheSeconds}s` : 'Ready'}
                    </span>
                  </div>
                </div>
                {breatheSeconds === 0 && (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => setShowIntervention(false)}
                    style={{ width: '100%' }}
                  >
                    Resume Study Session
                  </button>
                )}
              </div>
            )}

            {/* Focus Trivia */}
            {interventionType === 'trivia' && (
              <div style={styles.interventionBody}>
                <h3 style={styles.interventionTitle}>Quick Mind Reset Trivia</h3>
                <p style={styles.interventionText}>Answer this simple question to verify attention and unlock your lesson.</p>
                <form onSubmit={handleTriviaSubmit} style={styles.triviaForm}>
                  <label style={styles.triviaQ}>{triviaQuestion.q}</label>
                  <input 
                    type="number" 
                    placeholder="Enter answer" 
                    value={triviaAnswer}
                    onChange={(e) => setTriviaAnswer(e.target.value)}
                    style={styles.triviaInput}
                    required
                  />
                  {triviaSuccess === false && (
                    <span style={styles.triviaError}>❌ That is incorrect. Try again!</span>
                  )}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Verify & Resume
                  </button>
                </form>
              </div>
            )}

            {/* Smart Hint Popup */}
            {interventionType === 'hint' && (
              <div style={styles.interventionBody}>
                <h3 style={styles.interventionTitle}>Adaptive Study Hint</h3>
                <p style={styles.interventionText}>Here is a key structural point to help clear up any confusion on the current topic.</p>
                <div style={styles.hintQuote}>
                  <p>"{activeSection.interactiveQuiz.hint}"</p>
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={() => setShowIntervention(false)}
                  style={{ width: '100%', marginTop: '1.5rem' }}
                >
                  Got it, Resume Lesson
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  header: {
    padding: '1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
  },
  courseTitle: {
    fontSize: '1.4rem',
    fontWeight: '800',
    marginBottom: '0.25rem',
    background: 'linear-gradient(90deg, #fff, var(--text-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  courseDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  exitBtn: {
    fontSize: '0.85rem',
    padding: '0.5rem 1rem',
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
  },
  lessonCard: {
    padding: '2rem',
    position: 'relative',
    overflow: 'hidden',
  },
  progressBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))',
    transition: 'width 0.4s ease',
  },
  lessonMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    marginBottom: '1.5rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1rem',
  },
  sectionIndex: {
    fontSize: '0.75rem',
    color: 'var(--primary-color)',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '800',
  },
  contentBox: {
    marginBottom: '2rem',
  },
  adaptiveWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  adaptationAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.15)',
    borderRadius: 'var(--radius-sm)',
  },
  adaptationPulse: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--secondary-color)',
    boxShadow: '0 0 6px var(--secondary-color)',
    animation: 'pulse-glow 2s infinite',
  },
  adaptationAlertText: {
    fontSize: '0.8rem',
    color: 'var(--secondary-color)',
    fontWeight: '600',
  },
  simplifiedText: {
    fontSize: '1.05rem',
    lineHeight: '1.7',
    color: 'var(--text-primary)',
    backgroundColor: 'rgba(255,255,255,0.01)',
    padding: '1.25rem',
    borderRadius: 'var(--radius-sm)',
    borderLeft: '3px solid var(--secondary-color)',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    maxHeight: '260px',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  visualImage: {
    width: '100%',
    height: '100%',
    maxHeight: '260px',
    objectFit: 'cover',
    opacity: 0.85,
  },
  imageOverlay: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    color: 'var(--secondary-color)',
    fontWeight: '600',
  },
  standardWrapper: {
    padding: '0.25rem',
  },
  standardText: {
    fontSize: '1.05rem',
    lineHeight: '1.8',
    color: 'var(--text-primary)',
  },
  quizSection: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1.5rem',
  },
  quizHeader: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '0.5rem',
  },
  quizQuestion: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    marginBottom: '1.25rem',
  },
  optionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  optionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.9rem 1.25rem',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: 'var(--radius-sm)',
    transition: 'var(--transition-fast)',
  },
  radioInput: {
    accentColor: 'var(--primary-color)',
    transform: 'scale(1.1)',
  },
  optionText: {
    fontSize: '0.95rem',
    color: '#fff',
  },
  feedbackAlert: {
    padding: '1rem',
    border: '1px solid',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    marginTop: '0.75rem',
    lineHeight: '1.5',
  },
  quizHintText: {
    fontSize: '0.8rem',
    fontStyle: 'italic',
    marginTop: '0.5rem',
  },
  quizActions: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1.25rem',
  },
  hintBox: {
    padding: '1rem',
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
    border: '1px solid rgba(168, 85, 247, 0.1)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    marginTop: '0.5rem',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 12, 16, 0.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1.5rem',
  },
  interventionCard: {
    width: '100%',
    maxWidth: '440px',
    padding: '2.5rem 2rem',
    textAlign: 'center',
  },
  warningHeader: {
    marginBottom: '2rem',
  },
  warningIcon: {
    fontSize: '2.5rem',
    display: 'block',
    marginBottom: '0.5rem',
  },
  warningTitle: {
    fontSize: '1.6rem',
    fontWeight: '800',
    color: 'var(--warning-color)',
    marginBottom: '0.5rem',
  },
  warningSub: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
  },
  interventionBody: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  interventionTitle: {
    fontSize: '1.15rem',
    fontWeight: '700',
    marginBottom: '0.5rem',
  },
  interventionText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginBottom: '1.5rem',
  },
  circleContainer: {
    height: '140px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '2rem',
  },
  breathingCircle: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    border: '3px solid var(--secondary-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 15px var(--secondary-glow)',
  },
  breatheText: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'var(--secondary-color)',
  },
  triviaForm: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  triviaQ: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#fff',
  },
  triviaInput: {
    padding: '0.8rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: 'var(--radius-sm)',
    color: '#fff',
    fontSize: '1rem',
    textAlign: 'center',
    outline: 'none',
  },
  triviaError: {
    color: 'var(--danger-color)',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  hintQuote: {
    padding: '1.25rem',
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
    borderLeft: '4px solid var(--primary-color)',
    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
    fontStyle: 'italic',
    fontSize: '0.95rem',
    lineHeight: '1.5',
    color: 'var(--text-primary)',
    textAlign: 'left',
  }
};

// Add standard keyframe rules to header style injection if needed
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes breathe-expand {
      0%, 100% {
        transform: scale(0.95);
        background-color: rgba(6, 182, 212, 0.05);
      }
      50% {
        transform: scale(1.3);
        background-color: rgba(6, 182, 212, 0.2);
        box-shadow: 0 0 25px var(--secondary-color);
      }
    }
  `;
  document.head.appendChild(style);
}
