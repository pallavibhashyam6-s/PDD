const mongoose = require('mongoose');

const SectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: {
    standard: { type: String, required: true },
    simplified: { type: String, required: true }, // Simplified layout when user loses focus
    visualUrl: { type: String, default: '' },      // Optional helper diagram image path
  },
  interactiveQuiz: {
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    answerIndex: { type: Number, required: true }, // 0-indexed answer
    hint: { type: String, required: true },        // Smart hint triggered when attention drops
  },
});

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner',
  },
  sections: [SectionSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Course', CourseSchema);
