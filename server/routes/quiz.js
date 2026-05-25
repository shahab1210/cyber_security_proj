const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');

const QuizScore = require('../models/QuizScore');
const User = require('../models/User');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');

// ── POST /api/quiz/submit – submit quiz result ────────────────────────────────
router.post(
  '/submit',
  optionalAuth,
  validate([
    body('score').isInt({ min: 0, max: 100 }).withMessage('Score must be 0-100'),
    body('totalQuestions').isInt({ min: 1 }).withMessage('Total questions required'),
    body('answers').optional().isArray(),
    body('timeTaken').optional().isInt({ min: 0 }),
    body('guestName').optional().trim().isLength({ max: 60 }),
  ]),
  asyncHandler(async (req, res) => {
    const { score, totalQuestions, answers, timeTaken, guestName } = req.body;

    const quizScore = await QuizScore.create({
      user: req.user?._id || null,
      guestName: req.user?.name || guestName || 'Guest',
      score,
      totalQuestions,
      answers: answers || [],
      timeTaken: timeTaken || null,
    });

    // Update user best score if logged in
    if (req.user) {
      const updateData = { $inc: { quizzesTaken: 1 } };
      if (score > req.user.bestScore) updateData.$set = { bestScore: score };
      await User.findByIdAndUpdate(req.user._id, updateData);
    }

    res.status(201).json({
      success: true,
      message: 'Score saved!',
      data: { quizScore },
    });
  })
);

// ── GET /api/quiz/leaderboard – top 20 scores ────────────────────────────────
router.get(
  '/leaderboard',
  asyncHandler(async (req, res) => {
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const scores = await QuizScore.find()
      .sort({ score: -1, timeTaken: 1, createdAt: -1 })
      .limit(limit)
      .populate('user', 'name')
      .select('guestName score totalQuestions percentage grade timeTaken createdAt user');

    const leaderboard = scores.map((s, i) => ({
      rank: i + 1,
      name: s.user?.name || s.guestName,
      score: s.score,
      total: s.totalQuestions,
      percentage: s.percentage,
      grade: s.grade,
      timeTaken: s.timeTaken,
      date: s.createdAt,
    }));

    res.json({ success: true, data: { leaderboard } });
  })
);

// ── GET /api/quiz/stats – aggregate stats (public) ───────────────────────────
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const [stats] = await QuizScore.aggregate([
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          avgScore: { $avg: '$score' },
          avgPercentage: { $avg: '$percentage' },
          highScore: { $max: '$score' },
          gradeBreakdown: { $push: '$grade' },
        },
      },
    ]);

    if (!stats) return res.json({ success: true, data: { totalAttempts: 0 } });

    const gradeBreakdown = stats.gradeBreakdown.reduce((acc, g) => {
      acc[g] = (acc[g] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        totalAttempts: stats.totalAttempts,
        avgScore: Math.round(stats.avgScore * 10) / 10,
        avgPercentage: Math.round(stats.avgPercentage),
        highScore: stats.highScore,
        gradeBreakdown,
      },
    });
  })
);

// ── GET /api/quiz/my-scores – authenticated user's scores ────────────────────
router.get(
  '/my-scores',
  protect,
  asyncHandler(async (req, res) => {
    const scores = await QuizScore.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: { scores } });
  })
);

// ── GET /api/quiz/all – admin view all ───────────────────────────────────────
router.get(
  '/all',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [scores, total] = await Promise.all([
      QuizScore.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', 'name email'),
      QuizScore.countDocuments(),
    ]);
    res.json({
      success: true,
      data: { scores, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    });
  })
);

module.exports = router;
