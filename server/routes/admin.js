const express = require('express');
const router = express.Router();

const User = require('../models/User');
const Feedback = require('../models/Feedback');
const QuizScore = require('../models/QuizScore');
const SecurityTool = require('../models/SecurityTool');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// ── GET /api/admin/dashboard – aggregate stats ────────────────────────────────
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const [
      totalUsers,
      totalFeedback,
      pendingFeedback,
      totalQuizAttempts,
      totalTools,
      recentUsers,
      recentFeedback,
      recentScores,
    ] = await Promise.all([
      User.countDocuments(),
      Feedback.countDocuments(),
      Feedback.countDocuments({ status: 'pending' }),
      QuizScore.countDocuments(),
      SecurityTool.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      Feedback.find().sort({ createdAt: -1 }).limit(5).select('name email subject status createdAt'),
      QuizScore.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name')
        .select('guestName score totalQuestions percentage grade createdAt user'),
    ]);

    // Quiz grade distribution
    const gradeAgg = await QuizScore.aggregate([
      { $group: { _id: '$grade', count: { $sum: 1 } } },
    ]);

    // Feedback subject breakdown
    const subjectAgg = await Feedback.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 } } },
    ]);

    // Users registered per day (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        stats: { totalUsers, totalFeedback, pendingFeedback, totalQuizAttempts, totalTools },
        recent: { users: recentUsers, feedback: recentFeedback, scores: recentScores },
        charts: {
          gradeDistribution: gradeAgg,
          feedbackSubjects: subjectAgg,
          userGrowth,
        },
      },
    });
  })
);

// ── GET /api/admin/users – list all users ────────────────────────────────────
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [users, total] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-password'),
      User.countDocuments(),
    ]);
    res.json({
      success: true,
      data: { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
    });
  })
);

// ── PATCH /api/admin/users/:id/role ──────────────────────────────────────────
router.patch(
  '/users/:id/role',
  asyncHandler(async (req, res) => {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: { user } });
  })
);

// ── DELETE /api/admin/users/:id ───────────────────────────────────────────────
router.delete(
  '/users/:id',
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User deleted.' });
  })
);

module.exports = router;
