const mongoose = require('mongoose');

const quizScoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null = guest user
    },
    guestName: {
      type: String,
      trim: true,
      default: 'Guest',
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    totalQuestions: {
      type: Number,
      required: true,
      default: 10,
    },
    percentage: {
      type: Number,
    },
    grade: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    },
    timeTaken: {
      type: Number, // seconds
      default: null,
    },
    answers: [
      {
        questionIndex: Number,
        selectedOption: Number,
        correct: Boolean,
      },
    ],
  },
  { timestamps: true }
);

// Auto-calculate percentage & grade before save
quizScoreSchema.pre('save', function (next) {
  this.percentage = Math.round((this.score / this.totalQuestions) * 100);
  if (this.percentage >= 90) this.grade = 'Expert';
  else if (this.percentage >= 70) this.grade = 'Advanced';
  else if (this.percentage >= 50) this.grade = 'Intermediate';
  else this.grade = 'Beginner';
  next();
});

// Indexes for leaderboard queries
quizScoreSchema.index({ score: -1, createdAt: -1 });
quizScoreSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('QuizScore', quizScoreSchema);
