const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Session = require('../models/Session');
const Course = require('../models/Course');

// @route   POST api/sessions/start
// @desc    Start a new study session
router.post('/start', auth, async (req, res) => {
  const { courseId } = req.body;

  try {
    const courseExists = await Course.findById(courseId);
    if (!courseExists) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const newSession = new Session({
      user: req.user.id,
      courseId,
      startTime: new Date(),
      logs: []
    });

    const session = await newSession.save();
    res.json(session);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sessions/:id/log
// @desc    Log attention data point to active session
router.post('/:id/log', auth, async (req, res) => {
  const { focusScore, detectedEmotion, movementDelta } = req.body;

  try {
    let session = await Session.findOne({ _id: req.params.id, user: req.user.id });
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.endTime) {
      return res.status(400).json({ message: 'Session has already ended' });
    }

    // Append log
    session.logs.push({
      focusScore: Number(focusScore),
      detectedEmotion,
      movementDelta: Number(movementDelta || 0),
      timestamp: new Date()
    });

    // Update running average
    const totalFocus = session.logs.reduce((sum, log) => sum + log.focusScore, 0);
    session.averageFocusScore = Math.round(totalFocus / session.logs.length);

    await session.save();
    res.json({ averageFocusScore: session.averageFocusScore, logsCount: session.logs.length });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/sessions/:id/end
// @desc    End study session
router.post('/:id/end', auth, async (req, res) => {
  try {
    let session = await Session.findOne({ _id: req.params.id, user: req.user.id });
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.endTime) {
      return res.json(session); // already ended
    }

    session.endTime = new Date();
    session.durationSeconds = Math.round((session.endTime - session.startTime) / 1000);

    // Calculate final average focus
    if (session.logs.length > 0) {
      const totalFocus = session.logs.reduce((sum, log) => sum + log.focusScore, 0);
      session.averageFocusScore = Math.round(totalFocus / session.logs.length);
    } else {
      session.averageFocusScore = 0;
    }

    await session.save();
    res.json(session);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/sessions/history
// @desc    Get user's session history and aggregated dashboard analytics
router.get('/history', auth, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user.id })
      .populate('courseId', 'title')
      .sort({ startTime: -1 });

    // Aggregate statistics
    let totalSessions = sessions.length;
    let totalDurationSeconds = 0;
    let sumAverageFocus = 0;
    let sessionsWithLogs = 0;

    let emotionCounts = { Focused: 0, Bored: 0, Confused: 0, Sleepy: 0 };
    let totalLogPoints = 0;

    sessions.forEach(sess => {
      totalDurationSeconds += sess.durationSeconds || 0;
      if (sess.logs.length > 0) {
        sumAverageFocus += sess.averageFocusScore;
        sessionsWithLogs++;
      }
      sess.logs.forEach(log => {
        if (emotionCounts[log.detectedEmotion] !== undefined) {
          emotionCounts[log.detectedEmotion]++;
          totalLogPoints++;
        }
      });
    });

    const averageFocusAcrossSessions = sessionsWithLogs > 0 ? Math.round(sumAverageFocus / sessionsWithLogs) : 0;

    // Calculate percentages
    let emotionPercentages = { Focused: 0, Bored: 0, Confused: 0, Sleepy: 0 };
    if (totalLogPoints > 0) {
      Object.keys(emotionCounts).forEach(key => {
        emotionPercentages[key] = Math.round((emotionCounts[key] / totalLogPoints) * 100);
      });
    }

    // Format list for graphs
    const recentSessionsForGraph = sessions.slice(0, 7).reverse().map(sess => ({
      date: new Date(sess.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      focus: sess.averageFocusScore,
      durationMinutes: Math.round((sess.durationSeconds || 0) / 60),
      courseName: sess.courseId ? sess.courseId.title : 'Deleted Course'
    }));

    res.json({
      summary: {
        totalSessions,
        totalDurationSeconds,
        averageFocus: averageFocusAcrossSessions,
        emotionPercentages
      },
      recentSessionsForGraph,
      sessions // details of all sessions
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
