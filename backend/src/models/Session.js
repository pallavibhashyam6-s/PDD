const mongoose = require('mongoose');

const SessionLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  focusScore: {
    type: Number,
    required: true,
  },
  detectedEmotion: {
    type: String,
    enum: ['Focused', 'Bored', 'Confused', 'Sleepy'],
    required: true,
  },
  movementDelta: {
    type: Number,
    default: 0,
  },
});

const SessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
  },
  durationSeconds: {
    type: Number,
    default: 0,
  },
  averageFocusScore: {
    type: Number,
    default: 0,
  },
  logs: [SessionLogSchema],
});

module.exports = mongoose.model('Session', SessionSchema);
