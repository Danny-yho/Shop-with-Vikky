const express = require('express');
const rateLimit = require('express-rate-limit');
const { login, changePasswordFromLogin, logout, me } = require('../controllers/auth-controller');
const { authenticate } = require('../middleware/auth');
const { issueToken } = require('../middleware/csrf');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');
const asyncHandler = require('../middleware/async-handler');

const router = express.Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const passwordChangeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
router.get('/csrf', issueToken);
router.post('/login', loginLimiter, validate(schemas.login), asyncHandler(login));
router.put('/change-password', passwordChangeLimiter, validate(schemas.loginPasswordChange), asyncHandler(changePasswordFromLogin));
router.post('/logout', authenticate, asyncHandler(logout));
router.get('/me', authenticate, asyncHandler(me));

module.exports = router;
