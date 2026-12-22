const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../utils/config');

const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: config.cookieSameSite,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000
};

async function login(req, res) {
  const user = await db.one(
    'SELECT id, name, email, password_hash, role, auth_version AS "authVersion" FROM users WHERE LOWER(email) = LOWER($1)',
    [req.body.email]
  );
  if (!user || !bcrypt.compareSync(req.body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = jwt.sign({
    id: user.id,
    email: user.email,
    role: user.role,
    authVersion: Number(user.authVersion || 0)
  }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.cookie('shop_auth', token, cookieOptions);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

async function changePassword(req, res) {
  const user = await db.one(
    `SELECT id, email, password_hash, role, auth_version AS "authVersion"
     FROM users WHERE id = $1`,
    [req.user.id]
  );
  if (!user) return res.status(401).json({ error: 'Account no longer exists' });
  if (!await bcrypt.compare(req.body.currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (await bcrypt.compare(req.body.newPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Choose a new password different from your current password' });
  }

  const updated = await storeNewPassword(user, req.body.newPassword);
  if (!updated) {
    return res.status(409).json({ error: 'Your password changed in another session. Reload and try again.' });
  }

  const token = jwt.sign({
    id: user.id,
    email: user.email,
    role: user.role,
    authVersion: Number(updated.authVersion)
  }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.cookie('shop_auth', token, cookieOptions);
  res.json({ message: 'Password changed. Other admin sessions have been signed out.' });
}

async function changePasswordFromLogin(req, res) {
  const user = await db.one(
    `SELECT id, email, password_hash, role, auth_version AS "authVersion"
     FROM users WHERE LOWER(email) = LOWER($1)`,
    [req.body.email]
  );
  if (!user || !await bcrypt.compare(req.body.currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Email or current password is incorrect' });
  }
  if (await bcrypt.compare(req.body.newPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Choose a new password different from your current password' });
  }

  const updated = await storeNewPassword(user, req.body.newPassword);
  if (!updated) {
    return res.status(409).json({ error: 'Your password changed in another session. Try again.' });
  }
  res.json({ message: 'Password changed. Sign in with your new password.' });
}

async function storeNewPassword(user, newPassword) {
  const authVersion = Number(user.authVersion || 0);
  const passwordHash = await bcrypt.hash(newPassword, 12);
  return db.one(
    `UPDATE users SET password_hash = $1, auth_version = auth_version + 1
     WHERE id = $2 AND auth_version = $3
     RETURNING auth_version AS "authVersion"`,
    [passwordHash, user.id, authVersion]
  );
}

function logout(req, res) {
  res.clearCookie('shop_auth', { httpOnly: true, secure: config.cookieSecure, sameSite: config.cookieSameSite, path: '/' });
  res.json({ message: 'Signed out' });
}

async function me(req, res) {
  const user = await db.one('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
  if (!user) return res.status(401).json({ error: 'Account no longer exists' });
  res.json({ user });
}

module.exports = { login, changePassword, changePasswordFromLogin, logout, me };
