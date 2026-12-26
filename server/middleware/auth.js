const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../utils/config');
const sessionPattern = /^[0-9a-f]{64}$/;
const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: config.cookieSameSite,
  path: '/',
  maxAge: 365 * 24 * 60 * 60 * 1000
};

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
  if (sessionPattern.test(token)) {
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const session = await db.one(
        `SELECT s.user_id AS id, s.auth_version AS "authVersion",
          u.auth_version AS "currentAuthVersion", u.email, u.role
         FROM admin_sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1`,
        [tokenHash]
      );
      if (!session || Number(session.authVersion) !== Number(session.currentAuthVersion)) {
        clearAuthCookie(res);
        return res.status(401).json({ error: 'Session is invalid or expired' });
      }
      req.user = {
        id: session.id,
        email: session.email,
        role: session.role,
        authVersion: Number(session.authVersion)
      };
      req.authSessionHash = tokenHash;
      res.cookie('shop_auth', token, cookieOptions);
      return next();
    } catch (error) {
      return next(error);
    }
  }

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
