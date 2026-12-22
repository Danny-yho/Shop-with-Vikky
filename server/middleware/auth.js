const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../utils/config');

function clearAuthCookie(res) {
  res.clearCookie('shop_auth', {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: '/'
  });
}

async function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.shop_auth;
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    clearAuthCookie(res);
    return res.status(401).json({ error: 'Session is invalid or expired' });
  }

  try {
    const user = await db.one(
      'SELECT auth_version AS "authVersion" FROM users WHERE id = $1',
      [payload.id]
    );
    const tokenVersion = Number(payload.authVersion || 0);
    if (!user || !Number.isInteger(tokenVersion) || tokenVersion !== Number(user.authVersion)) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Session is invalid or expired' });
    }
    req.user = payload;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Administrator access required' });
  next();
}

module.exports = { authenticate, requireAdmin };
