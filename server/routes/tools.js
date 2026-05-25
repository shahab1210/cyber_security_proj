const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const SecurityTool = require('../models/SecurityTool');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');

// ── GET /api/tools – list tools (public, filterable) ─────────────────────────
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === 'true') filter.featured = true;
    if (req.query.free === 'true') filter.isFree = true;

    const tools = await SecurityTool.find(filter).sort({ featured: -1, rating: -1 });
    res.json({ success: true, count: tools.length, data: { tools } });
  })
);

// ── GET /api/tools/categories – distinct categories ──────────────────────────
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await SecurityTool.distinct('category');
    res.json({ success: true, data: { categories } });
  })
);

// ── GET /api/tools/:id ────────────────────────────────────────────────────────
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const tool = await SecurityTool.findById(req.params.id);
    if (!tool) return res.status(404).json({ success: false, message: 'Tool not found.' });
    res.json({ success: true, data: { tool } });
  })
);

// ── POST /api/tools – create tool (admin) ────────────────────────────────────
router.post(
  '/',
  protect,
  adminOnly,
  validate([
    body('toolName').trim().notEmpty().withMessage('Tool name required'),
    body('category').isIn(['antivirus', 'vpn', 'password-manager', 'firewall', 'browser-protection', 'other']),
    body('description').trim().notEmpty().isLength({ max: 500 }),
    body('rating').optional().isFloat({ min: 0, max: 5 }),
  ]),
  asyncHandler(async (req, res) => {
    const tool = await SecurityTool.create(req.body);
    res.status(201).json({ success: true, data: { tool } });
  })
);

// ── PUT /api/tools/:id – update tool (admin) ─────────────────────────────────
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const tool = await SecurityTool.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!tool) return res.status(404).json({ success: false, message: 'Tool not found.' });
    res.json({ success: true, data: { tool } });
  })
);

// ── DELETE /api/tools/:id (admin) ────────────────────────────────────────────
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const tool = await SecurityTool.findByIdAndDelete(req.params.id);
    if (!tool) return res.status(404).json({ success: false, message: 'Tool not found.' });
    res.json({ success: true, message: 'Tool deleted.' });
  })
);

module.exports = router;
