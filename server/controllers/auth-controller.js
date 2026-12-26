const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../db');
const config = require('../utils/config');

const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: config.cookieSameSite,
  path: '/',
  maxAge: 365 * 24 * 60 * 60 * 1000
};

async function login(req, res) {
  const user = await db.one(
    'SELECT id, name, email, password_hash, role, auth_version AS "authVersion" FROM users WHERE LOWER(email) = LOWER($1)',
    [req.body.email]
  );
  if (!user || !bcrypt.compareSync(req.body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  await createSession(user, res);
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

  await createSession({ ...user, authVersion: updated.authVersion }, res);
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

async function logout(req, res) {
  if (req.authSessionHash) {
    await db.query('DELETE FROM admin_sessions WHERE token_hash = $1', [req.authSessionHash]);
  }
  res.clearCookie('shop_auth', cookieOptions);
  res.json({ message: 'Signed out' });
}

async function me(req, res) {
  const user = await db.one('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
  if (!user) return res.status(401).json({ error: 'Account no longer exists' });
  res.json({ user });
}

async function createSession(user, res) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await db.query(
    'INSERT INTO admin_sessions (token_hash, user_id, auth_version) VALUES ($1, $2, $3)',
    [tokenHash, user.id, Number(user.authVersion || 0)]
  );
  res.cookie('shop_auth', token, cookieOptions);
}

module.exports = { login, changePassword, changePasswordFromLogin, logout, me };
