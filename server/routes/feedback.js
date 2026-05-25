const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const Feedback = require('../models/Feedback');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');

// ── POST /api/feedback  – submit feedback (public) ───────────────────────────
router.post(
  '/',
  validate([
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('subject').optional().isIn(['feedback', 'threat', 'question', 'other']),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ min: 10, max: 2000 }),
  ]),
  asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body;
    const feedback = await Feedback.create({
      name,
      email,
      subject: subject || 'feedback',
      message,
      ipAddress: req.ip,
    });
    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully. Thank you!',
      data: { id: feedback._id },
    });
  })
);

// ── GET /api/feedback – list all (admin only) ────────────────────────────────
router.get(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 10);
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.subject) filter.subject = req.query.subject;

    const [feedbacks, total] = await Promise.all([
      Feedback.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Feedback.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        feedbacks,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  })
);

// ── GET /api/feedback/:id – single feedback (admin) ──────────────────────────
router.get(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found.' });
    res.json({ success: true, data: { feedback } });
  })
);

// ── PATCH /api/feedback/:id/status – update status (admin) ───────────────────
router.patch(
  '/:id/status',
  protect,
  adminOnly,
  validate([body('status').isIn(['pending', 'reviewed', 'resolved'])]),
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminNotes: req.body.adminNotes },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: { feedback } });
  })
);

// ── DELETE /api/feedback/:id (admin) ─────────────────────────────────────────
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, message: 'Feedback deleted.' });
  })
);

module.exports = router;
