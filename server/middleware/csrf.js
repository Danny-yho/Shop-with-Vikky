const crypto = require('crypto');
const config = require('../utils/config');
const tokenPattern = /^[0-9a-f]{64}$/;

const cookieOptions = {
  httpOnly: false,
  secure: config.cookieSecure,
  sameSite: config.cookieSameSite,
  path: '/'
};

function issueToken(req, res) {
  const existingToken = req.cookies && req.cookies.shop_csrf;
  const token = typeof existingToken === 'string' && tokenPattern.test(existingToken)
    ? existingToken
    : crypto.randomBytes(32).toString('hex');
  res.cookie('shop_csrf', token, cookieOptions);
  res.json({ csrfToken: token });
}

function protect(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS' ||
      (!req.path.startsWith('/api/admin') &&
       req.path !== '/api/auth/logout' &&
       req.path !== '/api/auth/change-password')) return next();
  const cookie = req.cookies && req.cookies.shop_csrf;
  const header = req.get('x-csrf-token');
  if (typeof cookie !== 'string' || !tokenPattern.test(cookie) ||
      typeof header !== 'string' || !tokenPattern.test(header) ||
      !crypto.timingSafeEqual(Buffer.from(cookie), Buffer.from(header))) {
    return res.status(403).json({ error: 'CSRF token missing or invalid' });
  }
  next();
}

module.exports = { issueToken, protect };
